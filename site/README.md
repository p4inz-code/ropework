# Ropework website

The public site for Ropework, at https://p4inz-code.github.io/ropework/. Plain static HTML and CSS built by one script. Nothing is loaded from another address, and there are no forms, cookies or analytics.

```
node build.mjs     # builds dist/
node check.mjs     # checks dist/ and the public texts: links, headings, no outside addresses, no system controls, no stale names
node check-live.mjs    # opens the live website and its downloads
```

## Where things come from
- `data/status.json` is the only place that says what is built, what is being tested and what comes later. The home page, Features, Known issues and Roadmap read it.
- `data/releases.json` has the notes of each published version, and `data/downloads.json` its files with their checksums.
- `data/known-issues.json` is kept by hand.
- The Guide is `../guides/GUIDE.md` and the Beta terms are `../TERMS.md`, so each text exists once.
- `src/tokens.css` is the colour, spacing and type file the app uses, so the site and the app look alike. `src/site.css` sets the page layout.
- `site.json` holds the name, tagline, footer and legal lines. A rename is one edit here (and the logos in `src/brand`).

## Publishing
GitHub Pages serves the `docs/` folder of `main`. Build with `SITE_BASE=/ropework node build.mjs`, run `node check.mjs`, copy `dist/` over `docs/` and push. The `site-check` workflow builds it again on every push and fails if `docs/` is not what the source makes. After a push, `node check-live.mjs` opens every page, link and download on the live site; the `weekly-check` workflow does the same every Monday.
