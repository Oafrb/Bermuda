/* opens the game as a player would and looks at what an app can get wrong: the address, lettering, music, friends' games, saves */
'use strict';
const assert = require('node:assert/strict');
exports.look = async (page, shot) => {
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.waitForSelector('#mates:not([hidden])', { timeout: 90000 }); await page.waitForTimeout(4000);
  const is = await page.evaluate(() => ({ safe: isSecureContext, lock: typeof crypto.subtle, link: typeof RTCPeerConnection, app: typeof window.BermudaApp, font: [...document.fonts].some(f => /Fell/.test(f.family) && f.status === 'loaded'), browser: navigator.userAgent }));
  console.log(is); assert.ok(is.safe && is.lock === 'object' && is.link === 'function' && is.app === 'object' && is.font);
  await shot('cover');
  assert.equal(await page.evaluate(async () => { const r = await fetch('music.mp3'); return (await r.arrayBuffer()).byteLength > 1e6; }), true, 'the music can be read');
  /* a friends' game opens and gets its code; the lobby is where the engine and the lock are used in earnest */
  await page.evaluate(() => document.querySelector('#mates').click()); await page.waitForTimeout(600); await page.evaluate(() => document.querySelector('#host').click()); await page.waitForTimeout(1500);
  await page.evaluate(() => document.querySelector('#list button[data-map="0"]').click());
  await page.waitForFunction(() => /^#[A-Z0-9]{8}$/.test(location.hash), null, { timeout: 60000 }); await page.waitForTimeout(12000);
  console.log('lobby:', await page.evaluate(() => document.querySelector('#room .say')?.textContent)); await shot('lobby');
  return errs;
};
