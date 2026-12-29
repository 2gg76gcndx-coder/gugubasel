
/* The same age policy applies to weekend plans, guides, and offers. */
window.guguAgeMatch=function(text,selected){
 if(selected==='all')return true;
 const t=(text||'').toLowerCase().replace(/[–—−]/g,'-').replace(/\s+/g,' ');
 const band=selected==='10+'?[10,17]:selected.split('-').map(Number);
 if(!Number.isFinite(band[0])||!Number.isFinite(band[1]))return false;
 const ranges=[];
 const add=(a,b)=>{a=+a;b=+b;if(a>=0&&a<=17&&b>=a&&b<=20)ranges.push([a,Math.min(b,17)])};
 const capture=(re,fn)=>{let m;while((m=re.exec(t)))fn(m)};
 // An explicit child age takes priority over descriptive labels and adult ages.
 capture(/\b(?:ages?|aged|alter|ab|from|recommended (?:for )?ages?|children aged|kids aged)\s*:?\s*(\d{1,2})\s*(?:-|to|bis)\s*(\d{1,2})\b/g,m=>add(m[1],m[2]));
 capture(/\b(\d{1,2})\s*(?:-|to|bis)\s*(\d{1,2})\s*(?:years?|yrs?|y\b|jahre?n?|jährige|jahrige)\b/g,m=>add(m[1],m[2]));
 capture(/\b(?:ages?|aged|alter|ab|from|recommended (?:for )?ages?)\s*:?\s*(\d{1,2})\s*\+/g,m=>add(m[1],17));
 capture(/\b(\d{1,2})\s*\+\s*(?:years?|yrs?|y\b|jahre?n?)/g,m=>add(m[1],17));
 capture(/\b(?:ages?|aged|alter|ab|from|recommended (?:for )?ages?)\s*:?\s*(\d{1,2})\s*(?:years?|yrs?|jahre?n?|jährige|jahrige)\b/g,m=>add(m[1],17));
 capture(/\b(?:children|kids|kinder)\s+(?:aged?|ab)\s*(\d{1,2})\b/g,m=>add(m[1],17));
 capture(/\b(?:published )?age rating\s*:\s*(\d{1,2})\b/g,m=>add(m[1],17));
 capture(/\b(?:ages?|alter)\s*:\s*(\d{1,2})\b(?!\s*(?:-|\+|to|bis))/g,m=>add(m[1],m[1]));
 capture(/\b(?:age|ages|alter)\s*:\s*(?:approx\.?\s*)?(\d{1,2})\s*(?:years?|yrs?|y\b)/g,m=>add(m[1],m[1]));
 capture(/\b(?:children|kids|toddlers?|babies|infants?)?\s*(?:up to|until|bis)\s*(?:approx\.?\s*)?(\d{1,2})\s*(?:years?|yrs?)\b/g,m=>add(0,m[1]));
 // Month ranges are infant ages, not years; a range ending at 36 months includes age 3.
 capture(/\b(\d{1,2})\s*(?:-|to|bis)\s*(\d{1,2})\s*(?:months?|monate?n?)\b/g,m=>add(Math.floor(+m[1]/12),Math.floor(+m[2]/12)));
 capture(/\b(\d{1,2})\s*\+\s*(?:months?|monate?n?)\b/g,m=>add(Math.floor(+m[1]/12),2));
 if(ranges.length)return ranges.some(([a,b])=>a<=band[1]&&b>=band[0]&&(a===b||b>band[0]));
 if(/\ball ages\b|\ball age groups\b/.test(t))return true;
 if(/\b(?:from birth|newborns?|babies|baby|infants?|sauglings?|säuglings?)\b/.test(t))add(0,2);
 if(/\b(?:toddlers?|krabbelkinder)\b/.test(t))add(1,3);
 if(/\b(?:preschoolers?|kindergarten)\b/.test(t))add(3,6);
 if(/\b(?:primary.school children|primary school|school-age|school children)\b/.test(t))add(6,12);
 if(/\b(?:children|kids|families|family|kinder|familien|young people)\b/.test(t))add(3,17);
 if(/\b(?:teenagers?|teens|adolescents?|jugendliche)\b/.test(t))add(13,17);
 if(ranges.length)return ranges.some(([a,b])=>a<=band[1]&&b>=band[0]&&(a===b||b>band[0]));
 // Unspecified child ages include every non-baby band. Babies require an explicit cue.
 return band[0]>=3 && !/\b(?:adults? only|only adults|18\+|16\+)\b/.test(t);
};
