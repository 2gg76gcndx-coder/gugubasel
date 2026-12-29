# Requires Python 3 and lxml. Run via node scripts/build-family-guides.cjs.
import re,base64,json
from pathlib import Path
from lxml import html,etree
s=Path('assets/gugu-guides/script-1.js').read_text()
b=iter(base64.b64decode(s.split('atob("')[1].split('"')[0]));a=bytearray()
def length(n):
 if n==15:
  while True:
   v=next(b);n+=v
   if v<255:break
 return n
for token in b:
 for j in range(length(token>>4)):a.append(next(b))
 off=next(b,None)
 if off==None:break
 off+=256*next(b)
 for j in range(length(token&15)+4):a.append(a[-off])
D=json.loads(a)
for m in re.finditer(r'Object.assign\(dict,|const filters=',s):D.update(json.JSONDecoder().raw_decode(s[m.end():])[0])
music=json.JSONDecoder().raw_decode(Path('assets/gugu-guides/script-3.js').read_text().split('texts=')[1])[0]
def doc(p):return html.fromstring(Path(p).read_text())
root=doc('index.html')
nodes=root.xpath('//*[@id="guides-panel"]//details')
slugs=[a.get('href').split('/')[1] for a in root.xpath('//a[@class="gg-route"]')]
def translate(el):
 for e in el.iter():
  if not isinstance(e.tag,str) or e.tag in ['script','style']:continue
  for attr in ('alt','aria-label','title','placeholder'):
   if e.get(attr) in D:e.set(attr,D[e.get(attr)])
  for k in ['text','tail']:
   v=getattr(e,k)
   if v and v.strip() in D:setattr(e,k,v.replace(v.strip(),D[v.strip()]))
  for key in ['data-de','data-music-text','data-hobby-de','data-sports-de','data-level2-de','data-xmas-de','data-classes-de','data-hair-de']:
   val=e.get(key)
   if val is not None:
    if key=='data-music-text':val=music[int(val)][1]
    if not len(e):e.text=val
    elif len(e)==1 and e[0].tag=='span' and e[0].tail:e[0].tail=val
    break

from html import escape
import shutil
out=Path('.')
de="""saisonale-tipps schlitteln eislaufen eislaufen-fortgeschrittene weihnachtskarten-basteln weihnachtskarten-finger-und-handabdruck weihnachtskarten-schneiden-kleben-dekorieren weihnachtskarten-druck-und-3d weihnachtsbaeckerei magische-innenhoefe weihnachtsmaerkte weihnachtsfotografen weihnachtsfotos-weihnachtsmarkt weihnachtsfotos-studio-minis weihnachtsfotos-familienportraets
kurse tanz-und-hobbys ballett moderner-tanz zeichnen-und-malen toepfern-und-keramik schauspiel-und-theater schach musik musikschule-basel-haus-kleinbasel musikschule-riehen musikschule-jazz-jazzcampus musiktreff-basel musikwerkstatt-basel icms-basel musicarter musikunterricht-basel
sport sport-akrobatik sport-leichtathletik sport-badminton sport-basketball sport-klettern sport-feldhockey sport-fussball sport-handball sport-eishockey sport-eislaufen-und-kunstlauf sport-judo sport-karate sport-kinderturnen sport-eltern-kind-turnen sport-allgemein sport-schwimmen sport-tischtennis sport-taekwondo sport-tennis sport-unihockey sport-yoga
ideen-fuer-regentage spielcafes indoor-spielplaetze bowling-und-spiele museen-und-entdecken ruhig-und-guenstig hallenbaeder essen-und-trinken brunch cafes cafes-mit-spielbereich familienfreundliche-cafes cafes-mit-spielplatz
kindergeburtstag kindergeburtstag-orte kindergeburtstag-indoor kindergeburtstag-bewegung-und-sport kindergeburtstag-tiere-und-natur kindergeburtstag-kunst-und-kreativitaet kindergeburtstag-theater-und-themenpartys kindergeburtstag-museen kindergeburtstag-kochen-und-backen kindergeburtstag-abenteuer-und-raetsel kindergeburtstag-draussen kindergeburtstag-zu-hause ausflugsziele kindercoiffeure kindercoiffeure-basel-stadt kindercoiffeure-riehen kindercoiffeure-basel-landschaft bauernhoefe""".split()
assert len(de)==len(slugs)==len(set(de))==85
pairs=dict(zip(slugs,de));base='https://gugubasel.ch/'
D.update({'INTERMEDIATE & ADVANCED SKATING':'EISLAUFEN FÜR FORTGESCHRITTENE','FINGERPRINT & HANDPRINT':'FINGER- UND HANDABDRUCK','CUT, STICK & DECORATE':'SCHNEIDEN, KLEBEN UND DEKORIEREN','PRINTING & 3D DESIGNS':'DRUCK UND 3D-DESIGNS','Family Guides':'Familienratgeber','Weekend':'Wochenend-','Plans':'Pläne','Family':'Familien-','Offers':'Angebote','Saturday':'Samstag','Sunday':'Sonntag','Category':'Kategorie','Type':'Typ','Sub-Type':'Untertyp','Age':'Alter','Kids':'Kinder'})
def heading(x):
 t=re.sub(r'^[^a-zA-ZäöüÄÖÜ]+|\d+$','',' '.join(x.find('summary').text_content().split())).strip()
 return t
import copy
tr=copy.deepcopy(root.get_element_by_id('guides-panel'));translate(tr)
names=[heading(x) for x in tr.xpath('.//details')]
names[68]='Orte für Kindergeburtstage';names[67]='Kindergeburtstag';names[78]='Kindergeburtstag zu Hause'
names[16]='Tanz und Hobbys'
def write(p,s):
 f=out/p;f.parent.mkdir(exist_ok=True,parents=True);f.write_text(s)
def enpath(k):return 'family-guides/'+k+'/'
def depath(k):return 'familienratgeber/'+pairs[k]+'/'
def route(s,k,ger):
 en=base+enpath(k);g=base+depath(k)
 link=f'<link rel="alternate" hreflang="en" href="{en}"><link rel="alternate" hreflang="de-CH" href="{g}"><link rel="alternate" hreflang="x-default" href="{en}">'
 s=s.replace('</head>',link+'<style>.gugu-language-controls a.gugu-lang{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}</style></head>')
 for lang,u,flag,name in [('en',en,'🇺🇸','English'),('de',g,'🇨🇭','Deutsch')]:
  active=ger==(lang=='de')
  a=f'<a href="{u}" data-site-language="{lang}" class="gugu-lang{" active" if active else ""}" aria-label="{name}" hreflang="{lang}"'+(' aria-current="page"' if active else '')+'>'+flag+'</a>'
  s,n=re.subn('<button [^>]*data-site-language='+lang+' [^>]*>.*?</button>',a,s,count=1);assert n
 if not ger:return s
 s=s.replace('<html lang=en>','<html lang="de-CH">').replace('href="'+en+'" rel=canonical','href="'+g+'" rel=canonical').replace('content="'+en+'" property=og:url','content="'+g+'" property=og:url')
 i=slugs.index(k);name=names[i]; parent=nodes[i].xpath('ancestor::details')
 if parent and i!=68 and i!=78:name+=' – '+names[nodes.index(parent[-1])]
 name=escape(name); title=name+' | Gugu Basel'
 description=escape('Familienratgeber für Basel und Umgebung mit Tipps für Kinder und Eltern. '+names[i]+'. '+', '.join(names[j] for j,x in enumerate(nodes) if x.xpath('ancestor::details[1]')==[nodes[i]]))[:190]
 s=re.sub('<title>.*?</title>','<title>'+title+'</title>',s)
 s=re.sub(r'<meta content="[^"]+" ((?:name|property)=(?:og:|twitter:)?description) />',lambda m:f'<meta content="{description}" {m[1]} />',s)
 s=re.sub(r'<meta content="[^"]+" (property=og:title|name=twitter:title) />',lambda m:f'<meta content="{title}" {m[1]} />',s)
 a=s.index('<section class=panel id=guides-panel>');b=s.index('</section></div><footer class=site-footer>',a)+10
 panel=html.fromstring(s[a:b]);translate(panel)
 panel.xpath('.//h1')[0].text=__import__('html').unescape(name)
 for anchor in panel.xpath('.//a[@class="gg-route"]'):
  target=anchor.get('href').split('/')[-2];anchor.set('href','../'+pairs[target]+'/');anchor.set('aria-label',names[slugs.index(target)]+' – Gugu Basel');anchor.set('title',names[slugs.index(target)]+' ↗')
 s=s[:a]+html.tostring(panel,encoding='unicode')+s[b:]
 return s
for k in slugs:
 p=enpath(k)+'index.html';s=(out/p).read_text()
 write(p,route(s,k,False));write(depath(k)+'index.html',route(s,k,True))
p='assets/gugu-guides/script-1.js'
js=(out/p).read_text();js=js.replace("let lang='en';try{lang=localStorage.getItem(key)==='de'?'de':'en'}catch(e){}","let lang=document.documentElement.lang.startsWith('de')?'de':'en';")
assert "let lang=document.documentElement" in js
write(p,js.replace("querySelectorAll('[data-site-language]')","querySelectorAll('button[data-site-language]')"))
s=(out/'index.html').read_text()
s=s.replace('</body>',f'''<script id="guide-url-language">document.addEventListener('DOMContentLoaded',function(){{if(document.documentElement.lang.startsWith('de')){{const paths={json.dumps(pairs)};document.querySelectorAll('a.gg-route').forEach(a=>{{let slug=a.getAttribute('href').split('/')[1];if(paths[slug])a.href='familienratgeber/'+paths[slug]+'/'}})}}}})</script></body>''')
write('index.html',s)
s=(out/'sitemap.xml').read_text().replace('</urlset>',''.join('  <url><loc>'+base+depath(k)+'</loc></url>\n' for k in slugs)+'</urlset>')
write('sitemap.xml',s)
