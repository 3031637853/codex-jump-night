import random,math
from pathlib import Path
r=random.Random(25)
a=['''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 900" preserveAspectRatio="none"><defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#141522"/><stop offset=".22" stop-color="#25253c"/><stop offset=".45" stop-color="#43435e"/><stop offset=".566" stop-color="#87819d"/><stop offset=".59" stop-color="#bbb0c8"/><stop offset=".601" stop-color="#575771"/><stop offset=".74" stop-color="#282941"/><stop offset="1" stop-color="#11131d"/></linearGradient>
<radialGradient id="haze"><stop stop-color="#f3b5da" stop-opacity=".7"/><stop offset="1" stop-color="#cb89e5" stop-opacity="0"/></radialGradient>
<radialGradient id="cold"><stop stop-color="#99d4ff" stop-opacity=".41"/><stop offset="1" stop-color="#858ef0" stop-opacity="0"/></radialGradient>
<linearGradient id="ray" x2="1" y2="0"><stop stop-color="#aba4f8" stop-opacity="0"/><stop offset=".55" stop-color="#d5c3fc" stop-opacity=".11"/><stop offset="1" stop-color="#aba4f8" stop-opacity="0"/></linearGradient>
<linearGradient id="light" x2=".65" y2="1"><stop stop-color="#ffeffc"/><stop offset=".45" stop-color="#b2d9ff"/><stop offset="1" stop-color="#9a78dc" stop-opacity=".1"/></linearGradient>
<linearGradient id="fade" x2="0" y2="1"><stop stop-color="#141527" stop-opacity="0"/><stop offset="1" stop-color="#131522" stop-opacity=".96"/></linearGradient>
<radialGradient id="void" r=".467"><stop stop-color="#151626" stop-opacity=".24"/><stop offset=".50" stop-color="#1c1d2f" stop-opacity=".18"/><stop offset=".83" stop-color="#222034" stop-opacity=".07"/><stop offset="1" stop-color="#141624" stop-opacity="0"/></radialGradient>
<pattern id="mesh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="1" cy="1" r=".8" fill="#b3b6dc" opacity=".08"/></pattern>
<radialGradient id="star"><stop stop-color="white"/><stop offset="0.13" stop-color="#b8bfff" stop-opacity=".33"/><stop offset="1" stop-color="#8bbdff" stop-opacity="0"/></radialGradient>
<g id="beam" stroke="currentColor" fill="none"><path d="M0 0V-830M24 0V-830M30 0V-830" stroke-width="3"/><path stroke-width="1.35" d="''']
def add(s):a.append(s)
for y in range(0,825,25):add(f'M0 -{y}l24 -25 6 25h-30l24 -25')
add('''"/></g></defs><path fill="url(#sky)" d="M0 0H1200V900H0Z"/>
<ellipse cx="1050" cy="465" rx="500" ry="204" fill="url(#haze)"/><ellipse cx="50" cy="420" rx="440" ry="330" fill="url(#cold)"/>
<g transform="skewX(-32)"><path d="M1220 0h195v596h-210zM1400 0h52v610h-70zM570 0h113v510H508z" fill="url(#ray)"/></g>''')
# Low bands of cloud and a cool veil above the water.
fog=random.Random(348)
for i in range(53):
 x=fog.randrange(-30,1230); y=fog.randrange(73,454)
 col=fog.choice(['#9dadd3','#aaa1c2','#6b749b','#292c49','#23283e'])
 add(f'<defs><radialGradient id="f{i}"><stop stop-color="{col}"/><stop offset="1" stop-color="{col}" stop-opacity="0"/></radialGradient></defs><ellipse cx="{x}" cy="{y}" rx="{fog.randrange(75,315)}" ry="{fog.randrange(9,45)}" fill="url(#f{i})" opacity="{fog.uniform(.09,.27):.2f}" transform="rotate(-5 {x} {y})"/>')
add('''<defs>
<linearGradient id="chalk" x2=".19" y2="1"><stop stop-color="#ada8bd"/><stop offset=".64" stop-color="#bcb7c8"/><stop offset="1" stop-color="#d2cddc"/></linearGradient>
<clipPath id="door"><path d="M1080 551V454l43-2v99Z"/></clipPath>
<linearGradient id="water" x2="0" y2="1"><stop stop-color="#b1aec7"/><stop offset=".32" stop-color="#8d8ba9"/><stop offset="1" stop-color="#424663"/></linearGradient>
<linearGradient id="slate" x2=".84" y2=".4"><stop stop-color="#d3cde2"/><stop offset="1" stop-color="#a4a3be"/></linearGradient>
<linearGradient id="reflection" x2="0" y2="1"><stop stop-color="#d8d7ee" stop-opacity=".57"/><stop offset="1" stop-color="#e1d6e7" stop-opacity="0"/></linearGradient>
<radialGradient id="mist"><stop stop-color="#f1e4f5" stop-opacity=".86"/><stop offset="1" stop-color="#d1d4f5" stop-opacity="0"/></radialGradient>
</defs>''')
for x,y,k,angle,op in [(207,514,.24,13,.52),(1039,525,.24,11,.38),(45,531,.46,-7,.5),(900,535,.33,-21,.4),(1055,531,.18,-3,.5),(175,520,.19,-31,.36),(68,556,.62,28,.84),(1186,551,.88,-14,.88),(1233,571,.8,26,.86)]:
 add(f'<use href="#beam" transform="translate({x} {y}) rotate({angle}) scale({k})" color="#1c1c32" opacity="{op}"/>')
for x,y,w,h in [(33,523,113,49),(114,533,92,30),(1195,525,87,48),(986,522,70,50),(240,518,116,76),(780,529,92,58),(1072,515,31,25),(459,527,145,48)]:
 add(f'<path d="M{x-w} {y}l{w} -{h} {w*.68} {h}Z" fill="#555771" opacity=".64"/><path d="M{x-w} {y}l{w} -{h} -23 {h}Z" fill="#c1c8ef" opacity=".24"/>')
add('''<path fill="url(#water)" d="M0 533H1200V900H0Z"/><ellipse cx="614" cy="531" rx="770" ry="83" fill="url(#mist)" opacity=".63"/>
<ellipse cx="1088" cy="536" rx="257" ry="128" fill="url(#mist)" opacity=".65"/>
<path d="M1031 535l-9 -38 4 -2 10 40" fill="#666882"/>
<path d="M1080 552h45l4 85h-50Z" fill="url(#reflection)" opacity=".66"/>
<path d="M1080 551V454l43-2v99Z" fill="url(#chalk)"/>
<path d="M1123 452l3 2v97h-3Z" fill="#797489"/>
<g clip-path="url(#door)">''')
# Broken washes and worn edges on the painted surface. No animated noise filter.
paint=random.Random(125)
for i in range(96):
 x=paint.uniform(1079,1124);y=paint.uniform(450,552)
 w=paint.uniform(.35,1.5 if i<66 else 6);h=w*paint.uniform(1,4)
 ink=paint.choice(['#68637b','#f2eff8','#696379'])
 add(f'<path d="M{x:.1f} {y:.1f}l{w:.1f} {h*.4:.1f} -.6 {h:.1f} -{w*.6:.1f} -{h*.78:.1f}Z" fill="{ink}" opacity="{.12 if i<66 else .07}"/>')
add('''<path d="M1120 453l-1 34 1-5v64M1081 457v92" stroke="#736e86" opacity=".47" fill="none"/>
<path d="M1117 453l-1 12-2-2v-11M1098 545l-4 8h6M1083 519l1 5-2 8" fill="#726e86" opacity=".36"/>
<path d="M1117 474v5m0 48v6" stroke="#807b94" stroke-width="1.6"/>
<path d="M1116 475v4m0 49v5" stroke="#dedbe9" stroke-width=".7"/>
<circle cx="1112" cy="507" r="2.2" fill="#777289"/><path d="M1112 507h-8" stroke="#79758d" stroke-width="2.6" stroke-linecap="round"/><path d="M1112 505h-8" stroke="#f6f4ff" stroke-width="1.55" stroke-linecap="round"/>
</g>
<ellipse cx="1103" cy="551" rx="78" ry="10" fill="url(#mist)"/>
<ellipse cx="1101" cy="541" rx="142" ry="25" fill="url(#mist)" opacity=".29"/>
<path d="M0 533H1200V900H0Z" fill="url(#fade)" opacity=".42"/>''')
# The lake carries soft reflections and a few groups of pinprick highlights.
for x,y,w,h in [(1190,545,49,52),(67,541,46,42),(147,599,142,28),(1104,589,140,36),(63,637,170,18)]:
 add(f'<ellipse cx="{x}" cy="{y}" rx="{w}" ry="{h}" fill="url(#mist)" opacity=".3"/>')
for x,y in [(103,598),(210,561),(155,570),(1151,618),(1175,576),(1048,550),(989,590),(1080,617),(909,564)]:
 for i in range(6):
  u=x+paint.uniform(-18,18);v=y+paint.uniform(-4,4)
  add(f'<ellipse cx="{u:.1f}" cy="{v:.1f}" rx="{paint.uniform(.55,3.5):.1f}" ry=".67" fill="#fffaff" opacity="{paint.uniform(.16,.55):.2f}"/>')
# Separate irregular slabs above the mirror surface, receding towards the door.
for x,y,w,h in [(1097,554,35,4),(1081,560,29,5),(1067,570,26,7),(1048,582,36,8),(1027,596,40,10),(999,612,46,12),(976,635,53,16),(937,666,58,20),(891,707,73,27)]:
 pts=[(-.47,.28),(-.39,-.32),(.1,-.58),(.48,-.14),(.41,.35),(-.13,.54)]
 pts=[(x+w*(u+fog.uniform(-.07,.07)),y+h*v) for u,v in pts]
 def shape(d):return 'M'+' '.join(f'{u:.1f},{v+d:.1f}' for u,v in pts)+'Z'
 add(f'<ellipse cx="{x}" cy="{y+h*.86}" rx="{w*.8}" ry="{h*1.35}" fill="url(#mist)" opacity=".46"/><path d="{shape(h*.39)}" fill="#666788"/><path d="{shape(0)}" fill="url(#slate)" stroke="#e3dfef" stroke-width=".6"/>')
add('<defs><path id="shore" d="M0 638L305 674 694 683 980 717 1200 650V900H0Z"/><clipPath id="floor"><use href="#shore"/></clipPath></defs><use href="#shore" fill="#333752" opacity=".69"/><g clip-path="url(#floor)">')
for x in range(-3800,5100,350):add(f'<path d="M{590+(x-590)*.44} 685L{x} 900" stroke="#1e2033" opacity=".44" stroke-width="3"/>')
for y in [704,736,792,875]:add(f'<path d="M0 {y-45}L1200 {y+17}" stroke="#19192c" opacity=".38" stroke-width="3"/>')
add('''</g><path d="M0 652l260 148 930 100H0Z" fill="#121323" opacity=".6"/><path d="M0 0H1200V900H0Z" fill="url(#void)"/><path fill="url(#mesh)" d="M0 0H1200V900H0Z"/>''')
for _ in range(610):
 x=r.randrange(1200);y=r.randrange(875);rad=r.random()**3*1.35+.22
 add(f'<circle cx="{x}" cy="{y}" r="{rad:.2f}" fill="#e1e4ff" opacity="{r.uniform(.05,.54):.2f}"/>')
for x,y,s in [(991,118,20),(202,310,12),(81,472,13),(1160,390,18),(121,709,17),(493,103,10),(944,742,11),(1121,68,8)]:
 add(f'<g transform="translate({x} {y})"><circle r="{s}" fill="url(#star)"/><path d="M0 -10L1 -1L7 0L1 1L0 10L-1 1L-6 0L-1 -1Z" fill="#eeeaff"/></g>')
for x,y,s in [(44,195,29),(120,238,12),(995,325,19),(1008,348,10),(206,385,23),(1182,615,34),(226,654,15),(1028,185,44),(1034,211,10),(1105,201,8),(43,757,80),(1151,809,106),(1139,716,19),(226,118,8),(103,567,7),(880,117,11),(380,173,9),(871,624,9)]:
 add(f'<g transform="translate({x} {y}) rotate({r.randint(-78,150)}) scale({s/30:.2f})" opacity=".5"><path d="M-14 -13L14 -5L3 20Z" fill="url(#light)"/><path d="M3 20L1 -3L14 -5Z" fill="#8179c1"/><path d="M-14 -13L1 -3L3 20Z" fill="#d5a8de" opacity=".6"/><path d="M-14 -13L14 -5" stroke="white" stroke-width=".6"/></g>')
add('</svg>')
(Path(__file__).resolve().parents[1]/'art/n25/stage.svg').write_text(''.join(a),encoding='utf8')
