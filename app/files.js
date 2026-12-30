/* the files that make up the game: what goes into an app, and nothing else */
'use strict';
const fs = require('node:fs'), path = require('node:path'), ROOT = path.join(__dirname, '..');
const FILES = ['index.html', 'game.js', 'referee.js', 'maps.js', 'art.js', 'three.min.js', 'peerjs.min.js', 'manifest.webmanifest', 'icon.png', 'apple-touch-icon.png', 'sea.jpg', 'isles.jpg', 'music.mp3', 'LICENSE.txt', 'fonts', 'third-party-licenses'];
module.exports = to => { fs.rmSync(to, { recursive: true, force: true }); for (const f of FILES) fs.cpSync(path.join(ROOT, f), path.join(to, f), { recursive: true }); };
if (require.main === module) module.exports(process.argv[2]);
