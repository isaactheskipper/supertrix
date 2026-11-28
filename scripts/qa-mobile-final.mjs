/** Mobile-only refinement QA: service tiles, sticky steps, archive tiles + desktop regression. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4186';
const OUT = path.resolve(process.argv[3] || 'shots/mobile-final');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});
const report = {};

async function open(url, width, height) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 140)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 80)} HTTP${r.status()}`));
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 1100));
  return { page, errors, failed };
}

// Service detail + homepage archive tiles at phone widths.
for (const width of [320, 375, 390, 430]) {
  const height = width === 320 ? 760 : 844;
  const { page, errors } = await open(`${BASE}/services/corporate-events`, width, height);
  await page.evaluate(() => document.querySelector('.service-gallery')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join(OUT, `${width}-service-gallery.png`) });
  const service = await page.evaluate(() => {
    const grid = document.querySelector('.service-gallery__grid');
    const tile = document.querySelector('.service-gallery__item');
    return {
      columns: getComputedStyle(grid).gridTemplateColumns,
      tileWidth: Math.round(tile.getBoundingClientRect().width),
      tileHeight: Math.round(tile.getBoundingClientRect().height),
      gap: getComputedStyle(grid).gap,
      radius: getComputedStyle(tile).borderRadius,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 800));
  await page.evaluate(() => document.getElementById('gallery')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join(OUT, `${width}-archive.png`) });
  const archive = await page.evaluate(() => {
    const wall = document.querySelector('.gallery__wall');
    const tile = document.querySelector('.gallery__item');
    return {
      columns: getComputedStyle(wall).gridTemplateColumns || getComputedStyle(wall).columnCount,
      tileWidth: Math.round(tile.getBoundingClientRect().width),
      tileMargin: getComputedStyle(tile).marginInlineStart,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  report[width] = { service, archive, errors: errors.slice(0, 4) };
  await page.close();
}

// Sticky storytelling scroll-through at 390.
{
  const { page, errors } = await open(`${BASE}/`, 390, 844);
  const bounds = await page.evaluate(() => {
    const stage = document.querySelector('.story__stage');
    const r = stage.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  });
  const stages = [];
  for (let i = 0; i < 6; i++) {
    const y = bounds.top - 40 + (bounds.height / 5) * i;
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await new Promise((r) => setTimeout(r, 700));
    const state = await page.evaluate(() => {
      const chapters = [...document.querySelectorAll('.chapter')];
      const active = chapters.findIndex((chapter) => chapter.classList.contains('is-active'));
      const visible = chapters
        .map((chapter, index) => ({ index, top: Math.round(chapter.getBoundingClientRect().top), opacity: Number(getComputedStyle(chapter).opacity).toFixed(2) }))
        .filter((item) => item.top > -100 && item.top < 200);
      return { active, visible, position: getComputedStyle(chapters[0]).position };
    });
    stages.push({ scrollY: Math.round(y), ...state });
    await page.screenshot({ path: path.join(OUT, `390-sticky-${i + 1}.png`) });
  }
  report.sticky = { bounds, stages, errors: errors.slice(0, 4) };
  await page.close();
}

// Reduced motion phone.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 700));
  report.reducedMotion = await page.evaluate(() => {
    const chapters = [...document.querySelectorAll('.chapter')];
    return {
      count: chapters.length,
      allVisible: chapters.every((c) => getComputedStyle(c).visibility === 'visible' && Number(getComputedStyle(c).opacity) > 0.9),
      position: getComputedStyle(chapters[0]).position,
    };
  });
  await page.close();
}

// Desktop regression checks.
for (const width of [1024, 1440]) {
  const { page, errors } = await open(`${BASE}/services/corporate-events`, width, 900);
  await page.evaluate(() => document.querySelector('.service-gallery')?.scrollIntoView({ block: 'start' }));
  await new Promise((r) => setTimeout(r, 600));
  const service = await page.evaluate(() => ({
    columns: getComputedStyle(document.querySelector('.service-gallery__grid')).gridTemplateColumns,
    tileWidth: Math.round(document.querySelector('.service-gallery__item').getBoundingClientRect().width),
  }));
  await page.goto(`${BASE}/`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 700));
  const home = await page.evaluate(() => ({
    storyPosition: getComputedStyle(document.querySelector('.chapter')).position,
    archiveColumns: getComputedStyle(document.querySelector('.gallery__wall')).columnCount,
  }));
  report[`desktop-${width}`] = { service, home, errors: errors.slice(0, 4) };
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
