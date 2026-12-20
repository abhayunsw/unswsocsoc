// Usage: node scripts/shots.mjs [baseUrl=http://localhost:5173] [outDir]   (ROUTES env: comma-separated)
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';

const base = (process.argv[2] || 'http://localhost:5173').replace(/\/$/, '');
const outDir = process.argv[3] || 'C:/Users/hadez/AppData/Local/Temp/claude/c--Users-hadez-Documents-SocSoc/8f74bf56-bd5c-453d-be77-1ef96eebaef2/scratchpad/shots';
const routes = (process.env.ROUTES || '/,/about').split(',').map((r) => r.trim()).filter(Boolean);
const FRACS = [0, 0.1, 0.25, 0.4, 0.5, 0.75, 1.0];
const viewports = [
  { name: 'desktop', opts: { viewport: { width: 1440, height: 900 } }, fracs: FRACS, suffix: '' },
  { name: 'mobile', opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, fracs: FRACS, suffix: '' },
  { name: 'desktop', opts: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }, fracs: [0, 0.25], suffix: '-rm' },
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const routeName = (r) => (r === '/' ? 'home' : r.replace(/\//g, ''));

fs.mkdirSync(outDir, { recursive: true });
const written = [];
const browser = await chromium.launch();
for (const vp of viewports) {
  const ctx = await browser.newContext(vp.opts);
  for (const route of routes) {
    const tag = `${routeName(route)}-${vp.name}${vp.suffix}`;
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    try {
      await page.goto(base + route, { waitUntil: 'networkidle', timeout: 30000 });
    } catch (e) { errors.push(`goto: ${e.message}`); }
    await sleep(800);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    const max = await page.evaluate(() => document.scrollingElement.scrollHeight - window.innerHeight);
    for (const f of vp.fracs) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), Math.round(max * f));
      await sleep(900);
      const file = path.join(outDir, `${tag}-${Math.round(f * 100)}.png`);
      await page.screenshot({ path: file });
      written.push(file);
    }
    console.log(`[${tag}] scrollable height ${max}px`);
    if (overflow) console.log(`WARNING [${tag}]: horizontal overflow (scrollWidth > innerWidth)`);
    for (const e of errors) console.log(`ERROR [${tag}] ${e}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log(`\nWrote ${written.length} files:`);
written.forEach((f) => console.log('  ' + f));
