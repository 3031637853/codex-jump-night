"""Exercise the lazy desktop bridge with test-only bands, including late replies."""
import json, os, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    env = dict(os.environ, APPDATA=tmp, HOME=tmp, XDG_CONFIG_HOME=tmp)
    fn, data = json.loads(subprocess.check_output([
        'node', '--input-type=module', '-e',
        """import {apply,css} from './skin/style.mjs';
        const d=css(true), full=css();
        d.albums=full.albums;d.stickers=full.stickers;
        console.log(JSON.stringify([apply.toString(),d]))"""
    ], cwd=root, env=env))
    assert list(data['sheets']) == ['mmj']
    data['bands'] = data['bands'][:1]
    for ident in ['fixture', 'late', 'invalid']:
        data['bands'].append(dict(id=ident,name=ident,cover='02-five.webp',accent='#ffbb99'))
    data['prefs']['updates'] = False
    data['settings'] = dict(art=['01-four.webp'],pool=['01-done.png'],
        themes={'fixture':dict(art=['02-five.webp'],pool=['02-welcome.png'])})
    browser=pw.chromium.launch(channel='msedge',args=['--mute-audio','--disable-gpu'])
    try:
        p=browser.new_page(reduced_motion='reduce')
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((root/'skin/fixture.html').as_uri()+'#home')
        p.evaluate("""()=>{
          window.reads=[];window.pendingThemes={};
          window.__jnWakeArt=msg=>{
            if(!msg.startsWith('/job/'))return;
            const [id,k,arg]=JSON.parse(__jnJobs.shift().slice(5));
            if(k!=='theme'){queueMicrotask(()=>__jnReply(id,null));return}
            reads.push(arg);pendingThemes[arg]=id;
          };
          window.switchTo=band=>dispatchEvent(new StorageEvent('storage',{
            key:'jump-night.profile.v1',newValue:JSON.stringify({schema:1,updates:false,band})
          }));
          window.reply=id=>__jnReply(pendingThemes[id],id==='invalid'?null:
            'html[data-jn-band="'+id+'"]{--jn-sky:linear-gradient(red,blue);--jn-unit:none}');
        }""")
        p.evaluate('v=>('+fn+')(v)',data)
        assert p.evaluate("reads.length===0 && document.documentElement.dataset.jnBand==='mmj'")
        p.evaluate("window.original=__jnThemeSheet;switchTo('fixture');switchTo('fixture')")
        assert p.evaluate('reads')==['fixture']
        p.evaluate("reply('fixture')")
        p.wait_for_selector('html[data-jn-band=fixture]')
        assert p.evaluate("__jumpNightSlide==='02-five.webp' && !document.adoptedStyleSheets.includes(original)")
        p.locator('[data-jn-logo]').first.click()
        p.wait_for_selector('[data-jn-sticker=welcome]',state='attached')
        p.evaluate("switchTo('mmj')")
        assert p.evaluate("__jnThemeSheet===original && __jumpNightSlide==='01-four.webp' && !document.querySelector('[data-jn-sticker]')")
        p.evaluate("switchTo('late');switchTo('fixture');reply('late')")
        p.evaluate("switchTo('invalid');reply('invalid')")
        assert p.evaluate("document.documentElement.dataset.jnBand==='fixture' && document.adoptedStyleSheets.length===2")
        assert p.evaluate('reads')==['fixture','late','invalid']
        assert not errors,errors
        print('PASS lazy switch, pooled media, old stamp cleanup, same-band reuse, late and failed requests')
    finally:
        browser.close()
