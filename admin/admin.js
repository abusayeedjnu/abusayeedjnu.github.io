(function () {
  let supabase = null;
  let content = null;
  let activeEditor = "experience";

  const defaults = {
    profile: {
      name: "Abu Sayeed",
      role: "Assistant System Engineer",
      headline: "I keep Core and Access Networks Stable, Reliable, and Connected.",
      company: "Amber IT Limited",
      location: "Dhaka, Bangladesh",
      portrait: "/profile.jpg",
      linkedin: "https://www.linkedin.com/in/abusayeed13",
      email: "abusayeedjnu13@gmail.com",
      github: "https://github.com/abusayeedjnu",
      about1: "I work on the core and access side of an internet service provider. My days involve monitoring the network, troubleshooting faults, handling incidents and making sure customers stay connected.",
      about2: "I came to networking from a Sociology degree, with experience in research, data collection, reporting and journalism."
    },
    experience: [
      { date: "Feb 2026 to present", title: "Assistant System Engineer, Core Access Team", organization: "Amber IT Limited", details: "Monitor the network and troubleshoot faults across ISP core and access infrastructure.\nWork with VLANs, Routing and Network Configuration.\nHandle incidents and track performance." }
    ],
    skills: [
      { title: "Networking", items: "VLAN\nRouting and switching\nNetwork configuration\nNetwork monitoring\nTroubleshooting\nISP core and access support" },
      { title: "Systems", items: "Linux\nWindows\nServer Management\nIT infrastructure support\nHardware and software support" },
      { title: "Operations", items: "Incident Handling\nPerformance Monitoring\nReporting and Documentation\nResearch and Data Analysis\nStakeholder Coordination" },
      { title: "Learning Now", items: "BGP Routing\nMikroTik (MTCNA)\nCybersecurity\nWeb Development" }
    ],
    education: [
      { date: "Session 2021-22", title: "Master of Social Science in Sociology", organization: "Jagannath University, Dhaka", details: "" },
      { date: "Session 2017-18", title: "Bachelor of Social Science in Sociology", organization: "Jagannath University, Dhaka", details: "" },
      { date: "May 2025 to Feb 2026", title: "Diploma in Network Solutions and System Administration", organization: "IsDB-BISEW IT Scholarship Program", details: "Built foundations in computer hardware, software and IT support.\nTrained in network and system administration, server management, routing and switching.\nWorked hands-on with Windows and Linux environments and IT infrastructure support." },
      { date: "Trained", title: "Diploma in Computer Science and ICT", organization: "Institute of Information and Communication Technology, SIT Foundation", details: "" }
    ],
    activities: [
      { date: "Jan 2025", title: "Research Assistant", organization: "Centre for Research and Development (CRD), project", details: "" },
      { date: "2022", title: "Assistant Researcher, MPhil Program", organization: "Topic: Social Bond & Violent Crime in Dhaka City — Sociology Department, Dhaka University", details: "" },
      { date: "2023 to 2024", title: "Convenor", organization: "Jagannath University Journalists Association", details: "" },
      { date: "2022 to 2024", title: "JnU Campus Reporter", organization: "Daily Jaijaidin", details: "" },
      { date: "2018-19 and 2022-23", title: "Chief Executive, then Communication Secretary", organization: "Sociology Students Club, Jagannath University", details: "" }
    ],
    contact: {
      headline: "Open to conversations about networking and ISP operations roles, and to learning from other engineers.",
      email: "abusayeedjnu13@gmail.com",
      linkedin: "AbuSayeed13",
      github: "AbuSayeedjnu"
    }
  };

  const $ = (id) => document.getElementById(id);
  const mergeData = (base, saved) => { if (!saved) return structuredClone(base); return { ...structuredClone(base), ...saved }; };

  function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 2400);
  }

  // Read the text now on the live page, so the first publish does not overwrite it
  async function readSite() {
    const html = await (await fetch("/", { cache: "no-store" })).text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const profileHtml = await (await fetch("/profile/", { cache: "no-store" })).text();
    doc.querySelectorAll("#about, #experience").forEach((el) => el.remove()); // the profile page has these too
    doc.body.append(...new DOMParser().parseFromString(profileHtml, "text/html").querySelectorAll("main > section"));
    const text = (sel, root = doc) => root.querySelector(sel)?.textContent.trim() || "";
    const lines = (root) => [...root.querySelectorAll("li")].map((li) => li.textContent.trim()).join("\n");
    const entries = (id) => [...doc.querySelectorAll(id + " > .entry")].map((e) => ({
      heading: e.previousElementSibling?.matches("h3") ? e.previousElementSibling.textContent.trim() : "",
      date: text(".when", e), title: text("h3", e), organization: text(".org", e), details: lines(e)
    }));
    const role = doc.querySelector(".role");
    const links = [...doc.querySelectorAll(".contact-links a")];
    const email = links[0]?.getAttribute("href").replace("mailto:", "") || "";
    const about = [...doc.querySelectorAll("#about .lead")].map((p) => p.textContent.trim());
    return {
      profile: {
        name: text(".hero h1"), role: text(".eyebrow"),
        headline: role ? [...role.childNodes].map((n) => n.nodeName === "STRONG" ? `**${n.textContent}**` : n.textContent).join("").trim() : "",
        company: text(".portrait-tag strong"),
        location: [text(".hero-meta span:nth-child(2) b"), text(".hero-meta span:nth-child(2) small")].join(", "),
        portrait: "/profile.jpg", linkedin: links[1]?.href || "", email, github: links[2]?.href || "",
        about1: about[0] || "", about2: about[1] || ""
      },
      experience: entries("#experience"), education: entries("#education"), activities: entries("#activities"),
      skills: [...doc.querySelectorAll(".skill-card")].map((c) => ({ title: text("h3", c), items: lines(c) })),
      contact: { headline: text("#contact .lead"), email, linkedin: text("span:last-child", links[1]), github: text("span:last-child", links[2]) }
    };
  }

  async function loadContent() {
    const { data, error } = await supabase.from("portfolio_content").select("content,updated_at").eq("id", "main").maybeSingle();
    if (error) throw error;
    content = data ? data.content : await readSite();
    if (data) content._updatedAt = data.updated_at;
  }

  function fillProfile() {
    const p = content.profile;
    $("profileName").value = p.name || "";
    $("profileRole").value = p.role || "";
    $("profileHeadline").value = p.headline || "";
    $("profileCompany").value = p.company || "";
    $("profileLocation").value = p.location || "";
    $("profilePortrait").value = p.portrait || "";
    $("profileLinkedin").value = p.linkedin || "";
    $("profileEmail").value = p.email || "";
    $("profileGithub").value = p.github || "";
    $("profileAbout1").value = p.about1 || "";
    $("profileAbout2").value = p.about2 || "";
  }

  function readProfile() {
    content.profile = {
      name: $("profileName").value.trim(), role: $("profileRole").value.trim(),
      headline: $("profileHeadline").value.trim(), company: $("profileCompany").value.trim(),
      location: $("profileLocation").value.trim(), portrait: $("profilePortrait").value.trim(),
      linkedin: $("profileLinkedin").value.trim(), email: $("profileEmail").value.trim(),
      github: $("profileGithub").value.trim(), about1: $("profileAbout1").value.trim(),
      about2: $("profileAbout2").value.trim()
    };
  }

  function renderEditor() {
    const editor = $("collectionEditor");
    const values = content[activeEditor];
    $("editorTitle").textContent = activeEditor[0].toUpperCase() + activeEditor.slice(1);
    if (activeEditor === "contact") {
      const c = values || defaults.contact;
      editor.innerHTML = `<div class="collection-card"><div class="collection-fields">
        <label class="full">Contact headline<textarea data-contact="headline" rows="3">${escapeHtml(c.headline || "")}</textarea></label>
        <label>Email<input data-contact="email" value="${escapeHtml(c.email || "")}"></label>
        <label>LinkedIn label<input data-contact="linkedin" value="${escapeHtml(c.linkedin || "")}"></label>
        <label>GitHub label<input data-contact="github" value="${escapeHtml(c.github || "")}"></label>
      </div></div>`;
      return;
    }
    editor.innerHTML = (values || []).map((item, index) => collectionCard(item, index)).join("");
  }

  function collectionCard(item, index) {
    if (activeEditor === "skills") {
      return `<div class="collection-card" data-index="${index}">
        <div class="collection-card-head"><button type="button" data-remove="${index}">Remove</button></div>
        <div class="collection-fields">
          <label class="full">Category name<input data-field="title" value="${escapeHtml(item.title || "")}"></label>
          <label class="full">Items (one per line)<textarea data-field="items" rows="7">${escapeHtml(item.items || "")}</textarea></label>
        </div>
      </div>`;
    }
    return `<div class="collection-card" data-index="${index}">
      <div class="collection-card-head"><button type="button" data-remove="${index}">Remove</button></div>
      <div class="collection-fields">
        <label class="full">Heading above this item (optional)<input data-field="heading" value="${escapeHtml(item.heading || "")}"></label>
        <label>Date / period<input data-field="date" value="${escapeHtml(item.date || "")}"></label>
        <label>Title<input data-field="title" value="${escapeHtml(item.title || "")}"></label>
        <label class="full">Organization / source<input data-field="organization" value="${escapeHtml(item.organization || "")}"></label>
        <label class="full">Details (one per line)<textarea data-field="details" rows="5">${escapeHtml(item.details || "")}</textarea></label>
      </div>
    </div>`;
  }

  function readCollections() {
    if (activeEditor === "contact") {
      const c = {};
      document.querySelectorAll("[data-contact]").forEach((el) => { c[el.dataset.contact] = el.value.trim(); });
      content.contact = c;
      return;
    }
    content[activeEditor] = [...document.querySelectorAll("#collectionEditor .collection-card")].map((card) => {
      const item = {};
      card.querySelectorAll("[data-field]").forEach((el) => { item[el.dataset.field] = el.value.trim(); });
      return item;
    });
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  async function publish() {
    readProfile();
    readCollections();
    const clean = { ...content };
    delete clean._updatedAt;
    delete clean._updatedAt;
    $("saveStatus").textContent = "Saving...";
    if (supabase) {
      const { error } = await supabase.from("portfolio_content").upsert({ id: "main", content: clean, updated_at: new Date().toISOString() }, { onConflict: "id" });
      if (error) { $("saveStatus").textContent = "Save failed"; toast(error.message); return false; }
    }
    $("saveStatus").textContent = "Published";
    toast("Changes published successfully");
    content._updatedAt = new Date().toISOString();
    updateMetrics();
    return true;
  }

  function updateMetrics() {
    $("metricSections").textContent = ["experience", "skills", "education", "activities"].filter((key) => content[key]?.length).length;
    const at = content._updatedAt;
    $("metricUpdated").textContent = at ? new Date(at).toLocaleDateString() : "Not yet";
    $("metricUpdatedFull").textContent = at ? new Date(at).toLocaleString() : "Nothing published yet";
  }

  async function uploadMedia(file) {
    if (!supabase || !file) return;
    const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, "-");
    const path = `${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("portfolio-media").upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) return toast(error.message);
    const { data } = supabase.storage.from("portfolio-media").getPublicUrl(path);
    $("profilePortrait").value = data.publicUrl;
    await loadMedia();
    toast("Image uploaded");
  }

  async function loadMedia() {
        const { data, error } = await supabase.storage.from("portfolio-media").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
    if (error) return toast(error.message);
    $("mediaGrid").innerHTML = (data || []).filter((file) => file.name !== ".emptyFolderPlaceholder").map((file) => {
      const url = supabase.storage.from("portfolio-media").getPublicUrl(file.name).data.publicUrl;
      return `<article class="media-item"><img src="${url}" alt=""><button type="button" data-copy="${escapeHtml(url)}">Copy public URL</button></article>`;
    }).join("");
  }

  async function showApp() {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (!isAdmin) { await supabase.auth.signOut(); $("loginError").textContent = "This account is not an admin."; return; }
    try { await loadContent(); } catch (error) { $("loginError").textContent = error.message; return; }
    fillProfile();
    renderEditor();
    updateMetrics();
    await loadMedia();
    $("loginScreen").hidden = true;
    $("app").hidden = false;
  }

  async function init() {
    if (!window.supabase) { $("loginError").textContent = "Could not load Supabase. Check your connection."; return; }
    supabase = window.supabase.createClient("https://oyojyggdeyulhkbccozt.supabase.co", "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd");
    const { data } = await supabase.auth.getSession();
    if (data.session) await showApp();
  }

  $("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) return;
    $("loginError").textContent = "Signing in...";
    const { error } = await supabase.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
    if (error) $("loginError").textContent = error.message;
    else await showApp();
  });

  $("signOut").addEventListener("click", async () => { if (supabase) await supabase.auth.signOut(); location.reload(); });
  $("publishTop").addEventListener("click", publish);
  $("sideNav").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-view]");
    if (!button) return;
    document.querySelectorAll(".sidebar nav button").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
    $(button.dataset.view + "View").classList.add("active");
    $("pageTitle").textContent = button.textContent.trim();
    $("sidebar")?.classList.remove("open");
  });
  $("mobileMenu").addEventListener("click", () => document.querySelector(".sidebar").classList.toggle("open"));
  document.querySelectorAll("[data-editor]").forEach((button) => button.addEventListener("click", () => {
    readCollections();
    document.querySelectorAll("[data-editor]").forEach((b) => b.classList.remove("active"));
    button.classList.add("active");
    activeEditor = button.dataset.editor;
    renderEditor();
  }));
  $("addCollectionItem").addEventListener("click", () => {
    readCollections();
    if (activeEditor === "contact") return;
    content[activeEditor].push(activeEditor === "skills" ? { title: "New category", items: "" } : { date: "", title: "New item", organization: "", details: "" });
    renderEditor();
  });
  $("collectionEditor").addEventListener("click", (event) => {
    const remove = event.target.closest("[data-remove]");
    if (!remove) return;
    content[activeEditor].splice(Number(remove.dataset.remove), 1);
    renderEditor();
  });
  $("mediaFile").addEventListener("change", (event) => uploadMedia(event.target.files[0]));
  $("uploadBox").addEventListener("dragover", (event) => event.preventDefault());
  $("uploadBox").addEventListener("drop", (event) => { event.preventDefault(); uploadMedia(event.dataTransfer.files[0]); });
  $("mediaGrid").addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    await navigator.clipboard.writeText(button.dataset.copy);
    toast("Public URL copied");
  });
  $("downloadJson").addEventListener("click", () => {
    readProfile(); readCollections();
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob); link.download = "portfolio-content.json"; link.click();
    URL.revokeObjectURL(link.href);
  });

  document.querySelectorAll(".form-panel input,.form-panel textarea").forEach((input) => input.addEventListener("input", () => { $("saveStatus").textContent = "Unsaved"; }));
  init();
})();
