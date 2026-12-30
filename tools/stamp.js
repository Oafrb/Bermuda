/* Every script and style sheet is asked for with a stamp made from its contents, so that a phone never mixes old files with new.
   Run `node tools/stamp.js` after changing anything in js/ or css/. The tests fail if a stamp is out of date. */
'use strict';
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), ROOT = path.join(__dirname, '..');
const read = name => fs.readFileSync(path.join(ROOT, name), 'utf8');
const stamp = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);
/* referee.js is only fetched for a friends' game, by online.js, which carries its stamp; so online.js is settled first */
const ONLINE = 'js/game/online.js', online = read(ONLINE).replace(/(const STAMP='\?v=)\w*/, (_, a) => a + stamp(read('js/referee.js')));
const page = read('index.html').replace(/((?:src|href)="([^"?]+)\?v=)\w*/g, (_, a, name) => a + stamp(name === ONLINE ? online : read(name)));
const stale = [[ONLINE, online], ['index.html', page]].filter(([name, text]) => read(name) !== text);
module.exports = stale.map(([name]) => name);
if (require.main === module) { for (const [name, text] of stale) fs.writeFileSync(path.join(ROOT, name), text); console.log(stale.length ? 'Stamped ' + module.exports.join(' and ') : 'Every stamp is up to date'); }
