/** QA for the corrected phone hero sticky transition and transparent logo. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = path.resolve(process.argv[3] || 'shots/hero-sticky');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});

const report = {};
const SIZES = [[320, 760], [375, 812], [390, 844], [430, 932]];

for (const [width, height] of SIZES) {
  const name = String(width);
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('requestfailed', (r) => failed.push(r.url().slice(0, 90)));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 90)} HTTP${r.status()}`));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1900));

  const logo = await page.evaluate(() => {
    const b = document.querySelector('.brand');
    const img = document.querySelector('.brand__logo');
    const cs = getComputedStyle(b);
    return {
      background: cs.backgroundColor,
      padding: cs.padding,
      radius: cs.borderRadius,
      shadow: cs.boxShadow,
      logoLoaded: img.complete && img.naturalWidth > 0,
      logoWidth: Math.round(img.getBoundingClientRect().width),
    };
  });

  const stages = [];
  for (let i = 0; i < 5; i++) {
    const y = Math.round(height * (i / 4));
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await new Promise((r) => setTimeout(r, 700));
    const state = await page.evaluate(() => {
      const copy = document.querySelector('.hero__copy');
      const image = document.querySelector('.hero__image');
      const media = document.querySelector('.hero__media');
      return {
        copyPosition: getComputedStyle(copy).position,
        copyTop: Math.round(copy.getBoundingClientRect().top),
        copyOpacity: Number(getComputedStyle(copy).opacity).toFixed(2),
        imageClip: getComputedStyle(image).clipPath,
        mediaTop: Math.round(media.getBoundingClientRect().top),
      };
    });
    stages.push({ scrollY: y, ...state });
    await page.screenshot({ path: path.join(OUT, `${name}-hero-stage-${i + 1}.png`) });
  }

  // Scroll past the hero: confirm the next section is reachable and the manifesto has no sticky.
  await page.evaluate(() => document.getElementById('approach')?.scrollIntoView());
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: path.join(OUT, `${name}-manifesto.png`) });
  const manifesto = await page.evaluate(() => ({
    oldWrapperPresent: !!document.querySelector('.manifesto__headline'),
    statementPosition: getComputedStyle(document.querySelector('.manifesto__statement')).position,
    figureMarginTop: getComputedStyle(document.querySelector('.manifesto__figure')).marginTop,
    figureClip: getComputedStyle(document.querySelector('.manifesto__figure')).clipPath,
  }));

  report[name] = {
    viewport: width,
    overflow: await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1),
    brokenImages: await page.evaluate(() => [...document.images].filter((i) => i.complete && !i.naturalWidth).length),
    errors: errors.slice(0, 5),
    failed: failed.slice(0, 5),
    logo,
    stages,
    manifesto,
  };
  await page.close();
}

// Reduced motion on a phone.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join(OUT, '390-reduced-motion.png') });
  report.reducedMotion = await page.evaluate(() => ({
    copyPosition: getComputedStyle(document.querySelector('.hero__copy')).position,
    copyOpacity: getComputedStyle(document.querySelector('.hero__copy')).opacity,
    imageClip: getComputedStyle(document.querySelector('.hero__image')).clipPath,
    mediaHeight: Math.round(document.querySelector('.hero__media').getBoundingClientRect().height),
  }));
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
