# Little Arcade — Memory Match V2

Temporary brand name. This project is a new version of the working V1 game, not a replacement of your original file. No external assets, network requests, build system or server are required. The 18 original pastel animal portraits are drawn at runtime with Canvas. Sound effects are short synthesized tones; there is no background music.

## 1. Test it on a Mac
Option A: double-click the separately supplied `memory-match-v2.html` and open it in Chrome. This is the single-file edition of the game. No installation needed.

Option B: unzip the source archive, open the `arcade-v2` folder, and double-click its root `index.html`. Click Animal Memory Match. This is the multi-game site starter.

For a more reliable localStorage and sharing experience, serve the project over HTTP:
1. Open Terminal.
2. Type `cd ` (including the space), drag the unzipped arcade-v2 folder into Terminal, and press Return.
3. Run `python3 -m http.server 8000`.
4. Open http://localhost:8000/ in Chrome. Press Control-C in Terminal when finished.

## 2. Gameplay
- Classic: no countdown. Five grids: Mini 3×2, Easy 4×3, Normal 4×4, Hard 5×4, Expert 6×6.
- Time Attack: 30/55/90/130/250 seconds in respective difficulties.
- Survival: 3/6/8/10/16 hearts; lose one per incorrect pair.
- Flash Memory: press Show cards to view all animals for 3/4/5/6/8 seconds, then match them.
- Daily Challenge: same 4×4 arrangement worldwide per UTC calendar date. No hints, one coin reward per day. Replaying is allowed. The streak counts consecutive completed UTC dates.
- Adventure: 10 levels across multiple modes and difficulties. A win unlocks the next level; each level keeps its highest star rating.

A move is one two-card attempt. A combo is one or more consecutive correct pairs; a mismatch resets it. The first hint per eligible round is free; subsequent hints cost 8 virtual coins. Hints temporarily reveal a pair; you still have to match it. Coins have no monetary value.

Star thresholds: 3 stars for moves at or below ceil(pairs × 1.6) with no hints; 2 stars at or below ceil(pairs × 2.4) with at most one hint; otherwise 1 star on a win. Coins = pairs + stars × 3 + best combo above one, plus 10 for the first daily win. Regular rounds can earn coins repeatedly. Best time uses moves as the tiebreaker. No coins are awarded on losses. Adventure stars are counted toward the 30-star collection; results in other modes still display a star rating.

Everything is stored in the current browser and origin using localStorage (including sound preference), not synced across devices. Moving from a file URL to Vercel starts a new profile. V1 records are not migrated. Clearing browser storage resets progress.

Share results copies a text summary or opens the native share sheet where available. Public game links are included when playing on HTTP(S). Clipboard behavior varies for local files; a manual copy prompt is the fallback.

## 3. Manual Chrome test checklist
- Win Classic Mini; verify pairs, moves, stars, coins and the best record.
- Restart during a mismatch; quickly flip a new card; verify the new card remains revealed.
- Try all five difficulties. Expert should show 36 cards.
- Select Time Attack and let the timer run out.
- Select Survival, intentionally consume all hearts.
- Select Flash, start the preview, then test both a full preview and changing modes mid-preview.
- Win Adventure Level 1; verify Level 2 unlocks.
- Win Daily, restart, verify same deck; replay and confirm no second coin reward.
- Use a hint, then another (if you have at least eight coins); check wallet.
- Win a round and try Share results. Reload to check saved progress.
- Resize the window or use Chrome DevTools device emulation (Cmd+Option+I, then Cmd+Shift+M); check small phone widths.
- Mute sound and reload to verify the preference.

Automated checks: `node tools/logic_test.cjs` (simulated DOM and virtual clock; no dependencies). For actual browser smoke testing, use a Node environment with Playwright and Chromium installed, then run `node tools/smoke_test.cjs`; set CHROMIUM_PATH if you prefer an existing Chromium executable. The browser smoke test was supplied but could not run in the build environment because Chromium was unavailable.

## 4. Future GitHub and Vercel deployment
Do not deploy until you are ready. Create a new GitHub repository separate from QuickConvert, e.g. `little-arcade`. Upload the CONTENTS of this arcade-v2 folder (root index.html, games, shared, tools, README.md), not the enclosing folder or standalone file.

Import the repository into Vercel as an independent project; for a static site choose Other/no framework, no build command, root project directory, and serve the project root. Preview the generated deployment URL and verify it works publicly before buying a domain. Review Vercel's current plan terms before commercial use. No site has been deployed, no domain purchased and no account or billing settings changed.

The site starter homepage links to Memory Match. New games can be added under games/ and linked from the homepage. Shared storage is already factored into shared/storage.js. Add canonical URLs and sitemap after the public domain is decided; do not guess or hard-code a future URL. No analytics, advertising, user accounts, online leaderboards or payments are included. Before commercial launch, review privacy, advertising requirements, particularly if children use the site, and applicable platform terms.

## 5. Source organization
```
arcade-v2/
  index.html
  games/memory-match/
    index.html
    style.css
    art.js
    game.js
  shared/storage.js
  tools/build_preview.py
  tools/logic_test.cjs
  tools/smoke_test.cjs
  README.md
```
To rebuild the separate single-file preview after changing the source, run `python3 tools/build_preview.py` from the source folder. The generated HTML is written next to the source folder.
