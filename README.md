# Tharindu Madusanka — Portfolio

Static site (HTML/CSS/JS) + one Vercel serverless function. The **Live Repos**
section fills itself from your GitHub, GitLab and Vercel accounts — push a new
repo or deploy a new app and it shows up on the site within the hour.

```
index.html        page
styles.css        styles
script.js         UI + fetches/merges/renders projects (edit CONFIG at the top)
api/projects.js   GET /api/projects → GitHub + GitLab + Vercel in one cached call
```

## Deploy on Vercel (recommended)

1. Push this folder to a GitHub repo and import it at vercel.com/new
   (Framework preset: **Other**, no build command).
2. Create a token at **vercel.com/account/tokens**.
3. In the Vercel project → **Settings → Environment Variables** add:

| Name | Required | What it does |
|---|---|---|
| `GITLAB_TOKEN` | **yes, to see your GitLab projects** | GitLab makes projects private by default, and private ones never show in the public API. Create at GitLab → Preferences → Access Tokens, scope **read_api** |
| `VERCEL_TOKEN` | recommended | picks up new Vercel projects automatically (vercel.com/account/tokens). Without it, the list in `CONFIG.vercelApps` in `script.js` is used |
| `GITHUB_TOKEN` | optional | includes private GitHub repos + higher rate limit (fine-grained token → All repositories → Metadata: read-only) |
| `VERCEL_TEAM_ID` | only if projects are under a team | |
| `HIDE_VERCEL` | optional | comma-separated Vercel project names to hide |
| `SHOW_PRIVATE` | optional | set to `false` to hide private repos even when tokens are set |

Private repos are shown with their name, description, language and live app,
but **no "View code" link**, so nothing private is exposed.

4. Redeploy. Done.

The token stays on the server — it's never sent to the browser.

## How projects are merged

- Every public, non-fork GitHub repo and GitLab project becomes a card.
- If a Vercel project is connected to one of those repos, that card gets a
  green **Live on Vercel** badge and an **Open app** button.
- Frontend + backend deployed from the same repo (e.g. `hr-frontend` + `hr-backend`)
  become one card with **Open app** and **API** buttons. Vercel names containing
  `backend`, `api` or `server` are treated as the API.
- Vercel projects with no matching repo get their own card.
- Any repo whose GitHub "Website" field is set is also treated as live — so
  setting the Website field on a repo is the quickest way to add a demo link.

## Hosting somewhere else (GitHub Pages, Netlify, etc.)

It still works: if `/api/projects` isn't available the browser calls the public
GitHub and GitLab APIs directly. You just won't get Vercel projects that aren't
linked from a repo's Website field.

## Customising

At the top of `script.js`:

```js
hideForks: true,        // hide forks
exclude: ["repo-name"], // never show these
pageSize: 9,            // cards before "Show more"
cacheMinutes: 30,       // browser cache
```

Local preview: `npx vercel dev` (runs the API too) or just open `index.html`.
