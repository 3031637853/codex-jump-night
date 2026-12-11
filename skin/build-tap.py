"""Bake the editable tap animation into a shared 2x, 60 fps atlas. Development only."""
from pathlib import Path
from io import BytesIO
from PIL import Image
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
source = (root / 'skin/tap-source.js').read_text(encoding='utf8')
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='msedge', args=['--mute-audio'])
    try:
        page = browser.new_page(viewport=dict(width=144,height=144),device_scale_factor=2)
        page.set_content('<div style="position:absolute;left:72px;top:72px"></div>')
        page.evaluate("()=>{const box=document.querySelector('div');"+source+
                      ";window.frames31=document.getAnimations();frames31.forEach(a=>a.pause())}")
        atlas = Image.new('RGBA', (1728,1728))
        for i in range(33):
            page.evaluate("t=>frames31.forEach(a=>a.currentTime=t)",(i+.5)*1000/60)
            frame=Image.open(BytesIO(page.screenshot(omit_background=True))).convert('RGBA')
            assert frame.getbbox() and frame.getbbox()[0]>0 and frame.getbbox()[2]<288
            atlas.paste(frame,(i%6*288,i//6*288))
        atlas.save(root/'art/tap-frames.webp',lossless=True,method=5)
    finally:
        browser.close()
