# Working on Bermuda

A browser game in plain JavaScript, with no build step. `README.md` says what each file holds; start there to find the right one.

- GitHub Pages serves `main` as the live game, so a merge publishes. `index.html` and `manifest.webmanifest` stay in the root: the public address and home-screen copies depend on them.
- After any change in `js/` or `css/`, run `node tools/stamp.js`. Tests fail on an old stamp.
- A rule changed in `js/game/` must be changed in `js/referee.js` too, and the other way round.
- The files in `js/game/` are ordinary scripts sharing one scope, loaded in the order in `index.html`. A new file needs a `<script>` line there, ending in `?v=`, and a row in the README. Top-level names must be unique across all of them.
- Keep the `bermuda-` names used in `localStorage`: players' saved games are under them.
- Tests: `node --test` plays everything, in two to three minutes. For a quick check, `node --test --test-name-pattern='stamp|page loads|one after another|fixed numbers'`.
- Lines in `js/game/` are long. Search with `grep -no '.\{60\}name.\{60\}'` or cut the output. Leave `js/art.js` and `js/lib/` out of searches: they are packed data and libraries.
