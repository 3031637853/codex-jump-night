"""Exercise real Web Audio in a muted isolated window, without contacting Codex."""
from pathlib import Path
import base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
    try:
        p=b.new_page()
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(4000)
        p.add_init_script("""window.plays=[];const start=AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start=function(...args){plays.push(this.buffer.duration);return start.apply(this,args)}""")
        p.goto((root/'交互预览.html').as_uri())
        data=[base64.b64encode(f.read_bytes()).decode() for f in (root/'art/audio').glob('*.mp3')]
        effects={'tap','send','back','notice','menu','switch_mmj','switch_n25'}
        files={f.stem for f in (root/'art/audio').glob('*.mp3')}
        assert effects<=files
        clips=files-effects
        stamps=[f.stem.split('-',1)[1] for f in (root/'art/stickers').glob('*.png')]
        assert len(stamps)==40 and len(set(stamps))==40 and set(stamps)==clips
        assert p.evaluate("""async files=>{
          const ctx=new OfflineAudioContext(1,1,44100);
          for(const s of files){
            const b=await ctx.decodeAudioData(Uint8Array.from(atob(s),x=>x.charCodeAt(0)).buffer);
            if(!b.getChannelData(0).some(x=>Math.abs(x)>.01))return false;
          }return true
        }""",data)
        logo=p.locator('[data-jn-logo]').first
        logo.click()
        p.wait_for_function('plays.length===2')
        logo.click(button='right')
        panel=p.locator('[data-jn-audio]:popover-open')
        panel.locator('input[type=range]').last.fill('45')
        p.wait_for_function('plays.length===3')
        assert panel.locator('output').last.inner_text()=='45%'
        panel.get_by_role('button',name='试听角色语音').click()
        p.wait_for_function('plays.length===4')
        p.keyboard.press('Escape')
        assert not panel.count()
        logo.click(button='right')
        panel.get_by_role('button',name='全部静音').click()
        assert panel.get_by_role('slider').first.is_disabled()
        p.set_viewport_size(dict(width=720,height=520))
        p.wait_for_function("()=>document.querySelector('[data-jn-audio]').getBoundingClientRect().right<=innerWidth")
        p.mouse.click(3,3)
        assert not panel.count()
        p.reload()
        logo.click()
        p.wait_for_timeout(200)
        assert p.evaluate('plays.length')==0
        logo.click(button='right')
        assert panel.get_by_role('button',name='全部静音').get_attribute('aria-pressed')=='true'
        assert panel.locator('input[type=range]').last.input_value()=='45'
        panel.get_by_role('button',name='全部静音').click()
        p.evaluate("""()=>{const el=document.createElement('button');el.dataset.codexApprovalSurface='';el.textContent='test';document.body.append(el)}""")
        p.wait_for_function('plays.some(d=>d>1.3)')
        p.reload()
        p.evaluate("""()=>{const el=document.createElement('button');el.ariaLabel='新聊天';document.body.append(el);el.click()}""")
        p.wait_for_function('plays.length===2')
        # A small pull should spring back silently. Firing the hint twice
        # during the same tear should play just one cue and save one change.
        logo.click(button='right')
        p.locator('.jn-design').click()
        stub=p.locator('button.jn-tear')
        hint=p.get_by_role('button',name='撕下切换主题',exact=True)
        box=stub.bounding_box()
        x,y=box['x']+box['width']/2,box['y']+box['height']/2
        p.evaluate('plays.length=0')
        for path in ([15], [49, 0]):
            p.mouse.move(x,y)
            p.mouse.down()
            for dy in path:
                p.mouse.move(x,y+dy,steps=3)
            p.mouse.up()
            assert p.evaluate("!plays.length&&!document.querySelector('.jn-pass[aria-busy]')")
        hint.evaluate('(el)=>{el.click();el.click()}')
        p.wait_for_selector('[data-jn-exchange=out]',state='attached')
        p.wait_for_selector('html[data-jn-band=n25] .jn-pass:not([aria-busy])')
        assert p.evaluate('plays.length===1 && plays[0]>.6 && plays[0]<1')
        p.keyboard.press('Escape')
        logo.click(button='right')
        panel.get_by_role('button',name='全部静音').click()
        p.locator('.jn-design').click()
        p.emulate_media(reduced_motion='reduce')
        p.evaluate('plays.length=0')
        stub.press('Enter')
        p.wait_for_selector('html[data-jn-band=mmj] .jn-pass:not([aria-busy])')
        assert p.evaluate("!plays.length&&!document.querySelector('[data-jn-exchange]')")
        assert not errors,errors
        print(f'{len(data)} clips decoded, logo, preview, mute, persistence, approval and new chat passed')
    finally:
        b.close()
