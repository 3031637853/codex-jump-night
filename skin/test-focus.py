from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page()
  v.goto((Path.cwd()/'交互预览.html').as_uri())
  t=v.locator('footer textarea')
  e=v.locator('[data-jn-mark]')
  def state():
   return e.evaluate("""e=>{let s=getComputedStyle(e,'::after');return [+s.opacity,s.animationName,s.backgroundPosition,getComputedStyle(e).transitionDuration]}""")
  v.wait_for_timeout(900)
  a=state();t.focus();v.wait_for_timeout(220);m=state();v.wait_for_timeout(520);z=state();v.wait_for_timeout(400);k=state()
  t.blur();v.wait_for_timeout(280);n=state();v.wait_for_timeout(680);f=state()
  print(a,m,z,k,n,f)
  assert a[0]<m[0]<z[0] and f[0]<n[0]<z[0] and a[2]==z[2]==k[2] and all(x[1]=='none' for x in (a,m,z,k,n,f))
  v.emulate_media(reduced_motion='reduce')
  assert e.evaluate("e=>getComputedStyle(e,'::after').animationName==='none'")
 finally:b.close()
