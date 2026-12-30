(function () {
  const storageKey = "portfolio_supabase_config";
  const contentKey = "portfolio_content";
  let supabase = null;
  let content = null;

  function getConfig() {
    try { return JSON.parse(localStorage.getItem(storageKey)); } catch (_) { return null; }
  }

  function getLocalContent() {
    try { return JSON.parse(localStorage.getItem(contentKey)); } catch (_) { return null; }
  }

  async function load() {
    content = getLocalContent();
    const config = getConfig();
    if (config && window.supabase) {
      supabase = window.supabase.createClient(config.url, config.key);
      const { data, error } = await supabase
        .from("portfolio_content")
        .select("content")
        .eq("id", "main")
        .maybeSingle();
      if (!error && data?.content) {
        content = data.content;
        localStorage.setItem(contentKey, JSON.stringify(content));
      }
    }
    if (content) apply(content);
    recordPageView();
  }

  function escapeHtml(value) {
    return String(value || "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  function apply(data) {
    const p = data.profile || {};
    document.querySelector(".brand strong") && (document.querySelector(".brand strong").textContent = p.name || "Abu Sayeed");
    document.querySelector(".eyebrow") && (document.querySelector(".eyebrow").lastChild.textContent = " " + (p.role || ""));
    document.querySelector(".hero h1") && (document.querySelector(".hero h1").textContent = p.name || "");
    document.querySelector(".role") && (document.querySelector(".role").innerHTML = escapeHtml(p.headline || ""));
    document.querySelector(".portrait") && (document.querySelector(".portrait").src = p.portrait || "/profile.jpg");
    document.querySelector(".portrait-tag strong") && (document.querySelector(".portrait-tag strong").textContent = p.company || "");
    document.querySelectorAll(".hero-meta span")[0] && (document.querySelectorAll(".hero-meta span")[0].querySelector("b").textContent = p.role || "");
    document.querySelectorAll(".hero-meta span")[0] && (document.querySelectorAll(".hero-meta span")[0].querySelector("small").textContent = p.company || "");
    document.querySelectorAll(".hero-meta span")[1] && (document.querySelectorAll(".hero-meta span")[1].querySelector("b").textContent = (p.location || "").split(",")[0]);
    document.querySelectorAll(".hero-meta span")[1] && (document.querySelectorAll(".hero-meta span")[1].querySelector("small").textContent = (p.location || "").split(",").slice(1).join(",").trim() || p.location || "");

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

    document.querySelectorAll('a[href*="linkedin.com"]').forEach((link) => { if (p.linkedin) link.href = p.linkedin; });
    document.querySelectorAll('a[href*="github.com"]').forEach((link) => { if (p.github) link.href = p.github; });
  }

  function renderEntries(selector, items) {
    const section = document.querySelector(selector);
    if (!section || !Array.isArray(items)) return;
    section.querySelectorAll(".entry").forEach((entry) => entry.remove());
    items.forEach((item) => {
      const entry = document.createElement("div");
      entry.className = "entry";
      const details = String(item.details || "").split("\n").filter(Boolean);
      entry.innerHTML = `<div class="when">${escapeHtml(item.date)}</div><div><h3>${escapeHtml(item.title)}</h3><p class="org">${escapeHtml(item.organization)}</p>${details.length ? `<ul>${details.map((detail) => `<li>${escapeHtml(detail)}</li>`).join("")}</ul>` : ""}</div>`;
      section.appendChild(entry);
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
    if (links[0]) {
      links[0].querySelector("span:last-child").textContent = (contact?.email || profile?.email || "").replace(/(.+)@/, "***@");
      links[0].href = "mailto:" + (contact?.email || profile?.email || "");
    }
    if (links[1]) links[1].href = profile?.linkedin || links[1].href;
    if (links[2]) links[2].href = profile?.github || links[2].href;
  }

  async function recordPageView() {
    if (!supabase) return;
    await supabase.from("portfolio_events").insert({
      event_type: "page_view",
      metadata: {
        path: location.pathname,
        referrer: document.referrer || "",
        language: navigator.language || ""
      }
    });
  }

  load();
})();
