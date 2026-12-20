"""Exercise the installed upgrade entry against archived public releases.

Run python skin/test-release-upgrade.py 0.1.0=old.zip 0.2.0=old.zip ...
"""
from hashlib import sha1
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]


def verify(version, archive, tmp):
    old, new, profile = (tmp / name for name in ('old', 'new', 'profile'))
    with ZipFile(archive) as bundle:
        code, = [p for p in bundle.namelist() if p.endswith('skin/style.mjs')]
        prefix = code[:-len('skin/style.mjs')]
        night_path = prefix + 'themes/n25/theme.json'
        night = json.loads(bundle.read(night_path)) if night_path in bundle.namelist() else None
        for name in bundle.namelist():
            rel = name.removeprefix(prefix)
            if name.startswith(prefix) and (rel.startswith('art/') or rel == 'skin/style.mjs') and not name.endswith('/'):
                dest = (old / rel).resolve()
                assert dest.is_relative_to(old)
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(bundle.read(name))
    baselines = json.loads((ROOT / 'skin/legacy.json').read_bytes())
    baseline = baselines.get(version) or baselines['.'.join(version.split('.')[:2])]
    if 'sameAs' in baseline:
        baseline = baselines[baseline['sameAs']]
    if night is not None:
        assert baseline['themes']['n25'] == {k: night[k] for k in ('albumFiles', 'defaultPool', 'defaultEvents')}
    if version.startswith(('0.3.', '0.4.')):
        files = {p.relative_to(old / 'art').as_posix()
                 for folder in ('albums', 'stickers', 'audio') for p in (old / 'art' / folder).iterdir()
                 if p.suffix.lower() in ('.webp', '.png', '.jpg', '.jpeg', '.gif', '.avif', '.mp3')}
        assert files == set(baseline['files']), (version, files ^ set(baseline['files']))
    cfg_path = old / 'art/media.json'
    cfg = json.loads(cfg_path.read_bytes().decode('utf-8-sig'))
    assert cfg == baseline['media'], f'{version}: default config mismatch'
    for name, digest in baseline['files'].items():
        data = (old / 'art' / name).read_bytes()
        assert sha1(f'blob {len(data)}\0'.encode() + data).hexdigest() == digest, name

    for rel in ('skin/library.mjs', 'skin/legacy.json', 'skin/upgrade.mjs',
                'themes/mmj/theme.json', 'themes/n25/theme.json'):
        (new / rel).parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(ROOT / rel, new / rel)
    shutil.copytree(ROOT / 'art', new / 'art')
    # The user replaced a shipped album and added a sticker and voice with names now in use.
    (old / 'art/albums/01-four.webp').write_bytes(b'user album')
    (old / 'art/stickers/custom.png').write_bytes(b'user sticker')
    (old / 'art/audio').mkdir(exist_ok=True)
    (old / 'art/audio/custom.mp3').write_bytes(b'user voice')
    (new / 'art/stickers/custom.png').write_bytes(b'shipped sticker')
    (new / 'art/audio/custom.mp3').write_bytes(b'shipped voice')
    (old / 'art/albums/extra.webp').write_bytes(b'added album')
    (old / 'art/stickers/01-done.png').write_bytes(b'replaced sticker')
    (old / 'art/audio/done.mp3').write_bytes(b'personal clip')
    switches = {clip: ('personal ' + clip).encode() for clip in ('switch_mmj', 'switch_n25')
                if 'audio/' + clip + '.mp3' in baseline['files']}
    for clip, data in switches.items():
        (old / 'art/audio' / (clip + '.mp3')).write_bytes(data)
    cfg.update(art=['extra.webp', '01-four.webp'], pool=['custom.png', '01-done.png'],
               voices={'custom.png': 'custom', '01-done.png': 'done'})
    cfg['events']['done'] = 'custom.png'
    cfg_path.write_text(json.dumps(cfg), encoding='utf8')
    env = dict(os.environ, APPDATA=str(profile), HOME=str(profile), XDG_CONFIG_HOME=str(profile))
    def upgrade():
        return subprocess.check_output(['node', str(new / 'skin/upgrade.mjs'), str(old)], env=env, encoding='utf8')
    assert version in upgrade()
    out = new / 'art/media.json'
    result = json.loads(out.read_bytes())
    assert not result.get('themes', {}).get('n25'), 'MMJ preferences leaked into N25'
    for field in ('albums', 'stickers'):
        assert result.get(field) == cfg.get(field), (version, field)
    stamp, replaced = result['pool']
    added, album = result['art']
    assert (new / 'art/albums' / added).read_bytes() == b'added album'
    assert (new / 'art/stickers' / replaced).read_bytes() == b'replaced sticker'
    assert (new / 'art/audio' / (result['voices'][replaced] + '.mp3')).read_bytes() == b'personal clip'
    for rel in ('stickers/01-done.png', 'audio/done.mp3'):
        assert (new / 'art' / rel).read_bytes() == (ROOT / 'art' / rel).read_bytes()
    assert result['events']['done'] == stamp
    for clip, data in switches.items():
        mapped = result['audio'][clip]
        assert (new / 'art/audio' / (mapped + '.mp3')).read_bytes() == data
        shipped = Path('art/audio') / (clip + '.mp3')
        assert (new / shipped).read_bytes() == (ROOT / shipped).read_bytes()
    for path, want in [(f'albums/{album}', b'user album'), (f'stickers/{stamp}', b'user sticker'),
                       ('stickers/custom.png', b'shipped sticker'), ('audio/custom.mp3', b'shipped voice'),
                       ('audio/'+result['voices'][stamp]+'.mp3', b'user voice')]:
        assert (new / 'art' / path).read_bytes() == want, path
    assert (new / 'art/albums/01-four.webp').read_bytes() == (ROOT / 'art/albums/01-four.webp').read_bytes()
    def snapshot():
        return {p.relative_to(new): sha1(p.read_bytes()).hexdigest()
                for p in (new / 'art').rglob('*') if p.is_file()}
    before = snapshot()
    upgrade()
    assert snapshot() == before
    if night is not None:
        verify_nightcord(tmp, new, old, night, baseline['media'], env)
    print(f'{version}: {Path(archive).name} passed')


def verify_nightcord(tmp, new, old, defaults, media, env):
    # 25:00 shipped in 0.4.0. Its implicit pool and bindings live in theme.json.
    # A user can replace the original files without ever opening Settings.
    for explicit in (False, True):
        source = tmp / ('custom' if explicit else 'implicit')
        shutil.copytree(old, source)
        cfg = dict(media)
        album, sticker = 'n25-anniversary.webp', '21-kanade_welcome.png'
        personal = {'albums/' + album: b'night album', 'stickers/' + sticker: b'night sticker',
                    'audio/kanade_welcome.mp3': b'night voice'}
        for rel, content in personal.items():
            (source / 'art' / rel).write_bytes(content)
        if explicit:
            cfg.update(themes={'n25': dict(art=[album, 'extra.webp'], pool=['custom.png', sticker],
                        stickers='random', albums='cycle', events={'cheer': 'custom.png', 'wait': ''},
                        audio={'tap': 'custom'})}, voices={'custom.png': 'custom'})
        else:
            # No accidental participation by MMJ's custom files from the first test.
            for rel in ['albums/extra.webp', 'stickers/custom.png', 'audio/custom.mp3']:
                (source / 'art' / rel).unlink()
        config = source / 'art/media.json'
        config.write_text(json.dumps(cfg), encoding='utf8')
        def run():
            subprocess.run(['node', str(new / 'skin/upgrade.mjs'), str(source)], check=True, env=env,
                           stdout=subprocess.PIPE)
        def state(folder):
            return {p.relative_to(folder): sha1(p.read_bytes()).hexdigest()
                    for p in folder.rglob('*') if p.is_file()}
        original = state(source)
        run()
        result = json.loads((new / 'art/media.json').read_bytes())
        band = result['themes']['n25']
        renamed = band['pool'][1 if explicit else 0]
        artwork = band['art'][0 if explicit else 1]
        assert (new / 'art/albums' / artwork).read_bytes() == b'night album'
        assert (new / 'art/stickers' / renamed).read_bytes() == b'night sticker'
        assert (new / 'art/audio' / (result['voices'][renamed] + '.mp3')).read_bytes() == b'night voice'
        assert not set(result['pool']).intersection(defaults['defaultPool'] + [renamed])
        assert not set(result['art']).intersection(defaults['albumFiles'] + [artwork])
        if explicit:
            custom = band['pool'][0]
            assert band['art'][1] == 'extra.webp' and len(band['art']) == len(band['pool']) == 2
            assert band['events']['wait'] == '' and band['events']['cheer'] == custom
            assert band['stickers'] == 'random' and band['albums'] == 'cycle'
            assert (new / 'art/stickers' / custom).read_bytes() == b'user sticker'
            assert band['audio']['tap'] == result['voices'][custom]
        else:
            assert band['pool'] == [renamed, *defaults['defaultPool'][1:]]
            assert band['art'] == [defaults['albumFiles'][0], artwork]
            assert band['events']['cheer'] == renamed
        before = state(new / 'art')
        run()
        assert state(source) == original and state(new / 'art') == before


if __name__ == '__main__':
    if not sys.argv[1:]:
        raise SystemExit('Supply VERSION=release.zip for each previous release')
    for spec in sys.argv[1:]:
        version, archive = spec.split('=', 1)
        with tempfile.TemporaryDirectory() as tmp:
            verify(version, archive, Path(tmp).resolve())
