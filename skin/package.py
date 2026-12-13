"""Build local Windows and macOS/Linux archives without modifying the installed app."""
from pathlib import Path
import argparse, subprocess, zipfile

root=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser()
parser.add_argument('output',type=Path)
args=parser.parse_args()
out=args.output.resolve()
out.mkdir(parents=True,exist_ok=True)
subprocess.run(['node','skin/preview.mjs'],cwd=root,check=True)
tracked=subprocess.check_output(['git','ls-files','-z','art','docs'],cwd=root).decode().split(chr(0))
shared=[x for x in tracked if x and (root/x).is_file()]+['README.md','LICENSE','theme.txt','交互预览.html','按钮对照.html']
shared+=['skin/'+x for x in ('attach.mjs','watch.mjs','release.mjs','style.mjs','style.css','preview.mjs','fixture.html','buttons.html')]
shared+=['art/README.md','art/tap-frames.webp','art/icon-more-grid.svg','skin/README.md']
shared+=['skin/library.mjs','skin/upgrade.mjs','skin/legacy.json','upgrade.cmd','upgrade.command']
shared.extend(f.relative_to(root).as_posix() for f in (root/'themes').rglob('*') if f.is_file())
shared.extend('art/stickers/'+name+'.png' for name in ('09-cheer','10-stage','11-save','12-smile'))
shared=sorted(set(shared)|{"docs/settings.png","docs/version.png","docs/band.png","docs/ticket-library.png","docs/sticker-library.png"}|{f.relative_to(root).as_posix() for f in (root/"art/audio").iterdir() if f.suffix==".mp3"})
for platform,extra in [('Windows',['启动 Jump Night.cmd','预览皮肤.cmd','skin/launch.ps1']),
                       ('macOS-Linux',['mac-start.command','linux-start.sh','skin/launch.mjs'])]:
    dest=out/('Jump-Night-'+platform+'.zip')
    with zipfile.ZipFile(dest,'w',zipfile.ZIP_DEFLATED,compresslevel=4) as z:
        for name in sorted(shared+extra):
            data=(root/name).read_bytes()
            shell=name.endswith(('.command','.sh'))
            if shell:data=data.replace(b'\r\n',b'\n')
            elif name.endswith('.cmd'):data=data.replace(b'\r\n',b'\n').replace(b'\n',b'\r\n')
            info=zipfile.ZipInfo.from_file(root/name,'Jump-Night/'+name)
            info.create_system=3
            info.external_attr=(0o100755 if shell else 0o100644)<<16
            z.writestr(info,data,compress_type=zipfile.ZIP_DEFLATED,compresslevel=4)
    with zipfile.ZipFile(dest) as z:
        assert z.testzip() is None
        for name in shared+extra:
            if name.endswith('.cmd'):
                cmd=z.read('Jump-Night/'+name)
                assert b'\r\n' in cmd and b'\n' not in cmd.replace(b'\r\n',b'')
            if name.endswith(('.command','.sh')):
                i=z.getinfo('Jump-Night/'+name)
                assert i.external_attr>>16 & 0o111 and z.read(i).startswith(b'#!/bin/sh\n')
    print(dest)
