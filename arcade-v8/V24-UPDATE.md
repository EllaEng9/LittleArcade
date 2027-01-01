# Little Arcade V24 — polish update
Requires V23. No new games (36 total). Upload only the files in the incremental ZIP into the same GitHub paths, under your existing arcade-v8 folder. Do not create another nested arcade-v8 folder. No changes to the homepage, sitemap, analytics, shared storage, canonical URLs or Vercel configuration.

## What's new
- Solitaire: select any of the 24 existing certified winnable deals, track completed deals, save card back and felt theme, draw-three waste fan, card movement animation, best move count and best time. Existing random, daily, hints, undo and auto-home remain.
- Match 3: updated gem artwork made with original CSS and symbols, 3 themes, 12 sequential collection-and-score levels, earned Bloom burst (5 charges, clears 3 × 3, costs one move), best scores and cascades. A 4+ gem match or later cascade grants charge. Daily uses the original board, scoring and refill sequence, and no burst. Existing saves migrate automatically.
- Number Merge: 6 × 6 Grand (8192), no-target Endless, 3 color themes and slide animations. The existing 3 × 3, 4 × 4, 5 × 5, Daily, undo and scoring remain.

## Local testing
Unzip the full local-test ZIP into a separate folder, open arcade-v8/index.html in Chrome and try the three games. Optional: from the extracted arcade-v8 folder, run python3 -m http.server 8000 and visit http://localhost:8000/ instead (more reliable for localStorage across pages). Test theme changes, game movement, undo, refresh, and new modes.
For GitHub, use the smaller update ZIP only. Vercel will deploy automatically once you commit if the Git integration is configured. Verify the production pages and check analytics are still enabled. The full local-test bundle has analytics disabled, and should not be uploaded to production.

## Validation
Node syntax checks; 24 verified Solitaire winning paths; simulated controller tests for deal selection, draw-three display, theme persistence, win/share, undo, and saved game restoration; 2,400 old/new Match 3 Daily swaps identical; Match 3 burst, progression and previous save migration; 8,000 old/new merge attempts across four grid sizes; Grand, Endless, undo, win continuation and storage tested. Native Chrome visual testing is still needed.
