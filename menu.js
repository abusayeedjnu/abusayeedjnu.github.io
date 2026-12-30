(function(){
const $=i=>document.getElementById(i);
const menus=[
  {link:document.querySelector('nav a[href="/tools/"]'),menu:$('toolmenu')},
  {link:document.querySelector('nav a[href="/projects/"]'),menu:$('projectmenu')},
  {link:document.querySelector('nav a.pf'),menu:$('profilemenu')}
];
let timer;
function hideAll(except){
  menus.forEach(({link,menu})=>{if(menu!==except&&menu){menu.hidden=true;link&&link.setAttribute('aria-expanded','false')}})
}
menus.forEach(({link,menu})=>{
  if(!link||!menu)return;
  function show(){
    clearTimeout(timer);hideAll(menu);menu.hidden=false;
    const b=link.getBoundingClientRect();
    menu.style.top=(b.bottom+8)+'px';
    menu.style.left=Math.max(8,Math.min(b.left,innerWidth-menu.offsetWidth-8))+'px';
    link.setAttribute('aria-expanded','true');
  }
  function hide(){menu.hidden=true;link.setAttribute('aria-expanded','false')}
  const later=()=>{timer=setTimeout(hide,250)};
  [link,menu].forEach(el=>{el.addEventListener('pointerenter',e=>{if(e.pointerType=='mouse')show()});el.addEventListener('pointerleave',e=>{if(e.pointerType=='mouse')later()})});
  link.addEventListener('click',function(event){
    if(link.classList.contains('pf')){
      event.preventDefault();
      if(!menu.hidden&&event.pointerType!=='mouse'){hide();}else{show();}
      return;
    }
    hide();
  });
  link.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();show();menu.querySelector('a').focus()}});
  menu.addEventListener('click',hide);
});
document.addEventListener('pointerdown',e=>{menus.forEach(({link,menu})=>{if(menu&&!menu.contains(e.target)&&link&&!link.contains(e.target)){menu.hidden=true;link.setAttribute('aria-expanded','false')}})});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideAll()});
addEventListener('scroll',()=>hideAll(),{passive:true});
})();