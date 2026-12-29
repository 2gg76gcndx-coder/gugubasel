/* Progressive enhancement: the current weekend calendar stays in index.html, the single source of truth. */
(() => {
  'use strict';
  const section=document.querySelector('[data-weekend-root]');
  const target=document.getElementById('weekend-live');
  if (!section || !target) return;
  const de=section.dataset.language==='de';
  const dateParts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Zurich',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const part=type=>dateParts.find(p=>p.type===type)?.value||'';
  const today=part('year')+'-'+part('month')+'-'+part('day');
  const clean=value=>String(value||'').replace(/\s+/g,' ').replace(/\s*↗\s*$/,'').trim();
  function safeUrl(value,base){
    try {const url=new URL(value,base);return ['https:','http:'].includes(url.protocol)?url.href:null;} catch {return null;}
  }
  function render(doc,base){
    const fragment=document.createDocumentFragment();
    let count=0;
    for(const id of ['sat-panel','sun-panel']){
      const panel=doc.getElementById(id);
      const heading=panel?.querySelector('h2');
      if(!panel||!heading)continue;
      const date=panel.querySelector('[data-date]')?.getAttribute('data-date')||'';
      const dateLabel=(de?heading.getAttribute('data-date-de'):heading.getAttribute('data-date-en'))||clean(heading.textContent);
      const details=document.createElement('details');
      details.open=date>=today;
      const summary=document.createElement('summary');
      summary.textContent=dateLabel;
      const status=document.createElement('span');status.className='date-status';
      if(/^\d{4}-\d{2}-\d{2}$/.test(date)&&date<today){status.textContent=de?'Vergangener Plan – nicht bevorstehend':'Past plan – not upcoming';summary.append(status);}
      details.append(summary);
      const list=document.createElement('ol');
      const seen=new Set();
      for(const group of panel.querySelectorAll('section.event-group')){
        if(/GUGU PICKS/i.test(clean(group.querySelector('.weekend-chapter-name')?.textContent)))continue;
        for(const row of group.querySelectorAll('article.event-row')){
          const provider=row.querySelector('.event-name a');
          if(!provider)continue;
          const name=clean(provider.textContent);
          const meta=[...row.querySelectorAll('.event-meta strong')].map(el=>clean(el.textContent)).filter(Boolean);
          const key=name.toLowerCase()+'|'+(meta[0]||'').toLowerCase();
          if(!name||seen.has(key))continue;
          seen.add(key);
          const li=document.createElement('li');
          const href=safeUrl(provider.getAttribute('href'),base);
          if(href){const a=document.createElement('a');a.href=href;a.rel='noopener noreferrer';a.textContent=name;li.append(a);}
          else li.append(document.createTextNode(name));
          const info=document.createElement('span');info.className='event-detail';info.textContent=meta.join(' · ');li.append(info);list.append(li);count++;
        }
      }
      if(list.children.length){details.append(list);fragment.append(details);}
    }
    if(!count)throw new Error('No calendar rows found');
    target.replaceChildren(fragment);
  }
  fetch(section.dataset.weekendRoot,{cache:'no-cache',credentials:'same-origin'})
    .then(response=>{if(!response.ok)throw new Error('Calendar unavailable');return response.text().then(text=>({text,base:response.url}));})
    .then(({text,base})=>render(new DOMParser().parseFromString(text,'text/html'),base))
    .catch(()=>{ /* The static provider link and evergreen ideas remain usable. */ });
})();
