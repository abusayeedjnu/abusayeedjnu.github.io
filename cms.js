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
  // saved page edits; live widgets keep their original nodes so they stay working
  const { data: page } = await db.from("portfolio_content").select("content").eq("id", "page:" + path).maybeSingle();
  if (page?.content?.main && main) {
    const next = clean(page.content.main);
    ["#live", ".shell"].forEach((s) => { const old = main.querySelector(s), slot = next.querySelector(s); if (old && slot) slot.replaceWith(old); });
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
    box.innerHTML = `<p class="eyebrow"><span></span> ${esc(p.categories[0] || "Article")}</p><h2>${esc(p.title)}</h2><p class="lead">${esc(p.summary)}</p><p><small>${esc(p.published_at)} · ${mins(p)} Min Read</small></p>${p.cover ? `<img class="cover" src="${esc(p.cover)}" alt="">` : ""}<div class="skill-card post-step body"></div>`;
    box.querySelector(".body").append(clean(p.body));
    return;
  }
  if (!posts.length) return;
  if (slug) { location.replace("/blog/post/?s=" + slug); return; }
  if (home) home.innerHTML = posts.slice(0, 3).map((p) => `<a class="up" href="${url(p)}"><small>${esc(p.categories[0])}</small><h3>${esc(p.title)}</h3><p>${esc(p.summary)}</p><span>Read Article →</span></a>`).join("");
  if (blog) {
    const item = (p, cls) => `<a class="bl ${cls}" href="${url(p)}" data-cat="${esc(p.categories.join("|"))}">${p.cover ? `<img src="${esc(p.cover)}" alt="">` : ""}<span class="bt"><small class="tag">${esc(p.categories[0])}</small><strong>${esc(p.title)}</strong><span class="bd">${esc(p.summary)}</span><em>${esc(p.published_at)} · ${mins(p)} Min Read</em></span></a>`;
    blog.querySelector(".feature").outerHTML = item(posts[0], "feature");
    blog.querySelector(".list").innerHTML = posts.slice(1).map((p) => item(p, "row")).join("");
    document.getElementById("q").dispatchEvent(new Event("input"));
  }
})();
