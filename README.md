# Rahul Kumar — portfolio

One scrolling file in an editor window, drawn in characters. Next.js 16 (App Router, Cache Components), React 19, Tailwind 4.

## What it is

- `rahul-kumar.js` is the home page. Its body is a generated ASCII "blueprint" with line numbers; giant headings are cut out of it, and Skills, Projects, Résumé and GitHub are ASCII tables.
- Hover a line to highlight it and its line number. Hover a project row to preview it; click to open it as its own tab (`/project/<id>`).
- The sidebar (button top right, or "View profile" / "Get in touch") holds Profile and Contact as plain markup, résumé downloads, and a preview of the last project you looked at.
- Light/dark toggle, keyboard-reachable rows, reduced-motion support, real HTML for screen readers and search engines (`src/components/Seo.tsx`).

## Where things live

- `src/content/profile.ts` — every fact on the site (from the résumés and GitHub). Edit here.
- `src/content/site.ts` — the copy set in large type, and the table rows.
- `src/lib/ascii.ts` — blueprint generator and character grid.
- `src/lib/pageModel.ts` — layout: where each heading, table, window and clickable row goes.
- `src/components/FilePage.tsx` — renders the page: typing reveal, hover, previews.
- `src/lib/github.ts` — live GitHub data with a saved fallback. Set `GITHUB_TOKEN` for the contribution calendar data.

## Run

```
npm install
npm run dev     # http://localhost:3000
npm run build && npm start
```

Set `NEXT_PUBLIC_SITE_URL` for correct canonical, sitemap and social-card URLs.
