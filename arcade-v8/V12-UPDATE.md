# V12 launch checklist
1. Test the portable HTML in Chrome: Bubble Shooter aim, bounce, pop, swap, restart and continue; Word Search drag/tap, theme, timed mode and hints. Test mobile and desktop layout. All ten games pass automated logic and simulated DOM tests; a real browser binary was not available for visual testing.
2. Confirm littlearcade.online is connected to your existing Vercel project. Keep the apex domain as preferred; redirect www to apex if both were connected. If you prefer www, change canonical URLs and sitemap before publishing.
3. Backup existing files. Unzip the source ZIP, upload the complete arcade-v8 folder to the existing LittleArcade repo root, and commit only after approval. Preserve the existing Vercel root. Existing progress is origin-specific, so the new custom domain starts with its own local profile.
4. Verify https://littlearcade.online/, each game URL listed in https://littlearcade.online/sitemap.xml, and robots.txt. Confirm live favicon and share links.
5. Open Google Search Console, add the Domain property for littlearcade.online, verify the DNS TXT record in Namecheap, submit sitemap.xml, and use URL Inspection for important pages. This helps discovery, but does not guarantee indexing or ranking.
6. Measure organic queries, clicks and impressions in Search Console. Add privacy-conscious game analytics in a future release after choosing the service and configuration.
No repository or DNS changes made.
