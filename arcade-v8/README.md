# Little Arcade — V10 (eight games + auto-save)
A dependency-free, original static browser arcade. It includes Memory Match V2, Block Puzzle (Gravity/Cascade), Water Sort, Word Connect, Sudoku, Nonogram, Number Merge (2048 goal), and Minesweeper with shared progress features.

## Play and test
- For the single-file offline preview, open little-arcade-v10.html in Chrome. The homepage links to eight isolated games; the All games link returns to the catalog.
- For the full source project, unzip the archive, open arcade-v8/index.html, and choose a game. For reliable browser storage and public-like URLs, run `python3 -m http.server 8000` from the arcade-v8 directory and open http://localhost:8000/ in Chrome.
- LocalStorage progress is browser/origin-specific. The standalone file, new file names, and later Vercel domain may have different saved profiles. All eight games share one virtual coin wallet, migrating old balances once when the old storage is accessible. One unfinished round per game is automatically saved. Restarting or changing modes/levels replaces that game’s saved round; completed rounds clear the checkpoint but retain earned progress. Timers pause while closed; daily rounds expire at midnight UTC. There is no server, cross-device account, or leaderboard. The homepage shows Continue playing and Recently played.
- Finish a round and use Share to copy your result, use native device sharing when supported, or export a PNG result card. Public URLs are included when hosted on a non-local HTTP(S) origin. No public link is included in the offline preview.

## Games
Water Sort: 100 deterministic, distinct solvable level boards, four modes (Classic, Relaxed, Time Challenge, Daily), five difficulties, undo, first free hint, additional hints 4 coins, one extra bottle at a time, three bottle styles earned with stars. Color pours are illustrated with a short tilt/stream animation, not a fluid simulation. Daily mode disables hints and extra bottles; a daily reward is paid once. Hints use certified original solution steps where possible, otherwise a bounded solver; it may fail to find a solution after off-path moves (undo/extra bottle can help). Stars depend on assists; coins awarded on wins.

Word Connect: 100 original curated puzzles in five letter-count tiers (3, 4, 5, 6, 7 letters, 20 each). Each has an interlocking crossword generated from its curated word group. Swipe letters or tap and Check; keyboard letters/Enter also work. Classic unlocks levels; Vocabulary Practice chooses a tier and displays selected definitions; Daily offers a deterministic puzzle. Bonus words come from a finite local curated word bank, not a comprehensive English dictionary. One free letter hint, further hints 4 coins; reveal word costs 10 coins. Daily disables both. Stars depend on assists, bonus coins awarded on completion; backgrounds unlock with stars. Progress saves locally. Definitions are included for selected words, not every English word.

## V9 games
Sudoku: 90 distinct deterministic 9×9 boards (30 in each of Easy, Medium and Hard, with 42, 35 and 28 givens respectively), plus a daily Medium puzzle. All are verified to have exactly one solution. Difficulty is based on the number of givens, not a human-technique rating. Select an empty cell and choose a digit; pencil mode supports up to nine notes per cell, keyboard shortcuts, number counts, highlighted peers, erasing and undo. Incorrect entries are rejected and counted. One free hint per puzzle, further hints cost 5 shared coins. Classic levels unlock individually by tier and earn coins once; daily mode has no hints.

Nonogram: 111 original pixel-picture puzzles (35 Mini 5×5, 38 Classic 10×10, 38 Expert 15×15). Each was verified by row/column deduction without guessing. Same theme can appear at different sizes as distinct images. Fill squares or mark them empty, using row/column run clues. A clue fades when marked runs match the clue; this is not a correctness guarantee. Check marks reports number of wrong marked squares, without revealing locations. One free hint, later hints cost 5 coins; daily mode disables both check and hints. Larger grids can be horizontally scrolled on very narrow screens. Each mode has saved board, progress, rewards and shareable results. Daily puzzles use UTC; dates select from a deterministic puzzle bank.

V9 keeps the current storage keys and the four existing games unchanged. Replacing files on the existing Vercel domain preserves progress in the same browser. Moving to a custom domain will start a new browser storage origin.

## V10 games
Number Merge: original pastel tile game with Pocket (3×3, target 256), Classic (4×4, target 2048), Bloom (5×5, target 4096), and Daily (4×4, target 1024). Each valid move spawns a new tile; matching tiles merge once per slide. Multiple merges earn an extra bloom bonus. Swipe, use arrow/WASD keys, or tap direction buttons. First undo free, later undos 5 coins; daily disables undo. Achieving the target earns stars and coins and allows continued play. Records and current rounds are stored locally.

Minesweeper: Easy (8×8, 10 mines), Medium (12×12, 22 mines), Expert (16×16, 45 mines), Daily (12×12, 22 mines). The first click and its neighbors are always safe; daily has a fixed opening. Use Reveal/Flag mode, right-click, F, or arrow keys. Tapping an opened number with matching flags reveals its remaining neighbors. Wrong flags can cause a loss. Some boards require guessing. The first safe-square hint is free, then 5 coins; daily disables hints. Expert may need horizontal scrolling on narrow screens. Stars, coins, personal best and current board are saved.

V10 retains all six former games and their storage keys. The new games use the same shared wallet; daily reward coins are granted only once per UTC date per game.

## Testing
Run in the project folder:
```
node tools/action_games_v10_test.cjs
node tools/logic_games_v9_test.cjs
node tools/new_games_test.cjs
node tools/logic_test.cjs
node tools/block_logic_test.cjs
node tools/block_render_test.cjs
node tools/gravity_test.cjs
```
The new test verifies 100 unique solvable Water Sort boards, all 100 connected Word Connect layouts, input and game logic under a simulated DOM, persistence and daily payouts. Existing logic tests cover the original games. Browser smoke script: `node tools/four_game_smoke_test.cjs /path/little-arcade-v10.html` after installing Playwright and Chromium. The installed Chromium launcher could not start (binary missing), so browser gestures, visual layout, and real clipboard/download behavior require manual verification. Simulated reload tests cover all six games and the shared wallet. The V9 tests verify 90 unique-solution Sudoku levels, 111 logic-solvable Nonograms, actual UI handlers, saved state, rewards and daily restrictions. The V10 action game tests verify deterministic movement, merge invariants, bonuses, first-click safety, mine clues, flood reveal, chords, simulated UI, daily restrictions, reward and resume behavior. Test visual layouts and real-device interactions manually; Chromium is unavailable in this environment.

## Deploy when approved
The V10 release ZIP intentionally contains the folder named arcade-v8, matching the existing GitHub repository and Vercel root directory. Unzip it and drag the entire arcade-v8 folder into the GitHub upload area at the repository root. Confirm replacement/additions and commit only after local testing. Do not change the existing Vercel root directory. Existing settings: Other/static, root directory arcade-v8, empty build override, output directory ., no env vars. Git commits will normally trigger another deployment. Use an appropriate hosting plan before commercial use. V10 has not been deployed; the existing public site has not been changed. Keep QuickConvert independent.

## Structure
Each game has its own directory under games/ and independent logic. Shared storage, styles and helper functions are under shared/. Add a game directory and homepage link for future expansion. `python3 tools/build_arcade_preview.py` regenerates the combined offline HTML next to the project folder. Memory Match and Block Puzzle details are in MEMORY-MATCH.md and BLOCK-PUZZLE.md.
