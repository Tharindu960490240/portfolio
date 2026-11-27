/**
 * Tharindu Madusanka — Portfolio
 * Pulls repositories from GitHub + GitLab and deployments from Vercel automatically.
 */

/* ── CONFIG: change these if your usernames change ─────────────── */
const CONFIG = {
  githubUser: "Tharindu960490240",
  gitlabUser: "TharinduMadusanka1996",
  email: "tharindumadusankachika@gmail.com",
  apiEndpoint: "/api/projects", // Vercel serverless function (adds Vercel projects)
  hideForks: true,              // hide repos you forked from someone else
  hideArchived: false,
  exclude: [],                  // repo names to never show, e.g. ["old-test-repo"]
  pageSize: 9,
  cacheMinutes: 10,            // add ?refresh to the URL to skip the cache

  // Live links you set by hand (repo name → URL). These always win over anything automatic.
  // Use this for custom domains or apps hosted outside Vercel.
  links: {
    unitech: "https://unitechnetworks.com.au",
  },

  // Your Vercel deployments. Used when VERCEL_TOKEN isn't set on the server, so the
  // links always work. With the token set, new Vercel projects are picked up automatically.
  // Names containing "backend" / "api" / "server" are shown as the API of the same repo.
  vercelApps: [
    { name: "hr-frontend",          live: "https://hr-frontend-ten-zeta.vercel.app",           repo: "Tharindu960490240/hr" },
    { name: "hr-backend",           live: "https://hr-six-sandy.vercel.app",                    repo: "Tharindu960490240/hr" },
    { name: "portfolio",            live: "https://portfolio-xi-kohl-19.vercel.app",            repo: "Tharindu960490240/portfolio" },
    { name: "nearvo-frontend",      live: "https://nearvo-frontend.vercel.app",                 repo: "Tharindu960490240/nearvo-frontend" },
    { name: "nearvo-backend",       live: "https://nearvo-backend.vercel.app",                  repo: "Tharindu960490240/nearvo-backend" },
    { name: "mui-react-template",   live: "https://mui-react-template-three.vercel.app",        repo: "Tharindu960490240/mui_react_template" },
    { name: "abacus-playground",    live: "https://abacus-playground-murex.vercel.app",         repo: "Tharindu960490240/abacus-playground" },
    { name: "esign",                live: "https://esign-mocha.vercel.app",                     repo: "TharinduMadusanka1996/esign" },
    { name: "esign-backend",        live: "https://esign-backend-five.vercel.app",              repo: "TharinduMadusanka1996/esign" },
    { name: "tutor-desk-frontend",  live: "https://tutor-desk-frontend.vercel.app",             repo: "Tharindu960490240/tutor_desk_frontend" },
    { name: "tutor-desk-backend",   live: "https://tutor-desk-backend.vercel.app",              repo: "Tharindu960490240/tutor_desk_backend" },
    { name: "chess-game",           live: "https://chess-game-tau-six.vercel.app",              repo: "Tharindu960490240/Chess_Game" },
    { name: "llcc",                 live: "https://llcc-tau.vercel.app",                        repo: "Tharindu960490240/LLCC" },
    { name: "car-detailing",        live: "https://car-detailing-jet.vercel.app",               repo: "Tharindu960490240/car_detailing" },
    { name: "afc-frontend",         live: "https://afc-frontend-seven.vercel.app",              repo: "Tharindu960490240/afc_frontend" },
    { name: "afc-backend",          live: "https://afc-backend.vercel.app",                     repo: "Tharindu960490240/afc_backend" },
    { name: "cricket-score",        live: "https://cricket-score-khaki.vercel.app",             repo: "Tharindu960490240/cricket-score" },
    { name: "riverside-cc-website", live: "https://riverside-cc-website.vercel.app",            repo: "Tharindu960490240/riverside_cc_website" },
    { name: "evandale-panthers",    live: "https://evandale-panthers.vercel.app",               repo: "Tharindu960490240/Evandale-Panthers" },
  ],
};

/* ── tiny helpers ──────────────────────────────────────────────── */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const safeUrl = (u) => {
  if (!u) return "";
  if (!/^https?:\/\//i.test(u)) u = "https://" + u;
  try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : ""; } catch { return ""; }
};
const timeAgo = (iso) => {
  if (!iso) return "";
  const s = (Date.now() - new Date(iso)) / 1000;
  const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
  for (const [n, v] of units) if (s >= v) { const k = Math.floor(s / v); return `${k} ${n}${k > 1 ? "s" : ""} ago`; }
  return "just now";
};
const pretty = (name) => name.replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();

const LANG_COLORS = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5", PHP: "#4F5D95", HTML: "#e34c26",
  CSS: "#563d7c", SCSS: "#c6538c", Vue: "#41b883", Java: "#b07219", "C#": "#178600", Go: "#00ADD8",
  Dart: "#00B4AB", Kotlin: "#A97BFF", Swift: "#F05138", Shell: "#89e051", Blade: "#f7523f", Dockerfile: "#384d54",
  Ruby: "#701516", Rust: "#dea584", "C++": "#f34b7d", C: "#555555", Jupyter: "#DA5B0B", "Jupyter Notebook": "#DA5B0B",
};

const ICONS = {
  github: '<svg viewBox="0 0 24 24"><path d="M12 .3a12 12 0 00-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 016 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.2v3.3c0 .3.1.7.8.6A12 12 0 0012 .3"/></svg>',
  gitlab: '<svg viewBox="0 0 24 24"><path d="M23.955 13.587l-1.342-4.135-2.664-8.189c-.135-.417-.724-.417-.86 0L16.425 9.452H7.575L4.911 1.263c-.135-.417-.724-.417-.86 0L1.387 9.452.045 13.587c-.15.463.015.973.408 1.258l11.547 8.388 11.547-8.388c.393-.285.558-.795.408-1.258z"/></svg>',
  vercel: '<svg viewBox="0 0 24 24"><path d="M12 2L24 22H0z"/></svg>',
  star: '<svg viewBox="0 0 16 16"><path d="M8 .25a.75.75 0 01.673.418l1.882 3.815 4.21.612a.75.75 0 01.416 1.279l-3.046 2.97.719 4.192a.75.75 0 01-1.088.791L8 12.347l-3.766 1.98a.75.75 0 01-1.088-.79l.72-4.194L.818 6.374a.75.75 0 01.416-1.28l4.21-.611L7.327.668A.75.75 0 018 .25z"/></svg>',
  fork: '<svg viewBox="0 0 16 16"><path d="M5 5.372v.878c0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75v-.878a2.25 2.25 0 111.5 0v.878a2.25 2.25 0 01-2.25 2.25h-1.5v2.128a2.251 2.251 0 11-1.5 0V8.5h-1.5A2.25 2.25 0 013.5 6.25v-.878a2.25 2.25 0 111.5 0zM5 3.25a.75.75 0 10-1.5 0 .75.75 0 001.5 0zm6.75.75a.75.75 0 100-1.5.75.75 0 000 1.5zm-3 8.75a.75.75 0 10-1.5 0 .75.75 0 001.5 0z"/></svg>',
};

/* ── normalisers: turn each API's shape into one common shape ──── */
function fromGitHub(r) {
  return {
    key: "github:" + r.full_name, source: "github", name: r.name, desc: r.description || "",
    url: r.html_url, live: r.homepage || "", lang: r.language, stars: r.stargazers_count || 0,
    forks: r.forks_count || 0, topics: r.topics || [], updated: r.pushed_at || r.updated_at,
    fork: !!r.fork, archived: !!r.archived, private: !!r.private,
  };
}
function fromGitLab(p) {
  return {
    key: "gitlab:" + p.path_with_namespace, source: "gitlab", name: p.name, desc: p.description || "",
    url: p.web_url, live: "", lang: null, stars: p.star_count || 0, forks: p.forks_count || 0,
    topics: p.topics || p.tag_list || [], updated: p.last_activity_at,
    fork: !!p.forked_from_project, archived: !!p.archived, private: p.visibility && p.visibility !== "public",
  };
}

/* ── data loading ──────────────────────────────────────────────── */
const CACHE_KEY = "pf-projects-v6"; // bump this to force every visitor to reload

function readCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
    if (c && Date.now() - c.at < CONFIG.cacheMinutes * 60000) return c.data;
  } catch {}
  return null;
}
function writeCache(data) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data })); } catch {}
}

async function getJSON(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

// 1) Preferred: our own serverless endpoint (has GitHub + GitLab + Vercel, cached on the edge).
async function fromServer() {
  const d = await getJSON(CONFIG.apiEndpoint);
  if (!d || !Array.isArray(d.github)) throw new Error("bad api payload");
  if (d.errors?.includes("github") && d.errors?.includes("gitlab")) throw new Error("api upstream failed");
  return { github: d.github, gitlab: d.gitlab || [], vercel: d.vercel || [], via: "api", errors: d.errors || [] };
}

// 2) Fallback: call the public GitHub/GitLab APIs straight from the browser
//    (works on any static host; Vercel apps are detected from repo "homepage" links).
async function fromBrowser() {
  const gh = `https://api.github.com/users/${CONFIG.githubUser}/repos?per_page=100&sort=pushed`;
  const gl = `https://gitlab.com/api/v4/users/${CONFIG.gitlabUser}/projects?per_page=100&order_by=last_activity_at`;
  const [a, b] = await Promise.allSettled([getJSON(gh), getJSON(gl)]);
  const errors = [];
  if (a.status === "rejected") errors.push("github");
  if (b.status === "rejected") errors.push("gitlab");
  if (errors.length === 2) throw new Error("both sources failed");
  return {
    github: a.status === "fulfilled" ? a.value.map(fromGitHub) : [],
    gitlab: b.status === "fulfilled" ? b.value.map(fromGitLab) : [],
    vercel: [], via: "browser", errors,
  };
}

async function loadData() {
  const cached = new URLSearchParams(location.search).has("refresh") ? null : readCache();
  if (cached) return { ...cached, cached: true };
  let data;
  try { data = await fromServer(); } catch { data = await fromBrowser(); }
  if (!data.vercel || !data.vercel.length) data.vercel = configVercel();
  data.at = new Date().toISOString();
  writeCache(data);
  return data;
}

function configVercel() {
  return CONFIG.vercelApps.map((v) => {
    const [owner, name] = (v.repo || "").split("/");
    const provider = owner && owner.toLowerCase() === CONFIG.gitlabUser.toLowerCase() ? "gitlab" : "github";
    return { name: v.name, live: v.live, framework: "", updated: null,
      repo: name ? { provider, owner, name } : null };
  });
}

/* ── merge GitHub + GitLab + Vercel into one list ──────────────── */
const norm = (x = "") => String(x).toLowerCase().replace(/[-_.\s]/g, "");
const isApi = (name) => /(^|[-_])(backend|api|server)([-_]|$)/i.test(name);

function merge({ github, gitlab, vercel }) {
  const skip = new Set(CONFIG.exclude.map(norm));
  skip.add(norm(CONFIG.githubUser)); // profile README repo
  const items = [...github, ...gitlab].filter(
    (r) => !skip.has(norm(r.name)) && !(CONFIG.hideForks && r.fork) && !(CONFIG.hideArchived && r.archived)
  );

  // Only trust *.vercel.app links that really exist in your Vercel account.
  // (A repo's GitHub "Website" field can point to a deployment you've since deleted.)
  const host = (u) => { try { return new URL(safeUrl(u)).host.toLowerCase(); } catch { return ""; } };
  const realVercel = new Set(vercel.map((v) => host(v.live)));
  for (const r of items) {
    if (r.live && /\.vercel\.app$/i.test(host(r.live)) && !realVercel.has(host(r.live))) r.live = "";
  }

  // Group Vercel projects by the repo they deploy from (frontend + backend of one repo → one card).
  const groups = new Map();
  for (const v of vercel) {
    if (skip.has(norm(v.name))) continue;
    const key = norm(v.repo ? v.repo.name : v.name);
    const g = groups.get(key) || { key, repo: v.repo, name: v.repo ? v.repo.name : v.name, app: "", api: "", framework: "", updated: null };
    if (isApi(v.name)) g.api = g.api || v.live;
    else { g.app = g.app || v.live; g.framework = g.framework || v.framework; }
    if (v.updated && (!g.updated || v.updated > g.updated)) g.updated = v.updated;
    groups.set(key, g);
  }

  for (const g of groups.values()) {
    const same = items.filter((r) => norm(r.name) === g.key);
    const match = same.find((r) => g.repo && r.source === g.repo.provider) || same[0];
    if (match) {
      if (g.app) match.live = g.app;
      if (g.api) match.api = g.api;
      match.onVercel = true;
      if (g.updated && (!match.updated || g.updated > match.updated)) match.updated = g.updated;
    } else {
      // Repo isn't public (or wasn't returned) — still show the deployed app, without a code link.
      const what = g.app ? (g.framework ? `${g.framework} app` : "Web app") : "API";
      items.push({
        key: "vercel:" + g.key, source: g.repo ? g.repo.provider : "vercel", name: g.name,
        desc: `${what} deployed on Vercel.`, url: "", live: g.app, api: g.api, lang: null,
        stars: 0, forks: 0, topics: [], updated: g.updated, onVercel: true,
      });
    }
  }
  const manual = Object.fromEntries(Object.entries(CONFIG.links || {}).map(([k, v]) => [norm(k), v]));
  for (const r of items) if (manual[norm(r.name)]) r.live = manual[norm(r.name)];

  for (const r of items) {
    if (r.api && String(r.live).replace(/\/+$/, "").toLowerCase() === String(r.api).replace(/\/+$/, "").toLowerCase()) r.live = "";            // backend-only: show "API", not "Open app"
    if (!r.api && r.live && isApi(r.name) && /vercel\.app/i.test(r.live)) { r.api = r.live; r.live = ""; }
    if ((r.live || r.api) && /vercel\.app/i.test(r.live || r.api)) r.onVercel = true;
  }
  return items;
}

/* ── rendering ─────────────────────────────────────────────────── */
const state = { items: [], filter: "all", q: "", sort: "updated", shown: CONFIG.pageSize };

function card(r, i) {
  const live = safeUrl(r.live);
  const api = safeUrl(r.api);
  const url = r.private ? "" : safeUrl(r.url);
  const srcLabel = { github: "GitHub", gitlab: "GitLab", vercel: "Vercel" }[r.source];
  const topics = (r.topics || []).slice(0, 4).map((t) => `<span>${esc(t)}</span>`).join("");
  const meta = [
    r.lang ? `<span class="lang"><i style="background:${LANG_COLORS[r.lang] || "#8592a8"}"></i>${esc(r.lang)}</span>` : "",
    r.stars ? `<span title="Stars">${ICONS.star}${r.stars}</span>` : "",
    r.forks ? `<span title="Forks">${ICONS.fork}${r.forks}</span>` : "",
    r.updated ? `<span>Updated ${timeAgo(r.updated)}</span>` : "",
    r.archived ? `<span>Archived</span>` : "",
  ].join("");
  return `
    <article class="repo" style="animation-delay:${Math.min(i, 8) * 40}ms">
      <div class="repo-top">
        <span class="src ${r.source}">${ICONS[r.source]} ${srcLabel}</span>
        <span class="badges">
          ${r.private ? `<span class="priv-badge">Private</span>` : ""}
          ${live || api ? `<span class="live-badge"><span class="dot"></span>${r.onVercel ? "Live on Vercel" : "Live"}</span>` : ""}
        </span>
      </div>
      <h3>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(pretty(r.name))}</a>` : esc(pretty(r.name))}</h3>
      ${r.desc ? `<p>${esc(r.desc)}</p>` : `<p class="empty"></p>`}
      ${topics ? `<div class="repo-topics">${topics}</div>` : ""}
      <div class="repo-meta">${meta}</div>
      ${url || api || live ? `<div class="repo-links">
        ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">View code</a>` : ""}
        ${api ? `<a href="${esc(api)}" target="_blank" rel="noopener">API ↗</a>` : ""}
        ${live ? `<a class="go-live" href="${esc(live)}" target="_blank" rel="noopener">Open app ↗</a>` : ""}
      </div>` : ""}
    </article>`;
}

function visible() {
  const q = state.q.toLowerCase();
  let list = state.items.filter((r) => {
    if (state.filter === "live" && !r.live && !r.api) return false;
    if (["github", "gitlab"].includes(state.filter) && r.source !== state.filter) return false;
    if (q && !`${r.name} ${r.desc} ${r.lang || ""} ${(r.topics || []).join(" ")}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    updated: (a, b) => new Date(b.updated || 0) - new Date(a.updated || 0),
    stars: (a, b) => b.stars - a.stars || new Date(b.updated || 0) - new Date(a.updated || 0),
    name: (a, b) => a.name.localeCompare(b.name),
  }[state.sort];
  return list.sort(by);
}

function render() {
  const grid = $("#repoGrid");
  const list = visible();
  const page = list.slice(0, state.shown);
  grid.innerHTML = page.length
    ? page.map(card).join("")
    : `<p class="repo-empty">No projects match${state.q ? ` “${esc(state.q)}”` : ""}.</p>`;
  $("#repoMore").hidden = list.length <= state.shown;
}

function updateCounts(items, data) {
  const repos = items.filter((r) => !r.key.startsWith("vercel:"));
  const live = items.filter((r) => r.live || r.api);
  const stars = repos.reduce((s, r) => s + (r.stars || 0), 0);
  $("#cAll").textContent = items.length;
  $("#cGithub").textContent = items.filter((r) => r.source === "github").length;
  $("#cGitlab").textContent = items.filter((r) => r.source === "gitlab").length;
  $("#cLive").textContent = live.length;

  // hero terminal + about stats
  const langs = Object.entries(
    repos.reduce((m, r) => (r.lang && (m[r.lang] = (m[r.lang] || 0) + 1), m), {})
  ).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([l]) => `"${l}"`);
  $("#tRepos").textContent = repos.length;
  $("#tStars").textContent = stars;
  $("#tLive").textContent = live.length;
  $("#tLangs").textContent = langs.length ? langs.join(", ") : '"JavaScript", "PHP", "Python"';
  $("#statRepos").textContent = repos.length;
  $("#statLive").textContent = live.length;

  const when = data.at ? timeAgo(data.at) : "";
  const note = data.errors && data.errors.length ? ` · couldn't reach ${data.errors.join(" & ")} right now` : "";
  $("#syncInfo").textContent = `↻ synced ${when}${note}`;
}

async function initRepos() {
  try {
    const data = await loadData();
    state.items = merge(data);
    updateCounts(state.items, data);
    render();
  } catch (e) {
    $("#repoGrid").innerHTML = "";
    const err = $("#repoError");
    err.hidden = false;
    err.innerHTML = `Couldn't load repositories right now. See them on
      <a href="https://github.com/${CONFIG.githubUser}" target="_blank" rel="noopener">GitHub</a> and
      <a href="https://gitlab.com/${CONFIG.gitlabUser}" target="_blank" rel="noopener">GitLab</a>.`;
    ["#tRepos", "#tStars", "#tLive"].forEach((s) => ($(s).textContent = "null"));
  }

  $$("#repoFilters .filter").forEach((b) =>
    b.addEventListener("click", () => {
      $$("#repoFilters .filter").forEach((x) => x.classList.toggle("active", x === b));
      state.filter = b.dataset.filter;
      state.shown = CONFIG.pageSize;
      render();
    })
  );
  let t;
  $("#repoSearch").addEventListener("input", (e) => {
    clearTimeout(t);
    t = setTimeout(() => { state.q = e.target.value.trim(); state.shown = CONFIG.pageSize; render(); }, 150);
  });
  $("#repoSort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
  $("#repoMore").addEventListener("click", () => { state.shown += CONFIG.pageSize; render(); });
}

/* ── page UI ───────────────────────────────────────────────────── */
function initUI() {
  const ham = $("#navHam"), mob = $("#navMobile"), nav = $("#nav"), top = $("#toTop");
  const setMenu = (open) => {
    ham.classList.toggle("open", open);
    mob.classList.toggle("open", open);
    ham.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  };
  ham.addEventListener("click", () => setMenu(!mob.classList.contains("open")));
  $$("a", mob).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("scrolled", y > 40);
    top.classList.toggle("show", y > 600);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  top.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  // reveal on scroll
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.12 })
    : null;
  $$(".reveal").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));

  // highlight current section in nav
  const links = $$(".nav-links a[href^='#']");
  if ("IntersectionObserver" in window) {
    const so = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
    }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => so.observe(s));
  }

  // contact form → opens the visitor's email app with everything filled in
  $("#contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#fName").value.trim(), email = $("#fEmail").value.trim(), msg = $("#fMsg").value.trim();
    const subject = encodeURIComponent(`Portfolio enquiry from ${name}`);
    const body = encodeURIComponent(`${msg}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
  });

  $("#year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", () => {
  initUI();
  initRepos();
});
