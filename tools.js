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
let deg=true,last=0,mem=0;
function evaluate(src){
const t=src.replace(/×/g,'*').replace(/÷/g,'/').replace(/−/g,'-').match(/\d+\.?\d*(E[+-]?\d+)?|\.\d+(E[+-]?\d+)?|asinh|acosh|atanh|asin|acos|atan|sinh|cosh|tanh|sin|cos|tan|log|ln|cbrt|abs|exp|mod|Ans|[^\s]/g)||[];
let i=0;
const rad=x=>deg?x*Math.PI/180:x, inv=x=>deg?x*180/Math.PI:x, z=x=>Math.abs(x)<1e-12?0:x;
const F={sin:x=>z(Math.sin(rad(x))),cos:x=>z(Math.cos(rad(x))),tan:x=>z(Math.cos(rad(x)))===0?NaN:z(Math.tan(rad(x))),asin:x=>inv(Math.asin(x)),acos:x=>inv(Math.acos(x)),atan:x=>inv(Math.atan(x)),sinh:Math.sinh,cosh:Math.cosh,tanh:Math.tanh,asinh:Math.asinh,acosh:Math.acosh,atanh:Math.atanh,log:Math.log10,ln:Math.log,'√':Math.sqrt,cbrt:Math.cbrt,abs:Math.abs,exp:Math.exp};
const fact=n=>{if(n<0||n%1)return NaN;if(n>170)return Infinity;let r=1;for(let k=2;k<=n;k++)r*=k;return r};
const eat=c=>t[i]===c&&++i;
function expr(){let v=term();while(t[i]=='+'||t[i]=='-'){const o=t[i++],s=i;let r=term();if(t[i-1]=='%'&&/^[\d.]/.test(t[s])&&i==s+2)r*=v;v=o=='+'?v+r:v-r}return v}
function term(){let v=unary();for(;;){const o=t[i];
if(o=='*'){i++;v*=unary()}else if(o=='/'){i++;v/=unary()}else if(o=='mod'){i++;v%=unary()}
else if(o=='C'||o=='P'){i++;const r=unary();v=(r>v||r<0||r%1)?NaN:fact(v)/fact(v-r)/(o=='C'?fact(r):1);v=Math.round(v)}
else if(o!==undefined&&(/^[\d.(πe√]|^[a-z]{2}|^Ans/.test(o))&&o!='mod')v*=unary();else return v}}
function unary(){if(eat('-'))return -unary();if(eat('+'))return unary();return power()}
function power(){let v=postfix();if(eat('^'))v=Math.pow(v,unary());return v}
function postfix(){let v=atom();for(;;){if(eat('!'))v=fact(v);else if(eat('%'))v/=100;else return v}}
function atom(){const k=t[i++];
if(k=='('){const v=expr();eat(')');return v}
if(k=='π')return Math.PI;if(k=='e')return Math.E;if(k=='Ans')return last;
if(F[k])return F[k](postfix());
if(/^[\d.]/.test(k||''))return Number(k);
throw 0}
const v=expr();if(i<t.length)throw 0;return v}
const fmt=v=>Number.isFinite(v)?String(Number(v.toPrecision(12))):'Math error';
const ex=$('ex'),out=$('ans');
const keys=(id,list)=>list.split(' ').forEach(k=>{const b=document.createElement('button');b.type='button';const [label,ins]=k.split('|');b.textContent=label;if(label=='=')b.className='eq';b.onclick=()=>press(label,ins||label);$(id).append(b)});
function preview(){try{out.textContent='= '+(ex.value?fmt(evaluate(ex.value)):0)}catch(_){out.textContent='= …'}}
function solve(){if(!ex.value)return;let v;try{v=evaluate(ex.value)}catch(_){out.textContent='Check the expression';return}
out.textContent='= '+fmt(v);if(!Number.isFinite(v))return;const li=document.createElement('li');li.textContent=ex.value+' = '+fmt(v);$('hist').prepend(li);if($('hist').children.length>5)$('hist').lastChild.remove();last=v;ex.value=fmt(v).replace('e','E')}
function press(label,ins){
if(label=='=')return solve();
if(label=='AC')ex.value='';else if(label=='⌫')ex.value=ex.value.slice(0,-1);
else if(label=='MC')mem=0;else if(label=='M+'||label=='M−'){try{const v=ex.value?evaluate(ex.value):last;if(Number.isFinite(v))mem+=label=='M+'?v:-v}catch(_){}return}
else if(label=='±')ex.value=ex.value.startsWith('-(')&&ex.value.endsWith(')')?ex.value.slice(2,-1):'-('+ex.value+')';
else ex.value+=label=='MR'?'('+String(mem).replace('e','E')+')':ins;
preview()}
keys('gen','AC ⌫ % ÷ 7 8 9 × 4 5 6 − 1 2 3 + ± 0 . =');
keys('sci','sin|sin( cos|cos( tan|tan( ( ) sin⁻¹|asin( cos⁻¹|acos( tan⁻¹|atan( π e sinh|sinh( cosh|cosh( tanh|tanh( x²|^2 x³|^3 sinh⁻¹|asinh( cosh⁻¹|acosh( tanh⁻¹|atanh( xʸ|^ 1/x|^(-1) √|√( ∛|cbrt( ʸ√x|^(1÷ n!|! abs|abs( log|log( ln|ln( 10ˣ|10^( eˣ|exp( mod nCr|C nPr|P EXP|E Ans MC MR M+ M−');
ex.oninput=preview;ex.onkeydown=e=>{if(e.key=='Enter')solve()};
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x==b));$('sci').hidden=$('ang').hidden=b.dataset.m!='sci'});
$('ang').onclick=()=>{deg=!deg;$('ang').textContent=deg?'DEG':'RAD';preview()};

const link=document.querySelector('nav a[href="#tools"]'),menu=$('toolmenu');let timer;
function show(){clearTimeout(timer);menu.hidden=false;const b=link.getBoundingClientRect();menu.style.top=(b.bottom+8)+'px';menu.style.left=Math.max(8,Math.min(b.left,innerWidth-menu.offsetWidth-8))+'px';link.setAttribute('aria-expanded','true')}
function hide(){menu.hidden=true;link.setAttribute('aria-expanded','false')}
const later=()=>{timer=setTimeout(hide,250)};
[link,menu].forEach(el=>{el.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')show()});el.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')later()});el.addEventListener('focusin',()=>{if(el==menu)clearTimeout(timer)})});
link.addEventListener('click',e=>{e.preventDefault();menu.hidden?show():hide()});
link.addEventListener('keydown',e=>{if(e.key=='ArrowDown'){e.preventDefault();show();menu.querySelector('a').focus()}});
menu.addEventListener('click',hide);
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!link.contains(e.target))hide()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')hide()});
addEventListener('scroll',hide,{passive:true});
})();
