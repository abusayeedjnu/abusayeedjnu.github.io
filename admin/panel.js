const db = supabase.createClient("https://oyojyggdeyulhkbccozt.supabase.co", "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd");
const $ = (i) => document.getElementById(i), say = (t) => ($("msg").textContent = t);
const CATS = ["Networking", "System Administration", "Device Configuration", "Technical Tutorials", "Articles & Research", "Experiences & Insights"];
const check = ({ data, error }) => { if (error) { say(error.message); throw error; } return data; };
const get = async (u) => new DOMParser().parseFromString(await (await fetch(u, { cache: "no-store" })).text(), "text/html");
let posts = [], current = null, dirty = false, node = null;
let categories = [...CATS];

async function upload(file) {
  if (file.size > 3145728) { say("Image must be under 3 MB."); throw Error("size"); }
  const name = Date.now() + "-" + file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  check(await db.storage.from("portfolio-media").upload(name, file));
  return db.storage.from("portfolio-media").getPublicUrl(name).data.publicUrl;
}
const pick = () => new Promise((done) => { $("file").value = ""; $("file").onchange = async () => done(await upload($("file").files[0])); $("file").click(); });
const safeUrl = (u) => /^(https:\/\/|mailto:|\/|#)/.test(u || "");

/* ---------- page editor ---------- */
async function openPage() {
  const path = $("page").value;
  const doc = await get(path);
  const row = check(await db.from("portfolio_content").select("content").eq("id", "page:" + path).maybeSingle());
  if (row) { doc.querySelector("main").innerHTML = row.content.main; const f = doc.querySelector("footer .wrap"); if (f && row.content.footer) f.innerHTML = row.content.footer; }
  doc.querySelectorAll("script").forEach((s) => s.remove());
  doc.head.insertAdjacentHTML("afterbegin", '<base href="/">');
  doc.head.insertAdjacentHTML("beforeend", "<style id=ed>header{display:none}[contenteditable=true] :focus,.sel{outline:2px dashed #10b981}</style>");
  doc.querySelectorAll("main,footer .wrap").forEach((e) => (e.contentEditable = "true"));
  doc.querySelectorAll("#live,.shell,#insights .links-up").forEach((e) => (e.contentEditable = "false"));
  $("frame").onload = () => {
    const d = $("frame").contentDocument; node = null; dirty = false;
    d.addEventListener("click", (e) => { e.preventDefault(); d.querySelector(".sel")?.classList.remove("sel"); node = e.target; block()?.classList.add("sel"); });
    d.addEventListener("input", () => (dirty = true));
  };
  $("frame").srcdoc = "<!DOCTYPE html>" + doc.documentElement.outerHTML;
}
const block = () => node?.closest("li,.entry,.project-card,.skill-card,a.up,img,p,h1,h2,h3,section");
$("tools").onclick = async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  const d = $("frame").contentDocument;
  if (b.dataset.c) return d.execCommand(b.dataset.c);
  const el = block(); if (!el) return say("First click the text or block on the page.");
  const a = b.dataset.a;
  if (a === "link") {
    const link = node.closest("a"), u = prompt("Link address", link?.getAttribute("href") || "https://");
    if (!safeUrl(u)) return;
    if (link) link.setAttribute("href", u); else d.execCommand("createLink", false, u);
  }
  if (a === "img") { const u = await pick(); if (node.tagName === "IMG") node.src = u; else el.insertAdjacentHTML("afterend", `<img src="${u}" alt="" style="max-width:100%">`); }
  if (a === "copy") el.after(el.cloneNode(true));
  if (a === "up") el.previousElementSibling?.before(el);
  if (a === "down") el.nextElementSibling?.after(el);
  if (a === "del" && confirm("Delete this block?")) el.remove();
  dirty = true;
};
$("savePage").onclick = async () => {
  const d = $("frame").contentDocument;
  const out = (s) => { const c = d.querySelector(s)?.cloneNode(true); if (!c) return ""; c.querySelectorAll("[contenteditable]").forEach((e) => e.removeAttribute("contenteditable")); c.querySelectorAll(".sel").forEach((e) => e.classList.remove("sel")); return c.innerHTML; };
  check(await db.from("portfolio_content").upsert({ id: "page:" + $("page").value, content: { main: out("main"), footer: out("footer .wrap") }, updated_at: new Date().toISOString() }));
  dirty = false; say("Page published.");
};
$("resetPage").onclick = async () => { if (!confirm("Remove your edits on this page?")) return; check(await db.from("portfolio_content").delete().eq("id", "page:" + $("page").value)); await openPage(); say("Original page restored."); };
let shown = "/";
$("page").onchange = () => { if (dirty && !confirm("Discard unpublished changes?")) return ($("page").value = shown); shown = $("page").value; openPage(); };

/* ---------- blog ---------- */
async function loadPosts() {
  posts = check(await db.from("portfolio_posts").select("*").order("published_at", { ascending: false }));
  categories = [...new Set([...CATS, ...posts.flatMap((post) => post.categories || [])])];
  renderCategoryEditor();
  $("import").hidden = posts.length > 0; list();
}
function renderCategoryEditor(checked = []) {
  $("cats").innerHTML = categories.map((category) => `<label><input type="checkbox" value="${escapeCategory(category)}" ${checked.includes(category) ? "checked" : ""}> ${escapeCategory(category)}</label>`).join("");
  $("fCat").innerHTML = '<option value="">All Categories</option>' + categories.map((category) => `<option value="${escapeCategory(category)}">${escapeCategory(category)}</option>`).join("");
}
function escapeCategory(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character]));
}
function list() {
  const t = $("search").value.toLowerCase(), c = $("fCat").value, s = $("fStatus").value;
  $("list").replaceChildren(...posts.filter((p) => (!c || p.categories.includes(c)) && (!s || p.status === s) && (p.title + p.summary).toLowerCase().includes(t)).map((p) => {
    const row = document.createElement("div"), text = document.createElement("span"), b = document.createElement("button");
    row.className = "row"; text.textContent = `${p.featured ? "★ " : ""}${p.title} · ${p.status} · ${p.published_at}`; b.textContent = "Edit"; b.onclick = () => edit(p);
    row.append(text, b); return row;
  }));
}
function edit(p) {
  current = p; $("listView").hidden = true; $("editView").hidden = false;
  for (const k of ["title", "slug", "summary"]) $(k).value = p?.[k] || "";
  $("author").value = p?.author_name || "Abu Sayeed";
  $("editTitle").textContent = p ? "Edit article" : "Write article";
  $("coverUrl").value = p?.cover || ""; $("cover").value = ""; $("status").value = p?.status || "draft"; $("featured").checked = !!p?.featured;
  $("date").value = p?.published_at || new Date().toISOString().slice(0, 10); $("body").innerHTML = p?.body || "<p><br></p>";
  renderCategoryEditor(p?.categories || []);
}
const back = () => { $("editView").hidden = true; $("listView").hidden = false; };
$("back").onclick = () => { if (confirm("Leave without saving?")) back(); };
$("new").onclick = () => edit(null);
$("search").oninput = $("fCat").onchange = $("fStatus").onchange = list;
$("cover").onchange = async () => { say("Uploading..."); $("coverUrl").value = await upload($("cover").files[0]); say("Cover uploaded."); };
$("chooseCover").onclick = () => $("cover").click();
$("addCategory").onclick = () => {
  const name = $("categoryCustom").value.trim();
  if (!name) return say("Enter a category name.");
  if (!categories.some((category) => category.toLowerCase() === name.toLowerCase())) categories.push(name);
  renderCategoryEditor([...document.querySelectorAll("#cats input:checked")].map((input) => input.value).concat(name));
  $("categoryCustom").value = "";
  say("Category added.");
};
$("bt").onmousedown = (e) => e.preventDefault();
$("bt").onclick = async (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.c) return document.execCommand(b.dataset.c, false, b.dataset.v);
  const sel = getSelection(), range = sel.rangeCount && sel.getRangeAt(0).cloneRange();
  const u = b.dataset.a === "img" ? await pick() : prompt("Link address", "https://");
  if (!safeUrl(u)) return;
  $("body").focus(); if (range) { sel.removeAllRanges(); sel.addRange(range); }
  document.execCommand(b.dataset.a === "img" ? "insertImage" : "createLink", false, u);
};
$("body").onpaste = (e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain")); };
$("save").onclick = async () => {
  const title = $("title").value.trim(), slug = ($("slug").value || title).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const categories = [...document.querySelectorAll("#cats input:checked")].map((i) => i.value);
  if (!title || !slug || !categories.length) return say("Title, an English link name and one category are required.");
  const row = { title, slug, summary: $("summary").value.trim(), author_name: $("author").value.trim() || "Abu Sayeed", categories, cover: $("coverUrl").value.trim(), body: $("body").innerHTML, status: $("status").value, featured: $("featured").checked, published_at: $("date").value };
  if (row.featured) check(await db.from("portfolio_posts").update({ featured: false }).eq("featured", true));
  check(current ? await db.from("portfolio_posts").update(row).eq("id", current.id) : await db.from("portfolio_posts").insert(row));
  await loadPosts(); back(); say("Article saved.");
};
$("remove").onclick = async () => { if (!current || !confirm("Delete this article permanently?")) return; check(await db.from("portfolio_posts").delete().eq("id", current.id)); await loadPosts(); back(); say("Article deleted."); };
$("import").onclick = async () => {
  const items = [["vlan-troubleshooting", "vlan", ["Networking", "Technical Tutorials"]], ["mikrotik-basic-configuration", "mikrotik", ["Device Configuration", "Networking"]], ["rhel8-local-yum-repository", "yum", ["System Administration", "Technical Tutorials"]]];
  const rows = [];
  for (const [slug, img, categories] of items) {
    const s = (await get(`/blog/${slug}/`)).querySelector(".post"), leads = [...s.querySelectorAll(":scope > .lead")];
    const body = [...s.querySelectorAll(".post-step")].map((a) => a.innerHTML).join("") + (leads[1]?.outerHTML.replace(' class="lead"', "") || "");
    rows.push({ slug, categories, body, title: s.querySelector("h2").textContent, summary: leads[0].textContent, cover: `/blog/img/${img}.svg`, status: "published", featured: img === "vlan" });
  }
  check(await db.from("portfolio_posts").insert(rows)); await loadPosts(); say("Imported.");
};

/* ---------- login and tabs ---------- */
const tab = (blog) => { $("pages").hidden = blog; $("blog").hidden = !blog; $("tBlog").classList.toggle("on", blog); $("tPages").classList.toggle("on", !blog); };
if ($("tPages")) $("tPages").onclick = () => tab(false);
if ($("tBlog")) $("tBlog").onclick = () => tab(true);
$("fCat").innerHTML = '<option value="">All Categories</option>' + CATS.map((c) => `<option>${c}</option>`).join("");
$("cats").innerHTML = CATS.map((c) => `<label><input type="checkbox" value="${c}"> ${c}</label>`).join("");
async function start() {
  if (!check(await db.rpc("is_admin"))) { await db.auth.signOut(); return say("This account is not an admin."); }
  if ($("loginScreen")) $("loginScreen").hidden = true;
  if ($("app")) $("app").hidden = false;
  say(""); await openPage(); await loadPosts();
}
if ($("login")) $("login").onsubmit = async (e) => { e.preventDefault(); say("Signing in..."); check(await db.auth.signInWithPassword({ email: $("email").value, password: $("password").value })); start(); };
if ($("out")) $("out").onclick = async () => { await db.auth.signOut(); location.reload(); };
onbeforeunload = (e) => { if (dirty) e.preventDefault(); };
// admin.js handles sign-in, so load the editors once it shows the app
let started = false;
const boot = () => { if (!started && $("app") && !$("app").hidden) { started = true; start(); } };
if ($("app")) new MutationObserver(boot).observe($("app"), { attributes: true, attributeFilter: ["hidden"] });
boot();

/* ---------- menu, logo and terminal ---------- */
const FIELDS = { sMenu: "menu", sLogo: "logo", sName: "name", sSub: "subname", sWho: "whoami" };
async function loadSite() {
  const row = check(await db.from("portfolio_content").select("content").eq("id", "site").maybeSingle());
  for (const [id, key] of Object.entries(FIELDS)) $(id).value = row?.content?.[key] || "";
}
$("sUpload").onclick = async () => { $("sLogo").value = await pick(); say("Logo uploaded. Press Publish settings."); };
$("sSave").onclick = async () => {
  const content = Object.fromEntries(Object.entries(FIELDS).map(([id, key]) => [key, $(id).value.trim()]));
  check(await db.from("portfolio_content").upsert({ id: "site", content, updated_at: new Date().toISOString() }));
  say("Settings published.");
};
// hide controls from the old form editor, and open Site Pages first
const tidy = () => { if ($("app").hidden) return; $("publishTop")?.remove(); document.querySelector('[data-view="pages"]').click(); loadSite(); seen.disconnect(); };
const seen = new MutationObserver(tidy); seen.observe($("app"), { attributes: true, attributeFilter: ["hidden"] }); tidy();
