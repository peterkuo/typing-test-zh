import { createServer } from 'node:http';
import { readFile, readFileSync } from 'node:fs';
import { extname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const root = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json'
};
const allowed = /^(?:index\.html|typingTest\.html|sw\.js|versions\.js|simplified\.js|opencc\.js|manifest[\w-]*\.webmanifest|history\/(?:index\.json|v\d+\.html))$/;

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(resolve(root, 'index.html'), 'utf8').match(/const APP_VERSION = '(v\d+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, offline, sw] = await Promise.all([
    fetch(target),
    fetch(target + 'typingTest.html'),
    fetch(target + 'sw.js')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!offline.ok) issues.push(`typingTest.html HTTP ${offline.status}`);
  if (!sw.ok) issues.push(`sw.js HTTP ${sw.status}`);
  const offText = offline.ok ? await offline.text() : '';
  if (expected && !offText.includes(`const APP_VERSION = '${expected}';`)) {
    issues.push(`typingTest.html version mismatch: expected ${expected}`);
  }
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/typingTest/sw 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed.');
    process.exit(1);
  }

  const server = createServer((req, res) => {
    const reqPath = new URL(req.url, 'http://127.0.0.1').pathname.slice(1) || 'index.html';
    if (!allowed.test(reqPath)) {
      res.writeHead(404).end();
      return;
    }
    readFile(resolve(root, reqPath), (err, data) => {
      if (err) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, { 'Content-Type': mime[extname(reqPath)] || 'text/plain; charset=utf-8' });
      res.end(data);
    });
  });

  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  try {
    for (const vp of [{ name: 'desktop', width: 1280, height: 800 }, { name: 'mobile', width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, serviceWorkers: 'block' });
      const page = await ctx.newPage();
      page.on('console', m => { if (m.type() === 'error') failures.push(`[${vp.name}] console.error: ${m.text()}`); });
      page.on('pageerror', e => failures.push(`[${vp.name}] pageerror: ${e.message}`));
      page.on('response', r => { if (r.status() >= 400) failures.push(`[${vp.name}] HTTP ${r.status()}: ${r.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (overflow) failures.push(`[${vp.name}] horizontal overflow`);
      for (const sel of ['#startBtn', '#shareAppBtn', '#appHelp', '#mpOpenBtn', '#typingOverlayBtn']) {
        if (!await page.isVisible(sel)) failures.push(`[${vp.name}] ${sel} not visible`);
      }
      if (await page.isVisible('.live-bar')) failures.push(`[${vp.name}] .live-bar should be hidden in ready state`);
      if (vp.name === 'desktop') {
        await page.keyboard.press('Shift+?');
        await page.waitForFunction(() => document.getElementById('appGuide').open);
        await page.click('[data-theme-btn="dark"]');
        await page.keyboard.press('Escape');
        await page.waitForFunction(() => !document.getElementById('appGuide').open);
        await page.reload({ waitUntil: 'networkidle' });
        const theme = await page.evaluate(() => document.body.dataset.theme);
        if (theme !== 'dark') failures.push(`[desktop] theme did not persist: ${theme}`);
        const ver = await page.evaluate(() => JSON.parse(localStorage.getItem('typing-room:typing-room-v2') || '{}').schemaVersion);
        if (ver !== 1) failures.push(`[desktop] missing schemaVersion=1: ${ver}`);
      }
      await ctx.close();
    }

    const offlineCtx = await browser.newContext({ offline: true });
    const reqs = [];
    offlineCtx.on('request', r => { if (/^https?:/.test(r.url())) reqs.push(r.url()); });
    const offPage = await offlineCtx.newPage();
    offPage.on('pageerror', e => failures.push(`[offline] pageerror: ${e.message}`));
    await offPage.goto(pathToFileURL(resolve(root, 'typingTest.html')).href);
    if (!await offPage.isVisible('#startBtn')) failures.push('[offline] #startBtn not visible');
    if (reqs.length) failures.push(`[offline] unexpected HTTP requests: ${reqs.join(', ')}`);
    await offlineCtx.close();
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844) + offline file://, 0 errors/overflow/HTTP>=400');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
