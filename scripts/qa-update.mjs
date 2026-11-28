/** QA for root base path, service detail pages and 16px mobile inputs. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4186';
const OUT = path.resolve(process.argv[3] || 'shots/update');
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
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 150)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 150)));
  page.on('requestfailed', (r) => failed.push(`${r.url().slice(0, 90)} (${r.failure()?.errorText})`));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 90)} HTTP${r.status()}`));
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 90000 });
  await new Promise((r) => setTimeout(r, 1300));
  return { page, errors, failed };
}

const slugs = [
  'weddings-and-engagements', 'event-planning', 'corporate-events',
  'state-and-county-functions', 'birthdays-and-gender-reveals',
  'graduation-ceremonies', 'funerals-and-memorials',
  'bespoke-structural-venues', 'sporting-events',
];

// Direct route loads at desktop.
for (const route of ['/', '/work', '/studio', '/services', '/gallery', '/contact']) {
  const { page, errors, failed } = await open(`${BASE}${route}`, 1440, 900);
  report[route] = {
    ...(await page.evaluate(() => ({
      h1: document.querySelector('h1')?.innerText.replace(/\n/g, ' ').slice(0, 60),
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      base: document.querySelector('base')?.getAttribute('href'),
    }))),
    errors: errors.slice(0, 4), failed: failed.slice(0, 4),
  };
  await page.close();
}

// Every service detail page.
for (const slug of slugs) {
  const { page, errors, failed } = await open(`${BASE}/services/${slug}`, 1440, 900);
  await page.screenshot({ path: path.join(OUT, `1440-${slug}.png`) });
  report[slug] = {
    ...(await page.evaluate(() => ({
      h1: document.querySelector('h1')?.innerText.trim(),
      paragraphs: document.querySelectorAll('.service-intro__paragraph').length,
      offerings: document.querySelectorAll('.service-offering').length,
      chapters: document.querySelectorAll('.service-chapter').length,
      gallery: document.querySelectorAll('.service-gallery__item').length,
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc.slice(0, 70)),
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      cta: document.querySelector('.service-cta a')?.getAttribute('href'),
    }))),
    errors: errors.slice(0, 4), failed: failed.slice(0, 4),
  };
  await page.close();
}

// Service navigation from the listing.
{
  const { page } = await open(`${BASE}/services`, 1440, 900);
  await page.evaluate(() => document.querySelector('.cap-row__link')?.click());
  await page.waitForFunction(() => location.pathname.startsWith('/services/') && !!document.querySelector('h1'), { timeout: 15000 });
  report.serviceNavigation = { url: page.url().replace(BASE, ''), h1: await page.$eval('h1', (e) => e.innerText.trim()) };
  await page.close();
}

// Mobile input font sizes and chat input.
for (const width of [320, 375, 390]) {
  const { page, errors } = await open(`${BASE}/contact`, width, width === 320 ? 760 : 844);
  await page.evaluate(() => document.querySelector('.contact-form')?.scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, `${width}-contact.png`) });
  const fields = await page.evaluate(() => ({
    input: getComputedStyle(document.querySelector('.field input')).fontSize,
    select: getComputedStyle(document.querySelector('.field select')).fontSize,
    textarea: getComputedStyle(document.querySelector('.field textarea')).fontSize,
    viewport: document.querySelector('meta[name=viewport]')?.content,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  await page.focus('#name');
  await page.type('#name', 'Test');
  const zoomed = await page.evaluate(() => window.visualViewport ? window.visualViewport.scale : 1);
  await page.evaluate(() => document.querySelector('.concierge-launcher')?.click());
  await page.waitForSelector('.concierge__composer textarea', { timeout: 15000 });
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, `${width}-chat-input.png`) });
  const chatFont = await page.$eval('.concierge__composer textarea', (el) => getComputedStyle(el).fontSize);
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'Tell me about weddings');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 900));
  report[`mobile-${width}`] = { ...fields, focusScale: zoomed, chatFont, chatMessages: await page.$$eval('.concierge__message', (e) => e.length), errors: errors.slice(0, 4) };
  await page.close();
}

// Mobile service detail.
{
  const { page } = await open(`${BASE}/services/bespoke-structural-venues`, 390, 844);
  await page.evaluate(() => document.getElementById('main')?.scrollIntoView());
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, '390-service-detail.png') });
  report.mobileService = await page.evaluate(() => ({
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
    galleryColumns: getComputedStyle(document.querySelector('.service-gallery__grid')).gridTemplateColumns,
    brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
  }));
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
