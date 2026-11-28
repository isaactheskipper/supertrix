/** Real-click QA for gallery filtering, reveal visibility and mobile tile sizing. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4186';
const OUT = path.resolve(process.argv[3] || 'shots/gallery-fix');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});
const report = {};

async function open(route, width, height, sectionId) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 140)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 80)} HTTP${r.status()}`));
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 900));
  await page.evaluate((id) => {
    const section = document.getElementById(id);
    if (!section) return;
    window.scrollTo({ top: section.getBoundingClientRect().top + window.scrollY - 60, behavior: 'instant' });
  }, sectionId);
  await new Promise((r) => setTimeout(r, 600));
  return { page, errors, failed };
}

const state = (sectionId) => {
  const section = document.getElementById(sectionId);
  const tiles = [...section.querySelectorAll('.gallery__item')];
  const active = section.querySelector('.filter[aria-pressed="true"]');
  return {
    active: active?.textContent.trim(),
    count: tiles.length,
    visible: tiles.filter((tile) => {
      const clip = getComputedStyle(tile).clipPath;
      return !clip.includes('100%') && Number(getComputedStyle(tile).opacity) > 0.9;
    }).length,
    broken: tiles.filter((tile) => {
      const image = tile.querySelector('img');
      return image.complete && image.naturalWidth === 0;
    }).length,
    firstSrc: tiles[0]?.querySelector('img')?.getAttribute('src'),
    wallColumns: getComputedStyle(section.querySelector('.gallery__wall')).gridTemplateColumns,
    tileWidth: tiles[0] ? Math.round(tiles[0].getBoundingClientRect().width) : 0,
    tileHeight: tiles[0] ? Math.round(tiles[0].getBoundingClientRect().height) : 0,
  };
};

const clickCategory = (label, sectionId) => {
  const section = document.getElementById(sectionId);
  const button = [...section.querySelectorAll('.filter')].find((item) => item.textContent.trim() === label);
  button?.click();
  return !!button;
};

async function runSequence(label, route, sectionId, width, height, expected) {
  const { page, errors, failed } = await open(route, width, height, sectionId);
  const steps = [];
  const sequence = ['Weddings', 'Celebrations', 'Corporate', 'Public', 'Weddings', 'All'];
  for (const category of sequence) {
    await page.evaluate(({ label, id }) => {
      const section = document.getElementById(id);
      const button = [...section.querySelectorAll('.filter')].find((item) => item.textContent.trim() === label);
      button?.click();
    }, { label: category, id: sectionId });
    await new Promise((r) => setTimeout(r, 750));
    const snapshot = await page.evaluate(state, sectionId);
    steps.push({ category, ...snapshot, ok: snapshot.active === category && snapshot.count === expected[category] && snapshot.visible === snapshot.count && snapshot.broken === 0 });
  }

  // Rapid switching: last click should win.
  for (const category of ['Weddings', 'Corporate', 'Celebrations', 'Public', 'Weddings']) {
    await page.evaluate(({ label, id }) => {
      const section = document.getElementById(id);
      const button = [...section.querySelectorAll('.filter')].find((item) => item.textContent.trim() === label);
      button?.click();
    }, { label: category, id: sectionId });
    await new Promise((r) => setTimeout(r, 70));
  }
  await new Promise((r) => setTimeout(r, 800));
  const rapid = await page.evaluate(state, sectionId);

  // Lightbox matches the selected tile.
  await page.evaluate((id) => document.getElementById(id).querySelector('.gallery__button')?.click(), sectionId);
  await new Promise((r) => setTimeout(r, 500));
  const lightbox = await page.evaluate(() => ({
    counter: document.querySelector('#lightbox-counter')?.textContent.trim(),
    src: document.querySelector('.lightbox__image')?.getAttribute('src'),
  }));
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));
  const closed = (await page.$('.lightbox__content')) === null;

  await page.screenshot({ path: path.join(OUT, `${label}-after.png`) });
  report[label] = { steps, rapid, lightbox, closed, errors: errors.slice(0, 4), failed: failed.slice(0, 4) };
  await page.close();
}

const pageExpected = { All: 12, Weddings: 7, Celebrations: 2, Corporate: 1, Public: 2 };
const archiveExpected = { All: 8, Weddings: 7, Celebrations: 2, Corporate: 1, Public: 2 };

for (const [width, height] of [[320, 760], [375, 812], [390, 844], [430, 932]]) {
  await runSequence(`archive-${width}`, '/', 'gallery', width, height, archiveExpected);
  await runSequence(`gallery-${width}`, '/gallery', 'gallery-page', width, height, pageExpected);
}
await runSequence('archive-1024', '/', 'gallery', 1024, 768, archiveExpected);
await runSequence('archive-1440', '/', 'gallery', 1440, 900, archiveExpected);
await runSequence('gallery-1440', '/gallery', 'gallery-page', 1440, 900, pageExpected);

// Service detail tile sizing across all services.
const slugs = ['weddings-and-engagements', 'event-planning', 'corporate-events', 'state-and-county-functions', 'birthdays-and-gender-reveals', 'graduation-ceremonies', 'funerals-and-memorials', 'bespoke-structural-venues', 'sporting-events'];
for (const width of [320, 390, 430]) {
  const { page, errors } = await open(`/services/${slugs[0]}`, width, 800, 'gallery-page');
  report[`serviceTiles-${width}`] = await page.evaluate(() => {
    const grid = document.querySelector('.service-gallery__grid');
    const tile = document.querySelector('.service-gallery__item');
    return {
      columns: getComputedStyle(grid).gridTemplateColumns,
      tileWidth: Math.round(tile.getBoundingClientRect().width),
      tileHeight: Math.round(tile.getBoundingClientRect().height),
    };
  });
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
