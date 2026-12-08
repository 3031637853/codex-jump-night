"""Detached image viewer regression, based on the Windows client 26.1201.5006."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page(viewport=dict(width=1168,height=903))
  p.set_default_timeout(3500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((root/'交互预览.html').as_uri())
  p.evaluate("""()=>{
   const d=document.createElement('div');d.className='codex-dialog';
   d.style='position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;background:#151925';
   d.innerHTML='<header data-viewer-density="surface"><div data-viewer-header-item><button aria-label="下载"><svg></svg></button></div></header><canvas style="flex:1;min-height:0"></canvas><div data-image-preview-toolbar style="margin:16px auto"><div><button data-viewer-toolbar-drag-handle>⠿</button><button aria-label="擦除"><svg></svg></button></div></div><div data-image-preview-composer style="padding:0 24px 24px;pointer-events:none"><div data-codex-composer-root style="max-width:736px;margin:auto;pointer-events:auto"><div style="position:relative"></div></div></div>';
   const c=document.querySelector('[class*="ComposerLayoutRoot-"]').cloneNode(true);
   c.querySelector('#dictate').dataset.dictationButton='idle';
   d.querySelector('[data-codex-composer-root]>div').append(c);
   document.body.append(d)
  }""")
  d=p.locator('.codex-dialog').last
  logo=d.locator('[data-jn-logo]')
  bar=d.locator('[data-image-preview-toolbar]')
  for width,height in [(1168,903),(740,600),(390,680)]:
   p.set_viewport_size(dict(width=width,height=height));logo.wait_for();p.wait_for_timeout(100)
   r=logo.bounding_box();m=d.locator('[data-jn-mark]').bounding_box();t=bar.bounding_box()
   assert t['y']+t['height']<=m['y']<=r['y'] and r['x']+r['width']<m['x']+m['width'],(t,m,r)
   assert abs(m['x']+m['width']/2-width/2)<1
   assert d.locator('canvas').evaluate("e=>getComputedStyle(e).filter==='none'")
   assert d.locator('[data-dictation-button]').evaluate("e=>getComputedStyle(e).backgroundImage.includes('svg')")
   for label in ['发送','停止','加入队列']:
    assert d.locator('.send').evaluate("""(e,label)=>{e.ariaLabel=label;return getComputedStyle(e).backgroundImage.includes('svg')}""",label)
   logo.click(button='right')
   assert d.locator('[data-jn-audio]:popover-open').count()
   p.keyboard.press('Escape')
  logo.click()
  assert d.locator('[data-jn-sticker]').count()
  d.evaluate('e=>e.remove()')
  assert p.locator('main [data-jn-logo]').first.is_visible()
  assert not errors,errors
  print('PASS detached viewer, toolbar clearance, centered composer, actions, logo menu and sticker')
 finally:b.close()
