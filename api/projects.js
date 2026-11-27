/**
 * Vercel Serverless Function — GET /api/projects
 *
 * Collects your public GitHub repos, public GitLab projects and Vercel projects
 * in one call, so the portfolio updates itself. Response is cached at Vercel's
 * edge for 1 hour, so you won't hit API rate limits.
 *
 * Environment variables (Vercel → Project → Settings → Environment Variables):
 *   VERCEL_TOKEN    required for Vercel projects  (vercel.com/account/tokens)
 *   VERCEL_TEAM_ID  optional — only if your projects live under a team
 *   GITLAB_TOKEN    recommended — lets the site list your PRIVATE GitLab projects too
 *                   (GitLab → Preferences → Access Tokens, scope: read_api)
 *   GITHUB_TOKEN    optional — includes PRIVATE GitHub repos + higher rate limit
 *                   (fine-grained token, "All repositories", Metadata: read-only)
 *   SHOW_PRIVATE    optional — set to "false" to hide private repos even with tokens
 *   Private repos are shown with their name/description/live app but no code link.
 *   GITHUB_USER / GITLAB_USER  optional — override the usernames below
 *   HIDE_VERCEL     optional — comma-separated Vercel project names to hide
 */

const GITHUB_USER = process.env.GITHUB_USER || "Tharindu960490240";
const GITLAB_USER = process.env.GITLAB_USER || "TharinduMadusanka1996";

async function getJSON(url, headers = {}) {
  const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "portfolio", ...headers } });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} — ${url.split("?")[0]}`);
  return res.json();
}

async function fetchGitHub() {
  const headers = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};
  const withPrivate = process.env.GITHUB_TOKEN && process.env.SHOW_PRIVATE !== "false";
  const base = withPrivate
    ? "https://api.github.com/user/repos?affiliation=owner&visibility=all"
    : `https://api.github.com/users/${GITHUB_USER}/repos?type=owner`;
  const out = [];
  for (let page = 1; page <= 3; page++) {
    const batch = await getJSON(`${base}&per_page=100&sort=pushed&page=${page}`, headers);
    out.push(...batch);
    if (batch.length < 100) break;
  }
  return out.map((r) => ({
    key: "github:" + r.full_name, source: "github", name: r.name, desc: r.description || "",
    url: r.html_url, live: r.homepage || "", lang: r.language, stars: r.stargazers_count || 0,
    forks: r.forks_count || 0, topics: r.topics || [], updated: r.pushed_at || r.updated_at,
    fork: !!r.fork, archived: !!r.archived, private: !!r.private,
  }));
}

async function fetchGitLab() {
  const headers = process.env.GITLAB_TOKEN ? { "PRIVATE-TOKEN": process.env.GITLAB_TOKEN } : {};
  const withPrivate = process.env.GITLAB_TOKEN && process.env.SHOW_PRIVATE !== "false";
  // With a token: every project you own (public + private). Without: public only.
  const url = withPrivate
    ? "https://gitlab.com/api/v4/projects?owned=true&per_page=100&order_by=last_activity_at"
    : `https://gitlab.com/api/v4/users/${encodeURIComponent(GITLAB_USER)}/projects?per_page=100&order_by=last_activity_at`;
  const list = await getJSON(url, headers);
  // GitLab's list endpoint has no "language" field — fetch the main language per project (in parallel).
  const langs = await Promise.all(
    list.map((p) =>
      getJSON(`https://gitlab.com/api/v4/projects/${p.id}/languages`, headers)
        .then((l) => Object.entries(l).sort((a, b) => b[1] - a[1])[0]?.[0] || null)
        .catch(() => null)
    )
  );
  return list.map((p, i) => ({
    key: "gitlab:" + p.path_with_namespace, source: "gitlab", name: p.name, desc: p.description || "",
    url: p.web_url, live: "", lang: langs[i], stars: p.star_count || 0, forks: p.forks_count || 0,
    topics: p.topics || p.tag_list || [], updated: p.last_activity_at,
    fork: !!p.forked_from_project, archived: !!p.archived,
    private: p.visibility !== "public",
  }));
}

function productionUrl(p) {
  const aliases = p.targets?.production?.alias || p.alias?.map((a) => a.domain) || [];
  // Prefer a custom domain, then the clean <name>.vercel.app, then anything else.
  const custom = aliases.find((a) => !a.endsWith(".vercel.app"));
  const clean = aliases.find((a) => a === `${p.name}.vercel.app`) || aliases.sort((a, b) => a.length - b.length)[0];
  const host = custom || clean || p.targets?.production?.url;
  return host ? `https://${host}` : "";
}

async function fetchVercel() {
  const token = process.env.VERCEL_TOKEN;
  if (!token) return [];
  const team = process.env.VERCEL_TEAM_ID ? `&teamId=${process.env.VERCEL_TEAM_ID}` : "";
  const hide = new Set((process.env.HIDE_VERCEL || "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
  const { projects = [] } = await getJSON(`https://api.vercel.com/v9/projects?limit=100${team}`, {
    Authorization: `Bearer ${token}`,
  });

  return projects
    .filter((p) => !hide.has(p.name.toLowerCase()) && p.targets?.production)
    .map((p) => {
      const l = p.link || {};
      let repo = null, repoUrl = "";
      if (l.type === "github") {
        repo = { provider: "github", owner: l.org, name: l.repo };
        repoUrl = `https://github.com/${l.org}/${l.repo}`;
      } else if (l.type === "gitlab") {
        repo = { provider: "gitlab", owner: l.projectNamespace, name: l.projectName };
        repoUrl = l.projectUrl || "";
      }
      const created = p.targets.production.createdAt || p.updatedAt;
      return {
        name: p.name, live: productionUrl(p), framework: p.framework || "", repo, repoUrl,
        updated: created ? new Date(created).toISOString() : null,
      };
    })
    .filter((v) => v.live);
}

module.exports = async (req, res) => {
  const [github, gitlab, vercel] = await Promise.allSettled([fetchGitHub(), fetchGitLab(), fetchVercel()]);
  const errors = [];
  const val = (r, name) => (r.status === "fulfilled" ? r.value : (errors.push(name), console.error(name, r.reason), []));

  const body = {
    github: val(github, "github"),
    gitlab: val(gitlab, "gitlab"),
    vercel: val(vercel, "vercel"),
    errors,
    at: new Date().toISOString(),
  };

  res.setHeader("Content-Type", "application/json");
  // Cache at the edge for 1h; serve stale for up to a day while refreshing in the background.
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(JSON.stringify(body));
};
