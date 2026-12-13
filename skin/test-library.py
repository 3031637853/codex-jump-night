"""Exercise desktop-only settings in isolation. Never read or write the real profile."""
import json, os, subprocess, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    env = dict(os.environ, APPDATA=tmp, HOME=tmp, XDG_CONFIG_HOME=tmp)
    code = """import {apply,css,albumURL} from './skin/style.mjs';
    const data=css(true),full=css();
    console.log(JSON.stringify([apply.toString(),data,full.stickers,full.albums]))"""
    fn, data, stickers, albums = json.loads(subprocess.check_output(
        ['node','--input-type=module','-e',code],cwd=root,env=env))
    other={n for band in data['bands'][1:] for n in band.get('albumFiles',[])}
    other.update(n for band in data['bands'][1:] for n in band.get('defaultPool',[]))
    assert all(x.get('url', '').startswith('data:image/') for x in data['stickers']+data['albums'] if x['name'] not in other)
    assert all('url' not in x for x in data['stickers']+data['albums'] if x['name'] in other)
    assert sum('url' in x for x in data['stickers'])==20
    assert isinstance(data['audio']['done'], str) and data['bands'][0]['id']=='mmj'
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
    try:
        p=b.new_page()
        p.set_default_timeout(4000)
        errors=[]
        p.on('pageerror',lambda e: errors.append(str(e)))
        p.goto((root/'skin/fixture.html').as_uri()+'#home')
        p.evaluate("""([stickers,albums])=>{
          window.jobs=[]; window.catalog=null;
          window.__jnWakeArt=msg=>queueMicrotask(()=>{
            if(msg.startsWith('/cover/'))return window.__jnReceiveCover(msg.slice(7),albums.find(x=>x.name===msg.slice(7))?.url);
            if(!msg.startsWith('/job/'))return;
            const [id,k,arg]=JSON.parse(msg.slice(5));jobs.push([k,arg]);window.__jnJobs.shift();
            window.__jnReply(id,k==='catalog'?window.catalog:k==='save'||k==='change'||(k==='albums'?albums:stickers).find(x=>x.name===arg)?.url);
          })
        }""",[stickers,albums])
        p.evaluate('x=>('+fn+')(x)',data)
        p.locator('[data-jn-logo]').first.dispatch_event('contextmenu')
        p.locator('.jn-design').click()
        assert p.evaluate("jobs.every(([op])=>op==='albums'||op==='theme')")
        for i,name in enumerate(['band','ticket-library','sticker-library','version']):
            p.locator('.jn-sections button').nth(i).click()
            if i in [1,2]:
                p.wait_for_function("document.querySelector('.jn-items img')?.naturalWidth>0")
            if os.getenv('JN_LIBRARY_SHOTS'):
                p.wait_for_timeout(350)
                p.locator('[data-jn-design]').screenshot(path=root/'docs'/(name+'.png'))
        p.locator('.jn-auto input').uncheck()
        assert p.evaluate("jobs.at(-1)[1].updates") is False
        p.evaluate("x=>window.catalog=x",dict(albums=[a['name'] for a in albums]+['新增.webp'],stickers=[a['name'] for a in stickers],audio=list(data['audio']),settings=data['settings']))
        p.locator('.jn-sections button').nth(1).click()
        p.locator('.jn-pick').nth(len(albums)).wait_for()
        p.locator('.jn-pick').nth(len(albums)).click()
        p.wait_for_function("jobs.some(([op,arg])=>op==='change'&&arg.key==='art'&&arg.value.length===3)")
        p.evaluate("catalog.albums.pop();window.dispatchEvent(new Event('focus'))")
        p.wait_for_function("n=>document.querySelectorAll('.jn-pick').length===n",arg=len(albums))
        p.set_viewport_size(dict(width=320,height=560))
        p.locator('.jn-sections button').nth(2).click()
        p.locator('.jn-voice').first.click()
        assert p.locator('.jn-option').count()>10
        assert p.locator('[data-jn-design]').evaluate('d=>d.scrollWidth<=d.clientWidth')
        p.keyboard.press('Escape')
        assert p.locator('.jn-voice').count()==len(stickers)
        assert not errors,errors
        print('Lazy library, first visible thumbnails, update switch and save request passed.')
    finally:
        b.close()
