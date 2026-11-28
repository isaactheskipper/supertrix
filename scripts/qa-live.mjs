/** Final verification of the deployed GitHub Pages site. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://isaactheskipper.github.io/supertrix/';
const OUT = path.resolve('shots/live');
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
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('requestfailed', (r) => failed.push(`${r.url().slice(0, 100)} (${r.failure()?.errorText})`));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 100)} HTTP${r.status()}`));
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 1600));
  return { page, errors, failed };
}

for (const [width, height] of [[1440, 900], [390, 844], [320, 760]]) {
  const name = `${width}`;
  const { page, errors, failed } = await open(BASE, width, height);
  await page.screenshot({ path: path.join(OUT, `${name}-home.png`) });
  report[name] = {
    ...(await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.innerText.replace(/\n/g, ' ').slice(0, 60),
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc.slice(0, 80)),
      fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))],
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      logoLoaded: document.querySelector('.brand__logo')?.naturalWidth > 0,
    }))),
    errors: errors.slice(0, 6),
    failed: failed.slice(0, 6),
  };
  await page.close();
}

// Direct deep link (404.html → index.html restore) and in-app navigation.
{
  const { page, errors } = await open(`${BASE}work`, 1440, 900);
  await page.screenshot({ path: path.join(OUT, '1440-deep-work.png') });
  report.deepLink = {
    url: page.url(),
    h1: await page.$eval('h1', (e) => e.innerText.replace(/\n/g, ' ')),
    errors: errors.slice(0, 4),
  };
  await page.click('a[href="/supertrix/gallery"]');
  await new Promise((r) => setTimeout(r, 1000));
  report.deepLink.gallery = { url: page.url(), h1: await page.$eval('h1', (e) => e.innerText.replace(/\n/g, ' ')) };
  await page.close();
}

// Gallery filters, lightbox, mobile menu and concierge on the live build.
{
  const { page, errors } = await open(`${BASE}gallery`, 390, 844);
  await page.evaluate(() => document.getElementById('gallery-page')?.scrollIntoView());
  await new Promise((r) => setTimeout(r, 700));
  await page.screenshot({ path: path.join(OUT, '390-gallery.png') });
  report.liveGallery = await page.evaluate(() => ({
    tiles: document.querySelectorAll('.gallery__item').length,
    grid: getComputedStyle(document.querySelector('.gallery__wall')).display,
    columns: getComputedStyle(document.querySelector('.gallery__wall')).gridTemplateColumns,
  }));
  await page.evaluate(() => document.querySelector('.gallery__button')?.click());
  await new Promise((r) => setTimeout(r, 500));
  report.liveLightbox = await page.$eval('#lightbox-counter', (e) => e.textContent.trim());
  await page.keyboard.press('Escape');
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => document.querySelector('.menu-button')?.click());
  await new Promise((r) => setTimeout(r, 400));
  report.liveMenu = await page.evaluate(() => document.querySelectorAll('.mobile-nav__link').length);
  await page.evaluate(() => document.querySelector('.menu-button')?.click());
  await new Promise((r) => setTimeout(r, 300));
  await page.evaluate(() => document.querySelector('.concierge-launcher')?.click());
  await new Promise((r) => setTimeout(r, 700));
  await page.evaluate(() => document.querySelectorAll('.concierge__suggestion')[1]?.click());
  await new Promise((r) => setTimeout(r, 800));
  await page.screenshot({ path: path.join(OUT, '390-live-chat.png') });
  report.liveChat = await page.evaluate(() => ({
    status: document.querySelector('.concierge__status')?.textContent,
    answer: document.querySelector('.concierge__message:last-of-type p')?.textContent.slice(0, 110),
    link: document.querySelector('.concierge__inline-link')?.getAttribute('href'),
  }));
  report.liveErrors = errors.slice(0, 6);
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
