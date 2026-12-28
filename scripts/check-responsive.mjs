import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
const require = process.env.PLAYWRIGHT_DIR
  ? createRequire(join(process.env.PLAYWRIGHT_DIR, 'package.json'))
  : createRequire(import.meta.url);
const { chromium } = require('playwright');
const base = process.env.WAROX_TEST_URL || 'https://meechiki.github.io/WarOXGuide/';
const output = 'warox-responsive-results';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const report = [];
for (const [width, height] of [[360,780],[390,844],[430,932],[768,1024],[1024,1366],[1920,1080]]) {
  const name = width + 'x' + height;
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  const checks = [];
  const check = (label, pass, actual) => checks.push({ label, pass: Boolean(pass), actual });
  const bounds = (selector) => page.locator(selector).boundingBox();
  async function dock(view) {
    const nav = await bounds('#nav');
    check(view + ' dock visible', nav && nav.y >= 0 && nav.y + nav.height <= height + 2, nav);
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth);
    check(view + ' no horizontal page overflow', scroll <= width + 2, scroll);
    return nav;
  }
  try {
    await page.goto(new URL('?qa=' + Date.now(), base).href);
    await page.locator('[data-layout-version="responsive-v3"]').waitFor({ timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    let nav = await dock('home');
    const contact = await bounds('.warox-store-contact');
    check('home contact above dock', nav && contact && contact.y + contact.height <= nav.y+2, contact);
    await page.screenshot({ path: join(output, name+'-home.png'), animations:'disabled' });
    await page.locator('#nav').getByRole('button', { name:'แนะนำเกม', exact:true }).click();
    await page.locator('.cozy-random-action').waitFor();
    nav = await dock('finder');
    const random = await bounds('.cozy-random-action');
    check('random action above dock', nav && random && random.y + random.height <= nav.y+2, random);
    await page.screenshot({ path: join(output, name+'-finder.png'), animations:'disabled' });
    await page.locator('#nav').getByRole('button', { name:'คลังเกม', exact:true }).click();
    const grid = page.locator('.warox-bookshelves').first();
    await grid.waitFor();
    await dock('library');
    const columns = await grid.evaluate(el => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    check('library column count', columns === (width < 600 ? 2 : 3), columns);
    await page.screenshot({ path: join(output, name+'-library.png'), animations:'disabled' });
    await page.locator('.warox-shelf-book').first().click();
    await page.locator('.detail-banner').waitFor();
    check('detail stats', await page.locator('.detail-stat').count() === 4);
    check('detail no dock', await page.locator('#nav').count() === 0);
    await page.screenshot({ path: join(output, name+'-detail.png'), animations:'disabled' });
  } catch (error) {
    check('navigation completed', false, String(error));
    await page.screenshot({ path: join(output, name+'-error.png') }).catch(()=>{});
  } finally { report.push({ viewport: name, checks }); await page.close(); }
}
await browser.close();
await writeFile(join(output,'report.json'), JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
assert(report.every(r=>r.checks.every(c=>c.pass)), 'One or more responsive checks failed');
