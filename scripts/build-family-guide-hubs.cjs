// Generate both Family Guides section landing pages from the current homepage.
// Run: node scripts/build-family-guide-hubs.cjs
const fs=require('node:fs'),path=require('node:path');
function buildFamilyHub(source,language){
 const de=language==="de",base="https://gugubasel.ch",en="/family-guides/",ger="/familienratgeber/",route=de?ger:en;
 const title=de?"Familienratgeber Basel – Tipps für Familien | Gugu Basel":"Family Guides Basel – Tips for Families | Gugu Basel";
 const description=de?"Entdecke die Familienratgeber von Gugu Basel: Familienleistungen, saisonale Tipps, Kinderkurse, Regentage, Essen und Trinken, Kindergeburtstage und Ausflugsziele in Basel und Umgebung.":"Explore Gugu Basel’s family guides: family benefits, seasonal tips, kids’ classes, rainy-day ideas, food and drink, birthdays and family outings in Basel and nearby.";
 const esc=s=>s.replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;");
 const mapMatch=source.match(/<script id="guide-url-language">[\s\S]*?const paths=(\{[^;]+?\});/);
 if(!mapMatch)throw Error("Guide language route map not found; check source.");
 const map=JSON.parse(mapMatch[1]);map["swiss-family-changes-2027"]="gesetzesaenderungen-familien-2027";
 let s=source.replace(/<script id="gugu-family-hub-nav">[\s\S]*?<\/script>/,"").replace(/<script id="guide-url-language">[\s\S]*?<\/script>/,"");
 // Absolute local paths preserve the current visuals and every dedicated guide URL.
 s=s.replace(/(^|[^/\w])assets\//g,"$1/assets/").replace(/(^|[^/\w])family-guides\//g,"$1/family-guides/").replace(/(^|[^/\w])familienratgeber\//g,"$1/familienratgeber/");
 s=s.replace(/<html lang=en>/,`<html lang="${de?"de-CH":"en"}" data-gugu-hub-lang="${language}">`);
 s=s.replace(/<title>[\s\S]*?<\/title>/,`<title>${esc(title)}</title>`);
 s=s.replace(/<meta content="[^"]*" (name=description|property=og:description|name=twitter:description) \/>/g,`<meta content="${esc(description)}" $1 />`);
 s=s.replace(/<meta content="[^"]*" (property=og:title|name=twitter:title) \/>/g,`<meta content="${esc(title)}" $1 />`);
 s=s.replace('href="https://gugubasel.ch/" rel=canonical',`href="${base+route}" rel=canonical`).replace('content="https://gugubasel.ch/" property=og:url',`content="${base+route}" property=og:url`);
 s=s.replace("</head>",`<link rel="alternate" hreflang="en" href="${base+en}"><link rel="alternate" hreflang="de-CH" href="${base+ger}"><link rel="alternate" hreflang="x-default" href="${base+en}"><style>.gugu-language-controls a.gugu-lang{display:inline-flex;align-items:center;justify-content:center;text-decoration:none}.gugu-hub-heading{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}</style></head>`);
 // The same tab, filters, saved items and illustrations as the homepage.
 s=s.replace('<input checked=checked class=radio id=tab-events','<input class=radio id=tab-events').replace('<input class=radio id=tab-guides','<input checked=checked class=radio id=tab-guides');
 s=s.replace('<div class=guide-accordion>',`<h1 class="gugu-hub-heading">${esc(de?"Familienratgeber Basel":"Family Guides Basel")}</h1><div class=guide-accordion>`);
 for(const [lang,href,flag,label] of [["en",en,"🇺🇸","English"],["de",ger,"🇨🇭","Deutsch"]]){
  const current=lang===language;
  const button=new RegExp(`<button [^>]*data-site-language=${lang} [^>]*>[\\s\\S]*?<\\/button>`);
  if(!button.test(s))throw Error("Missing language control "+lang);
  s=s.replace(button,`<a href="${href}" class="gugu-lang${current?" active":""}" hreflang="${lang==="de"?"de-CH":"en"}" lang="${lang}" aria-label="${label}"${current?' aria-current="page"':""}>${flag}</a>`);
 }
 // Language is determined by the URL, not the visitor's previous browser setting.
 const old="let lang='en';try{lang=localStorage.getItem(key)==='de'?'de':'en'}catch(e){}";
 if(!s.includes(old))throw Error("Language initialization changed");
 s=s.replace(old,`let lang='${language}';try{localStorage.setItem(key,lang)}catch(e){}`);
 s=s.replaceAll("document.title='GUGU Basel | Kinderaktivitäten, Wochenendpläne & Familienratgeber';","");
 if(de){
  s=s.replace(/href=(["'])\/family-guides\/([^/"']+)\/\1/g,(whole,q,slug)=>map[slug]?`href=${q}/familienratgeber/${map[slug]}/${q}`:whole);
  const headings={"SEASONAL PICKS":"SAISONALE TIPPS","RAINY-DAY IDEAS":"IDEEN FÜR REGENTAGE","EAT &amp; DRINK":"ESSEN &amp; TRINKEN","BIRTHDAY":"GEBURTSTAG","PLACES TO GO":"AUSFLUGSZIELE"};
  s=s.replace(/(<span class=guide-chapter-title[^>]*>)([^<]+)<\/span>/g,(m,tag,raw)=>headings[raw.trim()]?tag.slice(0,-1)+` data-en="${raw.trim()}" data-de="${headings[raw.trim()]}">${headings[raw.trim()]}</span>`:m);
  s=s.replace(/(<span\b[^>]*\bdata-en="[^"]*"[^>]*\bdata-de="([^"]*)"[^>]*>)[^<]*<\/span>/g,(_,tag,value)=>tag+value+"</span>");
 }
 // Keep current source's logo/menu and return to the homepage when another main tab is selected.
 s=s.replace(/<label for=tab-guides>Family Guides<\/label>|<a id="gugu-family-hub-menu"[^>]*>Family Guides<\/a>/,`<a href="${route}" aria-current="page">${de?"Familienratgeber":"Family Guides"}</a>`);
 s=s.replace("</body>",`<script id="gugu-hub-route-nav">(function(){document.addEventListener('click',function(event){const label=event.target.closest('label[for^="tab-"]');if(!label||label.htmlFor==='tab-guides')return;if(!['tab-events','tab-weekend-sat','tab-weekend-sun','tab-deals','tab-deals-kids','tab-deals-family'].includes(label.htmlFor))return;event.preventDefault();event.stopImmediatePropagation();location.href='/#'+label.htmlFor;},true);})();</script></body>`);
 if(!s.includes('id=tab-guides')||!s.includes('id=gugu-guides-category')||!s.includes(`rel="alternate" hreflang="de-CH" href="${base+ger}"`))throw Error("Missing route or guide controls");
 return s;
}
function addHomeHubLink(s){
 if(s.includes('id="gugu-family-hub-nav"'))return s;
 const label='<label for=tab-guides>Family Guides</label>';
 if(!s.includes(label))throw Error("Guide navigation not found");
 return s.replace(label,'<a id="gugu-family-hub-menu" href="/family-guides/">Family Guides</a>').replace('</body>',`<script id="gugu-family-hub-nav">(function(){const path=()=>document.documentElement.lang.toLowerCase().startsWith('de')?'/familienratgeber/':'/family-guides/';const menu=document.getElementById('gugu-family-hub-menu');function sync(){menu.href=path()}sync();new MutationObserver(sync).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});document.addEventListener('click',event=>{const label=event.target.closest('label[for="tab-guides"]');if(!label)return;event.preventDefault();event.stopImmediatePropagation();location.href=path()},true);})();</script></body>`);
}
function addHubSitemap(s){const urls=["https://gugubasel.ch/family-guides/","https://gugubasel.ch/familienratgeber/"];return s.replace('</urlset>',urls.filter(u=>!s.includes(`<loc>${u}</loc>`)).map(u=>`  <url><loc>${u}</loc></url>\n`).join('')+'</urlset>')}
const root=path.resolve(__dirname,'..');const write=(p,c)=>{let f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,c)};if(require.main===module){const source=addHomeHubLink(fs.readFileSync(path.join(root,'index.html'),'utf8'));const en=buildFamilyHub(source,'en'),de=buildFamilyHub(source,'de');write('index.html',source);write('family-guides/index.html',en);write('familienratgeber/index.html',de);write('sitemap.xml',addHubSitemap(fs.readFileSync(path.join(root,'sitemap.xml'),'utf8')));}
