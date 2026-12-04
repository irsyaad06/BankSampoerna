# Bank Sampoerna public content snapshot

Run `python3 scripts/crawl-bank.py --resume` from the project root.
Requires Python 3 and curl, with no extra packages.
Alternatively, use `npm run crawl:bank`. Run parser checks with `npm run test:crawl`.
Use `npm run content:sync` to publish available checkpoints immediately while a crawl is still running.

- Respects `robots.txt`, including its minimum 3-second crawl delay.
- Seeds the pages already used in the prototype, checks the sitemap, then discovers public internal links.
- Stops at 240 pages by default (`--max-pages` changes the cap). Pending URLs and failures are reported, never silently treated as collected.
- Does not submit forms, access internet banking, follow registration pages, or collect customer data.
- `pages/`: individual structured source checkpoints.
- `assets.json`: image and document URLs with referring pages, not downloaded files.
- `summary.json`: coverage, timestamps, errors, and pending paths.
- `src/app/data/crawled-content.json`: consolidated content for server-side rendering.

Only extracted plain text and typed content blocks are rendered, never source HTML,
scripts, source styling, or forms. Financial terms and promotions remain dated snapshots.
Review source content and image usage rights before any public release.

## Prototype integration

- Existing hand-designed homepage, product tabs, chatbot, and contact page stay intact.
- Collected source bodies fill detail pages through `source-article.tsx`.
- `/news` uses an image-based searchable archive with nine cards per page.
- Newly collected public routes extend the existing directory without removing legacy routes.
- Source images load from the bank asset URLs; source documents remain actual document links.
- No source HTML, JavaScript, form handling, or CSS is executed in the prototype.
- `quality.json` separates usable pages, legacy URLs serving other pages, and soft 404 / empty source pages.
- Aliases follow local redirects; unavailable sources show a clear notice instead of invented information.
