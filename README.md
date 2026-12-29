# Little Arcade — V8 (four games + auto-save)
A dependency-free, original static browser arcade. It includes Memory Match V2, Block Puzzle (Gravity/Cascade), Water Sort and Word Connect with shared progress features.

## Play and test
- For the single-file offline preview, open little-arcade-v8.html in Chrome. The homepage links to four isolated games; the All games link returns to the catalog.
- For the full source project, unzip the archive, open arcade-v8/index.html, and choose a game. For reliable browser storage and public-like URLs, run `python3 -m http.server 8000` from the arcade-v8 directory and open http://localhost:8000/ in Chrome.
- LocalStorage progress is browser/origin-specific. The standalone file, new file names, and later Vercel domain may have different saved profiles. All four games now share one virtual coin wallet, migrating old balances once when the old storage is accessible. One unfinished round per game is automatically saved. Restarting or changing modes/levels replaces that game’s saved round; completed rounds clear the checkpoint but retain earned progress. Timers pause while closed; daily rounds expire at midnight UTC. There is no server, cross-device account, or leaderboard. The homepage shows Continue playing and Recently played.
- Finish a round and use Share to copy your result, use native device sharing when supported, or export a PNG result card. Public URLs are included when hosted on a non-local HTTP(S) origin. No public link is included in the offline preview.

## New games
Water Sort: 100 deterministic, distinct solvable level boards, four modes (Classic, Relaxed, Time Challenge, Daily), five difficulties, undo, first free hint, additional hints 4 coins, one extra bottle at a time, three bottle styles earned with stars. Color pours are illustrated with a short tilt/stream animation, not a fluid simulation. Daily mode disables hints and extra bottles; a daily reward is paid once. Hints use certified original solution steps where possible, otherwise a bounded solver; it may fail to find a solution after off-path moves (undo/extra bottle can help). Stars depend on assists; coins awarded on wins.

Word Connect: 100 original curated puzzles in five letter-count tiers (3, 4, 5, 6, 7 letters, 20 each). Each has an interlocking crossword generated from its curated word group. Swipe letters or tap and Check; keyboard letters/Enter also work. Classic unlocks levels; Vocabulary Practice chooses a tier and displays selected definitions; Daily offers a deterministic puzzle. Bonus words come from a finite local curated word bank, not a comprehensive English dictionary. One free letter hint, further hints 4 coins; reveal word costs 10 coins. Daily disables both. Stars depend on assists, bonus coins awarded on completion; backgrounds unlock with stars. Progress saves locally. Definitions are included for selected words, not every English word.

## Testing
Run in the project folder:
```
node tools/new_games_test.cjs
node tools/logic_test.cjs
node tools/block_logic_test.cjs
node tools/block_render_test.cjs
node tools/gravity_test.cjs
```
The new test verifies 100 unique solvable Water Sort boards, all 100 connected Word Connect layouts, input and game logic under a simulated DOM, persistence and daily payouts. Existing logic tests cover the original games. Browser smoke script: `node tools/four_game_smoke_test.cjs /path/little-arcade-v8.html` after installing Playwright and Chromium. The installed Chromium launcher could not start (binary missing), so browser gestures, visual layout, and real clipboard/download behavior require manual verification. Simulated reload tests cover all four games and shared wallet migration. Test both new games manually, especially Word Connect swiping and Water Sort animation.

## Deploy when approved
Create or update the separate Little Arcade GitHub repository. Upload the CONTENTS of arcade-v8 (index.html, games, shared, docs, tools), not the enclosing folder, ZIP or single-file preview. Link the repository to Vercel, choose Other/static, root directory ./, empty build override, output directory ., no env vars. Use an appropriate hosting plan before commercial use. No deployment or domain purchase has been performed. Keep QuickConvert independent.

## Structure
Each game has its own directory under games/ and independent logic. Shared storage, styles and helper functions are under shared/. Add a game directory and homepage link for future expansion. `python3 tools/build_arcade_preview.py` regenerates the combined offline HTML next to the project folder. Memory Match and Block Puzzle details are in MEMORY-MATCH.md and BLOCK-PUZZLE.md.
