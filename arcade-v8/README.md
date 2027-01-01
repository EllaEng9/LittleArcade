# Little Arcade — V19 (twenty-eight games + strategy and casual arcade)
A dependency-free, original static browser arcade. It includes Memory Match V2, Block Puzzle (Gravity/Cascade), Water Sort, Word Connect, Sudoku, Nonogram, Number Merge (2048 goal), and Minesweeper, plus Bubble Shooter, Word Search, Solitaire, Color by Number, Math Sprint, Spelling Challenge, Guess the Flag, Daily Trivia, Neon Hop, Galaxy Defender, Snake Garden, Highway Racing, Fraction Lab, Grammar Quest, Vocabulary Builder, Chess Tactics, Mahjong Solitaire, Fruit Merge, Tower Defense and Crossword, with shared progress features.

## Play and test
- For the single-file offline preview, open little-arcade-v19.html in Chrome. The homepage links to twenty-eight isolated games; the All games link returns to the catalog.
- For the full source project, unzip the archive, open arcade-v8/index.html, and choose a game. For reliable browser storage and public-like URLs, run `python3 -m http.server 8000` from the arcade-v8 directory and open http://localhost:8000/ in Chrome.
- LocalStorage progress is browser/origin-specific. The standalone file, new file names, and later Vercel domain may have different saved profiles. All twenty-eight games share one virtual coin wallet, migrating old balances once when the old storage is accessible. One unfinished round per game is automatically saved. Restarting or changing modes/levels replaces that game’s saved round; completed rounds clear the checkpoint but retain earned progress. Timers pause while closed; daily rounds expire at midnight UTC. There is no server, cross-device account, or leaderboard. The homepage shows Continue playing and Recently played.
- Finish a round and use Share to copy your result, use native device sharing when supported, or export a PNG result card. Public URLs are included when hosted on a non-local HTTP(S) origin. No public link is included in the offline preview.

## V19: Strategy and casual games
Mahjong Solitaire: 36, 56 and 108 tile boards, each assigned pairs along a generated legal removal path. Tiles can only be selected if uncovered and with at least one open side. Hints and undo are disabled in Daily. Off-path moves may dead-end; restart or undo to recover. Original decorative tile symbols, rather than traditional Mahjong suit art.
Fruit Merge: nine escalating original fruit varieties, simple circle physics, three score goals (280, 650, 1200), Endless, and seeded daily challenge. Select drop position and merge pairs; settled fruit over the danger line ends the run. Physics is simplified; human difficulty and performance require playtesting.
Tower Defense: three winding routes (6, 8 or 10 waves), three tower types, three upgrade tiers, fixed path, enemy waves with faster enemies and every third wave boss, build/sell and between-wave strategy. Daily changes seeded enemy spawning and route.
Crossword: 24 hand-authored themed mini crosswords, 7–8 clues each, connected grids, clue selection and full-word entry, correct letters populate crossings. Original clues, not syndicated puzzles; Daily selects one of the 24 themes by UTC date.
All four have shared wallet, daily challenges, progress saving, personal bests and sharing. Fruit and Tower restore paused. No third-party creative assets added; no ads or paid features.

## V18: Learning Arcade
Fraction Lab: 1,936 exercise entries over three grade bands, visual fraction bars, equivalents, comparisons, arithmetic, decimals and percentages. Grammar Quest: 428 questions across five approximate language levels. Vocabulary Builder: 100 original word entries with 300 synonym, antonym and definition questions. All three offer Practice, Mastery Challenge, Mistake Review, and Daily Challenge with explanations and local progress. A short topic bank may produce a shorter quiz; unavailable topics fall back to other questions at the chosen level.

Chess Tactics: 200 independently composed positions, 40 per tier; tiers 1–2 mate in one, tiers 3–5 mate in two, higher tiers with additional pieces and defensive options. The engine validates legal moves and checks each black defense. Composed positions are not taken from actual games, and difficulty tiers are not official ratings. No standalone full chess game, castling/en-passant rights, or dedicated fork/pin exercises in this version. Tactics Training, Puzzle Rush (3 minutes), Survival (3 mistakes), Mistake Review, and five-puzzle UTC Daily; hints/reveal disabled in Daily. First-try solve counts, explanations, local progress, rewards and sharing. System chess glyphs are used for the pieces. Actual browser visual and human difficulty testing remain necessary. No monetization added.

## V17: Snake and highway racing
Snake Garden features 30 progressively faster garden courses, berry collection, obstacles, growing snake body, Endless and seeded Daily modes. Arrow keys, WASD, swipe, or direction buttons. Highway Racing features 30 four-lane routes, traffic, coins, shields, three lives, Endless and seeded Daily modes. Left/right keys, A/D, tap a lane or direction buttons. Both feature five skins, stars, coins, records, sharing and auto-save with explicit resume. Original procedural canvas graphics and short beeps only. All 60 campaign stages cleared by simulated players; test human difficulty and touch behavior manually. Guess the Flag is retained with Noto Emoji license notices and attribution. Names from V16 are unchanged pending clearance.

## V16: Action arcade
Neon Hop has 50 campaign stages, Endless and Daily modes, original neon scenery, timed jumps, crystals, shields, combos and unlockable skins. Galaxy Defender has 50 campaign sectors (10 boss sectors), Endless and Daily modes, automatic fire, movement controls, power-ups and unlockable ships. Both feature local checkpoints, pause/resume, daily rewards, personal bests, stars, shared coins and result sharing. See V16-UPDATE.md for details.

## Games
Water Sort: 100 deterministic, distinct solvable level boards, four modes (Classic, Relaxed, Time Challenge, Daily), five difficulties, undo, first free hint, additional hints 4 coins, one extra bottle at a time, three bottle styles earned with stars. Color pours are illustrated with a short tilt/stream animation, not a fluid simulation. Daily mode disables hints and extra bottles; a daily reward is paid once. Hints use certified original solution steps where possible, otherwise a bounded solver; it may fail to find a solution after off-path moves (undo/extra bottle can help). Stars depend on assists; coins awarded on wins.

Word Connect: 100 original curated puzzles in five letter-count tiers (3, 4, 5, 6, 7 letters, 20 each). Each has an interlocking crossword generated from its curated word group. Swipe letters or tap and Check; keyboard letters/Enter also work. Classic unlocks levels; Vocabulary Practice chooses a tier and displays selected definitions; Daily offers a deterministic puzzle. Bonus words come from a finite local curated word bank, not a comprehensive English dictionary. One free letter hint, further hints 4 coins; reveal word costs 10 coins. Daily disables both. Stars depend on assists, bonus coins awarded on completion; backgrounds unlock with stars. Progress saves locally. Definitions are included for selected words, not every English word.

## V9 games
Sudoku: 90 distinct deterministic 9×9 boards (30 in each of Easy, Medium and Hard, with 42, 35 and 28 givens respectively), plus a daily Medium puzzle. All are verified to have exactly one solution. Difficulty is based on the number of givens, not a human-technique rating. Select an empty cell and choose a digit; pencil mode supports up to nine notes per cell, keyboard shortcuts, number counts, highlighted peers, erasing and undo. Incorrect entries are rejected and counted. One free hint per puzzle, further hints cost 5 shared coins. Classic levels unlock individually by tier and earn coins once; daily mode has no hints.

Nonogram: 111 original pixel-picture puzzles (35 Mini 5×5, 38 Classic 10×10, 38 Expert 15×15). Each was verified by row/column deduction without guessing. Same theme can appear at different sizes as distinct images. Fill squares or mark them empty, using row/column run clues. A clue fades when marked runs match the clue; this is not a correctness guarantee. Check marks reports number of wrong marked squares, without revealing locations. One free hint, later hints cost 5 coins; daily mode disables both check and hints. Larger grids can be horizontally scrolled on very narrow screens. Each mode has saved board, progress, rewards and shareable results. Daily puzzles use UTC; dates select from a deterministic puzzle bank.

V9 keeps the current storage keys and the four existing games unchanged. Replacing files on the existing Vercel domain preserves progress in the same browser. Moving to a custom domain will start a new browser storage origin.

## V15: Four expanded educational games

**Math Sprint:** ten approximate grade tiers (Kindergarten, Grades 1–8, Expert). Grade-specific counting, comparisons, addition, subtraction, multiplication, exact division, fractions, decimal addition, percentages, negative numbers, ratios, one-variable algebra, exponents and square roots. Select Mixed or a topic. Practice, 30/60/120-second sprints, fixed Grade 3 daily challenge, Math Adventure (8/10 correct advances one grade), and Mistake Review. Numeric answers, equivalent fractions and comparisons; decimal approximations are accepted within 0.00000001. Timed rounds pause in the background. Adventure mastery marks grades without locking free practice.

**Spelling Challenge:** 3,619 distinct spelling words in 11 approximate tiers (Kindergarten, Grades 1–8, Grades 9–12, Expert). Authored word lists with local dictionary spelling check, not a formal curriculum. Spelling Bee uses browser text-to-speech, letter clue or first-letter hint in regular practice, and a fallback clue if speech is unavailable. Scramble and Missing Letters accept alternative matching words within the bank. Vocabulary mode uses the original 80 clue/definition entries in four bands (not definitions for every word). US/UK setting applies a selected list of spelling variants and requests the appropriate voice; it is not an exhaustive dialect dictionary. Daily uses a fixed US-English mix from Grades 2–6. Saved mistakes can be retried. Voice availability depends on browser/device.

**Guess the Flag:** 195 embedded national flag glyphs (193 UN member states plus the two UN observer states, represented here as Palestine and Vatican City), five selectable regional groupings, 188 capital-city entries, country-to-capital and capital-to-country modes. Multiple, disputed, absent or transitional capitals are omitted from the capital bank where appropriate; some transcontinental countries are grouped in one region for gameplay. The flag illustrations are rendered locally using the Noto Color Emoji font, not exact printed national flag proportions. See licenses/. No network calls are needed.

**Daily Trivia:** 1,065 distinct playable question prompts covering 12 categories and five approximate difficulty tiers. Includes hand-authored general knowledge and generated/reciprocal capital, periodic-table and arithmetic questions; category sizes are uneven. Daily picks one question from ten distinct categories. Practice supports category and difficulty; if a selected topic/level has fewer than ten questions, nearby levels fill the round and each question shows its actual difficulty. Mistake Review retries saved misses. No live news or external quiz API.

All four games retain local shared coins, saved progress, stars, daily streaks, sharing and recent-game support. V14 in-progress educational rounds use a different question schema, so unfinished educational rounds reset when first opened in V15; previously earned coins, wins, stars and daily histories are retained on the same browser/origin. Old mode-specific personal bests remain stored but new grade/mode bests start fresh. Other 12 game implementations and existing URLs remain unchanged. 17 canonical URLs remain in the sitemap. The grading/level labels are informal and the content is not school-certified. No accounts, backend, multiplayer or external APIs. 

V15 automated tests verify 3,760 generated grade/topic math questions, all educational controls, 3,619 unique spelling entries, 195 distinct flag assets, 1,065 trivia prompts, settings, mastery, mistakes, reload and daily reward behavior. Regression tests for all other games passed. Actual Chrome display, real speech, mobile touches and share behavior still require manual testing because the local browser binary is missing.

## V13: Solitaire and Color by Number
Solitaire: classic Klondike rules, default Winnable mode with 24 seeded shuffled deals and verified winning move sequences, random Draw 1 and Draw 3, and a rotating daily verified deal. Tap source and destination or drag on desktop; tapping the same source twice or Auto home sends legal cards to foundations. Stock recycling, undo of up to 80 recent moves, free legal-move hints (not a guarantee after deviating from a winning path), three table themes, timer, shared coins and resume. No real-money wagering. A new default deal is chosen from the verified pool when starting Winnable mode; random deals may be unwinnable. The 24 recorded paths were replayed to completion.

Color by Number: 100 original images in five collections (animals, nature, food, places, fantasy), 25 motifs in four original palette/size editions, 16×16, 24×24 and 32×32; daily rotates through the pictures. Tap or paint-drag matching numbered cells, use zoom and Pan to navigate, optional numbers, hint paints one cell (disabled for Daily), progress, local gallery, and completed PNG artwork exports. A gallery stores completed picture IDs locally, not on a server. All 100 art arrays are distinct and validated. The artwork generator is included under tools/. Colors are numbered; no photo import or AI-based coloring.

The two pages are integrated with search, Card/Art filters, favorites, daily discovery, recently played and resume. Sitemap includes 13 canonical URLs. The existing ten game scripts remain unchanged; shared storage recent list grows to twelve, with daily expiry still indexed by UTC date. The optional shared controller hook permits choosing an artwork. No public deployment, DNS changes, analytics or search-console submission was performed. The actual browser binary is unavailable, so Chrome visual testing remains a manual step.

## V12: Bubble Shooter, Word Search and search discoverability
Bubble Shooter: original pastel hex-field shooting puzzle, 100 deterministic progressive Classic stages; Relaxed unlimited shots; Endless replenishes the board in waves; Daily uses a shared UTC-date seed. Aim by mouse or tap; use keyboard arrows/Space on the board or the aim/fire buttons. Wall rebounds, swap current/next, groups of three and detached bubbles, chain scoring, stars and coins on clears, best score and stage unlocks. Each of the 100 Classic stages was cleared by a simulated greedy aiming player. Daily boards are generated; not every future daily seed is certified. Endless has no finite win: best score is saved and loss results are shareable. No music or extra power-up bubbles yet.

Word Search: six original themed word banks (animals, nature, food, travel, science, sports); 8×8 Easy/6 words, 10×10 Medium/9 words, 12×12 Hard/12 words, 14×14 Expert/15 words, a three-minute Timed mode, and shared Daily puzzle. Drag or tap endpoints; keyboard arrows and Enter/Space supported. The timer starts on the first selection or hint. Hints highlight first letters, first free then five coins; disabled in Daily. Generated puzzles are seeded; actual number of placed words is displayed. 480 sample grids were verified for exact requested word counts and complete solutions.

V12 preserves V11's logo, favorites and prior game rules; storage keys are unchanged. New per-game keys use the shared wallet. Ten pages are linked from the homepage. Canonical URLs, descriptive titles, robots.txt and an XML sitemap are prepared for https://littlearcade.online (assumed preferred apex host). Only submit the sitemap after the domain is connected and the URLs respond publicly; verify the domain in Google Search Console and inspect each URL. No analytics, DNS changes, indexing submission, purchase or public deployment was performed.

## V11 homepage and identity
A new responsive homepage with an original purple game-controller identity, PNG wordmark, PNG icon, ICO favicon (including root fallback), and Apple touch icon. The game catalog contains all eight existing games. Search by title/keywords, use categories, favorite games using the heart button, open a randomly selected matching game with Surprise me, or try the featured game, which rotates at midnight UTC. This is a discovery link, not an automatic daily-mode start. Continue playing and Recently played use existing storage keys, with no changes to game mechanics. Favorites use a new local-storage key. Existing public-site progress remains available if the same origin is retained. Search and categories are local client-side filters, not a server search. No tracking, signup, paid domain or deployment has been added.

Brand artwork is under assets/. The logo wordmark is transparent PNG. The standalone preview embeds artwork and all game resources; the full project ZIP contains separate source files. The new homepage is tested with simulated DOM interactions; actual visual/browser verification remains a manual step because the available Chromium launcher has no browser binary.

## V10 games
Number Merge: original pastel tile game with Pocket (3×3, target 256), Classic (4×4, target 2048), Bloom (5×5, target 4096), and Daily (4×4, target 1024). Each valid move spawns a new tile; matching tiles merge once per slide. Multiple merges earn an extra bloom bonus. Swipe, use arrow/WASD keys, or tap direction buttons. First undo free, later undos 5 coins; daily disables undo. Achieving the target earns stars and coins and allows continued play. Records and current rounds are stored locally.

Minesweeper: Easy (8×8, 10 mines), Medium (12×12, 22 mines), Expert (16×16, 45 mines), Daily (12×12, 22 mines). The first click and its neighbors are always safe; daily has a fixed opening. Use Reveal/Flag mode, right-click, F, or arrow keys. Tapping an opened number with matching flags reveals its remaining neighbors. Wrong flags can cause a loss. Some boards require guessing. The first safe-square hint is free, then 5 coins; daily disables hints. Expert may need horizontal scrolling on narrow screens. Stars, coins, personal best and current board are saved.

V10 retains all six former games and their storage keys. The new games use the same shared wallet; daily reward coins are granted only once per UTC date per game.

## Testing
Run in the project folder:
```
node tools/arcade_v19_test.cjs
node tools/learning_v18_test.cjs
node tools/road_garden_v17_test.cjs
node tools/realtime_v16_test.cjs
node tools/home_v11_test.cjs
node tools/action_games_v12_test.cjs
node tools/action_games_v13_test.cjs
node tools/education_v15_test.cjs
node tools/action_games_v10_test.cjs
node tools/logic_games_v9_test.cjs
node tools/new_games_test.cjs
node tools/logic_test.cjs
node tools/block_logic_test.cjs
node tools/block_render_test.cjs
node tools/gravity_test.cjs
```
The new test verifies 100 unique solvable Water Sort boards, all 100 connected Word Connect layouts, input and game logic under a simulated DOM, persistence and daily payouts. Existing logic tests cover the original games. Browser smoke script: `node tools/four_game_smoke_test.cjs /path/little-arcade-v19.html` after installing Playwright and Chromium. The installed Chromium launcher could not start (binary missing), so browser gestures, visual layout, and real clipboard/download behavior require manual verification. Simulated reload tests cover all six games and the shared wallet. The V9 tests verify 90 unique-solution Sudoku levels, 111 logic-solvable Nonograms, actual UI handlers, saved state, rewards and daily restrictions. The V10 action game tests verify deterministic movement, merge invariants, bonuses, first-click safety, mine clues, flood reveal, chords, simulated UI, daily restrictions, reward and resume behavior. Test visual layouts and real-device interactions manually; Chromium is unavailable in this environment.

## Deploy when approved
Use the V18-to-V19 update ZIP if the repository already contains V18. It contains only changed/new deployment files and fits GitHub web uploads. The full deployment ZIP exceeds 100 files: use GitHub Desktop or upload in separate batches. The full source ZIP includes tests and generators.
The V19 deployment ZIP intentionally contains the folder named arcade-v8, matching the existing GitHub repository and Vercel root directory. Unzip it and drag the entire arcade-v8 folder into the GitHub upload area at the repository root. Confirm replacement/additions and commit only after local testing. Do not change the existing Vercel root directory. Existing settings: Other/static, root directory arcade-v8, empty build override, output directory ., no env vars. Git commits will normally trigger another deployment. Use an appropriate hosting plan before commercial use. V19 has not been deployed; the existing public site has not been changed. Keep QuickConvert independent.

## Structure
Each game has its own directory under games/ and independent logic. Shared storage, styles and helper functions are under shared/. Add a game directory and homepage link for future expansion. `python3 tools/build_arcade_preview.py` regenerates the combined offline HTML next to the project folder. Memory Match and Block Puzzle details are in MEMORY-MATCH.md and BLOCK-PUZZLE.md.

## V20
34 games. See V20-UPDATE.md for the six additions, GitHub update workflow, Search Console and optional Vercel analytics setup. Analytics is disabled by default.

## V21
36 games. Adds 3D Rolling Ball and 3D Car Racing using an original dependency-free perspective renderer. See V21-UPDATE.md for controls, tests and deployment.
