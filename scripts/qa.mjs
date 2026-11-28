/**
 * Screenshot + QA harness for the editorial build.
 * Mirrors the MotionSites shoot.py workflow, using locally available Puppeteer.
 * Usage: NODE_PATH=/home/isaac/node_modules node scripts/qa.mjs http://localhost:5173 shots
 */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = path.resolve(process.argv[3] || 'shots');
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  { name: '320', width: 320, height: 760 },
  { name: '375', width: 375, height: 812 },
  { name: '390', width: 390, height: 844 },
  { name: '430', width: 430, height: 932 },
  { name: '768', width: 768, height: 1024 },
  { name: '1024', width: 1024, height: 768 },
  { name: '1440', width: 1440, height: 900 },
  { name: '1920', width: 1920, height: 1080 },
];

const QA_JS = () => {
  const vw = document.documentElement.clientWidth;
  const wide = [...document.querySelectorAll('body *')]
    .filter((el) => {
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return r.right > vw + 1 && cs.position !== 'fixed' && r.width > 0;
    })
    .slice(0, 6)
    .map((el) => `${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]}`);
  const h1 = document.querySelector('h1');
  return {
    title: document.title,
    scrollWidth: document.documentElement.scrollWidth,
    viewport: vw,
    horizontalOverflow: document.documentElement.scrollWidth > vw + 1,
    overflowingElements: wide,
    pageHeight: document.documentElement.scrollHeight,
    brokenImages: [...document.images]
      .filter((img) => img.complete && img.naturalWidth === 0)
      .map((img) => img.currentSrc.slice(0, 100)),
    fontsLoaded: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))],
    h1: h1
      ? {
          text: h1.innerText.replace(/\n/g, ' ').slice(0, 90),
          fontSize: getComputedStyle(h1).fontSize,
          font: getComputedStyle(h1).fontFamily.slice(0, 50),
        }
      : null,
  };
};

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--font-render-hinting=none'],
});

const report = {};

async function openPage(width, height, url = BASE) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [];
  const failed = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text().slice(0, 200));
  });
  page.on('pageerror', (err) => errors.push(String(err).slice(0, 200)));
  page.on('requestfailed', (req) => failed.push(`${req.url().slice(0, 110)} (${req.failure()?.errorText})`));
  page.on('response', (res) => {
    if (res.status() >= 400) failed.push(`${res.url().slice(0, 110)} (HTTP ${res.status()})`);
  });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1800));
  return { page, errors, failed };
}

for (const vp of VIEWPORTS) {
  const { page, errors, failed } = await openPage(vp.width, vp.height);
  await page.screenshot({ path: path.join(OUT, `${vp.name}-hero.png`) });
  const qa = await page.evaluate(QA_JS);
  qa.consoleErrors = errors.slice(0, 10);
  qa.failedRequests = failed.filter((f) => !f.includes('ERR_ABORTED')).slice(0, 10);
  report[vp.name] = qa;
  if (vp.name === '1440' || vp.name === '390') {
    await page.screenshot({ path: path.join(OUT, `${vp.name}-full.png`), fullPage: true });
  }
  await page.close();
}

// Interaction states at desktop.
const { page: dpage } = await openPage(1440, 900);
for (const [id, name] of [['approach', 'home-approach'], ['capabilities', 'home-capabilities'], ['work', 'home-work']]) {
  await dpage.evaluate((target) => document.getElementById(target)?.scrollIntoView(), id);
  await new Promise((r) => setTimeout(r, 1200));
  await dpage.screenshot({ path: path.join(OUT, `1440-${name}.png`) });
}

await dpage.evaluate(() => document.getElementById('process')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 900));
await dpage.screenshot({ path: path.join(OUT, '1440-story-start.png') });
await dpage.evaluate(() => window.scrollBy(0, window.innerHeight * 2.1));
await new Promise((r) => setTimeout(r, 1400));
await dpage.screenshot({ path: path.join(OUT, '1440-story-mid.png') });

await dpage.evaluate(() => document.getElementById('gallery')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 1000));
await dpage.screenshot({ path: path.join(OUT, '1440-home-gallery.png') });
const firstGallery = await dpage.$('.gallery__button');
if (firstGallery) {
  await firstGallery.click();
  await new Promise((r) => setTimeout(r, 700));
  await dpage.screenshot({ path: path.join(OUT, '1440-lightbox.png') });
  await dpage.keyboard.press('ArrowRight');
  await new Promise((r) => setTimeout(r, 500));
  await dpage.keyboard.press('Escape');
}
await dpage.close();

// Mobile navigation state.
const { page: mpage } = await openPage(390, 844);
await mpage.click('.menu-button');
await new Promise((r) => setTimeout(r, 650));
await mpage.screenshot({ path: path.join(OUT, '390-navigation.png') });
await mpage.close();

// Inner pages.
for (const name of ['studio', 'services', 'work', 'gallery', 'contact']) {
  const { page, errors, failed } = await openPage(1440, 900, `${BASE}/${name}`);
  await page.screenshot({ path: path.join(OUT, `page-1440-${name}.png`) });
  report[name] = {
    ...(await page.evaluate(QA_JS)),
    consoleErrors: errors.slice(0, 6),
    failedRequests: failed.slice(0, 6),
  };
  await page.close();
}

// Reduced motion: content must be visible.
const reduced = await browser.newPage();
await reduced.setViewport({ width: 1440, height: 900 });
await reduced.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await reduced.goto(BASE, { waitUntil: 'networkidle2' });
await new Promise((r) => setTimeout(r, 700));
await reduced.screenshot({ path: path.join(OUT, '1440-reduced-motion.png') });
report.reducedMotion = await reduced.evaluate(() => ({
  h1Opacity: getComputedStyle(document.querySelector('h1')).opacity,
  heroImageClip: getComputedStyle(document.querySelector('.hero__image')).clipPath,
  firstWordColour: getComputedStyle(document.querySelector('.word')).color,
}));
await reduced.close();

await browser.close();
fs.writeFileSync(path.join(OUT, 'qa-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
console.log('\nScreenshots in', OUT);
