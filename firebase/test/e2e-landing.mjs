// فحص صفحة الهبوط + الدخول + اللايكات + الإحصائيات على محاكيات Firebase (بدون لمس المشروع الحقيقي)
// التشغيل: من مجلد firebase:  firebase emulators:exec --only auth,firestore --project demo-farfasha "cd test && node e2e-landing.mjs"
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import assert from 'node:assert/strict';

const ROOT = new URL('../../', import.meta.url).pathname;
const OUT = join(ROOT, 'docs/screenshots/landing');
await mkdir(OUT, { recursive: true });
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = normalize(join(ROOT, p)); if (!f.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try { const b = await readFile(f); res.writeHead(200, { 'content-type': types[extname(f)] || 'application/octet-stream' }).end(b); } catch { res.writeHead(404).end(); }
}).listen(8765, '127.0.0.1');
const BASE = 'http://127.0.0.1:8765';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=user-gesture-required'] });
const sizes = [['phone', 390, 844, true], ['tab-land-1280', 1280, 650, false], ['tab-land-1024', 1024, 600, false], ['tab-portrait', 800, 1280, false]];
const results = [];
const log = (...a) => { console.log(...a); results.push(a.join(' ')); };

async function inViewport(p, sel) {
  return p.$eval(sel, (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0 && r.top >= 0 && r.left >= 0 && r.bottom <= innerHeight && r.right <= innerWidth; });
}
async function ready(p) {
  await p.waitForSelector('.card');
  await p.waitForFunction(() => window.Farfasha && /\d/.test(document.getElementById('sEntries').textContent), null, { timeout: 20000 });
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
}

// 1) الهبوط بكل المقاسات + زر الدخول + الصوت
for (const [n, w, h, m] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: m, locale: 'ar-SA' });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${BASE}/?emu=1`); await ready(p);
  await p.screenshot({ path: `${OUT}/landing-${n}.png` });
  for (const sel of ['#enter', '#heroSignin', '#signin', '#mute', '.brand']) assert.ok(await inViewport(p, sel), `${n}: ${sel} visible in first screen`);
  const overflowX = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1); assert.equal(overflowX, false, `${n}: no horizontal scroll`);
  await p.click('#enter'); await p.waitForTimeout(900);
  const audio = await p.evaluate(() => ({ paused: FarfashaSound.audio.paused, t: FarfashaSound.audio.currentTime }));
  assert.ok(!audio.paused || audio.t > 0, `${n}: sting played after tap`);
  const top = await p.$eval('#games', (el) => el.getBoundingClientRect().top); assert.ok(top < 120, `${n}: scrolled to games (${top})`);
  assert.ok(await inViewport(p, '.card .like'), `${n}: like button visible`);
  assert.ok(await inViewport(p, '#signin'), `${n}: header button still visible after scroll`);
  await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/games-${n}.png` });
  assert.equal(/OpenGame|nexu|Apache|NOTICE|أصلها صيني/i.test(await p.evaluate(() => document.body.innerText + document.body.innerHTML)), false, `${n}: no attribution text`);
  assert.deepEqual(errs, [], `${n}: no page errors`);
  log('✔ landing', n, 'audio', JSON.stringify(audio));
  await ctx.close();
}

// 2) الكتم ينحفظ
{
  const ctx = await b.newContext({ viewport: { width: 1024, height: 600 }, hasTouch: true });
  const p = await ctx.newPage(); await p.goto(`${BASE}/?emu=1`); await ready(p);
  await p.click('#mute'); await p.waitForTimeout(200);
  assert.equal(await p.evaluate(() => localStorage.getItem('farfasha-muted')), '1');
  await p.evaluate(() => sessionStorage.clear()); await p.reload(); await ready(p);
  assert.equal((await p.textContent('#mute')).trim(), '🔇');
  await p.click('#enter'); await p.waitForTimeout(600);
  assert.equal(await p.evaluate(() => FarfashaSound.audio.paused && FarfashaSound.audio.currentTime === 0), true, 'muted: no sound');
  log('✔ mute remembered + silent'); await ctx.close();
}

// 3) دخول قوقل (محاكي) + لايك مرة وحدة + إلغاء + زيارة/لعب
{
  const ctx = await b.newContext({ viewport: { width: 1280, height: 650 }, hasTouch: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${BASE}/?emu=1`); await ready(p);
  // لايك بدون دخول = رسالة
  await p.click('#games'); await p.locator('.card .like').first().click();
  await p.waitForSelector('#toast:not([hidden]) #tSign'); log('✔ like while signed-out asks to sign in');
  await p.evaluate(() => Farfasha._testSignIn('kid@example.com', 'عبود تجريبي'));
  await p.waitForSelector('#userchip:not([hidden])'); assert.equal(await p.isHidden('#toast'), true, 'toast hidden after sign-in');
  assert.equal(await p.isHidden('#signin'), true);
  assert.equal(await p.isHidden('#adminLink'), true, 'non-admin has no stats link');
  const first = p.locator('.card .like').first(); const gid = await first.getAttribute('data-id');
  await first.click(); await p.waitForFunction((id) => document.querySelector(`.like[data-id="${id}"]`).getAttribute('aria-pressed') === 'true', gid);
  assert.equal((await p.textContent(`.like[data-id="${gid}"] b`)).trim(), '1');
  await p.screenshot({ path: `${OUT}/signed-in-liked-tab-land-1280.png` });
  await p.evaluate(() => { localStorage.removeItem('ff-counts-v1'); }); await p.reload(); await ready(p);
  await p.waitForFunction((id) => document.querySelector(`.like[data-id="${id}"]`).getAttribute('aria-pressed') === 'true', gid);
  assert.equal((await p.textContent(`.like[data-id="${gid}"] b`)).trim(), '1'); log('✔ like persisted after reload', gid);
  await p.click(`.like[data-id="${gid}"]`); await p.waitForFunction((id) => document.querySelector(`.like[data-id="${id}"]`).getAttribute('aria-pressed') === 'false', gid);
  assert.equal((await p.textContent(`.like[data-id="${gid}"] b`)).trim(), '0'); log('✔ unlike toggles back to 0');
  await p.click(`.like[data-id="${gid}"]`); await p.waitForFunction((id) => document.querySelector(`.like[data-id="${id}"]`).getAttribute('aria-pressed') === 'true', gid);
  // صفحة اللعبة: زيارة + لايك في الشريط + لعب بعد 20 ثانية
  const plog = []; p.on('console', (m) => plog.push(m.type() + ': ' + m.text()));
  await p.goto(`${BASE}/play.html?g=${gid}&emu=1`);
  await p.waitForSelector('#lk:not([hidden])'); await p.waitForFunction(() => document.getElementById('lk').getAttribute('aria-pressed') === 'true' && document.getElementById('lkn').textContent === '1', null, { timeout: 15000 }).catch(async (e) => { console.log('LK:', await p.evaluate(async (id) => [lk.outerHTML, JSON.stringify(await Farfasha.gameCount(id)), JSON.stringify([...(await Farfasha.gameCounts(true))])], gid), plog); throw e; });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/play-bar-like-tab-land-1280.png` });
  await p.waitForTimeout(20500);
  const c = await p.evaluate(async (id) => (await Farfasha.gameCounts(true)).get(id), gid);
  assert.equal(c.views, 1); assert.equal(c.plays, 1); assert.equal(c.likes, 1); log('✔ play page counts view/play/like', JSON.stringify(c));
  await p.reload(); await p.waitForSelector('#lk:not([hidden])'); await p.waitForTimeout(1500);
  const c2 = await p.evaluate(async (id) => (await Farfasha.gameCounts(true)).get(id), gid);
  assert.equal(c2.views, 1, 'same session does not double count'); log('✔ no double count in same session');
  await p.goto(`${BASE}/?emu=1`); await ready(p); await p.evaluate(() => localStorage.removeItem('ff-counts-v1'));
  await p.goto(`${BASE}/admin.html?emu=1`); await p.waitForSelector('#gate'); await p.waitForFunction(() => /صاحب الموقع بس/.test(document.getElementById('gate').textContent));
  log('✔ admin page blocks non-owner');
  assert.deepEqual(errs, []); await ctx.close();
}

// 4) لوحة المالك بكل المقاسات
for (const [n, w, h, m] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: m });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  await p.goto(`${BASE}/admin.html?emu=1`); await p.waitForFunction(() => window.Farfasha);
  await p.evaluate(() => Farfasha._testSignIn('basim5252@gmail.com', 'أبو عبود'));
  await p.waitForSelector('#dash:not([hidden])', { timeout: 20000 }).catch(async (e) => { console.log('GATE:', await p.textContent('#gate'), await p.textContent('#who'), await p.evaluate(() => JSON.stringify({ v: Farfasha.user?.emailVerified, e: Farfasha.user?.email }))); throw e; });
  await p.waitForTimeout(500);
  const k = await p.evaluate(() => ({ entries: +kEntries.textContent.replace(/,/g, ''), users: +kUsers.textContent, today: +kToday.textContent, likes: +kLikes.textContent, views: +kViews.textContent }));
  assert.ok(k.entries >= 6 && k.today >= 6 && k.users >= 1 && k.likes >= 1 && k.views >= 1, JSON.stringify(k));
  await p.screenshot({ path: `${OUT}/admin-${n}.png` });
  if (n === 'tab-land-1280') await p.screenshot({ path: `${OUT}/admin-full-tab-land-1280.png`, fullPage: true });
  assert.deepEqual(errs, []); log('✔ admin', n, JSON.stringify(k));
  if (n === 'tab-land-1280') {
    await p.goto(`${BASE}/?emu=1`); await ready(p); assert.equal(await p.isVisible('#adminLink'), true, 'owner sees stats link'); log('✔ owner sees 📊 link');
  }
  await ctx.close();
}
await b.close(); server.close();
console.log(`\nALL OK (${results.length} checks)`);
