/* node build.js [win32|linux ...]: puts each version in out/, ready to zip */
'use strict';
const fs = require('node:fs'), path = require('node:path'), OUT = path.join(__dirname, 'out'), SRC = path.join(OUT, 'src');
(async () => {
  const { packager } = await import('@electron/packager');
  require('../files.js')(path.join(SRC, 'game'));
  const p = require('./package.json'); delete p.devDependencies; delete p.scripts; fs.writeFileSync(path.join(SRC, 'package.json'), JSON.stringify(p, null, 2));
  for (const f of ['main.js', 'preload.js', 'icon.png']) fs.copyFileSync(path.join(__dirname, f), path.join(SRC, f));
  for (const platform of process.argv.length > 2 ? process.argv.slice(2) : ['win32', 'linux']) {
    const [at] = await packager({ dir: SRC, out: OUT, platform, arch: 'x64', name: 'Bermuda', electronVersion: require('./node_modules/electron/package.json').version, overwrite: true, asar: true, prune: false, icon: path.join(__dirname, 'icon'), appCopyright: 'Copyright (c) 2026 SweetPea Studio', win32metadata: { CompanyName: 'SweetPea Studio', ProductName: 'Bermuda', FileDescription: 'Bermuda' } });
    /* only English: the browser's own words are never seen */
    const words = path.join(at, 'locales'); for (const f of fs.readdirSync(words)) if (f !== 'en-US.pak') fs.unlinkSync(path.join(words, f));
    fs.copyFileSync(path.join(SRC, 'game', 'LICENSE.txt'), path.join(at, 'Bermuda-LICENSE.txt')); console.log(at);
  }
})();
