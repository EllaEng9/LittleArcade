# Little Arcade V20 — 34 free games

Adds Match 3, Parking Puzzle, FreeCell, Daily Word Guess, Number Match, and Mini Golf. Existing URLs, game IDs and shared wallet remain unchanged. All six new games support local browser resume, shared rewards, result sharing, random or daily play, and original code/artwork. FreeCell uses standard single-card moves and random deals without a guarantee of solvability. Word Guess uses a finite target bank and the existing grade-word dictionary. Parking uses reversible scrambles and a known-solvable fallback, number puzzles start with guaranteed adjacent pairs, and golf has five handmade courses with a simplified shot/bounce model (the ball is positioned at the end of the stroke and the trail is shown, rather than a live animation).

## Upload
If V19 is already on GitHub, unzip the V19-to-V20 update and drag the included arcade-v8 folder into the root of the existing LittleArcade repository. Do not delete existing files or upload the ZIP itself. Commit and allow Vercel to deploy. No need to change project root, DNS or domain. The full ZIP is an alternative for a clean local copy.

## Search optimization
The sitemap includes the homepage plus 34 game pages. Existing canonical paths and robots.txt preserved; static game-specific tips, related links, page descriptions and Open Graph text added. Verify the actual primary hostname in Vercel (the sitemap currently uses https://littlearcade.online/); if Vercel redirects to www, align canonical, sitemap and robots URLs with the primary hostname before submitting. Search indexing and rankings are decisions made by Google and are not guaranteed.

1. Visit https://search.google.com/search-console/ and add a Domain property, littlearcade.online.
2. Copy Google's unique verification TXT value into Namecheap > Domain List > Manage > Advanced DNS > Add New Record > TXT Record > Host @. Keep the existing A and CNAME records. Return to Search Console and verify.
3. Submit https://littlearcade.online/sitemap.xml (use the actual primary host if different), then inspect the homepage and a few game pages. Request indexing if appropriate.
4. Review Pages and Performance over the following weeks.

Official reference: https://support.google.com/webmasters/answer/34592

## Analytics (optional, off by default)
No active analytics tracking or advertising is added. To enable Vercel Web Analytics only after approval:
1. Open the Little Arcade project in Vercel, choose Analytics and review/enable the service. Check the plan and limits, including any charges, before proceeding.
2. Edit arcade-v8/shared/analytics.js on GitHub: change const enabled=false; to const enabled=true;
3. Commit and let Vercel redeploy. Confirm the analytics collector loads and the dashboard records a test visit. The script only runs on HTTPS littlearcade.online / www.littlearcade.online, not offline previews. It records page-level traffic, not game answers, scores or completion events.
4. Review page views, referrers and top pages in Vercel. Update privacy disclosures and assess applicable privacy requirements before enabling tracking for a public audience, especially families.

Official reference: https://vercel.com/docs/analytics/quickstart

## Tests
Run node tools/v20_test.cjs and node tools/home_v11_test.cjs from the source folder. Test coverage includes 100 seeded match-three boards and cascades, 300 generated parking games, 100 standard decks, number-pair clearance and duplicate-letter scoring; simulated UI touches, save/restore, result sharing. Separate discrete shot search reached the hole on all five courses. Automated tests do not replace real Chrome/mobile testing or difficulty tuning. No deployment, DNS changes, tracking activation or purchases performed.
