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
  # Both row types use an inline input. Check computed colours while the
  # shared focus rule is active, including selection and the text caret.
  p.evaluate("""()=>{
    const sidebar=document.querySelector('[data-sidebar-navigation-root]');
    for(const [kind,width,name] of [['project',311,'AI角色建模'],['thread',170,'管理端']]){
      const row=document.createElement('div');
      row.setAttribute('data-app-action-sidebar-'+kind+'-row','');
      row.style='width:'+width+'px;max-width:100%;border-radius:10px;padding:3px 8px';
      row.innerHTML='<div data-interactive-row-button><input type="text" dir="auto" class="no-drag w-full bg-transparent" style="width:100%;height:26px;border:none" value="'+name+'"></div>';
      sidebar.prepend(row);
    }
  }""")
  mmj=['rgb(29, 48, 57)','rgb(150, 221, 202)','rgb(240, 250, 249)','rgb(172, 255, 228)','rgb(66, 105, 96)']
  night=['rgb(32, 31, 51)','rgb(203, 190, 254)','rgb(244, 239, 255)','rgb(228, 219, 255)','rgb(87, 77, 128)']
  for band,palette in [('mmj',mmj),('n25',night),('mmj',mmj)]:
   if p.locator('html').get_attribute('data-jn-band')!=band:
    p.locator('[data-jn-logo]').first.dispatch_event('contextmenu')
    p.locator('.jn-design').click()
    p.locator('button.jn-tear').click()
    p.locator('html[data-jn-band="'+band+'"]').wait_for(state='attached')
    p.wait_for_function("()=>!document.querySelector('.jn-pass').getAnimations({subtree:true}).length")
    p.keyboard.press('Escape')
    p.locator('[data-jn-design]').wait_for(state='detached')
   for kind in ('project','thread'):
    title=p.locator('[data-app-action-sidebar-'+kind+'-row] input')
    title.focus()
    assert title.get_attribute('data-jn-field-ring')=='rename'
    assert p.locator('[data-jn-renaming]').count()==1
    assert title.evaluate("e=>getComputedStyle(e).paddingInlineStart==='9px' && e.offsetWidth<=e.parentNode.clientWidth")
    colors=title.evaluate("""e=>{
      const s=getComputedStyle(e);
      return [s.backgroundColor,s.outlineColor,s.color,s.caretColor,getComputedStyle(e,'::selection').backgroundColor]
    }""")
    assert colors==palette,(band,kind,colors)
    title.fill('管理端项目进度及界面修改记录'*4)
    assert title.evaluate('e=>e.scrollWidth>e.clientWidth&&e.parentNode.scrollWidth===e.parentNode.clientWidth')
    a.focus()
    assert title.get_attribute('data-jn-field-ring') is None
    assert p.locator('[data-jn-renaming]').count()==0
  p.emulate_media(forced_colors='active')
  a.focus()
  assert ring.evaluate("e=>getComputedStyle(e).outlineColor")!='rgb(151, 228, 207)'
  print('PASS address, keyboard, settings, standalone, checkbox, invalid, project/thread rename in both bands, forced colors')
 finally:b.close()
