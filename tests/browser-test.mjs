// Browser checks with Playwright + axe-core: no axe violations (WCAG 2.2 AA
// tags) in light and dark mode, mobile menu works with keyboard, form
// validation messages appear and are announced, no horizontal scroll at 320px.
// Usage: npm install && npx playwright install chromium && npm run test:browser
import { chromium } from 'playwright';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import http from 'node:http';

const require = createRequire(import.meta.url);
const axeSource = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(file === root + path.sep ? 302 : 404, { Location: '/index.html' });
    res.end();
    return;
  }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/index.html`;

let passed = 0;
let failed = 0;
const ok = (cond, label) => {
  if (cond) { passed++; console.log(`  ok   ${label}`); } else { failed++; console.log(`  FAIL ${label}`); }
};

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});

async function axe(page, label) {
  await page.addScriptTag({ content: axeSource });
  const result = await page.evaluate(() => window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
  for (const v of result.violations) console.log(`       ${v.id}: ${v.help} (${v.nodes.length})`);
  ok(result.violations.length === 0, `axe: no violations (${label})`);
}

for (const scheme of ['light', 'dark']) {
  const page = await browser.newPage({ colorScheme: scheme, viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url);
  await axe(page, `desktop, ${scheme}`);
  ok(!(await page.locator('.nav__toggle').isVisible()) && await page.locator('#nav-menu a[href="#faq"]').isVisible(), `desktop: menu button hidden, links visible (${scheme})`);
  for (const e of errors) console.log(`       ${e}`);
  ok(errors.length === 0, `no console errors (${scheme})`);
  await page.close();
}

console.log('Mobile');
const page = await browser.newPage({ viewport: { width: 320, height: 700 } });
await page.goto(url);
await axe(page, 'mobile 320px');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'no horizontal scroll at 320px');
const toggle = page.locator('.nav__toggle');
ok(await toggle.isVisible(), 'menu button shown when JavaScript runs');
ok(!(await page.locator('#nav-menu').isVisible()), 'menu collapsed by default');
await toggle.focus();
await page.keyboard.press('Enter');
ok((await toggle.getAttribute('aria-expanded')) === 'true' && (await page.locator('#nav-menu').isVisible()), 'Enter opens the menu, aria-expanded true');
await page.keyboard.press('Escape');
ok((await toggle.getAttribute('aria-expanded')) === 'false', 'Escape closes the menu');
ok(await page.evaluate(() => document.activeElement.classList.contains('nav__toggle')), 'focus returns to the menu button');

console.log('Skip link');
await page.goto(url);
await page.keyboard.press('Tab');
ok(await page.evaluate(() => document.activeElement.classList.contains('skip-link')), 'first Tab reaches the skip link');

console.log('Form');
await page.locator('.form button[type=submit]').click();
ok((await page.locator('.form__status').textContent()).includes('Please fix 3 fields'), 'empty submit: status announces 3 errors');
ok((await page.locator('#name').getAttribute('aria-invalid')) === 'true' && await page.locator('#name-error').isVisible(), 'name marked invalid with visible message');
ok(await page.evaluate(() => document.activeElement.id === 'name'), 'focus moves to first invalid field');
await page.fill('#name', 'Ali');
await page.fill('#email', 'not-an-email');
await page.fill('#message', 'Need a five page site.');
await page.locator('.form button[type=submit]').click();
const emailStatus = await page.locator('.form__status').textContent();
ok(emailStatus.includes('Please fix 1 field.') && (await page.locator('#email').getAttribute('aria-invalid')) === 'true', `invalid email caught (${emailStatus})`);
await page.fill('#email', 'ali@example.com');
ok((await page.locator('#email').getAttribute('aria-invalid')) === 'false' && !(await page.locator('#email-error').isVisible()), 'error clears while typing a valid value');
await page.locator('.form button[type=submit]').click();
ok((await page.locator('.form__status').textContent()).includes('not connected yet'), 'valid form: demo message, no request sent');

console.log('No JavaScript');
const ctx = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 700 } });
const nojs = await ctx.newPage();
await nojs.goto(url);
ok(await nojs.locator('#nav-menu a[href="#pricing"]').isVisible(), 'menu links visible without JavaScript');
ok(!(await nojs.locator('.nav__toggle').isVisible()), 'menu button hidden without JavaScript');

await browser.close();
server.close();
console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
