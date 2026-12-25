(function(){
const $=id=>document.getElementById(id);
if(!$('live'))return;
const tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';
const t12=(d,z)=>d.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:true,timeZone:z});
function tick(){const n=new Date();
$('lv-time').textContent=t12(n);
$('lv-date').textContent=n.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
$('lv-tz').textContent=(tz?tz.replace(/_/g,' ')+' · ':'')+'UTC'+(n.getTimezoneOffset()<=0?'+':'-')+String(Math.floor(Math.abs(n.getTimezoneOffset())/60)).padStart(2,'0')+':'+String(Math.abs(n.getTimezoneOffset())%60).padStart(2,'0');
$('lv-dhaka').textContent='Dhaka '+t12(n,'Asia/Dhaka');}
tick();setInterval(tick,1000);
const get=(u,ms=6000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);return fetch(u,{signal:c.signal}).then(r=>{if(!r.ok)throw 0;return r.json()}).finally(()=>clearTimeout(t))};
const norm={
a:d=>{if(!d.success)throw 0;const c=d.connection||{};return{ip:d.ip,asn:c.asn?'AS'+c.asn:'',isp:c.isp||c.org||'',place:[d.city,d.country].filter(Boolean).join(', ')}},
b:d=>{if(!d.ip)throw 0;return{ip:d.ip,asn:d.asn||'',isp:d.org||'',place:[d.city,d.country_name].filter(Boolean).join(', ')}},
c:d=>{if(!d.ip)throw 0;return{ip:d.ip,asn:'',isp:'',place:''}}};
function show(r){
$('lv-ip').textContent=r.ip;$('lv-asn').textContent=r.asn||'Not available';
$('lv-isp').textContent=r.isp||'Not available';$('lv-place').textContent=r.place||'Not available';
$('lv-copy').hidden=false;$('live').classList.add('ready')}
function fail(){['lv-ip','lv-asn','lv-isp','lv-place'].forEach(i=>$(i).textContent='Unavailable');$('lv-note').textContent='Could not look up your connection. An ad blocker or a network filter may be blocking the request.'}
get('https://ipwho.is/').then(norm.a)
.catch(()=>get('https://ipapi.co/json/').then(norm.b))
.catch(()=>get('https://api.ipify.org?format=json').then(norm.c))
.then(show,fail);
$('lv-copy').onclick=function(){const v=$('lv-ip').textContent,b=this;
(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(()=>{b.textContent='Copied';setTimeout(()=>b.textContent='Copy IP',1500)},()=>{b.textContent='Copy failed';setTimeout(()=>b.textContent='Copy IP',1500)})};
})();
