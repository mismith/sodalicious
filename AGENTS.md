# Soda Licious

- Preserve the public bottle-popping interface and anonymous counter. GitHub Pages serves `gh-pages` at `https://www.bringbacksodalicious.com/`; do not migrate hosting for routine fixes.
- Firebase project: `firebase-sodalicious`; Realtime Database: `sodalicious`.
- Only `/count` is publicly readable. Visitors may increment it by exactly one and append a validated `/clicks/<push-id>` record. Click history, arbitrary paths, overwrites and deletion must remain inaccessible to public clients.
- This public counter is not a verified poll or an anti-bot system. Do not claim one-person-one-vote or rate limiting.
- Keep account exports, database backups, tokens and credentials out of Git.
- Source: `assets/scripts/app.js`. Keep generated `assets/js/base.js` and `assets/js/base.min.js` in sync; bump the script version in `index.html` on deployment.
- Test security rules with `npx -y firebase-tools@15.38.1 emulators:exec --project demo-sodalicious --only database "node tests/database-rules.cjs"` (Node 22 and Java required).
- Deploy only rules with `npx -y firebase-tools@15.38.1 deploy --project firebase-sodalicious --only database`. The website deploys on push to `gh-pages`.
