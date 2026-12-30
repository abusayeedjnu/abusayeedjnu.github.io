(function () {
  async function load() {
    if (!window.supabase) return;
    const db = window.supabase.createClient("https://oyojyggdeyulhkbccozt.supabase.co", "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd", { auth: { persistSession: false } });
    const { data, error } = await db.from("portfolio_content").select("content").eq("id", "main").maybeSingle();
    if (!error && data?.content) apply(data.content);
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function apply(data) {
    const p = data.profile || {};
    const set = (sel, text) => { const el = document.querySelector(sel); if (el && text) el.textContent = text; };
    const eyebrow = document.querySelector(".eyebrow");
    if (eyebrow && p.role) eyebrow.lastChild.textContent = " " + p.role;
    set(".hero h1", p.name);
    const role = document.querySelector(".role");
    if (role && p.headline) role.innerHTML = escapeHtml(p.headline).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    const portrait = document.querySelector(".portrait");
    if (portrait && p.portrait) portrait.src = p.portrait;
    set(".portrait-tag strong", p.company);
    set(".hero-meta span:first-child small", p.company);
    const place = (p.location || "").split(",");
    set(".hero-meta span:nth-child(2) b", place[0]);
    set(".hero-meta span:nth-child(2) small", place.slice(1).join(",").trim());

    const about = document.querySelector("#about");
    if (about) {
      const paragraphs = about.querySelectorAll(".lead");
      if (p.about1 && paragraphs[0]) paragraphs[0].textContent = p.about1;
      if (p.about2 && paragraphs[1]) paragraphs[1].textContent = p.about2;
    }

    renderEntries("#experience", data.experience);
    renderSkills(data.skills);
    renderEntries("#education", data.education);
    renderEntries("#activities", data.activities);
    renderContact(data.profile, data.contact);

    document.querySelectorAll('.cta a[href*="linkedin.com"]').forEach((link) => { if (p.linkedin) link.href = p.linkedin; });
  }

  function renderEntries(selector, items) {
    const section = document.querySelector(selector);
    if (!section || !Array.isArray(items)) return;
    const old = [...section.children].filter((el) => el.matches(".entry, h3"));
    const marker = document.createComment("entries");
    if (old.length) old[0].before(marker); else section.appendChild(marker);
    old.forEach((el) => el.remove());
    items.forEach((item) => {
      if (item.heading) {
        const h = document.createElement("h3");
        h.style.marginTop = "34px";
        h.textContent = item.heading;
        marker.before(h);
      }
      const entry = document.createElement("div");
      entry.className = "entry";
      const details = String(item.details || "").split("\n").filter(Boolean);
      entry.innerHTML = `<div class="when">${escapeHtml(item.date)}</div><div><h3>${escapeHtml(item.title)}</h3><p class="org">${escapeHtml(item.organization)}</p>${details.length ? `<ul>${details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>` : ""}</div>`;
      marker.before(entry);
    });
  }

  function renderSkills(items) {
    const grid = document.querySelector(".skills");
    if (!grid || !Array.isArray(items)) return;
    grid.innerHTML = items.map((item) => `<div class="skill-card"><h3>${escapeHtml(item.title)}</h3><ul>${String(item.items || "").split("\n").filter(Boolean).map((value) => `<li>${escapeHtml(value)}</li>`).join("")}</ul></div>`).join("");
  }

  function renderContact(profile, contact) {
    const section = document.querySelector("#contact");
    if (!section) return;
    if (contact?.headline) section.querySelector(".lead").textContent = contact.headline;
    const links = section.querySelectorAll(".contact-links a");
    const email = contact?.email || profile?.email;
    if (links[0] && email) {
      const [user, host] = email.split("@");
      links[0].querySelector("span:last-child").textContent = user.slice(0, 9) + "***@" + host;
      links[0].href = "mailto:" + email;
    }
    [[1, profile?.linkedin, contact?.linkedin], [2, profile?.github, contact?.github]].forEach(([i, url, label]) => {
      if (!links[i]) return;
      if (/^https:\/\//.test(url || "")) links[i].href = url;
      if (label) links[i].querySelector("span:last-child").textContent = label;
    });
  }

  load();
})();
