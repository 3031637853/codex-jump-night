"""Exercise the sidebar adapter with harmless fixture actions in an isolated browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    try:
        p=b.new_page(viewport={'width':800,'height':600})
        p.set_default_timeout(3000)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.add_init_script("""window.moves=[];const animate=Element.prototype.animate;
        Element.prototype.animate=function(f,o){if(o?.id==='jn-popup'&&f[0].translate)moves.push(f[0].translate);return animate.apply(this,arguments)}""")
        p.goto((root/'交互预览.html').as_uri())
        p.evaluate("""()=>{
          const row=document.createElement('button');row.id='sample';row.textContent='Example';
          row.dataset.appActionSidebarThreadRow='';row.dataset.appActionSidebarThreadId='abc';
          row.style='position:fixed;bottom:2px;right:2px;z-index:2147483647';
          document.body.append(row);window.log=[];window.unsupported=false;
          const top={stateNode:{},memoizedProps:{value:{formatMessage:m=>m.id}}};top.stateNode.current=top;
          row.__reactFiber$test={return:top,memoizedProps:{preserveBrowserContextMenu:true,
            getItems:async()=>unsupported?[{nativeRole:'paste'}]:[
              {message:{id:'Group'},submenu:[{label:'Example action',onSelect:()=>log.push('action')}]},
              {type:'separator'},{label:'Disabled',enabled:false,onSelect:()=>log.push('bad')}]}};
          row.oncontextmenu=e=>{e.preventDefault();log.push('native')};
        }""")
        row=p.locator('#sample')
        menu=p.locator('[data-jn-context]')
        row.click(button='right')
        rect=menu.bounding_box()
        assert rect['x']+rect['width']<=800 and rect['y']+rect['height']<=600
        assert menu.get_by_text('Disabled').is_disabled()
        p.keyboard.press('ArrowRight')
        p.keyboard.press('ArrowLeft')
        assert p.evaluate('moves')==['4px 0','-4px 0']
        p.keyboard.press('ArrowRight')
        menu.get_by_text('Example action').click()
        assert not menu.count()
        row.click(button='right')
        menu.wait_for()
        p.keyboard.press('Escape')
        assert not menu.count()
        row.click(button='right',modifiers=['Shift'])
        row.click(button='right')
        menu.locator('button').last.click()
        p.evaluate('window.unsupported=true')
        row.click(button='right')
        p.wait_for_function('log.length===4')
        assert p.evaluate('log')==['action','native','native','native']
        assert not errors,errors
        print('Menu actions, submenu, placement, disabled state, Escape and native fallback passed.')
    finally:
        b.close()
