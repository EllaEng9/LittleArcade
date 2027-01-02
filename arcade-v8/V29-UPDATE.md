# Little Arcade V29 — 44 games

Four original cozy simulation games:
- Little Café Tycoon: timed order shifts, seven unlockable recipes, tips, combos and upgrades.
- Happy Fishing: wait for a bite, hook and time three reels, nine collectible fish, three unlockable lakes and rod upgrades.
- Fashion Studio: four runway themes, four wardrobe categories, 24 clothing/hair/shoe/accessory options (including unlocks), scores, outfit history and PNG export.
- My Little Pet: choose a cat, dog or rabbit, name it, care for it, play treat hunt, level up and unlock room décor. Needs do not decay while away.

Each game saves a local profile and shares the existing virtual arcade wallet. A café shift retains customer/recipe and approximate timer state, but ingredient selection resets on reload. An active fishing cast is restarted after reloading or hiding the tab; catches and gear persist. Fashion and pet activities save after changes. No network services, paid features, new third-party creative assets or music added. Progress is browser/origin-specific; public site progress is not transferred into the local test. Artwork is original generated cover illustration; gameplay uses lightweight original canvas drawings.

## Test locally
Unzip the full local-test ZIP. Open arcade-v8/index.html in Chrome, or open Terminal in that directory and run:
    python3 -m http.server 8000
Then visit http://localhost:8000. Test the four games, refresh to verify saved progress, and try mobile responsive layout. Local analytics are disabled. The simulation category and homepage have 44 games; sitemap has 54 URLs.

## GitHub update
Use the separate update ZIP (from V28/V28.1/V28.2). Extract it, then open its arcade-v8 folder. In the existing GitHub arcade-v8 folder, upload the contents of the matching arcade-v8 folder as a merge, not a new nested arcade-v8 folder. Overwrite changed files only. Do not delete the old repository files. The patch includes the prior cover refresh and three trial headers, plus new simulation games, categories and sitemap. It intentionally excludes shared/analytics.js, preserving its live configuration.

Test the Vercel deployment after committing. Keep the existing Vercel root directory set to arcade-v8. Use Search Console's existing www sitemap URL, not a second sitemap. No deployment is performed by this archive.
