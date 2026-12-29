
/* Municipality names follow the cantonal lists; evaluate only venue/address fields. */
window.guguGeoLocation=(function(){
 const bl=`Aesch|Allschwil|Anwil|Arboldswil|Arisdorf|Arlesheim|Augst|Bennwil|Biel-Benken|Binningen|Birsfelden|Blauen|Böckten|Bottmingen|Bretzwil|Brislach|Bubendorf|Buckten|Burg im Leimental|Buus|Diegten|Diepflingen|Dittingen|Duggingen|Eptingen|Ettingen|Frenkendorf|Füllinsdorf|Gelterkinden|Giebenach|Grellingen|Häfelfingen|Hemmiken|Hersberg|Hölstein|Itingen|Känerkinden|Kilchberg|Lampenberg|Langenbruck|Laufen|Läufelfingen|Lausen|Lauwil|Liedertswil|Liesberg|Liestal|Lupsingen|Maisprach|Münchenstein|Muttenz|Nenzlingen|Niederdorf|Nusshof|Oberdorf|Oberwil|Oltingen|Ormalingen|Pfeffingen|Pratteln|Ramlinsburg|Reigoldswil|Reinach|Rickenbach|Roggenburg|Röschenz|Rothenfluh|Rümlingen|Rünenberg|Schönenbuch|Seltisberg|Sissach|Tecknau|Tenniken|Therwil|Thürnen|Titterten|Wahlen|Waldenburg|Wenslingen|Wintersingen|Wittinsburg|Zeglingen|Ziefen|Zunzgen|Zwingen`.split('|');
 const bs=`Basel|Riehen|Bettingen|Altstadt Grossbasel|Altstadt Kleinbasel|Am Ring|Bachletten|Breite|Bruderholz|Gundeldingen|Gundeli|St. Alban|St. Johann|St. Jakobs|Iselin|Gotthelf|Hirzbrunnen|Klybeck|Kleinhüningen|Kleinbasel|Grossbasel|Matthäus|Rosental|Wettstein|Vorstädte|Erlenmatt|Rhein|Rheinufer|Rheinbord`.split('|');
 const foreign=`Weil am Rhein|Lörrach|Saint-Louis|St. Louis|Huningue|Grenzach|Wyhlen|Mulhouse|Bad Säckingen|Deutschland|Germany|Frankreich|France|Elsass|Alsace|Friedlingen|Hésingue|Hégenheim|Village-Neuf|Rheinfelden (Baden)`.split('|');
 const norm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/ß/g,'ss').replace(/[’‘]/g,"'");
 const hit=(s,arr)=>arr.some(n=>{let escaped=norm(n).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');return new RegExp('(^|[^a-z])'+escaped+'(?=$|[^a-z])').test(norm(s))});
 function classify(venue,postcode){
  let v=(venue||'').replace(/^\s*📍\s*/,'').trim();
  // Named municipalities beat ambiguous street names and institution names.
  if(hit(v,foreign)||/\b(?:DE|FR)[-\s]?\d{4,5}\b/i.test(v))return 'nearby';
  if(hit(v,bl))return 'basel-land';
  if(hit(v,['Riehen','Bettingen']))return 'basel-stadt';
  let codes=((postcode||'')+' '+v).match(/\b\d{4}\b/g)||[];
  if(codes.length){let groups=new Set(codes.map(p=>{let n=Number(p);if(n>=4000&&n<=4059||n===4125)return 'basel-stadt';if(n>=4100&&n<=4499)return 'basel-land';return null}).filter(Boolean));if(groups.size===1)return [...groups][0];}
  if(hit(v,bs))return 'basel-stadt';
  return null; // Other Swiss cantons and unknown locations never become Nearby.
 }
 function event(row){let icon=row.querySelector('.event-meta :is([aria-label="Venue"],[aria-label="Veranstaltungsort"])');return classify(icon?.parentElement?.textContent||'','');}
 function guide(el){
  let lines=[...el.querySelectorAll('.autumn-detail-line,.gugu-ball-detail,.venue-detail,.sports-detail')].map(n=>n.textContent.trim());
  let addresses=lines.filter(t=>/\b(?:Postcode|Postal Code|PLZ|Address|Adresse|Venue|Location)\s*:/i.test(t)||/\b(?:4\d{3}|DE[- ]?\d{5}|FR[- ]?\d{5})\b/.test(t));
  let context=el.querySelector('.autumn-place-context')?.textContent||'';
  if(context)return classify(context,'');
  let primary=addresses.join(' | ');
  if(primary)return classify(primary,'');
  // Some guide cards show their municipality directly in a detail without a postcode.
  let locations=lines.filter(t=>hit(t,bl)||hit(t,bs)||hit(t,foreign));
  if(!locations.length)locations=[el.querySelector('.gugu-ball-title')?.textContent||''];
  return classify(locations.join(' | '),'');
 }
 return {classify,event,guide};
})();
