from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page(viewport=dict(width=1360,height=820))
  for mode in ['home','goal','queue']:
   v.goto((root/'交互预览.html').as_uri()+'#'+mode)
   v.wait_for_selector('[data-jn-logo]',timeout=4000)
   v.wait_for_timeout(450)
   if mode!='home':
    assert not v.locator('[data-composer-utility-rail]').count()
    continue
   v.screenshot(path=root/'docs/home.png')
   for width in [736,326,736]:
    r=v.locator('[data-codex-composer-root]').first
    r.evaluate('(e,w)=>e.style.width=w+"px"',width)
    v.wait_for_timeout(220)
    a=r.evaluate("""e=>{
     const row=e.querySelector('[data-composer-utility-rail]'),m=e.querySelector('[data-jn-mark]'),box=row.getBoundingClientRect(),edge=m.getBoundingClientRect().top+parseFloat(getComputedStyle(m).getPropertyValue('--lift'));
     return [box.bottom-edge,[...row.querySelectorAll('button'),e.querySelector('[data-jn-logo]'),e.querySelector('textarea')].every(b=>{let t=b.getBoundingClientRect();return b.contains(document.elementFromPoint(t.x+t.width/2,t.y+t.height/2))})]}""")
    print(width,a)
    assert a[1] and (abs(a[0])<5 if width>=400 else 35<a[0]<55)
 finally:b.close()
