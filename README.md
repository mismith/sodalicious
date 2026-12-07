# Bring Back Soda Licious

Public site: https://www.bringbacksodalicious.com/

GitHub Pages publishes the `gh-pages` branch. The existing AngularJS interface uses the `sodalicious` Realtime Database in Firebase project `firebase-sodalicious`.

## Database access

- Anyone can read the total and increment it by exactly one.
- Visitors can append a bounded, validated click record, but cannot read click history, edit existing records, delete data, or access arbitrary paths.
- The client uses a transaction so simultaneous clicks do not overwrite one another. It reads only the public total.
- Anonymous participation is intentional. These rules prevent unrestricted database access; they do not provide rate limiting or verified one-person-one-vote.
- Administrative access and private backups remain separate from the public client.

## Build and verify

Use Node 22. To rebuild only the JavaScript without installing the legacy Gulp dependencies:

```sh
npx -y ng-annotate@1.2.2 -a assets/scripts/app.js -o assets/js/base.js
npx -y terser@5.44.1 assets/js/base.js --compress --mangle --output assets/js/base.min.js
```

For a local preview, run `python3 -m http.server 4174`. The unmodified client uses the live database; use the emulator for destructive tests.

With Java installed, run the isolated security checks:

```sh
npx -y firebase-tools@15.38.1 emulators:exec --project demo-sodalicious --only database "node tests/database-rules.cjs"
```

Deploy database rules separately from the GitHub Pages site:

```sh
npx -y firebase-tools@15.38.1 deploy --project firebase-sodalicious --only database
```

Preserve a verified private backup of data and the previous rules before changing production access. Never commit database exports or credentials.
