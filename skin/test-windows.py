from pathlib import Path
import socket, subprocess, tempfile
from playwright.sync_api import sync_playwright
p=Path(__file__).resolve().parent
with socket.socket() as s:
 s.bind(('127.0.0.1',0));port=str(s.getsockname()[1])
# Substitute a local fixture origin only in the test copy. Keep both production guards intact.
src=(p/'watch.mjs').read_text(encoding='utf-8-sig')
src=src.replace(r'app:\/\/(?:-|codex)\/',r'file:\/\/\/').replace(r'app:\\/\\/(?:-|codex)\\/',r'file:\\/\\/\\/')
# Count full payload builds, including ones a second in-page guard would discard.
src=src.replace('JSON.stringify(css(true))', "JSON.stringify((console.log('bundle'),css(true)))")
with tempfile.NamedTemporaryFile(dir=p,suffix='.mjs',delete=False) as f:
 f.write(src.encode());test=Path(f.name)
proc=None
try:
 with sync_playwright() as w:
  b=w.chromium.launch(channel='msedge',args=['--disable-gpu','--remote-debugging-port='+port])
  try:
   page=b.new_page();page.goto((p/'fixture.html').as_uri())
   ready=b.new_page();ready.goto((p/'buttons.html').as_uri())
   ready.evaluate('globalThis.__jumpNightLocalSheet={alreadyLoaded:true}')
   proc=subprocess.Popen(['node',str(test),port],stdout=subprocess.PIPE,text=True)
   check='!!globalThis.__jumpNightLocalSheet'
   page.wait_for_function(check,timeout=6000)
   subprocess.run(['node',str(test),port],timeout=5,check=True)
   assert page.evaluate("typeof __jnWakeArt==='function'&&!globalThis.__jnWantedArt")
   page.goto((p/'fixture.html').as_uri()+'#home')
   page.wait_for_function("document.querySelector('[data-jn-album] .jn-current')?.style.backgroundImage.includes('data:image/')",timeout=7000)
   card=page.locator('[data-jn-album]')
   for n in range(4):
    old=card.get_attribute('title')
    card.click()
    page.wait_for_function("old=>document.querySelector('[data-jn-album]')?.title!==old",arg=old,timeout=5000)
   other=b.new_page();other.goto('data:text/html,<main></main>')
   other.wait_for_timeout(250);assert not other.evaluate(check)
   other.goto((p/'buttons.html').as_uri());other.wait_for_function(check,timeout=6000)
   other.reload();other.wait_for_function(check,timeout=6000)
   assert other.evaluate("document.adoptedStyleSheets.length===2 && [__jumpNightLocalSheet,__jnThemeSheet].every(s=>document.adoptedStyleSheets.includes(s))")
   assert ready.evaluate('globalThis.__jumpNightLocalSheet.alreadyLoaded')
   other.evaluate("""()=>{document.documentElement.dataset.theme='dark';document.body.innerHTML='<div class="bg-surface-elevated-secondary shadow-lg"><div data-mention-list-scroll-area></div></div><main><div data-expand-search data-sticky="true"><div class="content-test mx-auto"></div></div></main><div data-library-card><div class="space-preview-stage"></div></div><div class="rounded-3xl bg-surface-elevated"><button data-request-input-dismiss></button></div>'}""")
   other.wait_for_selector('[data-jn-has~=dismiss]',state='attached',timeout=4000)
   assert other.evaluate("""['.shadow-lg','[data-expand-search] > .content-test','.space-preview-stage','.rounded-3xl'].every((q,i)=>getComputedStyle(document.querySelector(q),i===1?'::before':null).backgroundImage.includes('gradient'))""")
  finally:b.close()
  assert proc.wait(timeout=6)==0
  builds=proc.stdout.read().splitlines()
  assert builds==['bundle']*4,builds  # initial, new window, reload
  print('PASS existing, single instance, external exclusion, new window, reload, surfaces, shutdown')
finally:
 if proc and proc.poll() is None:proc.kill();proc.wait()
 test.unlink()
