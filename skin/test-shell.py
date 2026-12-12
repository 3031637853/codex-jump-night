from pathlib import Path
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page(viewport={'width':1319,'height':826})
  v.goto((p/'交互预览.html').as_uri())
  v.wait_for_selector('[data-jn-light]')
  v.evaluate("""()=>{
    const m=document.querySelector('main');m.replaceChildren(...m.querySelectorAll(':scope>[data-jn-light]'));
    m.insertAdjacentHTML('afterbegin','<div data-app-shell-workspace style="position:relative;height:100%"><div style="position:absolute;left:calc(47% - 4px);height:50px"><i data-app-shell-titlebar-divider style="position:absolute;width:1px;height:100%"></i></div><div class="border-l" style="position:absolute;left:47%;right:0;top:50px;bottom:0;border-left:1px solid"><div data-app-shell-tab-panel-controller style="height:100%"><div data-app-shell-pane-content-viewport><div class="right-panel-composer-overlay-top-reserve bg-surface" style="background:black"></div></div></div></div><div data-library-card></div><div data-settings-panel></div></div>')
  }""")
  for width in [1319,1920,1010]:
   v.set_viewport_size(dict(width=width,height=826));v.wait_for_timeout(180)
   assert v.evaluate("""()=>{let q=s=>document.querySelector(s),x=s=>q(s).getBoundingClientRect().left;
    return Math.abs(x('.border-l')-x('[data-app-shell-titlebar-divider]'))<.1 &&
    getComputedStyle(q('.bg-surface')).backgroundColor==='rgba(0, 0, 0, 0)' &&
    getComputedStyle(q('[data-settings-panel]')).backgroundColor==='rgba(0, 0, 0, 0)' &&
    getComputedStyle(q('[data-app-shell-frame]')).backgroundImage.includes('image/svg') &&
    getComputedStyle(q('[data-library-card]')).backgroundColor!=='rgba(0, 0, 0, 0)'}""")
  assert v.evaluate("getComputedStyle(document.querySelector('[data-jn-light]'),'::before').animationName==='jn-breathe'")
  side=v.locator('[data-sidebar-navigation-root] [data-jn-light]')
  v.set_viewport_size(dict(width=1440,height=826))
  v.wait_for_selector('[data-sidebar-navigation-root] [data-jn-clip-right]',state='attached')
  assert side.evaluate("e=>getComputedStyle(e,'::after').content==='none'")
  v.set_viewport_size(dict(width=1010,height=826))
  v.evaluate("document.querySelector('[data-app-shell-frame]').style.gridTemplateColumns='52px 420px 1fr'")
  v.wait_for_function("!document.querySelector('[data-sidebar-navigation-root] [data-jn-clip-right]')")
  assert side.evaluate("e=>getComputedStyle(e,'::after').animationName==='jn-breathe'")
  v.emulate_media(reduced_motion='reduce')
  assert v.evaluate("getComputedStyle(document.querySelector('[data-jn-light]'),'::after').animationName==='none'")
  # Exercise insertion and removal rather than just the initial skin pass.
  v.evaluate("""()=>{let d=document.createElement('div');d.dataset.summaryPanelVariant='summary';
    d.innerHTML='<div data-composer-attachments-row></div>';
    document.body.append(d)}""")
  row=v.locator('[data-summary-panel-variant=summary] [data-composer-attachments-row]')
  row.evaluate("e=>e.innerHTML='<span></span>'.repeat(7)")
  assert set(row.get_attribute('data-jn-has').split())=={'four','seven'}
  row.evaluate('e=>e.replaceChildren()')
  assert not row.get_attribute('data-jn-has')
  assert row.evaluate("e=>getComputedStyle(e.parentElement).backgroundColor.endsWith('0.86)')")
  print('split, resize, library, settings, motion OK')
 finally:b.close()
