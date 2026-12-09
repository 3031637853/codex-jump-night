from pathlib import Path
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page();v.set_default_timeout(3000)
  v.goto((root/'交互预览.html').as_uri())
  article=v.locator('article').first
  article.evaluate("""e=>{e.className='MarkdownRoot-test';e.style.width='235px';
    e.innerHTML='<h1>照片整理</h1><h2>没有拍摄日期的照片怎么处理</h2><h3>按文件名排序</h3><h4 class="sr-only">隐藏标题</h4>'}""")
  rows=article.evaluate("""e=>[...e.children].map(h=>{let s=getComputedStyle(h);return [s.backgroundImage.startsWith('url'),s.color,parseFloat(s.paddingLeft),h.scrollWidth<=h.clientWidth+1]})""")
  assert all(icon and pad>0 and fits for icon,color,pad,fits in rows[:3]),rows
  assert [r[1] for r in rows[:3]]==['rgb(255, 240, 206)','rgb(154, 232, 206)','rgb(255, 186, 212)'],rows
  assert article.evaluate("""e=>new Set([...e.querySelectorAll('h1,h2,h3')].map(
    h=>getComputedStyle(h).backgroundImage)).size===3""")
  assert not rows[3][0]
  v.emulate_media(media='print')
  assert article.locator('h2').evaluate("e=>getComputedStyle(e).backgroundImage")=='none'
  print('Markdown heading levels, wrapping and print OK')
 finally:b.close()
