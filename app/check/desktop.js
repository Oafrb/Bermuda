/* node desktop.js <the packed program> <folder for pictures> */
'use strict';
const { _electron } = require('playwright-core'), { look } = require('./look.js'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), os = require('node:os');
(async () => {
  const [, , executablePath, to] = process.argv, keep = fs.mkdtempSync(path.join(os.tmpdir(), 'bermuda-')); fs.mkdirSync(to, { recursive: true });
  const run = () => _electron.launch({ executablePath, args: ['--user-data-dir=' + keep, '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', ...process.platform === 'linux' ? ['--no-sandbox'] : []], timeout: 90000 });
  let app = await run(), page = await app.firstWindow(); const errs = await look(page, n => page.screenshot({ path: path.join(to, n + '.png') }));
  await page.evaluate(() => localStorage.setItem('check', '1')); await page.waitForTimeout(1000); await app.close();
  app = await run(); page = await app.firstWindow(); await page.waitForSelector('#mates:not([hidden])', { timeout: 90000 }); assert.equal(await page.evaluate(() => localStorage.getItem('check')), '1', 'what was saved is still there'); await app.close();
  assert.deepEqual(errs, []); console.log('the computer version works');
})().catch(e => { console.error(e); process.exit(1); });
