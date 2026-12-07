"""Test right-click editing without touching the system clipboard."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    try:
        p=b.new_page(viewport={'width':900,'height':660})
        p.set_default_timeout(3500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.goto((root/'交互预览.html').as_uri())
        p.evaluate("""()=>{
          document.documentElement.lang='zh-CN';
          const div=document.createElement('div');
          div.style='position:fixed;left:50px;top:50px;width:440px;background:black;z-index:2147483646';
          div.innerHTML='<div contenteditable="true" id="edit">abc</div><p data-history-message-id="test" id="msg">hello world</p>';
          document.body.append(div);
          window.actions=[];
          const exec=document.execCommand.bind(document);
          document.execCommand=(name,...args)=>{
            if(['copy','cut'].includes(name)){actions.push([name,String(getSelection())]);return true}
            return exec(name,...args)
          };
          Object.defineProperty(navigator,'clipboard',{value:{
           readText:async()=>'xyz',
           read:async()=>[{types:['image/png'],getType:async()=>new Blob(['test'],{type:'image/png'})}]
          }});
          edit.addEventListener('paste',e=>{
           let f=e.clipboardData.files[0];
           if(f){actions.push(['paste',f.type]);e.preventDefault()}
          });
          edit.addEventListener('contextmenu',e=>{e.preventDefault();actions.push('native')});
        }""")
        edit=p.locator('#edit')
        msg=p.locator('#msg')
        menu=p.locator('[data-jn-edit]')
        def choose(label):
            menu.get_by_title(label,exact=True).click()
        edit.click()
        edit.press('End')
        edit.press('Shift+F10')
        if not menu.count():edit.click(button='right')
        choose('粘贴为纯文本')
        p.wait_for_function("edit.textContent.includes('xyz')")
        edit.click(button='right')
        choose('撤销')
        assert edit.inner_text()=='abc'
        edit.click(button='right')
        choose('重做')
        assert 'xyz' in edit.inner_text()
        edit.click(button='right')
        choose('粘贴')
        p.wait_for_function('actions.length===1')
        edit.select_text()
        edit.click(button='right',position={'x':8,'y':8})
        choose('剪切')
        msg.click(button='right')
        choose('选中本条消息')
        assert p.evaluate('String(getSelection())')=='hello world'
        msg.click(button='right',position={'x':7,'y':8})
        choose('复制')
        edit.click(button='right',modifiers=['Shift'])
        assert not menu.count()
        assert p.evaluate('actions')==[['paste','image/png'],['cut','abcxyz'],['copy','hello world'],'native'],p.evaluate('actions')
        p.evaluate("""()=>{
          const main=document.createElement('main');
          main.dataset.appShellMainSurface='';
          main.style='position:fixed;left:40px;top:200px;width:350px;height:160px;z-index:2147483646';
          main.innerHTML='<div data-code-block><div>Text</div><div data-code-block-source style="padding:0 20px 12px"><code>Example</code></div></div>';
          main.id='blank-test';document.body.append(main)
        }""")
        blank=p.locator('#blank-test')
        assert blank.locator('code').evaluate('n=>getComputedStyle(n.parentElement).padding')=='12px 20px'
        edit.focus()
        blank.click(button='right',position={'x':15,'y':135})
        choose('全选')
        assert p.evaluate("getSelection().containsNode(document.querySelector('#blank-test code'),true)")
        assert not menu.count()
        p.evaluate("""()=>{
          window.escaped=0;
          document.addEventListener('keydown',e=>{if(e.key==='Escape')escaped++},true);
          const host=document.querySelector('#blank-test');
          host.style.height='350px';
          host.innerHTML='<button id="newchat">New chat</button><button id="dots">...</button><button id="special">Special</button><form class="rounded-3xl"><div><div data-codex-escape-boundary><div contenteditable="true">draft</div></div><div><button type="button">Cancel</button><button type="submit">Send</button></div></div></form>';
          special.oncontextmenu=e=>{e.preventDefault();window.specialHandled=true};
        }""")
        for q in ['#newchat','#dots','#blank-test [contenteditable]']:
            p.locator(q).click(button='right')
            menu.wait_for()
            p.keyboard.press('Escape')
            assert not menu.count()
        assert p.evaluate('escaped')==0
        p.locator('#special').click(button='right')
        assert p.evaluate('window.specialHandled') and not menu.count()
        assert p.locator('#blank-test form').evaluate("n=>getComputedStyle(n).backgroundImage.includes('gradient')")
        assert p.locator('#blank-test button[type=submit]').evaluate("n=>getComputedStyle(n).backgroundColor")=='rgb(156, 229, 207)'
        assert not errors,errors
        print('PASS text insertion, undo/redo, image paste event, selection, copy/cut routing, Shift bypass')
    finally:
        b.close()
