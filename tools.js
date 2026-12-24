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
})();
