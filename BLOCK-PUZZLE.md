# Block Puzzle — V1.3 — Gravity and Cascade
This is a second original game for Little Arcade. Open the root index.html to access both Memory Match V2 and Block Puzzle. The original Memory Match source files are unchanged.

## Play
- Gravity (new default): after clearing full rows, remove those rows and shift all rows above them down by the number of deleted rows beneath them. Full columns clear in place.
- Cascade: after clearing a row or column, all individual cells compact downward by column. If that creates more lines, clear and settle again until stable. Each additional wave earns 30 bonus points. Gravity only acts after a line clears. Both modes support unlimited rotation and separate best scores.

Place all three shapes in an 8×8 board to generate the next set. Drag with mouse or touch, or select a shape and click/tap its top-left placement cell. Use Tab to focus the board, arrow keys to navigate, Enter/Space to place a selected shape, and Escape to deselect. Rotate the selected shape with the Rotate 90° button or R key. Classic and Daily disable rotation; Relaxed, Time Challenge and Adventure levels 1–3 allow unlimited rotation; Adventure levels 4–10 allow three clockwise turns per round. Symmetric shapes do not consume a turn. Game-over detection considers all reachable orientations. Completing a full row or column clears it; overlapping rows and columns are cleared once. Score = 2 per placed cell + 40 per cleared line + 25 per additional simultaneous line + 15 per consecutive clear above one. Invalid placements don't change the board.

- Relaxed: unlimited time and unlimited clockwise rotation.
- Classic: unlimited time until none of the three remaining shapes can fit.
- Time Challenge: three minutes, starting on the first valid placement; ends at expiry or if no moves remain.
- Adventure: 10 levels with increasing score targets and sparse starting blocks. Finish the target to unlock the next level. Stars: 3 without undo, 2 with one undo, 1 otherwise.
- Daily Puzzle: deterministic shape sequence based on the UTC date, unlimited time; no undo. Finish with at least 100 points to earn the daily streak/reward. Replay allowed; daily reward only once.
- Theme: pastel or crystal; preference is saved.
- Undo: one free undo per round, subsequent undos cost 8 virtual coins. Only the last placement can be undone and only while a round is active. Time and spent rotations are not refunded. Undo restores the prior tray/board/score and RNG sequence.
- Coins are awarded when a round ends: floor(score / 50), plus adventure bonus 3× stars or 10 for a qualifying first daily completion. Daily rounds below 100 points earn no coins.
- Relaxed has a separate best score; Time Challenge with rotation uses a new best-score key (the earlier non-rotation record remains stored). Other existing profile data is preserved when using the same browser origin. Records, coins, adventure stars, daily completion, completed-round lifetime lines, sound settings and themes persist locally. In-progress rounds are not saved. Records and rewards are separate from Memory Match; no shared wallet, server, global leaderboard, advertising, or real-money purchases.

## Local Chrome testing
Unzip the package and open index.html. Choose Block Puzzle, place pieces by both dragging and tapping, fill rows and columns, undo, change to Crystal, restart, try timed mode and the first adventure level, replay the daily puzzle and reload the page to check saved preferences. Also test on a phone or with Chrome device emulation. Verify Memory Match is still reachable from the homepage.

Alternatively, run python3 -m http.server 8000 inside arcade-v6 and visit http://localhost:8000/ in Chrome. The separate standalone HTML is suitable for double-click testing; its homepage links are intentionally removed.

## Automated checks
- node tools/block_logic_test.cjs — pure engine tests; no dependencies.
- node tools/logic_test.cjs — existing Memory Match regression tests.
- node tools/block_smoke_test.cjs — browser smoke test; install Playwright and Chromium first. CHROMIUM_PATH may point to an installed browser.
The engine, rotation and Memory Match tests passed during development. Chromium was unavailable in the environment, so actual browser gestures and layout still need testing.

## Deployment
Upload the contents of arcade-v6 to the existing Little Arcade GitHub repository root when ready (or a new repo if not yet created). This replaces the old homepage with a two-game homepage, keeps the same Memory Match path, and adds games/block-puzzle/. No build step or API keys are required. Use Vercel's static website settings from the earlier README. No deployment has been performed.

V1.2: Completed rows and columns are immediately rendered as empty squares; a short outline pulse replaces the colored clearing effect. Invalid drop previews are removed. The one-file arcade launcher contains both games and has return-to-home navigation. The full source project is the recommended deployment package.

V1.3 validation: node tools/gravity_test.cjs exercises row displacement, simultaneous row/column clears, column-only behavior, recursive cascade scoring, no-clear placement, and original classic mechanics.
