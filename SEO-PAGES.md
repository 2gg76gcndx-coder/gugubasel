# Gugu Basel search-friendly family guides

The existing mobile-first homepage and Zürich page are preserved. The changes add 18 static, server-readable German/English landing pages (two hubs and eight paired topics), a compact homepage heading with links, and an expanded sitemap. No build step or framework is required.

- German hub: `/de/`; English hub: `/en/`. The language versions use reciprocal self-referencing canonical and hreflang annotations.
- The two weekend landing pages contain permanent ideas and provider links as static HTML. Their day-by-day lists are progressively enhanced by reading the current `index.html`; the homepage remains the only source of truth for exact dates. The pages explicitly label expired plans. Search crawlers that do not execute JavaScript still see the static guide and the link to the source calendar; they may not see the full dynamic day lists.
- When uploading a new `index.html`, preserve the `GUGU SEO INTRO START` / `END` block and the `assets/gugu-seo.css` stylesheet link. Preserve the existing `sat-panel` / `sun-panel` and `event-group` structure so the latest date lists keep loading.
- Review provider links, prices and editorial suggestions periodically. Sources direct readers to official providers. No unsupported dates or price claims were added.
- After merging, test the live URLs, submit the sitemap in Google Search Console and Bing Webmaster Tools, and inspect indexing. Search inclusion and AI recommendations are not guaranteed.

## Family Guides section landing pages

- English: `/family-guides/`; German (Swiss German locale): `/familienratgeber/`.
- The homepage remains the guide content source. After modifying `index.html` or the guide route mapping, run `node scripts/build-family-guide-hubs.cjs` and commit both generated index pages and `sitemap.xml` with the change. The generator preserves the full current guide layout and filter logic and keeps the language controls, canonical URLs and alternate links aligned.
