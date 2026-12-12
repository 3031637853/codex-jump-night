from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page()
  p.goto((root/'交互预览.html').as_uri())
  p.evaluate("""()=>{
   const box=document.createElement('div');
   box.style='position:fixed;z-index:999999;top:0;left:0;background:#1f2d3b;padding:30px;width:640px;box-sizing:border-box';
   box.id='sample';
   box.innerHTML='<div class="[--viewer-control-height:3rem]" style="border-radius:99px;height:48px;background:#333"><div style="display:flex;align-items:center;height:100%;gap:10px;padding:0 16px"><svg width="15" height="15" fill="none" stroke="#cee3ee"><circle cx="6" cy="6" r="4.7"/><path d="M10 10l4 4"/></svg><div style="flex:1"><input data-browser-sidebar-address-input style="width:100%;height:44px;color:white;background:transparent;border:0" placeholder="搜索文件或输入 URL"></div></div></div><section data-settings-panel><label style="display:flex;border-radius:12px"><input type="search"></label><textarea></textarea><input type="checkbox"><input aria-invalid="true"></section>';
   document.body.append(box)
  }""")
  a=p.locator('#sample [data-browser-sidebar-address-input]')
  a.focus()
  assert a.evaluate("e=>getComputedStyle(e).outlineStyle")=='none'
  ring=p.locator('[data-jn-field-ring]')
  assert ring.get_attribute('data-jn-field-ring')=='address'
  assert ring.evaluate("e=>getComputedStyle(e).outlineWidth")=='2px'
  if len(sys.argv)>1:p.screenshot(path=sys.argv[1],clip=dict(x=0,y=0,width=640,height=78))
  p.keyboard.press('Tab')
  assert ring.evaluate("e=>e.tagName")=='LABEL'
  assert ring.evaluate("e=>getComputedStyle(e).borderRadius")=='12px'
  p.keyboard.press('Tab')
  assert ring.evaluate("e=>e.tagName")=='TEXTAREA'
  for selector in ('[type=checkbox]','[aria-invalid]'):
   p.locator('#sample '+selector).focus()
   assert not ring.count()
  p.evaluate("""()=>{
    const row=document.createElement('div');
    row.setAttribute('data-app-action-sidebar-thread-row','');
    row.style='width:170px;border-radius:10px;padding:3px 8px';
    row.innerHTML='<div><input style="width:100%" value="管理端"></div>';
    document.querySelector('#sample').append(row)
  }""")
  title=p.locator('#sample [data-app-action-sidebar-thread-row] input')
  title.focus()
  assert title.get_attribute('data-jn-field-ring')=='rename'
  assert p.locator('[data-jn-renaming]').count()==1
  assert title.evaluate("e=>getComputedStyle(e).paddingInlineStart==='9px' && e.offsetWidth<=e.parentNode.clientWidth")
  title.fill('管理端项目进度及界面修改记录'*4)
  assert title.evaluate('e=>e.scrollWidth>e.clientWidth&&e.parentNode.scrollWidth===e.parentNode.clientWidth')
  a.focus()
  assert title.get_attribute('data-jn-field-ring') is None
  assert p.locator('[data-jn-renaming]').count()==0
  p.emulate_media(forced_colors='active')
  a.focus()
  assert ring.evaluate("e=>getComputedStyle(e).outlineColor")!='rgb(151, 228, 207)'
  print('PASS address, keyboard, settings, standalone, checkbox, invalid, forced colors')
 finally:b.close()
