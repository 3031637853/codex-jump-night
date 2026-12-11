"""Check the rendered ripple, rapid clicks, cleanup and reduced motion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
    try:
        page=browser.new_page(reduced_motion='no-preference')
        page.goto((Path(__file__).resolve().parents[1]/'交互预览.html').as_uri())
        page.wait_for_selector('[data-jn-logo]')
        page.evaluate("""()=>{
          const b=document.querySelector('[data-app-navigation-rail] button');
          window.root31=document.querySelector('[data-jn-burst-host]').shadowRoot;
          window.tap=()=>b.dispatchEvent(new PointerEvent('pointerdown',
            {bubbles:true,isPrimary:true,clientX:24,clientY:54}));
          window.received=0;b.addEventListener('pointerdown',()=>received++);
          tap();window.first=root31.querySelector('[data-jn-burst]');
          for(let i=1;i<10;i++)tap();
        }""")
        assert page.evaluate(r"""()=>{
          const all=root31.querySelectorAll('[data-jn-burst]'),last=all[all.length-1];
          return received===10 && last===first && all.length===1 && getComputedStyle(last).pointerEvents==='none'
            && getComputedStyle(last).overflow==='clip'
            && last.firstElementChild.getAnimations()[0].effect.getKeyframes().length===34;
        }""")
        page.wait_for_function("""()=>root31.querySelector('[data-jn-burst] img')?.naturalWidth===1728""",timeout=1500)
        page.wait_for_function("!root31.querySelector('[data-jn-burst]')",timeout=2000)
        assert page.evaluate("tap();received===11 && !!root31.querySelector('[data-jn-burst]')")
        page.wait_for_function("!root31.querySelector('[data-jn-burst]')",timeout=2000)
        message=page.locator('[data-user-message-bubble]').first
        for target in [message,page.locator('main [contenteditable=true],main textarea').first]:
            target.click()
            assert page.evaluate("!!root31.querySelector('[data-jn-burst]')")
            page.wait_for_function("!root31.querySelector('[data-jn-burst]')")
        message.evaluate("""el=>{
          const r=new Range();r.selectNodeContents(el);
          const s=getSelection();s.removeAllRanges();s.addRange(r);
          el.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}));
        }""")
        assert not page.evaluate("!!root31.querySelector('[data-jn-burst]')")
        page.evaluate('getSelection().removeAllRanges()')
        page.emulate_media(reduced_motion='reduce')
        assert page.evaluate("tap();!root31.querySelector('[data-jn-burst]')")
        assert page.evaluate("""async()=>{
          const row=document.createElement('div');
          row.dataset.appActionSidebarProjectRow='';
          row.dataset.appActionSidebarProjectCollapsed='true';
          row.innerHTML='<span data-sidebar-project-container-id="sample" data-sidebar-project-drop-zone="project-icon"><svg></svg></span>';
          document.querySelector('[data-sidebar-navigation-root],[data-app-navigation-rail]').append(row);
          const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          await wait();
          const icon=row.querySelector('svg');
          if(icon.dataset.jnIcon!=='folder')return false;
          row.dataset.appActionSidebarProjectCollapsed='false';await wait();
          if(icon.dataset.jnIcon!=='folder-open')return false;
          row.dataset.appActionSidebarProjectCollapsed='true';await wait();
          return icon.dataset.jnIcon==='folder';
        }""")
        print('PASS rapid taps, cooldown, cleanup, reduced motion and folder state')
    finally:
        browser.close()
