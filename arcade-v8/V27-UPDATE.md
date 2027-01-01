# Little Arcade V25–V27 combined upgrade
36 games remain. This incremental GitHub ZIP requires V24 and includes only the V25–V27 changes. Back up any personal edits to the affected files first. Use the existing arcade-v8 folder; do not create a nested arcade-v8 folder.

## V25 — Brain puzzles
- Sudoku: optional automatic candidates and teaching coach for naked and hidden singles. Coach highlights a square and explains its deduction, not an answer taken from the complete solution.
- Nonogram: forced-square coaching by enumerating possible row/column placements, fill/cross highlights, erase mode. All 111 existing pictures preserved.
- Minesweeper: Pocket 6 × 6 / five mines, optional basic deduction coach. The coach assumes placed flags are correct, and is not a guarantee against guesses.
The coaching tools are disabled in Daily modes.

## V26 — Word games
- Word Search: four new themes (Space, School, Ocean, Garden), multicolor found words and selected-word preview, keyboard row boundary fix.
- Crossword: 32 themed grids (eight new original puzzles), previous/next unsolved clue controls, per-theme records. The original Daily rotation remains the first 24 grids.
- Word Connect: optional definition clue for Classic/Practice when a definition is available, per-level time and bonus-word records. Daily unchanged.

## V27 — Education
- Math Sprint: Focus Practice with 20 untimed questions, live accuracy and current/best streak, grade/topic mastery records.
- Spelling Challenge, Guess the Flag, Daily Trivia, Fraction Lab, Grammar Quest and Vocabulary Builder: choose default, 10, 20 or 30 questions (subject to bank size); live accuracy and streaks, filter reviewed answers to mistakes, retry missed questions without additional coins or stars, saved Flag Mistake Review.
- Daily Trivia: 46 original new practice questions; Daily retains the prior bank.
- No third-party resources added. Existing grade ranges and question banks retained.

## Upload
1. Test the full local-test ZIP by extracting it separately and opening arcade-v8/index.html in Chrome. Alternatively open a terminal in the extracted arcade-v8 folder, run python3 -m http.server 8000 and open http://localhost:8000.
2. Extract the incremental update ZIP. In GitHub's existing repository root, upload the files/folders into the same existing arcade-v8 paths; never upload the ZIP itself or the full test folder. Commit once. Vercel will deploy automatically if Git integration is configured.
3. Open production and test the upgraded games. No sitemap change needed because URLs are unchanged.

The test archive keeps analytics disabled (as in previous local test packages). The GitHub update does not include analytics.js, sitemap.xml, robots.txt, homepage, Vercel configuration or storage.js.

## Tests
Node syntax and local asset reference checks; 18,799 visible-information deductions verified against solutions; 200 generated word search boards and original-seed equivalence; all 32 crossword grids and clue intersections; all 90 Sudoku levels and 111 Nonogram puzzles; actual controller logic simulated for new controls, saved sessions, replay, level unlocks, focus math, learning reviews and retry rewards. Existing regression tests also cover the 195 flag entries, 3,619 spelling words and prior education banks, and other games sharing modified controllers. The environment does not provide an executable Chrome browser. Please visually test on desktop and phone before uploading.
