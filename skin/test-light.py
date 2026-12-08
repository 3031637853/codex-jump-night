from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page(viewport=dict(width=1360,height=820));p.set_default_timeout(4000)
  p.goto((root/'交互预览.html').as_uri()+'#home')
  p.wait_for_function("document.getAnimations().some(a=>a.animationName==='jn-key-light')")
  times=p.evaluate("""async()=>{const a=document.getAnimations().find(a=>a.animationName==='jn-key-light');
   window.beam=a;let times=[];
   for(let i=0;i<15;i++){document.dispatchEvent(new Event('input'));await new Promise(requestAnimationFrame);times.push(a.currentTime)}
   return times}""")
  assert len(set(times))>=10,times
  logo=p.locator('[data-jn-logo]').first;logo.click(button='right')
  toggle=p.get_by_role('button',name='背景动画',exact=True);toggle.click()
  p.wait_for_timeout(120);assert p.evaluate("beam.playState==='paused'")
  t=p.evaluate('beam.currentTime');p.wait_for_timeout(170);assert p.evaluate('beam.currentTime')==t
  toggle.click();p.wait_for_timeout(100);assert p.evaluate("beam.playState==='running' && beam.currentTime>"+str(t))
  assert p.evaluate("""()=>{const k=beam.effect.getKeyframes();return k[0].transform===k.at(-1).transform&&k[0].opacity===k.at(-1).opacity}""")
  print('PASS continuous input, freeze, resume, matching loop endpoints',len(set(times)))
 finally:b.close()
