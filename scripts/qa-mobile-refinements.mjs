/** Visual + measurement QA for the mobile gallery / work / menu / logo refinements. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = path.resolve(process.argv[3] || 'shots/mobile-refinements');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});
const report = {};
const SIZES = [[320, 760], [375, 812], [390, 844], [430, 932]];

async function open(width, height, route) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 150)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 150)));
  page.on('requestfailed', (r) => failed.push(r.url().slice(0, 90)));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 90)} HTTP${r.status()}`));
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1300));
  return { page, errors, failed };
}

for (const [width, height] of SIZES) {
  const name = String(width);
  const entry = {};

  // ---- Gallery page ----
  {
    const { page, errors, failed } = await open(width, height, '/gallery');
    await page.screenshot({ path: path.join(OUT, `${name}-gallery-top.png`) });
    await page.evaluate(() => document.getElementById('gallery-page')?.scrollIntoView());
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: path.join(OUT, `${name}-gallery-grid.png`) });
    entry.gallery = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll('.gallery__item')].map((el) => {
        const r = el.getBoundingClientRect();
        return { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
      });
      const firstRowTop = tiles[0]?.top;
      const secondRowTop = tiles.find((t) => t.top > (firstRowTop ?? 0) + 5)?.top;
      const perRow = tiles.filter((t) => Math.abs(t.top - firstRowTop) < 6).length;
      const filter = document.querySelector('.gallery .filter');
      const fcs = getComputedStyle(filter);
      const img = tiles[0] ? document.querySelector('.gallery__button img') : null;
      return {
        tiles: tiles.length,
        perRow,
        rowGap: secondRowTop !== undefined && tiles[0] ? secondRowTop - (tiles[0].top + tiles[0].height) : null,
        tileWidth: tiles[0]?.width,
        tileAspect: tiles[0] ? (tiles[0].width / tiles[0].height).toFixed(2) : null,
        objectFit: img ? getComputedStyle(img).objectFit : null,
        filterHeight: Math.round(filter.getBoundingClientRect().height),
        filterFont: fcs.fontSize,
        filterPadding: fcs.paddingLeft,
      };
    });
    // Filter + lightbox still work.
    await page.evaluate(() => [...document.querySelectorAll('.gallery .filter')].find((e) => e.textContent.trim() === 'Corporate')?.click());
    await new Promise((r) => setTimeout(r, 300));
    entry.gallery.filteredTiles = await page.$$eval('.gallery__item', (els) => els.length);
    await page.evaluate(() => document.querySelectorAll('.gallery .filter')[0]?.click());
    await new Promise((r) => setTimeout(r, 300));
    await page.evaluate(() => document.querySelector('.gallery__button')?.click());
    await new Promise((r) => setTimeout(r, 500));
    entry.gallery.lightboxCounter = await page.$eval('#lightbox-counter', (e) => e.textContent.trim());
    await page.keyboard.press('ArrowRight');
    await new Promise((r) => setTimeout(r, 250));
    entry.gallery.lightboxNext = await page.$eval('#lightbox-counter', (e) => e.textContent.trim());
    await page.keyboard.press('Escape');
    entry.gallery.errors = errors.slice(0, 4);
    entry.gallery.failed = failed.slice(0, 4);
    await page.close();
  }

  // ---- Work page: button sizes and bottom spacing ----
  {
    const { page, errors } = await open(width, height, '/work');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await new Promise((r) => setTimeout(r, 900));
    await page.screenshot({ path: path.join(OUT, `${name}-work-bottom.png`) });
    entry.work = await page.evaluate(() => {
      const filter = document.querySelector('.projects .filter');
      const cta = document.querySelector('.work-next .pill');
      const closing = document.querySelector('.closing');
      const footer = document.querySelector('.site-footer');
      return {
        filterHeight: Math.round(filter.getBoundingClientRect().height),
        filterFont: getComputedStyle(filter).fontSize,
        ctaHeight: Math.round(cta.getBoundingClientRect().height),
        ctaPadding: getComputedStyle(cta).paddingLeft,
        closingPaddingBottom: getComputedStyle(closing).paddingBottom,
        closingToFooter: Math.round(footer.getBoundingClientRect().top - closing.getBoundingClientRect().bottom),
        pageHeight: document.documentElement.scrollHeight,
      };
    });
    await page.evaluate(() => [...document.querySelectorAll('.projects .filter')].find((e) => e.textContent.includes('Koito'))?.click());
    await new Promise((r) => setTimeout(r, 300));
    entry.work.filteredProjects = await page.$$eval('.project-item', (els) => els.length);
    entry.work.errors = errors.slice(0, 4);
    await page.close();
  }

  // ---- Mobile menu social buttons + logo ----
  {
    const { page } = await open(width, height, '/');
    await page.evaluate(() => document.querySelector('.menu-button')?.click());
    await new Promise((r) => setTimeout(r, 500));
    await page.screenshot({ path: path.join(OUT, `${name}-menu.png`) });
    entry.menu = await page.evaluate(() => [...document.querySelectorAll('.mobile-nav .filter')].map((el) => {
      const cs = getComputedStyle(el);
      return {
        label: el.textContent.trim(),
        height: Math.round(el.getBoundingClientRect().height),
        width: Math.round(el.getBoundingClientRect().width),
        alignItems: cs.alignItems,
        justifyContent: cs.justifyContent,
        textAlign: cs.textAlign,
        centred: Math.abs(el.scrollWidth - el.clientWidth) <= 1,
        href: !!el.getAttribute('href'),
      };
    }));
    await page.evaluate(() => document.querySelector('.menu-button')?.click());
    await new Promise((r) => setTimeout(r, 400));
    await page.screenshot({ path: path.join(OUT, `${name}-header-logo.png`) });
    entry.logo = await page.evaluate(() => {
      const b = document.querySelector('.brand');
      const img = document.querySelector('.brand__logo');
      return {
        wrapperBackground: getComputedStyle(b).backgroundColor,
        wrapperPadding: getComputedStyle(b).padding,
        logoLoaded: img.complete && img.naturalWidth > 0,
        logoWidth: Math.round(img.getBoundingClientRect().width),
        rightEdge: Math.round(img.getBoundingClientRect().right),
      };
    });
    entry.overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await page.close();
  }
  report[name] = entry;
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
