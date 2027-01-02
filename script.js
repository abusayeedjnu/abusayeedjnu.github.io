(function () {
  const root = document.documentElement;
  const themeButton = document.getElementById("theme");
  const header = document.querySelector("header");
  const sections = [...document.querySelectorAll("main section[id]")];
  const navLinks = [...document.querySelectorAll("nav a[href^='#']")];

  try {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    root.setAttribute("data-theme", savedTheme || "dark");
  } catch (_) {}

  themeButton.addEventListener("click", function () {
    const isDark = root.getAttribute("data-theme") === "dark";
    const nextTheme = isDark ? "light" : "dark";
    root.setAttribute("data-theme", nextTheme);
    try { localStorage.setItem("theme", nextTheme); } catch (_) {}
  });

  window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 12);
  }, { passive: true });

  const revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll("section, .network-card, .skill-card").forEach(function (element) {
    element.classList.add("reveal");
    revealObserver.observe(element);
  });

  const sectionObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      navLinks.forEach(function (link) {
        link.classList.toggle("active", link.getAttribute("href") === "#" + entry.target.id);
      });
    });
  }, { rootMargin: "-35% 0px -55%", threshold: 0 });

  sections.forEach(function (section) { sectionObserver.observe(section); });
})();

(function(){const $=i=>document.getElementById(i),o=$('out'),cli=$('cli');
if(!o||!cli)return;
const q=s=>[...document.querySelectorAll(s)].map(e=>e.textContent.trim());
const c={help:()=>'Commands: whoami, experience, skills, education, contact, tools, clear',
whoami:()=>window.siteWhoami||'Abu Sayeed Chowdhury\nAssistant System Engineer, Core Access Team\nAmber IT Limited, Dhaka',
experience:()=>q('#experience li').join('\n'),
skills:()=>[...document.querySelectorAll('.skill-card')].map(k=>'['+k.querySelector('h3').textContent+'] '+[...k.querySelectorAll('li')].map(l=>l.textContent).join(', ')).join('\n')||'See Skills on the Profile Page: /profile/#skills',
education:()=>q('#education .entry h3').join('\n')||'See Education on the Profile Page: /profile/#education',
contact:()=>[...document.querySelectorAll('.contact-links a')].map(a=>[...a.children].map(s=>s.textContent).join(': ')).join('\n')||'Open the Contact Section on the Home Page: /#contact',
tools:()=>q('#toolmenu a').join('\n')};
function run(v){const n=v.trim().toLowerCase();if(!n)return;if(n=='clear'){o.textContent='';return}o.textContent+='$ '+v.trim()+'\n'+(Object.hasOwn(c,n)?c[n]():'Command Not Found. Type help.')+'\n\n';o.scrollTop=o.scrollHeight}
document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>run(b.textContent));
$('cli').onsubmit=e=>{e.preventDefault();run($('cmd').value);$('cmd').value=''};
o.textContent='Type help or Click a Command Below.\n\n';run('whoami')})();