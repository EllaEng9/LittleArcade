# Little Arcade V23 — Premium Puzzle Update

Three upgraded games; total remains 36. For an existing V22 deployment only.

## Changes
- Water Sort: 50 extra Classic levels (150 total), Master difficulty, Garden/Ocean/Twilight scenes, Crystal bottle style, smooth moving pour with stream and completion feedback, and per-level best moves/time. All original 100 seeded puzzles are unchanged. Existing level 100 winners can access level 101.
- Block Puzzle: 10 extra Adventure levels (20 total), new seeded starting layouts and rotation budget, Sunset theme, beveled tiles, clear particles, visible combo feedback. Existing 10 levels, core line/row gravity/cascade rules and rotation mechanics are preserved. Existing level 10 winners can access level 11.
- Bubble Shooter: animated bank-shot trajectory, indicated landing position, dark scenic playfield, pop/drop particles, aim-on-drag and release, optional earned star burst (three popping shots; arm the next shot to clear adjacent bubbles). Daily mode remains unchanged. No new paid coins or services.
- Original game URLs, localStorage keys, existing shared wallet, V22 metadata and sitemap remain unchanged. No shared analytics file included.

## Local test
If you have the full local-test ZIP, extract it separately and open arcade-v8/index.html in Chrome. Use Water Sort, Block Puzzle, Bubble Shooter. In each, test a couple of moves, restart, reload and check saved progress; try phone-size Chrome DevTools. Offline analytics remains disabled. Do not upload the full test ZIP or its folder.

## GitHub deployment
Unzip the small V21-style incremental V22-to-V23 update ZIP. At the root of your existing LittleArcade repository, upload the arcade-v8 folder, merging its files into the existing arcade-v8 folder. Do not create a nested arcade-v8/arcade-v8 folder or delete files. Commit and let the existing Vercel integration deploy. Do not replace shared/analytics.js. No DNS or Search Console changes are required (URLs and sitemap unchanged).

## Tests and limitations
- All 150 Water Sort boards generated and solved using their certified solution; first 100 match V21.
- Verified the original 10 Block Puzzle adventure configurations remain identical; new 10 have demonstrated winning paths under a greedy placement solver using the chosen seeds. Gravity and cascade logic tested.
- Bubble Shooter Daily engine comparison against V21; burst removal, charge, and normal shot behavior validated.
- Actual controller logic exercised with a simulated DOM and actual Canvas drawing. Water completion/records, session restoration and mid-pour restart; block placement, themes, levels and restore; animated bubble shots, charge, restart and restore tested.
- Native Chromium binary unavailable here: interactive desktop/mobile browser testing and visual inspection of CSS layouts must be completed before publishing. Canvas drawing inspected separately.
- Existing sound toggles and effects retained; no background music or external assets added.
