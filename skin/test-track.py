from pathlib import Path
import json
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page(viewport=dict(width=1360,height=820));p.set_default_timeout(3800)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  url=(root/'交互预览.html').as_uri()+'#home'
  p.goto(url)
  p.locator('[data-jn-album]').wait_for()
  p.evaluate("""()=>{let b=document.createElement('button');b.ariaLabel='新聊天';document.body.append(b);b.click()}""")
  p.locator('[data-jn-sticker=cheer]').wait_for()
  cast=[]
  other={n for path in (root/'themes').glob('*/theme.json') for n in json.loads(path.read_text(encoding='utf8')).get('defaultPool',[])}
  expected=[x.stem.split('-',1)[1] for x in sorted((root/'art/stickers').glob('[0-9][0-9]-*.png')) if x.name not in other]
  assert len(expected)==20
  for i in range(len(expected)+1):
   p.locator('[data-jn-logo]' if i%2 else '[data-jn-album]').first.click()
   cast.append(p.locator('[data-jn-sticker]').get_attribute('data-jn-sticker'))
  assert cast==expected+expected[:1],cast
  p.evaluate("""()=>{let l=document.createElement('div');l.dataset.threadUserMessageNavigationRailList='true';
  l.style='position:fixed;left:45px;top:90px;z-index:500';
  l.innerHTML='<button data-thread-user-message-navigation-item-id="1" aria-current="true"><span class="Marker-test"></span></button>';
  document.body.append(l);l.firstChild.onclick=()=>l.querySelector('span').dataset.bookmarked=''}""")
  n=p.locator('[data-thread-user-message-navigation-item-id]')
  p.mouse.move(0,0)
  assert n.evaluate("e=>getComputedStyle(e,'::after').width")=='15px'
  assert 'svg' in n.evaluate("e=>getComputedStyle(e,'::after').backgroundImage")
  # Several visible messages can be current, including across virtual groups.
  assert n.evaluate("""async e=>{
    const list=e.parentElement,a=document.createElement('div'),b=document.createElement('div');
    a.append(e.cloneNode(true),e.cloneNode(true));b.append(e.cloneNode(true));list.append(a,b);
    const lit=()=>Array.from(list.querySelectorAll('button')).filter(x=>getComputedStyle(x,'::after').backgroundImage!=='none');
    await Promise.resolve();const first=lit().length===1&&lit()[0]===e;
    e.removeAttribute('aria-current');
    await Promise.resolve();const second=lit().length===1&&lit()[0]===a.firstChild;
    e.setAttribute('aria-current','true');a.remove();b.remove();return first&&second
  }""")
  p.mouse.move(0,0)
  progress="e=>getComputedStyle(e.firstChild).getPropertyValue('--marker-progress')"
  assert 'max(' in n.evaluate(progress)
  assert 'gradient' in n.evaluate("e=>getComputedStyle(e.firstChild,'::before').backgroundImage")
  n.evaluate("e=>e.parentElement.setAttribute('data-scrubbing','')")
  assert not n.evaluate(progress)
  n.evaluate("e=>e.parentElement.removeAttribute('data-scrubbing')")
  n.evaluate('e=>e.click()')
  p.locator('[data-jn-sticker=save]').wait_for()
  p.add_init_script('Date=class extends Date{constructor(...a){super(...(a.length?a:[2026,3,14]))}}')
  p.reload();assert 'MINORI' in p.locator('.jn-stub').inner_text()
  assert not errors,errors
  print('PASS new chat, shared album/logo rotation, bookmark, native handler and birthday')
 finally:b.close()
