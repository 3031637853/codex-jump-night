from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page();p.set_default_timeout(3500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.hits=[];const animate=Element.prototype.animate;
  Element.prototype.animate=function(f,o){const a=animate.apply(this,arguments);if(o?.id==='jn-hit'){
   a.pause();a.currentTime=45;hits.push([this.className,getComputedStyle(this).boxShadow]);a.play()}return a}""")
  p.goto((root/'交互预览.html').as_uri())
  p.click('#model');p.locator('#power').press('ArrowRight')
  p.locator('#power').dispatch_event('input')
  p.keyboard.press('Escape')
  p.click('.send');p.wait_for_timeout(220)
  print(p.evaluate('hits'))
  assert p.evaluate('hits.length')==2
  assert p.evaluate('hits.every(x=>x[1].includes("rgba"))')
  p.click('.send');p.emulate_media(reduced_motion='reduce')
  p.click('#model');p.locator('#power').press('ArrowLeft')
  assert p.evaluate('hits.length')==2
  assert not errors,errors
 finally:b.close()
