(function(){
const $=i=>document.getElementById(i);
const link=document.querySelector('nav a[href="tools.html"]'),menu=$('toolmenu');let timer;
function show(){clearTimeout(timer);menu.hidden=false;const b=link.getBoundingClientRect();menu.style.top=(b.bottom+8)+'px';menu.style.left=Math.max(8,Math.min(b.left,innerWidth-menu.offsetWidth-8))+'px';link.setAttribute('aria-expanded','true')}
function hide(){menu.hidden=true;link.setAttribute('aria-expanded','false')}
const later=()=>{timer=setTimeout(hide,250)};
[link,menu].forEach(el=>{el.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')show()});el.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')later()});el.addEventListener('focusin',()=>{if(el==menu)clearTimeout(timer)})});
link.addEventListener('click',hide);
link.addEventListener('keydown',e=>{if(e.key=='ArrowDown'){e.preventDefault();show();menu.querySelector('a').focus()}});
menu.addEventListener('click',hide);
document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target)&&!link.contains(e.target))hide()});
document.addEventListener('keydown',e=>{if(e.key=='Escape')hide()});
addEventListener('scroll',hide,{passive:true});
})();
