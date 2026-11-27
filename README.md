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
| `VERCEL_TOKEN` | yes, for Vercel apps | lists your Vercel projects + their live URLs |
| `VERCEL_TEAM_ID` | only if projects are under a team | |
| `GITHUB_TOKEN` | optional | higher GitHub rate limit (a fine-grained token with no permissions is enough) |
| `HIDE_VERCEL` | optional | comma-separated Vercel project names to hide |

4. Redeploy. Done.

The token stays on the server — it's never sent to the browser.

## How projects are merged

- Every public, non-fork GitHub repo and GitLab project becomes a card.
- If a Vercel project is connected to one of those repos, that card gets a
  green **Live on Vercel** badge and an **Open app** button.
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
