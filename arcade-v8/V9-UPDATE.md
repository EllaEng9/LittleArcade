# Little Arcade V9 update
1. Test the standalone little-arcade-v9.html by opening it in Chrome. It contains all six games.
2. Test Sudoku: choose Easy, enter a few correct numbers, use pencil notes and undo, go home and reopen. Test Nonogram: fill/cross out squares, check marks, then resume. Complete a level and confirm coins and Next level.
3. After approval, unzip the source ZIP. Its folder is deliberately named arcade-v8. Open https://github.com/EllaEng9/LittleArcade and select Add file > Upload files at the repository root (not inside arcade-v8). Drag the entire extracted arcade-v8 folder into the upload area, confirm additions and replacements, and commit as "V9 - Add Sudoku and Nonogram".
4. Keep the Vercel Root Directory as arcade-v8. No new project, paid services, or environment variables are required for the update itself.
5. Check the resulting deployment at the existing Vercel URL. All six games should appear; the original storage keys are unchanged.
The source archive is a complete release, not just a patch. Do not upload the ZIP or standalone HTML as the website entry point. Do not replace the old live site until you are satisfied with local V9 testing.
