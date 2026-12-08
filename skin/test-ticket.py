from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page(viewport=dict(width=1360,height=820))
  p.set_default_timeout(3500)
  p.goto((root/'交互预览.html').as_uri()+'#home')
  c=p.locator('[data-jn-album]')
  face=c.locator('.jn-ticket')
  p.wait_for_function('''document.querySelector(".jn-current").style.backgroundImage.includes("data:image/png")''')
  initial=c.locator('.jn-current').evaluate('e=>e.style.backgroundImage.length')
  p.set_viewport_size(dict(width=1360,height=960))
  p.wait_for_function('n=>document.querySelector(".jn-current").style.backgroundImage.length!==n',arg=initial)
  r=c.bounding_box()
  c.hover(position=dict(x=24,y=42))
  p.wait_for_function("document.querySelector('.jn-ticket').style.getPropertyValue('--tx')<0")
  assert c.bounding_box()==r
  # Outside the ticket, passing over the chat and typing still drives the foil.
  x=r['x']+r['width']+35;y=r['y']+r['height']/2
  number=c.locator('b').inner_text()
  p.mouse.click(x,y)
  p.wait_for_function("document.querySelector('.jn-ticket').style.getPropertyValue('--tx')>0")
  near=float(face.evaluate("e=>e.style.getPropertyValue('--tx')"))
  p.mouse.move(x+40,y)
  p.wait_for_function("n=>Number(document.querySelector('.jn-ticket').style.getPropertyValue('--tx'))>n",arg=near)
  assert c.locator('b').inner_text()==number
  p.locator('textarea').first.hover()
  p.wait_for_function("document.querySelector('.jn-ticket').style.getPropertyValue('--ty')>0")
  c.evaluate('''e=>{let panel=document.createElement('div');panel.dataset.appShellTrailingSidebar='';
    panel.style='position:fixed;right:0;top:0;width:110px;height:100vh;z-index:99999';
    e.closest('main').append(panel)}''')
  p.mouse.move(1330,420)
  assert not face.get_attribute('style')
  c.hover()
  p.mouse.move(0,0)
  assert not face.get_attribute('style')
  p.emulate_media(reduced_motion='reduce')
  c.hover()
  assert not face.get_attribute('style')
  numbers=set();colors=set()
  for _ in range(3):
   numbers.add(c.locator('b').inner_text())
   p.wait_for_timeout(120)
   colors.add(c.locator('.jn-stub').evaluate('e=>e.style.backgroundColor'))
   c.press('Enter')
  assert len(colors)==3 and '' not in colors,colors
  assert numbers=={'04','05','06'}
  print('PASS tilt, stationary target, reset, reduced motion, keyboard and numbering')
 finally:b.close()
