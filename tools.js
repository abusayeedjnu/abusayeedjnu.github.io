(function(){
const $=i=>document.getElementById(i);
for(let i=0;i<=32;i++)$('cidr').add(new Option('/'+i,i,i==24,i==24));
const str=n=>[24,16,8,0].map(s=>(n>>>s)&255).join('.');
function calc(){const p=$('ip').value.trim().split('.'),c=+$('cidr').value;
if(p.length!=4||p.some(x=>!/^\d{1,3}$/.test(x)||+x>255)){$('res').textContent='Enter an IPv4 address such as 192.168.1.10';return}
const ip=p.reduce((a,x)=>a*256+ +x,0),m=c?(-1<<(32-c))>>>0:0,n=(ip&m)>>>0,bc=(n|~m)>>>0,w=c>=31;
const rows={Network:str(n),Mask:str(m),Broadcast:c>=31?'none':str(bc),'First host':str(w?n:n+1),'Last host':str(w?bc:bc-1),'Usable hosts':w?2**(32-c):2**(32-c)-2};
$('res').innerHTML=Object.entries(rows).map(([k,v])=>`<span><b>${k}:</b> ${v}</span>`).join('')}
$('ip').oninput=$('cidr').onchange=calc;calc();
const C={help:'whoami, skills, contact, clear',whoami:'Abu Sayeed, Assistant System Engineer, Core Access Team, Amber IT Limited',skills:'VLAN, routing and switching, monitoring, troubleshooting, Linux, Windows',contact:'abusayeedjnu13@gmail.com'};
$('in').onkeydown=e=>{if(e.key!='Enter')return;const v=e.target.value.trim().toLowerCase();e.target.value='';const l=$('log');l.textContent=v=='clear'?'':l.textContent+'\n$ '+v+'\n'+(C[v]||'Unknown command. Type help.');l.scrollTop=l.scrollHeight};
const fx=n=>String(+n.toFixed(2));
function vlsm(){
const m=$('vb').value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/);
const need=$('vr').value.split(/[\s,]+/).filter(Boolean).map(Number);
if(!m||m.slice(1,5).some(x=>+x>255)||+m[5]>30||!need.length||need.some(x=>!Number.isInteger(x)||x<1)){$('vo').textContent='Enter a base network such as 10.0.0.0/24 (prefix up to /30) and whole host counts such as 100, 50, 25.';return}
const c=+m[5],total=2**(32-c);let base=m.slice(1,5).reduce((a,x)=>a*256+ +x,0);base=Math.floor(base/total)*total;
const end=base+total,out=['Base network: '+str(base)+'/'+c,''];let cur=base;
for(const h of need.slice().sort((a,b)=>b-a)){const bits=Math.max(2,Math.ceil(Math.log2(h+2))),size=2**bits;
cur=Math.ceil(cur/size)*size;
if(cur+size>end){out.push('Not enough space left for '+h+' hosts. Use a larger base network.');break}
out.push(String(h).padStart(5)+' hosts  '+str(cur)+'/'+(32-bits)+'  mask '+str((-1<<bits)>>>0)+'  hosts '+str(cur+1)+' - '+str(cur+size-2)+'  broadcast '+str(cur+size-1));
cur+=size}
out.push('','Used '+(cur-base)+' of '+total+' addresses.');$('vo').textContent=out.join('\n')}
function fiber(){const v=id=>parseFloat($(id).value);
if(['ft','fl','fa','fc','fj','fr'].some(i=>!Number.isFinite(v(i)))||['fl','fa','fc','fj'].some(i=>v(i)<0)){$('fo').textContent='Enter valid numbers.';return}
const f=v('fl')*v('fa'),s=+$('fs').value,k=v('fc')*0.3,j=v('fj')*0.1,tot=f+s+k+j,rx=v('ft')-tot,mg=rx-v('fr');
const st=mg>=3?'Good: 3 dB or more of margin':mg>=0?'Tight: less than 3 dB of margin':'Fail: below receiver sensitivity';
$('fo').textContent=['Fiber loss:      '+fx(f)+' dB','Splitter loss:   '+fx(s)+' dB','Connector loss:  '+fx(k)+' dB','Splice loss:     '+fx(j)+' dB','Total loss:      '+fx(tot)+' dB','Received power:  '+fx(rx)+' dBm','Margin:          '+fx(mg)+' dB','Result:          '+st].join('\n')}
function bw(){const s=parseFloat($('bs').value),z=parseFloat($('bz').value),u=+$('bu').value;
if(!(s>0)||!(z>0)){$('bo').textContent='Enter a speed and file size greater than zero.';return}
const sec=z*u*8/s,H=Math.floor(sec/3600),M=Math.floor(sec%3600/60),S=Math.round(sec%60);
const t=(H?H+' h ':'')+(H||M?M+' min ':'')+S+' s';
$('bo').textContent=['Speed:          '+fx(s)+' Mbps = '+fx(s/8)+' MB/s','Download time:  '+t+' ('+fx(sec)+' seconds)'].join('\n')}
document.querySelectorAll('#vlsm input').forEach(e=>e.oninput=vlsm);
document.querySelectorAll('#fiber input,#fiber select').forEach(e=>e.oninput=fiber);
document.querySelectorAll('#bandwidth input,#bandwidth select').forEach(e=>e.oninput=bw);
vlsm();fiber();bw();
})();
