# Little Arcade V22 — SEO and discovery update

This patch applies to the V21 deployment in the existing arcade-v8 folder. It does not add or remove games. It preserves game JavaScript, storage keys, scores, assets and the existing analytics.js setting (not included in the patch).

## Upload
Unzip this archive and merge its arcade-v8 folder into the same arcade-v8 folder in the GitHub repository. Do not create an arcade-v8/arcade-v8 folder and do not upload the ZIP itself. Commit the update, then wait for the existing Vercel deployment to finish. No deployment is performed by this archive.

## Verify
- Open https://www.littlearcade.online/ and check the 36 game links and category navigation.
- Test a few game pages and check saved progress in the same browser.
- Open https://www.littlearcade.online/sitemap.xml and https://www.littlearcade.online/robots.txt.
- In Search Console > Sitemaps, submit the www sitemap URL; inspect the www homepage and a few priority game URLs.
- Continue monitoring impressions, clicks, indexed pages, and Vercel visitors over the next few weeks.
- The sitemap lists 44 URLs: 36 games, 7 categories, and the homepage. Indexing and rankings are not guaranteed.
- The update adds static game-specific how-to instructions, category links, social metadata with existing artwork, and consistent www canonical / sitemap URLs. It keeps pre-existing game-specific descriptions and tips.
- No paid tools, ads, extra tracking script or external asset dependencies are introduced.
