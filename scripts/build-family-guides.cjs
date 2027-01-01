// Regenerate the stand-alone guides from the current Basel homepage. Run with Node from repository root.
const fs=require('node:fs'),path=require('node:path');
function build(s,oldMap){
const files={},base='https://gugubasel.ch/',dir='family-guides/',esc=t=>t.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
s=s.replace(/<!-- GUGU SEO INTRO START[\s\S]*?<!-- GUGU SEO INTRO END -->/,'').replace('<link rel="stylesheet" href="assets/gugu-seo.css" />','');
const first=s.indexOf('<div class=guide-accordion>')+'<div class=guide-accordion>'.length, last=s.indexOf('</div></section><p class=family-guides-disclaimer>',first);
let body=s.slice(first,last),nodes=[],stack=[],roots=[];
for(let m of body.matchAll(/<\/?details\b[^>]*>/gi)){
if(m[0][1]=='/'){let n=stack.pop();n.end=m.index+m[0].length;continue}
let par=stack.at(-1),summary=body.slice(m.index+m[0].length).match(/^\s*<summary\b[^>]*>([\s\S]*?)<\/summary>/i);
if(!summary)throw Error(m[0]);
let name=summary[1].replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/^[^\p{L}]+/u,'').replace(/\d+$/,'').trim();
let slug=name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/’/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
slug=({'sledge':'sledging','dance':'dance-and-hobbies','venue':'birthday-venues','cafe':'cafes','and-the-bonus-option':'birthday-at-home'})[slug]||slug;
if(par&&par.par)slug=par.slug+'-'+slug;
let n={name,slug,start:m.index,tag:m[0],par,children:[],summary:summary[0]};(par?par.children:roots).push(n);stack.push(n);nodes.push(n)
}
if(stack.length||roots.length!=6||new Set(nodes.map(n=>n.slug)).size!==nodes.length)throw Error('Invalid outline');
const styles=`<style>.gg-route{pointer-events:auto!important;cursor:pointer!important;color:inherit!important;text-decoration:none!important;font:inherit!important;letter-spacing:inherit!important;display:inline!important}.gg-route:focus-visible{outline:2px solid currentColor;outline-offset:2px}.gg-route:hover{text-decoration:underline!important}.gg-route-heading{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}</style>`;
function render(n,target,prefix){
let selected=target===n,branch=false;for(let a=target;a;a=a.par)if(n===a)branch=true;
let chunk=body.slice(n.start,n.end);
for(let child of n.children.slice().reverse()){
let keep=!target||!branch||selected;for(let a=target;a;a=a.par)if(child===a)keep=true;
chunk=chunk.slice(0,child.start-n.start)+(keep?render(child,target,prefix):'')+chunk.slice(child.end-n.start)
}
if(branch&&!/\sopen\b/.test(n.tag))chunk=chunk.replace(n.tag,n.tag.slice(0,-1)+' open data-evergreen-chapter="">');
let summary=n.summary;
if(!selected){
let link=`<a class="gg-route" href="${prefix}${n.slug}/" aria-label="${esc(n.name)} – Gugu Basel" title="${esc(n.name)} ↗">`;
let updated=summary.replace(/(<summary\b[^>]*>\s*<span\b[^>]*>)([^<]+)(<\/span>)/i,(_,a,b,c)=>a+link+b+'</a>'+c);
if(updated===summary)updated=summary.replace(/(<summary\b[^>]*>)([^<]+)(<\/summary>)/i,(_,a,b,c)=>a+link+b+'</a>'+c);
if(updated===summary)throw Error(n.slug);
chunk=chunk.replace(summary,()=>updated)
}
return chunk
}
const before=s.slice(0,first),after=s.slice(last);
let start=before.indexOf('<!-- WEEKEND PLANS: SATURDAY START'),end=before.indexOf('<!-- WEEKEND PLANS: SUNDAY END -->')+'<!-- WEEKEND PLANS: SUNDAY END -->'.length;
let shell=before.slice(0,start)+'<div id="sat-panel"></div><div id="sun-panel"></div>'+before.slice(end);
shell=shell.slice(0,shell.indexOf('<div aria-label="Kids deals" class=deals-subpanel'))+'<div id="kids-deals-content"></div><div id="family-deals-content"></div></section>'+shell.slice(shell.indexOf('<section class=panel id=guides-panel>'));
shell=shell.replace('checked=checked class=radio id=tab-events','class=radio id=tab-events').replace('class=radio id=tab-guides','checked=checked class=radio id=tab-guides');
let commonAfter=after.replace("document.getElementById('music-navigation-label').textContent=german?'Musik':'Music';","if(!root){document.querySelectorAll('#classes-activities [data-classes-en]').forEach(function(n){n.textContent=n.getAttribute(german?'data-classes-de':'data-classes-en')});return;}document.getElementById('music-navigation-label').textContent=german?'Musik':'Music';").replace("document.getElementById('classes-activities-label').textContent","if(!document.getElementById('classes-activities-label'))return;document.getElementById('classes-activities-label').textContent").replaceAll("root=document.getElementById('evergreen-sports-movement-wellbeing');","root=document.getElementById('evergreen-sports-movement-wellbeing');if(!root)return;").replace("guide=document.getElementById('evergreen-kids-hobbies');","guide=document.getElementById('evergreen-kids-hobbies');if(!guide)return;").replace(/<script id="gugu-basel-weekend-weather">[\s\S]*?<\/script>/,'').replace("document.title='GUGU Basel | Kinderaktivitäten, Wochenendpläne & Familienratgeber';",'');
let k=0;
function share(str){
return str.replace(/<style([^>]*)>([\s\S]*?)<\/style>|<script([^>]*)>([\s\S]*?)<\/script>/gi,(m,sa,css,ja,js)=>{
if(css!==undefined)return m;
if(js.length<2000||ja.includes('ld+json'))return m;
let path='assets/gugu-guides/script-'+(++k)+'.js';files[path]=js;
return `<script${ja} src="../../${path}"></script>`
})
}
function sheets(str,id){let css=[];let raw=str.replace(/<style[^>]*>([\s\S]*?)<\/style>/gi,(_,c)=>{css.push(c);return ''});files['assets/gugu-guides/'+id+'.css']=css.join('\n').replace(/url\((["']?)(?:\.\/)?assets\//g,'url($1../');return raw}
shell=sheets(share(shell),'head');commonAfter=sheets(share(commonAfter),'tail');
let main=before+roots.map(n=>render(n,null,dir)).join('')+after;
main=main.replace('</head>',styles+'</head>').replace('</body>',`<script>function openGuguSection(){var id=location.hash.slice(1);if(['tab-guides','tab-events','tab-weekend-sat','tab-weekend-sun','tab-deals','tab-deals-kids','tab-deals-family'].includes(id)){var radio=document.getElementById(id);radio.checked=true;radio.dispatchEvent(new Event('change',{bubbles:true}));window.scrollTo(0,0)}}window.addEventListener('load',openGuguSection);window.addEventListener('hashchange',openGuguSection)</script></body>`);
files["index.html"]=main;
for(let n of nodes){
let root=n,chain=[];for(let a=n;a;a=a.par){root=a;chain.unshift(a.name)}
let title=chain.reverse().join(' – ').replace('Venue – BIRTHDAY','Birthday venues')+' | Gugu Basel';
let url=base+dir+n.slug+'/';
let fragment=render(root,n,'../').replace("document.getElementById('evergreen-diy-christmas-cards-for-kids').addEventListener","document.getElementById('evergreen-diy-christmas-cards-for-kids')?.addEventListener");
if(n.slug==='ice-skating-intermediate-advanced-skating')fragment=fragment.replace(/<div class="autumn-category" id="evergreen-ice-skating-initial">[\s\S]*?(?=<details class="autumn-category" id="evergreen-ice-skating-intermediate-advanced")/,'');
let description='Gugu Basel · '+chain.join(' / ')+'. '+(n.children.length?n.children.map(x=>x.name).join(', '):'Family guide for Basel and the surrounding region.').slice(0,135);
let page=shell.replace(/<title>.*?<\/title>/,'<title>'+esc(title)+'</title>').replace(/<meta content="[^"]+" (name=description|property=og:description|name=twitter:description) \/>/g,`<meta content="${esc(description)}" $1 />`).replace(/<meta content="[^"]+" (property=og:title|name=twitter:title) \/>/g,`<meta content="${esc(title)}" $1 />`).replace('<link href="https://gugubasel.ch/" rel=canonical',`<link href="${url}" rel=canonical`).replace('content="https://gugubasel.ch/" property=og:url',`content="${url}" property=og:url`).replace('</head>',`<link rel="stylesheet" href="../../assets/gugu-guides/head.css"><link rel="stylesheet" href="../../assets/gugu-guides/tail.css">${styles}</head>`).replace('<div class=guide-accordion>',`<h1 class="gg-route-heading">${esc(title.split(' | ')[0])}</h1><div class=guide-accordion>`)+fragment+commonAfter;
page=page.replace(/((?:src|srcset|data-original-src|data-image-source|href)=["']?)assets\//g,'$1../../assets/').replace('</body>',`<script>document.addEventListener('click',function(e){var t=e.target.closest('label[for^="tab-"]');if(t){e.preventDefault();e.stopImmediatePropagation();location.href='../../#'+t.htmlFor}},true);</script></body>`);
files[dir+n.slug+'/index.html']=page
}
files['sitemap.xml']=oldMap.replace('</urlset>',nodes.map(n=>`  <url><loc>${base}${dir}${n.slug}/</loc></url>`).join('\n')+'\n</urlset>');
return files
}
let html=fs.readFileSync('index.html','utf8').replace(/<script id="guide-url-language">[\s\S]*?<\/script>/,'');
let map=fs.readFileSync('sitemap.xml','utf8').replace(/^\s*<url><loc>https:\/\/gugubasel\.ch\/(?:family-guides|familienratgeber)\/[^<]*<\/loc><\/url>\s*$/gm,'').replace(/\n+<\/urlset>/,'\n</urlset>');
html=html.replace(/<a class="gg-route" [^>]*>([^<]*)<\/a>/g,'$1').replace(/<style>\.gg-route\{[\s\S]*?<\/style>/,'').replace(/<script>function openGuguSection\(\)[\s\S]*?<\/script>/,'');
const output=build(html,map);
for(const [p,c] of Object.entries(output)){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,c)}


require('node:child_process').execFileSync('python3',['scripts/localize-guides.py'],{stdio:'inherit'});

// Refresh both section-root landing pages after generating individual guides.
require('node:child_process').execFileSync(process.execPath,['scripts/build-family-guide-hubs.cjs'],{stdio:'inherit'});
