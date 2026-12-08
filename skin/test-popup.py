from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as w:
 b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--mute-audio'])
 try:
  p=b.new_page();p.set_default_timeout(3500)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.add_init_script("""window.logMotion=[];const animate=Element.prototype.animate;
  Element.prototype.animate=function(f,o){if(o?.id==='jn-popup')logMotion.push([o.duration,f[0]]);return animate.apply(this,arguments)}""")
  p.goto((root/'交互预览.html').as_uri())
  logo=p.locator('[data-jn-logo]').first
  logo.click(button='right')
  assert p.evaluate('logMotion.at(-1)[0]')==155
  p.keyboard.press('Escape')
  p.evaluate("""()=>{window.m=document.createElement('div');m.popover='manual';m.innerHTML='<div role="menu"><button>test</button></div>';document.body.append(m);m.showPopover()}""")
  p.wait_for_timeout(180)
  assert p.evaluate('logMotion.map(x=>x[0])')==[155,130]
  assert p.evaluate("!('scale' in logMotion.at(-1)[1])")
  p.evaluate('m.hidePopover()');p.wait_for_timeout(50);p.evaluate('m.showPopover()');p.wait_for_timeout(180)
  assert p.evaluate('logMotion.length')==3
  # A zero-size popover hosts a fixed card. Scaling the host moves the card.
  p.evaluate("""()=>{
    m.remove();window.host=document.createElement('div');host.popover='manual';
    host.style.cssText='position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;width:0;height:0;overflow:visible';
    host.innerHTML='<div style="position:fixed;left:340px;top:180px;width:160px;height:60px">preview</div>';
    document.body.append(host);host.showPopover()
  }""")
  assert p.evaluate("""async()=>{
    for(let i=0;i<12;i++){
      await new Promise(requestAnimationFrame);
      const r=host.firstChild.getBoundingClientRect();
      if(r.x!==340||r.y!==180||host.getAnimations().some(a=>a.id==='jn-popup'))return false;
    }
    host.remove();return logMotion.length===3
  }""")
  p.evaluate("""()=>{m.remove();const t=document.createElement('div');t.role='tooltip';t.textContent='tip';document.body.append(t)}""")
  p.wait_for_function('logMotion.at(-1)[0]===95')
  p.emulate_media(reduced_motion='reduce')
  logo.click(button='right')
  assert p.evaluate('logMotion.length')==4
  assert not errors,errors
  print('PASS audio, nested menu, reopen, tooltip, reduced motion')
 finally:b.close()
