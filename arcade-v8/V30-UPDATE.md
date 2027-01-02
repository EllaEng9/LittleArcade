# V30 — Learning Hub
- Homepage learning filter: 14 learning and reasoning games; searchable subject and grade keywords. Existing homepage layout and covers retained.
- Learning Hub: 21 topic pages with explanations, sample questions, and validated links into preset game modes; quick grade-based Math Sprint and Spelling Challenge launch links.
- Daily learning plan: three rotating activities, local browser completion history and streak. It counts completion of any round of a listed game, irrespective of score. No login or server.
- New content: nine additional Math Sprint topic types, eight word-search themes, 30 vocabulary entries, 32 grammar prompts and 34 trivia prompts. Existing questions, saves and gamification retained.
- Sitemap: 75 URLs. New topic pages are public crawlable HTML; actual Google indexing/ranking is not guaranteed.
- Upgrade: patch from V29.2; merge arcade-v8 into the existing GitHub arcade-v8 folder. Do not create a nested arcade-v8. Analytics script is intentionally excluded from patch.
- For Chrome local testing, serve arcade-v8 from a local HTTP server (python3 -m http.server 8000 in that directory), then open http://localhost:8000/. Use Learning Hub, search, choose grade and topic, run a whole quiz, return to confirm progress. Opening a preset with an unfinished game offers a confirmation first.
- Automated checks: 3,000 generated math questions, quiz bank structure, all 21 topic launches, eight daily launches, sitemap/link paths. Browser executable unavailable in the test environment; interactive Chrome and mobile checks remain.
