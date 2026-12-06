"""Run node skin/preview.mjs first. Capture the offline UI with Edge and Playwright."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
out=root/'docs'
url=(root/'交互预览.html').as_uri()
def clip(x,y,w,h):
 return dict(x=round(x),y=round(y),width=round(w),height=round(h))
def frame(region):
 return Image.open(BytesIO(v.screenshot(clip=region))).copy()
def gif(name,frames,times):
 frames[0].save(out/name,save_all=True,append_images=frames[1:],duration=times,loop=0,disposal=1)
def seek(t):
 v.evaluate("""t=>{for(const a of document.getAnimations()){
 if(a.animationName?.startsWith('jn-')&&!['jn-deal','jn-hop','jn-flash','jn-peek'].includes(a.animationName))continue;
 if(!a.animationName&&!a.effect.target.closest('[data-jn-burst]'))continue;
 a.pause();a.currentTime=t
 }}""",t)
def page(mode):
 v.goto(url+'#'+mode);v.wait_for_selector('[data-jn-logo]');v.wait_for_timeout(550)
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page(viewport=dict(width=1360,height=820))
  v.set_default_timeout(5000)
  page('home')
  card=v.locator('[data-jn-album]');r=card.bounding_box()
  v.screenshot(path=out/'home.png')
  area=clip(r['x']-26,r['y']-25,r['width']+52,r['height']+52)
  frames=[frame(area)];times=[1550]
  for _ in range(3):
   card.click()
   for t in [0,60,120,180,240,300,390]:
    seek(t);frames.append(frame(area));times.append(1550 if t==390 else 60)
  gif('album.gif',frames,times)
  page('goal');v.screenshot(path=out/'preview.png')
  r=v.locator('[data-jn-logo]').bounding_box()
  area=clip(r['x']-204,r['y']-28,465,149)
  frames=[frame(area)];times=[450]
  for _ in range(2):
   v.locator('[data-jn-logo]').click()
   for t in [0,70,140,210,280,350,420,490,560,650,730,1600,1810,1930,2030,2100]:
    seek(t);frames.append(frame(area));times.append(800 if t==730 else 70)
  gif('logo.gif',frames,times)
  normal=v
  v=b.new_page(viewport=dict(width=1360,height=820),device_scale_factor=2)
  page('goal')
  v.locator('#model').click()
  picker=v.locator('#picker')
  picker.screenshot(path=out/'effort.png')
  v.locator('[data-model-picker-view-toggle]').click()
  picker.screenshot(path=out/'models.png')
  v.close()
  v=normal
  v.keyboard.press('Escape')
  v.locator('#meter').hover();v.wait_for_timeout(240)
  v.screenshot(path=out/'quota.png',clip=clip(0,646,281,174))
  v.goto((root/'按钮对照.html').as_uri())
  v.wait_for_selector('figure button')
  grid=v.locator('.grid');grid.screenshot(path=out/'buttons.png')
  button=grid.locator('button').first;r=button.bounding_box()
  area=clip(r['x']+r['width']/2-75,r['y']+r['height']/2-62,150,124)
  frames=[frame(area)];times=[650]
  button.click()
  for t in range(0,620,40):
   seek(t);frames.append(frame(area));times.append(40)
  gif('click.gif',frames,times)
  names='home pages calendar plugins explore folder images branch film cube map clock agent sites more compose search filter'.split()
  icons=['icon-'+n for n in names]+['project-closed','icon-folder-open']
  labels='主页 资料 任务 自定义 探索 项目 图像 审查 影片 模型 地图 历史 助手 站点 更多 新聊天 搜索 筛选 收起 展开'.split()
  v.set_viewport_size(dict(width=610,height=404))
  v.evaluate('''items=>{
    const atlas=document.createElement('div');
    atlas.id='atlas';
    atlas.style.cssText='position:fixed;inset:0;display:grid;grid-template-columns:repeat(5,1fr);background:linear-gradient(125deg,#303142,#192e34);font:14px Microsoft YaHei;color:white';
    atlas.innerHTML=items.map(([icon,label])=>`<div style="display:grid;place-items:center;align-content:center;gap:10px"><img width="26" height="26" src="art/${icon}.svg">${label}</div>`).join('');
    document.body.replaceChildren(atlas);
    return Promise.all([...atlas.querySelectorAll('img')].map(i=>i.decode()));
  }''',list(zip(icons,labels)))
  v.locator('#atlas').screenshot(path=out/'sidebar-icons.png')
 finally:b.close()
