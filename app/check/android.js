/* node android.js <debug apk> <release apk> <folder for pictures>, with one phone or emulator joined by adb */
'use strict';
const { _android } = require('playwright-core'), { look } = require('./look.js'), assert = require('node:assert/strict'), path = require('node:path'), fs = require('node:fs'), { execFileSync } = require('node:child_process');
const ID = 'studio.sweetpea.bermuda', adb = (...a) => execFileSync('adb', a, { maxBuffer: 5e7 }), wait = ms => new Promise(r => setTimeout(r, ms)), front = () => /topResumedActivity=ActivityRecord\{[^}]*studio\.sweetpea\.bermuda/.test(adb('shell', 'dumpsys', 'activity', 'activities').toString()), start = () => adb('shell', 'am', 'start', '-W', '-n', ID + '/.Main');
(async () => {
  const [, , debug, release, to] = process.argv; fs.mkdirSync(to, { recursive: true }); const shot = async n => fs.writeFileSync(path.join(to, n + '.png'), adb('exec-out', 'screencap', '-p'));
  /* Android's own 'Viewing full screen' note, shown once per phone, covers the game and takes the first press of back */
  adb('shell', 'settings', 'put', 'secure', 'immersive_mode_confirmations', 'confirmed');
  adb('install', '-r', debug); start(); const [phone] = await _android.devices(); phone.setDefaultTimeout(120000);
  const page = await (await phone.webView({ pkg: ID })).page(), errs = await look(page, shot);
  adb('shell', 'settings', 'put', 'system', 'accelerometer_rotation', '0'); adb('shell', 'settings', 'put', 'system', 'user_rotation', '1'); await wait(6000); await shot('sideways'); adb('shell', 'settings', 'put', 'system', 'user_rotation', '0'); await wait(3000);
  await page.evaluate(() => localStorage.setItem('check', '1')); await wait(1500);
  adb('shell', 'input', 'keyevent', 'BACK'); await wait(2500); assert.ok(!front(), 'the back button puts it away'); start(); await wait(3000); assert.ok(front(), 'it comes back'); 
  adb('shell', 'am', 'force-stop', ID); start(); await wait(4000); const again = await (await phone.webView({ pkg: ID })).page(); await again.waitForSelector('#mates:not([hidden])'); assert.equal(await again.evaluate(() => localStorage.getItem('check')), '1', 'what was saved is still there');
  if (/^#/.test(await again.evaluate(() => location.hash))) await again.evaluate(() => { location.href = 'index.html'; }); await wait(5000);
  await again.evaluate(() => document.querySelector('#set button').click()); await wait(1500); await again.evaluate(() => document.querySelector('#list button[data-map="0"]').click()); await wait(12000); console.log('board:', await again.evaluate(() => [document.querySelector('#charts').open, document.querySelector('#cover').hidden])); await shot('game');
  assert.deepEqual(errs, []); await phone.close();
  /* the version for players, which cannot be looked into: it opens and stays open */
  adb('uninstall', ID); adb('install', release); adb('logcat', '-c'); start(); for (let i = 1; i <= 15; i++) { await wait(1000); if (!front()) console.log('not in front after', i, 's'); } await shot('release'); assert.ok(front(), 'the release version is open'); console.log('the Android version works');
})().catch(e => { console.error(e); try { console.error(adb('logcat', '-d', '-b', 'main,system,crash,events').toString().split('\n').filter(l => /sweetpea|AndroidRuntime|am_crash|am_kill|am_proc_died|FATAL|chromium/.test(l)).slice(-90).join('\n')); } catch { } process.exit(1); });
