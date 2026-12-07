"""Render the sent-message edit form using the desktop client's structure."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
    try:
        p=b.new_page(viewport={'width':800,'height':400},device_scale_factor=1.5)
        p.goto((root/'交互预览.html').as_uri())
        p.evaluate("""()=>{
          const sample=document.createElement('section');
          sample.id='edit-sample';
          sample.style='position:fixed;inset:0 0 auto;display:block;width:100%;height:auto;max-height:none;box-sizing:border-box;z-index:2147483645;padding:22px;background:#202b38 url(art/sky.svg) center/cover;font:14px Microsoft YaHei';
          sample.innerHTML='<div data-turn-key="sample"><form style="width:100%" class="relative flex w-full flex-col rounded-3xl"><div class="relative z-10 flex min-h-0 flex-1 flex-col"><div class="mb-2 flex-grow overflow-y-auto px-3 pt-3" style="margin-bottom:8px" data-codex-escape-boundary><div class="ProseMirror" style="outline:none" role="textbox" contenteditable="true">把安装说明里的截图也换成新版吧。</div></div><div class="flex justify-end gap-1.5 px-3 pb-3"><button type="button">取消</button><button type="submit">发送</button></div></div></form></div>';
          document.body.append(sample);
          sample.querySelector('form').onsubmit=e=>e.preventDefault();
        }""")
        area=p.locator('#edit-sample')
        editor=area.get_by_role('textbox')
        editor.focus()
        for width in (800,360):
            p.set_viewport_size({'width':width,'height':400})
            assert area.locator('form').evaluate("n=>getComputedStyle(n).backgroundImage.includes('gradient')")
            assert area.locator('[type=submit]').evaluate("n=>getComputedStyle(n,'::before').maskImage.includes('svg')")
            assert area.evaluate('n=>n.scrollWidth<=n.clientWidth')
            if width==800 and len(sys.argv)>1:area.screenshot(path=sys.argv[1])
        editor.click(button='right')
        p.locator('[data-jn-edit]').wait_for(timeout=3000)
        p.keyboard.press('Escape')
        assert editor.inner_text()=='把安装说明里的截图也换成新版吧。'
        print('PASS sent-message edit layout, narrow width and context menu')
    finally:
        b.close()
