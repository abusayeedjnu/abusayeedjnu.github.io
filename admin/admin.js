(function () {
  const storageKey = "portfolio_supabase_config";
  const contentKey = "portfolio_content";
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
  const getConfig = () => { try { return JSON.parse(localStorage.getItem(storageKey)); } catch (_) { return null; } };
  const saveConfig = (config) => localStorage.setItem(storageKey, JSON.stringify(config));
  const mergeData = (base, saved) => { if (!saved) return structuredClone(base); return { ...structuredClone(base), ...saved }; };

  function toast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");
    setTimeout(() => $("toast").classList.remove("show"), 2400);
  }

  async function initSupabase() {
    let config = getConfig();
    if (!config) {
      config = {
        url: "https://oyojyggdeyulhkbccozt.supabase.co",
        key: "sb_publishable_-7Wy4bccQ11DuhMa_0gTzg_j_t4vfHd"
      };
    }
    if (!config || !window.supabase) return false;
    supabase = window.supabase.createClient(config.url, config.key);
    $("settingsUrl").value = config.url;
    $("settingsKey").value = config.key;
    $("settingsStatus").value = "Connected";
    return true;
  }

  async function loadContent() {
    const local = (() => { try { return JSON.parse(localStorage.getItem(contentKey)); } catch (_) { return null; } })();
    content = mergeData(defaults, local);
    if (supabase) {
      const { data, error } = await supabase.from("portfolio_content").select("content,updated_at").eq("id", "main").maybeSingle();
      if (!error && data) {
        content = mergeData(defaults, data.content);
        localStorage.setItem(contentKey, JSON.stringify(content));
        content._updatedAt = data.updated_at;
      }
    }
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
    localStorage.setItem(contentKey, JSON.stringify(clean));
    $("saveStatus").textContent = "Saving...";
    if (supabase) {
      const { error } = await supabase.from("portfolio_content").upsert({ id: "main", content: clean, updated_at: new Date().toISOString() }, { onConflict: "id" });
      if (error) { $("saveStatus").textContent = "Save failed"; toast(error.message); return false; }
      await supabase.from("portfolio_events").insert({ event_type: "content_published", metadata: { sections: Object.keys(clean).length } });
    }
    $("saveStatus").textContent = "Published";
    toast("Changes published successfully");
    updateMetrics();
    return true;
  }

  async function loadEvents() {
    if (!supabase) {
      $("recentEvents").innerHTML = '<div class="activity-item"><i></i><div><b>Local preview mode</b><small>Connect Supabase for live monitoring</small></div></div>';
      $("analyticsEvents").innerHTML = '<div class="event-row"><span>Time</span><span>Event</span><span>Details</span></div>';
      return;
    }
    const { data, error } = await supabase.from("portfolio_events").select("event_type,metadata,created_at").order("created_at", { ascending: false }).limit(100);
    if (error) return;
    renderEvents(data || []);
  }

  function renderEvents(events) {
    $("recentEvents").innerHTML = events.slice(0, 8).map((event) => `<div class="activity-item"><i></i><div><b>${escapeHtml(event.event_type.replaceAll("_", " "))}</b><small>${new Date(event.created_at).toLocaleString()}</small></div></div>`).join("") || '<div class="activity-item"><i></i><div><b>No events yet</b><small>Events will appear here</small></div></div>';
    $("analyticsEvents").innerHTML = '<div class="event-row"><span>Time</span><span>Event</span><span>Details</span></div>' + events.map((event) => `<div class="event-row"><span>${new Date(event.created_at).toLocaleString()}</span><span>${escapeHtml(event.event_type)}</span><span>${escapeHtml(JSON.stringify(event.metadata || {}))}</span></div>`).join("");
    renderChart(events);
  }

  function renderChart(events) {
    const days = Number($("chartRange").value || 7);
    const counts = {};
    events.filter((event) => event.event_type === "page_view").forEach((event) => {
      const key = new Date(event.created_at).toISOString().slice(0, 10);
      counts[key] = (counts[key] || 0) + 1;
    });
    const cols = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(); date.setDate(date.getDate() - i);
      const key = date.toISOString().slice(0, 10);
      cols.push({ key, count: counts[key] || 0 });
    }
    const max = Math.max(...cols.map((c) => c.count), 1);
    $("trafficChart").innerHTML = cols.map((c) => `<div class="bar-col" title="${c.count} views"><div class="bar" style="height:${Math.max(3, c.count / max * 100)}%"></div><span>${new Date(c.key).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span></div>`).join("");
  }

  async function updateMetrics() {
    $("metricSections").textContent = ["experience", "skills", "education", "activities"].filter((key) => content[key]?.length).length;
    if (content._updatedAt) {
      $("metricUpdated").textContent = new Date(content._updatedAt).toLocaleDateString();
      $("metricUpdatedFull").textContent = new Date(content._updatedAt).toLocaleString();
    } else { $("metricUpdated").textContent = "Local"; $("metricUpdatedFull").textContent = "Saved in this browser"; }
    if (!supabase) { $("metricViews").textContent = "0"; return; }
    const { count } = await supabase.from("portfolio_events").select("*", { count: "exact", head: true }).eq("event_type", "page_view");
    $("metricViews").textContent = count ?? 0;
  }

  async function uploadMedia(file) {
    if (!supabase || !file) return toast("Connect Supabase before uploading");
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
    if (!supabase) { $("mediaGrid").innerHTML = '<p style="padding:20px;color:var(--muted)">Configure Supabase to use the media library.</p>'; return; }
    const { data, error } = await supabase.storage.from("portfolio-media").list("", { limit: 100, sortBy: { column: "created_at", order: "desc" } });
    if (error) return toast(error.message);
    $("mediaGrid").innerHTML = (data || []).filter((file) => file.name !== ".emptyFolderPlaceholder").map((file) => {
      const url = supabase.storage.from("portfolio-media").getPublicUrl(file.name).data.publicUrl;
      return `<article class="media-item"><img src="${url}" alt=""><button type="button" data-copy="${escapeHtml(url)}">Copy public URL</button></article>`;
    }).join("");
  }

  async function init() {
    await initSupabase();
    await loadContent();
    fillProfile();
    renderEditor();
    await updateMetrics();
    await loadEvents();
    await loadMedia();

    const { data: auth } = supabase ? await supabase.auth.getSession() : { data: {} };
    if (supabase && auth?.session) await showApp();
  }

  async function showApp() {
    const { data: isAdmin } = await supabase.rpc("is_admin");
    if (!isAdmin) {
      await supabase.auth.signOut();
      $("loginError").textContent = "This account is not an admin.";
      return;
    }
    $("loginScreen").hidden = true;
    $("app").hidden = false;
  }

  $("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabase) { $("loginError").textContent = "Configure Supabase first."; return; }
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
  $("refreshEvents").addEventListener("click", loadEvents);
  $("chartRange").addEventListener("change", loadEvents);
  $("saveSettings").addEventListener("click", () => {
    const config = { url: $("settingsUrl").value.replace(/\/$/, ""), key: $("settingsKey").value.trim() };
    saveConfig(config); location.reload();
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
