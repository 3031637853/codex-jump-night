from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page(viewport=dict(width=1360,height=820))
  v.set_default_timeout(4000)
  errors=[]
  v.on('pageerror',lambda e:errors.append(str(e)))
  v.goto((root/'交互预览.html').as_uri())
  def mode(name):
   v.get_by_role('link',name=name,exact=True).click()
   v.wait_for_timeout(300)
  mode('目标')
  v.wait_for_selector('[data-jn-side-rail]')
  v.screenshot(path=root/'docs/preview.png')
  logo=v.locator('[data-jn-logo]')
  logo.click();v.wait_for_timeout(460)
  stamp=v.locator('[data-jn-sticker]')
  assert stamp.get_attribute('data-jn-sticker')=='done'
  r=logo.bounding_box();a=stamp.bounding_box()
  box=v.locator('[data-jn-mark]:visible').first.bounding_box()
  assert stamp.is_visible() and (a['x']>=box['x']+box['width']+12 or a['y']+a['height']<=box['y']-12)
  v.screenshot(path=root/'docs/sticker.png',clip=dict(x=r['x']-220,y=r['y']-24,width=a['x']+a['width']-r['x']+240,height=146))
  seen={'done'}
  for i in range(11):
   logo.click();seen.add(stamp.get_attribute('data-jn-sticker'))
  assert len(seen)==12
  mode('新聊天')
  card=v.locator('[data-jn-album]');titles=set()
  for i in range(3):
   titles.add(card.get_attribute('title'));card.click()
  assert len(titles)==3
  mode('队列');v.wait_for_selector('[data-composer-rail-item]')
  mode('聊天');v.wait_for_selector('textarea')
  v.locator('.send').click();assert v.locator('#working').is_visible()
  v.locator('.send').click();assert not v.locator('#working').is_visible()
  v.locator('[data-app-navigation-rail] button').first.click()
  assert v.locator('[data-jn-burst]').count()
  assert not errors,errors
  print('preview modes, gallery, stickers, send, stop and burst OK')
 finally:b.close()
