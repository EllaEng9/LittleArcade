# Little Arcade V28 — 40 games

Four original browser games: Island Dash (12 island routes, endless, daily, unlockable fox colors); Stunt Truck Challenge (12 physics-based hill courses, daily, checkpoints); Fox Adventure (12 woodland, cave and snow levels, key collection, thorns, crystals and checkpoints); Basketball Challenge (12 shooting levels, daily, 90-second score attack and streaks).

Each game includes a responsive canvas, desktop keyboard and touch controls, pause/restart, local auto-save and level records, existing shared coins, stars and the existing share-result dialog. First-time campaign star upgrades and completed daily challenges award coins; repeat completions do not duplicate first-time rewards. Campaign progression unlocks the next level. Island Dash uses a perspective 2.5D visual projection, not a 3D engine. All art is drawn by original canvas code; the four PNG covers come directly from that renderer. No external code or music added.

Homepage now lists 40 games; new Sports filter and dedicated Sports category, an expanded Action category and links among category pages. Sitemap: 49 URLs (40 game pages, 8 categories, homepage). Existing game URLs, save keys and wallet keys retained. Recent list capacity increased from 36 to 48. No changes to analytics.js, DNS, Vercel config or robots.txt in the update.

## Test locally (recommended)
Extract the full local-test ZIP separately. Open the extracted arcade-v8/index.html in Chrome or run this from the arcade-v8 folder in Terminal:
    python3 -m http.server 8000
Open http://localhost:8000. The same local server origin is recommended for testing persistence across game pages. Local test data are separate from the live website.

Try each new game, pause/reload, restart, play a daily challenge, check phone controls and share a result. The local demo has analytics disabled; your deployed analytics setting is not included in the update.

## Upload to GitHub
The V24-to-V28 ZIP is cumulative, suitable if you are on V24, V25, V26 or V27. Only upload the files and folders inside the ZIP’s arcade-v8/ to the existing arcade-v8/ folder in GitHub (no nested arcade-v8 folder, no ZIP upload). Preserve any personal changes to affected files. Commit once; Vercel auto-deploys if already connected. Confirm production has 40 games and https://www.littlearcade.online/sitemap.xml contains 49 URLs. Search Console will re-read the existing sitemap; it can also be submitted once after deployment.

## Verification
All 48 new campaign levels completed in automated simulation. Engine art rendered to PNG. Controllers executed with a test DOM and real canvas implementation: pause, reload, daily, restart cancellation, level unlock, first-win coin rewards, share hook and repeat reward protection. Syntax checked all scripts; verified all local HTML asset references and all 49 sitemap URLs exist. Actual Chrome browser launch failed because the installed browser executable is absent; real desktop/mobile visual and touch testing are still needed. The browser test script is included for future runs on a machine with Chromium and Playwright installed. No live deployment performed.
