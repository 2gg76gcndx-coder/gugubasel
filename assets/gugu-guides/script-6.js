
(function(w,d){
'use strict';
if(d.documentElement.classList.contains('gugu-offers-embed'))return;
var key='gugu-analytics-consent-v1',maxAge=180*86400000,loaded=false,choice=null;
var banner=d.getElementById('gugu-consent'),close=d.getElementById('gugu-consent-close'),returnFocus=null;
function cookie(name){var prefix=name+'=';var parts=d.cookie.split(';');for(var i=0;i<parts.length;i++){var c=parts[i].trim();if(c.indexOf(prefix)===0)return decodeURIComponent(c.slice(prefix.length));}return null;}
function getStored(){var raw=null;try{raw=w.localStorage.getItem(key);}catch(e){}if(!raw)raw=cookie(key);try{var v=JSON.parse(raw);if(v&&v.version===1&&(v.value==='accepted'||v.value==='rejected')&&typeof v.time==='number'&&v.time<=Date.now()&&Date.now()-v.time<maxAge)return v.value;}catch(e){}return null;}
function save(value){var raw=JSON.stringify({version:1,value:value,time:Date.now()});try{w.localStorage.setItem(key,raw);}catch(e){}d.cookie=key+'='+encodeURIComponent(raw)+'; Max-Age=15552000; Path=/; SameSite=Lax'+(w.location.protocol==='https:'?'; Secure':'');choice=value;}
var params=new URLSearchParams(w.location.search),cmd=params.get('gugu_owner'),owner=false;
try{owner=w.localStorage.getItem('gugu_owner_no_clarity')==='1';}catch(e){}owner=owner||cookie('gugu_owner_no_clarity')==='1';
if(cmd==='on'||cmd==='off'){owner=cmd==='on';try{if(owner)w.localStorage.setItem('gugu_owner_no_clarity','1');else w.localStorage.removeItem('gugu_owner_no_clarity');}catch(e){}d.cookie='gugu_owner_no_clarity='+(owner?'1':'')+'; Max-Age='+(owner?'315360000':'0')+'; Path=/; SameSite=Lax'+(w.location.protocol==='https:'?'; Secure':'');params.delete('gugu_owner');try{w.history.replaceState(w.history.state,'',w.location.pathname+(params.toString()?'?'+params:'')+w.location.hash);}catch(e){}}
function clearCookies(){['_clck','_clsk'].forEach(function(name){var bases=[''];var host=w.location.hostname.split('.');for(var i=0;i<host.length-1;i++)bases.push(host.slice(i).join('.'));bases.forEach(function(domain){d.cookie=name+'=; Max-Age=0; Path=/'+(domain?'; Domain='+domain:'')+'; SameSite=Lax'+(w.location.protocol==='https:'?'; Secure':'');});});}
function start(){if(loaded||owner||choice!=='accepted')return;loaded=true;if(typeof w.guguStartGTM==='function')w.guguStartGTM();if(typeof w.guguStartGA4==='function')w.guguStartGA4();w.clarity=w.clarity||function(){(w.clarity.q=w.clarity.q||[]).push(arguments);};w.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'granted'});var tag=d.createElement('script');tag.async=true;tag.src='https://www.clarity.ms/tag/ypd5sz8urr';d.head.appendChild(tag);}
function hide(){banner.hidden=true;if(returnFocus){returnFocus.focus();returnFocus=null;}}
function select(value){save(value);hide();if(value==='accepted')start();else{if(loaded&&w.clarity)w.clarity('consentv2',{ad_Storage:'denied',analytics_Storage:'denied'});clearCookies();if(loaded)w.location.reload();}}
d.getElementById('gugu-consent-accept').addEventListener('click',function(){select('accepted');});
d.getElementById('gugu-consent-reject').addEventListener('click',function(){select('rejected');});
d.querySelectorAll('.gugu-privacy-settings').forEach(function(button){button.addEventListener('click',function(){returnFocus=button;banner.hidden=false;close.hidden=!choice;d.getElementById('gugu-consent-reject').focus();});});
close.addEventListener('click',hide);
choice=getStored();if(choice==='accepted')start();else clearCookies();if(!choice&&!owner)banner.hidden=false;
})(window,document);
