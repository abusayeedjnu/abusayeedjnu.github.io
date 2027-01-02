(async function () {
  if (!window.supabase) return;
  const db = supabase.createClient("https://oyojyggdeyulhkbccozt.supabase.co", "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd", { auth: { persistSession: false, storageKey: "public" } });
  const path = location.pathname.replace(/index\.html$/, "");
  const main = document.querySelector("main"), foot = document.querySelector("footer .wrap");
  const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const clean = (html) => {
    const t = document.createElement("template"); t.innerHTML = html;
    t.content.querySelectorAll("script,iframe,object,embed").forEach((e) => e.remove());
    t.content.querySelectorAll("*").forEach((e) => [...e.attributes].forEach((a) => { if (/^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)) e.removeAttribute(a.name); }));
    return t.content;
  };
  const { data: site } = await db.from("portfolio_content").select("content").eq("id", "site").maybeSingle();
  if (site?.content) {
    const c = site.content, map = new Map(String(c.menu || "").split("\n").map((l) => l.split("=").map((x) => x.trim())).filter((x) => x[0] && x[1]));
    document.querySelectorAll("header nav a, #toolmenu a, #projectmenu a, #profilemenu a").forEach((a) => {
      const node = [...a.childNodes].reverse().find((n) => n.nodeType === 3 && n.nodeValue.trim()), to = node && map.get(node.nodeValue.trim());
      if (to === "-") a.hidden = true, a.style.display = "none"; else if (to) node.nodeValue = to;
    });
    const img = document.querySelector(".brand.logo img"), name = document.querySelector(".brand .bn b"), sub = document.querySelector(".brand .bn small");
    if (img && /^(https:\/\/|\/)/.test(c.logo || "")) { img.src = c.logo; img.removeAttribute("width"); img.removeAttribute("height"); }
    if (name && c.name) name.textContent = c.name;
    if (sub && c.subname) sub.textContent = c.subname;
    if (c.whoami) window.siteWhoami = c.whoami;
  }
  // saved page edits; live widgets keep their original nodes so they stay working
  const { data: page } = await db.from("portfolio_content").select("content").eq("id", "page:" + path).maybeSingle();
  if (page?.content?.main && main) {
    const next = clean(page.content.main);
    ["#live", ".shell", "#q", ".filters", ".cats", "input[id]", "select[id]", "#res", "#vo", "#fo", "#bo", "#log"].forEach((s) => main.querySelectorAll(s).forEach((old) => { const slot = next.querySelector(old.id ? "#" + old.id : s); if (slot) slot.replaceWith(old); }));
    main.replaceChildren(next);
    if (foot && page.content.footer) foot.replaceChildren(clean(page.content.footer));
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
  const home = document.querySelector("#insights .links-up"), blog = document.querySelector(".blog"), slug = path.match(/^\/blog\/([a-z0-9-]+)\/$/)?.[1];
  if (!home && !blog && !slug) return;
  const { data: posts, error } = await db.from("portfolio_posts").select("*").eq("status", "published").order("featured", { ascending: false }).order("published_at", { ascending: false });
  if (error || !posts) return;
  const url = (p) => "/blog/post/?s=" + p.slug;
  const mins = (p) => Math.max(2, Math.round(p.body.replace(/<[^>]+>/g, " ").split(/\s+/).length / 180));
  if (slug === "post") {
    const p = posts.find((x) => x.slug === new URLSearchParams(location.search).get("s"));
    const box = document.querySelector("#post");
    if (!p) { box.innerHTML = '<p class="lead">Article Not Found.</p>'; return; }
    document.title = p.title + " | Abu Sayeed";
    box.innerHTML = `<p class="eyebrow"><span></span> ${esc(p.categories[0] || "Article")}</p><h2>${esc(p.title)}</h2><p class="lead">${esc(p.summary)}</p><p><small>By ${esc(p.author_name || "Abu Sayeed")} · ${esc(p.published_at)} · ${mins(p)} Min Read</small></p>${p.cover ? `<img class="cover" src="${esc(p.cover)}" alt="">` : ""}<div class="skill-card post-step body"></div>`;
    box.querySelector(".body").append(clean(p.body));
    return;
  }
  if (!posts.length) return;
  if (slug) { location.replace("/blog/post/?s=" + slug); return; }
  if (home) home.innerHTML = posts.slice(0, 3).map((p) => `<a class="up" href="${url(p)}"><small>${esc(p.categories[0])}</small><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span>Read Article →</span></a>`).join("");
  if (blog) {
    const item = (p, cls) => `<a class="bl ${cls}" href="${url(p)}" data-cat="${esc(p.categories.join("|"))}">${p.cover ? `<img src="${esc(p.cover)}" alt="">` : ""}<span class="bt"><small class="tag">${esc(p.categories[0])}</small><strong>${esc(p.title)}</strong><span class="bd">${esc(p.summary)}</span><em>By ${esc(p.author_name || "Abu Sayeed")} · ${esc(p.published_at)} · ${mins(p)} Min Read</em></span></a>`;
    blog.querySelector(".feature").outerHTML = item(posts[0], "feature");
    blog.querySelector(".list").innerHTML = posts.slice(1).map((p) => item(p, "row")).join("");
    const usedCategories = [...new Set(posts.flatMap((post) => post.categories || []))];
    const filters = blog.querySelector(".filters");
    const categories = blog.querySelector(".cats");
    usedCategories.forEach((category) => {
      if (!filters.querySelector(`[data-f="${CSS.escape(category)}"]`)) filters.insertAdjacentHTML("beforeend", `<button type="button" aria-pressed="false" data-f="${esc(category)}">${esc(category)}</button>`);
      if (!categories.querySelector(`[data-f="${CSS.escape(category)}"]`)) categories.insertAdjacentHTML("beforeend", `<button type="button" class="cat" data-f="${esc(category)}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg><strong>${esc(category)}</strong><span>Articles and insights about ${esc(category)}</span></button>`);
    });
    const q = blog.querySelector("#q");
    const applyFilters = () => {
      const active = filters.querySelector('[aria-pressed="true"]')?.dataset.f || "";
      const term = q.value.trim().toLowerCase();
      let count = 0;
      [...blog.querySelectorAll(".bl")].forEach((article) => {
        const ok = (!active || article.dataset.cat.split("|").includes(active)) && article.textContent.concat(article.dataset.cat).toLowerCase().includes(term);
        article.hidden = !ok;
        if (ok) count++;
      });
      blog.querySelector("#none").hidden = count > 0;
    };
    q.addEventListener("input", applyFilters);
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-f]");
      if (!blog.contains(button)) return;
      const category = button.dataset.f;
      [...filters.querySelectorAll("button")].forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.f === category)));
      if (!category) [...filters.querySelectorAll("button")].forEach((chip) => chip.setAttribute("aria-pressed", String(!chip.dataset.f)));
      if (button.classList.contains("cat")) q.scrollIntoView({ behavior: "smooth", block: "center" });
      applyFilters();
    });
    document.getElementById("q").dispatchEvent(new Event("input"));
  }
})();
