from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  ctx=b.new_context(viewport=dict(width=1280,height=820),device_scale_factor=2)
  p=ctx.new_page();q=ctx.new_page();errors=[]
  for v in [q,p]:
   v.set_default_timeout(3500);v.on('pageerror',lambda e:errors.append(str(e)))
   v.goto((root/'交互预览.html').as_uri())
   v.locator('[data-jn-logo]').first.click(button='right')
  p.bring_to_front()
  box=p.locator('[data-jn-audio]:popover-open')
  def control(page,name):return page.get_by_role('button',name=name,exact=True)
  if len(sys.argv)>1:
   p.mouse.move(1,1);box.screenshot(path=Path(sys.argv[1])/'quick.png')
   r=box.bounding_box()
   p.screenshot(path=Path(sys.argv[1])/'in-place.png',clip=dict(x=r['x']-20,y=r['y']-18,width=r['width']+42,height=r['height']+112))
  for name in ['背景动画','点击特效','自动表情']:
   control(p,name).click()
   assert control(q,name).get_attribute('aria-pressed')=='false'
  p.reload();logo=p.locator('[data-jn-logo]').first;logo.click(button='right')
  for name in ['背景动画','点击特效','自动表情']:
   assert control(p,name).get_attribute('aria-pressed')=='false'
  p.keyboard.press('Escape');logo.click()
  assert p.locator('[data-jn-sticker]').count()
  assert not p.locator('[data-jn-burst]').count()
  logo.click(button='right')
  for name in ['背景动画','点击特效','自动表情']:control(p,name).click()
  p.set_viewport_size(dict(width=360,height=520))
  assert box.evaluate('e=>e.scrollWidth<=e.clientWidth')
  assert not errors,errors
  print('PASS quick controls, cross-window sync, reload, manual sticker and narrow layout')
 finally:b.close()
