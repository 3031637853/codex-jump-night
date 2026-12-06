from pathlib import Path
from io import BytesIO
from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  for mode in ['goal','queue']:
   v=b.new_page(viewport=dict(width=1360,height=820))
   v.goto((root/'交互预览.html').as_uri()+'#'+mode)
   v.wait_for_selector('[data-jn-logo]')
   for width in [1360,420,1360]:
    v.set_viewport_size(dict(width=width,height=820));v.wait_for_timeout(250)
    def check():
     result=v.evaluate("""()=>{let q=s=>document.querySelector(s),rail=q('[data-composer-rail]'),r=rail.getBoundingClientRect(),m=q('[data-jn-mark]'),edge=m.getBoundingClientRect().top+parseFloat(getComputedStyle(m).getPropertyValue('--lift')),l=q('[data-jn-logo]').getBoundingClientRect();return [!!rail.closest('[data-jn-side-rail]'),r.right<l.left,r.bottom-edge,[...rail.querySelectorAll('button'),q('[data-jn-logo]'),q('textarea')].every(e=>{let a=e.getBoundingClientRect();return e.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2))})]}""")
     print(mode,width,result)
     assert result[3] and (result[:2]==[True,True] and abs(result[2]-9)<1 if width>500 else not result[0] and result[2]<0)
    check()
    if width>500:
     # Contrast behind the rail must not change pixels at its join with the rim.
     rail=v.locator('[data-composer-rail]').first
     box=rail.bounding_box()
     clip=dict(x=round(box['x']+20),y=round(box['y']+box['height']-13),width=140,height=5)
     pixels=[]
     try:
      for color in ['black','white']:
       rail.evaluate("e=>e.parentElement.dataset.jnTestBackdrop='1'")
       style=v.add_style_tag(content='[data-jn-test-backdrop]{background:'+color+'!important}')
       pixels.append(Image.open(BytesIO(v.screenshot(clip=clip))).convert('RGB'))
       style.evaluate('e=>e.remove()')
     finally:rail.evaluate('e=>delete e.parentElement.dataset.jnTestBackdrop')
     assert ImageChops.difference(*pixels).getbbox() is None, 'Transcript visible through composer seam'
    if mode=='goal':
     button=v.locator('[aria-label="展开目标"]')
     button.click(timeout=2000);check();button.click(timeout=2000)
   if mode=='queue':
    v.locator('footer').evaluate("e=>e.style.width='448px'")
    v.wait_for_timeout(250);check()
    f=v.locator('footer').bounding_box()
    v.screenshot(path=root/'docs/queue.png',clip=dict(x=f['x']-6,y=f['y']-9,width=460,height=f['height']+9))
    v.get_by_label('编辑消息').first.click(timeout=2000)
    edit=v.locator('[contenteditable=true]')
    edit.fill('如果文件重名了就先跳过，最后再把这些文件单独列出来。')
    edit.press('Enter');check()
    v.get_by_label('移除消息').last.click(timeout=2000);check()
    v.evaluate('''()=>{let list=document.querySelector('.vertical-scroll-fade-mask');
      for(let i=0;i<12;i++)list.append(list.firstElementChild.cloneNode(true));
      let rail=document.querySelector('[data-composer-rail]');
      rail.insertAdjacentHTML('beforeend','<div data-composer-rail-item="present" style="height:34px"><button>进行中的目标</button></div>');
      list.scrollTop=list.scrollHeight}''')
    assert v.locator('.vertical-scroll-fade-mask').evaluate('e=>e.scrollTop>0')
    assert v.evaluate('''()=>[document.querySelector('.vertical-scroll-fade-mask').lastElementChild.querySelector('button'),document.querySelector('[data-composer-rail-item]:last-child button'),document.querySelector('[data-jn-logo]'),document.querySelector('textarea')].every(e=>{let r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})''')
   v.close()
 finally:b.close()
