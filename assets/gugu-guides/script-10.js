(function(){
const byId=id=>document.getElementById(id);
const guideRoot=byId('guides-panel'), offersRoot=byId('deals-panel');
const gc=byId('gugu-guides-category'),gt=byId('gugu-guides-type'),gs=byId('gugu-guides-subtype'),ga=byId('gugu-guides-age');
const oc=byId('gugu-offers-category'),op=byId('gugu-offers-price'),od=byId('gugu-offers-discount'),oa=byId('gugu-offers-age');
const proper=s=>s.replace(/\s+(?:\(?\d+\)?|\[\d+\])\s*$/,'').replace(/^[^\p{L}\p{N}]+/u,'').trim().toLocaleLowerCase('en').replace(/(^|[\s/&–—-])([a-zà-ž])/g,(m,a,b)=>a+b.toLocaleUpperCase('en')).replace(/\bChf\b/g,'CHF');
const guideTypeLabel=el=>{let t=(el?.textContent||'').replace(/\s+/g,' ').trim();t=t.replace(/(?:\s|\u00a0)*(?:\(\s*\d+\s*\)|\[\s*\d+\s*\]|\d+)(?:\s*(?:items?|places?|results?))?\s*$/i,'').replace(/^[^\p{L}\p{N}]+/u,'').trim();t=t.replace(/\bBasel\b/gi,'BS');t=proper(t);if([...t].length>18){t=t.replace(/\bAnd\b/g,'&').replace(/\bPhotographers\b/g,'Photos').replace(/\bActivities\b/g,'Acts').replace(/\bAttractions\b/g,'Attract.');if([...t].length>18){let out='';for(let word of t.split(' ')){if([...((out?out+' ':'')+word)].length>18)break;out+=(out?' ':'')+word}t=out||[...t].slice(0,18).join('')}}return t};
const label=el=>proper((el?.textContent||'').replace(/\s+/g,' '));
const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function options(select,values){let old=select.value;select.length=1;let seen=new Set();values.forEach(v=>{v=proper(v);if(!v||seen.has(norm(v)))return;seen.add(norm(v));select.add(new Option(v,norm(v)))});select.value=[...select.options].some(o=>o.value===old)?old:'all'}
const guideChapters=[...guideRoot.querySelectorAll('.guide-accordion > .guide-chapter')];
const chapterTitle=chapter=>label(chapter.querySelector(':scope > summary'));
// Every guide entry inherits its actual chapter, second-level section, and (if
// present) third-level heading. Rainy Day uses its category as the Type level.
const guideItems=[...guideRoot.querySelectorAll('.autumn-row, .venue-card, .baking-recipe')].map(el=>{
 const chapter=el.closest('.guide-chapter');
 const subchapter=el.closest('details.guide-subchapter, details.family-level2');
 const deepGroup=el.closest('details.autumn-category');
 const typeNode=subchapter||(chapter?.id==='rainy-day-ideas'?deepGroup:null);
 const subtypeNode=deepGroup!==typeNode?deepGroup:null;
 const title=node=>node?.querySelector(':scope > summary [data-evergreen-option]')?.dataset.en||legacyTitle(node);
 const legacyTitle=node=>node?.id==='evergreen-kids-hobbies'?label(node.querySelector('.family-level2-title > span')):node?label(node.querySelector(':scope > summary')):'';
 return {el,chapter,cat:chapter?chapterTitle(chapter):'',type:el.matches('.baking-recipe')?label(typeNode.querySelector('.family-level2-title')):title(typeNode),subtype:el.matches('.baking-recipe')?el.querySelector('h3 span').textContent.trim():title(subtypeNode),ageText:(()=>{
  const details=[...el.querySelectorAll('.autumn-detail-line,.gugu-ball-detail,.venue-detail,.sports-detail')];
  const labelled=details.filter(n=>n.dataset.detailKind==='age'||/\b(?:age|ages|alter|recommended age|published age rating)\s*:/i.test(n.textContent));
  const contextual=labelled.length?labelled:details.filter(n=>/\b\d{1,2}\s*(?:[–-]\s*\d{1,2}|\+)\s*(?:years?|yrs?|months?|monate?n?|y\b)|\b(?:babies|baby|infants?|toddlers?|children|kids|teenagers?|preschoolers?)\b/i.test(n.textContent)&&!/(?:price|fee|chf|date)\s*:/i.test(n.textContent));
  return contextual.map(n=>n.textContent.trim()).join(' | ')||el.querySelector('.autumn-name-link,.gugu-ball-title,.venue-title')?.textContent.trim()||'';
 })()};
});
// Keep the full heading as the option value even when the narrow pill shortens
// its visible label. Otherwise different headings can collide after truncation.
function guideOptions(select,items){
 const old=select.value,seen=new Set(); select.length=1;
 const recipes=new Set(guideItems.filter(x=>x.el.matches('.baking-recipe')).map(x=>x.subtype));
 items.forEach(item=>{const key=norm(item),display=guideTypeLabel({textContent:item});
  if(!key||seen.has(key))return; seen.add(key);
  const evergreen=Array.from(guideRoot.querySelectorAll('[data-evergreen-option]')).some(el=>el.dataset.en===item);
  const fullTitle=evergreen||(select===gs&&recipes.has(item));
  const option=new Option(fullTitle?item:display,key);
  if(fullTitle)option.dataset.fullTitle='true';
  option.title=item;select.add(option);
 });
 select.value=seen.has(old)?old:'all';
}
options(gc,guideChapters.map(chapterTitle));
function populateTypes(){guideOptions(gt,guideItems.filter(x=>gc.value==='all'||norm(x.cat)===gc.value).map(x=>x.type))}
function populateSubtypes(){guideOptions(gs,guideItems.filter(x=>(gc.value==='all'||norm(x.cat)===gc.value)&&(gt.value==='all'||norm(x.type)===gt.value)).map(x=>x.subtype))}
populateTypes();populateSubtypes();
function ageMatch(raw,age){return window.guguAgeMatch(raw,age)}
function updateGuides(){
 const active=[gc,gt,gs,ga].some(s=>s.value!=='all');
 guideRoot.querySelector('.gugu-guides-filters').classList.toggle('has-selection',active);
 guideItems.forEach(x=>{
  x.el.hidden=!((gc.value==='all'||norm(x.cat)===gc.value)&&
   (gt.value==='all'||norm(x.type)===gt.value)&&
   (gs.value==='all'||norm(x.subtype)===gs.value)&&ageMatch(x.ageText,ga.value));
 });
 // Recalculate nested group visibility before the containing chapters.
 [...guideRoot.querySelectorAll('details.autumn-category, details.family-level2, details.guide-subchapter')]
  .sort((a,b)=>{let depth=n=>{let d=0;while(n.parentElement){d++;n=n.parentElement}return d};return depth(b)-depth(a)})
  .forEach(group=>{
   const hasMatch=guideItems.some(x=>group.contains(x.el)&&!x.el.hidden);
   group.hidden=active&&!hasMatch;
   group.open=active?hasMatch:group.hasAttribute('data-evergreen-chapter');
  });
 guideRoot.querySelectorAll('.guide-chapter').forEach(ch=>{
  const hasMatch=guideItems.some(x=>x.chapter===ch&&!x.el.hidden);
  ch.hidden=active&&!hasMatch;
  if(ch.tagName==='DETAILS')ch.open=!active||hasMatch;
 });
}
gc.addEventListener('change',()=>{gt.value='all';gs.value='all';populateTypes();populateSubtypes();updateGuides()});
gt.addEventListener('change',()=>{gs.value='all';populateSubtypes();updateGuides()});
[gs,ga].forEach(el=>el.addEventListener('change',updateGuides));
const kids=byId('kids-deals-content'),family=byId('family-deals-content');
const offerItems=[...offersRoot.querySelectorAll('.deal-card')].map(el=>{
 const scope=el.closest('#kids-deals-content,#family-deals-content');
 const isKids=scope===kids;
 let heading='';
 if(isKids){heading=label(el.closest('.gugu-kids-category-block')?.querySelector('.gugu-kids-category-heading'))}
 else {let prev=el.closest('.deal-list')?.previousElementSibling;while(prev&&!prev.matches('.category-head'))prev=prev.previousElementSibling;heading=label(prev)}
 const raw=el.textContent||'';const discountMatch=raw.match(/[-−]?\s*(\d{1,2})\s*%/);
 return {el,isKids,cat:heading,ageText:(el.querySelector('.family-offer-notes')?.textContent||el.querySelector('.deal-name')?.textContent||''),price:Number((el.querySelector('.price-stack .new')?.textContent||'').match(/CHF\s*([\d’'.,]+)/i)?.[1].replace(/[’',]/g,'')||NaN),discount:discountMatch?Number(discountMatch[1]):0};
});
function currentOfferTab(){let f=byId('tab-deals-family'),k=byId('tab-deals-kids');return f?.checked?'family':'kids'}
function offerCategories(){const isKids=currentOfferTab()==='kids';options(oc,offerItems.filter(x=>x.isKids===isKids).map(x=>x.cat))}
function updateOffers(){let isKids=currentOfferTab()==='kids';offersRoot.querySelector('.gugu-offers-filters').classList.toggle('has-selection',[oc,op,od,oa].some(s=>s.value!=='all'));
 offerItems.forEach(x=>{if(x.isKids!==isKids)return;const price=op.value==='all'||(!Number.isNaN(x.price)&&(op.value==='100+'?x.price>=100:x.price<Number(op.value)));const discount=od.value==='all'||x.discount>=Number(od.value);x.el.hidden=!((oc.value==='all'||norm(x.cat)===oc.value)&&price&&discount&&window.guguAgeMatch(x.ageText,oa.value))});
 offersRoot.querySelectorAll('.gugu-kids-category-block').forEach(block=>{block.hidden=isKids&&!block.querySelector('.deal-card:not([hidden])')});
 offersRoot.querySelectorAll('#family-deals-content .deal-list').forEach(list=>{let visible=[...list.querySelectorAll('.deal-card')].some(card=>!card.hidden);list.hidden=!isKids&&!visible;let head=list.previousElementSibling;if(head?.matches('.category-head,.family-category-head'))head.hidden=!isKids&&!visible});
}
[oc,op,od,oa].forEach(el=>el.addEventListener('change',updateOffers));
['tab-deals-family','tab-deals-kids','tab-deals'].forEach(id=>byId(id)?.addEventListener('change',()=>{offerCategories();updateOffers()}));
function resetGuides(){
 [gc,gt,gs,ga].forEach(select=>select.selectedIndex=0);
 populateTypes();
 populateSubtypes();
 updateGuides();
}
byId('tab-guides').addEventListener('click',resetGuides);
document.querySelectorAll('[data-reset-filters]').forEach(btn=>btn.addEventListener('click',()=>{if(btn.dataset.resetFilters==='guides'){resetGuides()}else{[oc,op,od,oa].forEach(el=>el.selectedIndex=0);updateOffers()}}));
offerCategories();updateGuides();updateOffers();
})();