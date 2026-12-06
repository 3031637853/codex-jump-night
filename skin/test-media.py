from pathlib import Path
import json, subprocess, tempfile, shutil
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
def bundle(folder):
 code="import {apply,css,media} from './skin/style.mjs';console.log(JSON.stringify([apply.toString(),{...css(),...media(process.argv[1])}]))"
 return json.loads(subprocess.check_output(['node','--input-type=module','-e',code,str(folder)],cwd=root))

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
 d=Path(tmp)
 for sub in ['albums','stickers']:
  (d/sub).mkdir()
  for n in [10,2,1]:
   shutil.copy(root/'art/stickers/01-done.png',d/sub/f'{n}图.PNG')
 (d/'media.json').write_text(json.dumps(dict(albums='random',stickers='random',events=dict(retry='2图.PNG'))),encoding='utf-8-sig')
 fn,data=bundle(d)
 assert [x['name'] for x in data['albums']]==['1图.PNG','2图.PNG','10图.PNG']
 b=pw.chromium.launch(channel='msedge',args=['--disable-gpu'])
 try:
  v=b.new_page()
  v.goto((root/'skin/fixture.html').as_uri()+'#home')
  v.evaluate('x=>('+fn+')(x)',data)
  for selector,read in [('[data-jn-album]','e.title'),('[data-jn-logo]',"document.querySelector('[data-jn-sticker]').dataset.jnSticker")]:
   initial=v.locator(selector).first.get_attribute('title')
   seq=v.locator(selector).first.evaluate('e=>Array.from({length:12},()=>{e.click();return '+read+'})')
   if selector=='[data-jn-album]':seq=[initial]+seq[:-1]
   assert all(len(set(seq[i:i+3]))==3 for i in range(0,12,3))
   assert all(a!=b for a,b in zip(seq,seq[1:]))
  v.evaluate('''()=>{let t=document.createElement('div');t.dataset.turnKey='1';t.innerHTML='<button aria-label="重试">重试</button>';document.body.append(t);t.firstChild.click()}''')
  assert v.locator('[data-jn-sticker=retry]').count()==1
  data.update(albums=[],stickers=[])
  v.evaluate('x=>('+fn+')(x)',data)
  v.locator('[data-jn-logo]').first.evaluate('e=>e.click()')
  assert not v.locator('[data-jn-album],[data-jn-sticker]').count()
  print('Custom folders, shuffle, mapped retry and empty folders OK')
 finally:b.close()
