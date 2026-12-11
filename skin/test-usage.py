from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page();p.set_default_timeout(3000)
  p.goto((root/'交互预览.html').as_uri())
  p.evaluate("""()=>{
   document.documentElement.lang='zh-CN';
   let nav=document.createElement('nav');nav.dataset.appNavigationRail='';
   nav.innerHTML='<button id="usageTest" aria-label="用量" aria-expanded="true">额度</button>';
   document.body.append(nav)
  }""")
  # First frame of a fresh, already localized menu.
  assert p.evaluate("""()=>new Promise(resolve=>{
   const card=document.createElement('div');card.id='coldUsage';card.role='menu';
   card.innerHTML='<div>额度来源：你的 Pro 套餐</div><div data-menu-row-content><span>每周限额</span><span><span>剩余 68%</span></span></div><div data-menu-row-content><span>额度</span><span>额度：0</span></div><div data-menu-row-content><span>管理用量</span></div>';
   usageTest.setAttribute('aria-controls',card.id);document.body.append(card);
   requestAnimationFrame(()=>{
    resolve([card.querySelectorAll('[data-jn-resource]').length,
      card.querySelector('[data-jn-life]')?.style.getPropertyValue('--jn-life')]);
    card.remove();usageTest.removeAttribute('aria-controls');
   });
  })""")==[2,'68%']
  p.wait_for_timeout(80)
  p.evaluate("""()=>{
   let card=document.createElement('div');card.id='usageCard';card.role='menu';
   card.innerHTML='<div>Usage source: Your Pro plan</div><div><span>Weekly limit</span><span id="remaining">70% left</span></div><div><span>Credits</span><span>0 credits</span></div>';
   document.body.append(card)
  }""")
  # A portal can mount before its trigger and menu are linked. No second click.
  p.evaluate("document.querySelector('#usageCard').setAttribute('aria-labelledby','usageTest')")
  assert p.evaluate("!!document.querySelector('[data-jn-life]')"),'missed late menu link'
  p.evaluate("""()=>{usageTest.setAttribute('aria-expanded','false');usageCard.removeAttribute('aria-labelledby')}""")
  p.evaluate("usageTest.setAttribute('aria-expanded','true')")
  p.evaluate("usageTest.setAttribute('aria-controls','usageCard')")
  assert p.evaluate("!!document.querySelector('[data-jn-life]')"),'missed late controls'
  assert '当前套餐 · Pro' in p.locator('#usageCard').text_content()
  assert p.locator('[data-jn-resource]').count()==2
  p.evaluate("""()=>{const tip=document.createElement('div');tip.role='tooltip';
   tip.id='usageHint';tip.innerHTML='<span>Resets in 4d 23h</span>';document.body.append(tip)}""")
  tip=p.locator('#usageHint')
  assert tip.text_content()=='4 天 23 小时后重置'
  tip.evaluate("e=>e.firstChild.firstChild.data='Resets in 45m'")
  assert tip.text_content()=='45 分钟后重置'
  tip.evaluate("e=>e.textContent='Credits let you keep working after you reach a plan limit.'")
  assert tip.text_content()=='套餐额度用完后，可以用额外点数继续使用。'
  assert p.locator('[data-jn-life]').evaluate("e=>getComputedStyle(e,'::before').content")=='none'
  for pct in [70,28,20.1,20,12,0,100,12.5]:
   p.evaluate("v=>document.querySelector('#remaining').firstChild.data=v+'% left'",pct)
   assert p.locator('#remaining').text_content()==f'剩余 {pct}%'
   assert p.locator('[data-jn-life]').evaluate("e=>e.style.getPropertyValue('--jn-life')")==str(pct)+'%'
   assert p.locator('[data-jn-life]').get_attribute('data-jn-life')==('low' if pct<=20 else 'normal')
   fill=p.locator('[data-jn-life]').evaluate("e=>getComputedStyle(e,'::after').backgroundImage")
   assert ('rgb(247, 108, 97)' if pct<=20 else 'rgb(135, 253, 152)') in fill,fill
  p.evaluate("document.querySelector('#remaining').textContent='Unavailable'")
  assert not p.locator('[data-jn-life]').count()
  # Real first-open payload, followed by a wording change on the same nodes.
  p.evaluate("""()=>{usageCard.innerHTML='<div>额度来源：你的 Pro 套餐</div><div data-menu-row-content><span>每周限额</span><span><span>剩余 68%</span></span></div><div data-menu-row-content><span>额度</span><span>额度：0</span></div><div data-menu-row-content><span>管理用量</span></div>'}""")
  assert p.locator('#usageCard').text_content()=='当前套餐 · Pro每周额度剩余 68%额外点数0 点管理用量'
  assert p.locator('[data-jn-resource=energy]').count()==1
  assert p.locator('[data-jn-resource=crystal]').count()==1
  assert p.locator('[data-jn-life]').evaluate("e=>e.style.getPropertyValue('--jn-life')")=='68%'
  p.evaluate("""()=>{const row=usageCard.querySelector('[data-menu-row-content]');
    row.firstChild.textContent='本周期';row.lastChild.textContent='剩余 31.5％'}""")
  assert p.locator('[data-jn-resource=energy]').count()==1
  assert p.locator('[data-jn-life]').evaluate("e=>e.style.getPropertyValue('--jn-life')")=='31.5%'
  print('PASS delayed popup, labels, refresh, low, zero, full, decimal and unavailable')
 finally:b.close()
