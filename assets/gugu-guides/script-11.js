
(function(){
  const ids=['gugu-filter-type','gugu-filter-location','gugu-filter-age','gugu-guides-category','gugu-guides-type','gugu-guides-subtype','gugu-guides-age','gugu-offers-category','gugu-offers-price','gugu-offers-discount','gugu-offers-age'];
  const shorten={'Activities & Attractions':'Activities','Theme Parks & Attractions':'Theme Parks','Other Clothes & Accessories':'Clothes & Accessories','Overalls & Rain Sets':'Overalls & Rain','Sports & Outdoor':'Sports & Outdoor'};
  function format(value){
    let t=String(value||'').replace(/\s+/g,' ').trim();
    // Remove counts only when they appear as a suffix, not ages, prices, or percentages.
    t=t.replace(/\s*(?:\(\s*\d+\s*\)|\[\s*\d+\s*\]|[·•]\s*\d+|\s+\d+\s*(?:items?|results?|places?|offers?|guides?)?)\s*$/i,'').trim();
    t=t.replace(/\s+\d+$/,'').trim();
    t=t.toLocaleLowerCase('en').replace(/(^|[\s/&–—-])([a-zà-ž])/g,(m,sep,c)=>sep+c.toLocaleUpperCase('en'))
       .replace(/\bChf\b/g,'CHF').replace(/\bEu\b/g,'EU');
    t=shorten[t]||t;
    if([...t].length>20){
      t=t.replace(/\bAnd\b/g,'&').replace(/\bActivities\b/g,'Activities').replace(/\bAccessories\b/g,'Access.').replace(/\bAttractions\b/g,'Attractions');
      if([...t].length>20){let words=t.split(' '),out='';for(const w of words){if((out?out.length+1:0)+w.length>20)break;out+=(out?' ':'')+w;}t=out||[...t].slice(0,20).join('');}
    }
    return t;
  }
  function apply(){ids.forEach(id=>{const sel=document.getElementById(id);if(!sel)return;Array.from(sel.options).forEach(o=>{if(o.dataset.fullTitle||o.dataset.guguTranslated)return;let next=format(o.textContent);if(id==='gugu-guides-type'&&o.value!=='all'){next=next.replace(/\bBasel\b/gi,'BS').replace(/\s*(?:\(\d+\)|\[\d+\]|\d+)\s*$/,'').trim();if([...next].length>18){let out='';for(const word of next.split(' ')){if([...((out?out+' ':'')+word)].length>18)break;out+=(out?' ':'')+word;}next=out||[...next].slice(0,18).join('');}}if(next&&next!==o.textContent)o.textContent=next;});});}
  function init(){apply();const observer=new MutationObserver(apply);ids.forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el,{childList:true,subtree:true,characterData:true});});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
