/** Functional checks for navigation, filters, lightbox and contact handoff. */
import puppeteer from 'puppeteer';

const BASE = process.argv[2] || 'http://localhost:5173';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox'],
  protocolTimeout: 180000,
});
const results = {};
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });

const go = async (path) => {
  await page.goto(`${BASE}${path}`, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 900));
};

// Internal navigation
await go('/');
const links = await page.$$eval('a[href^="/"]', (els) => els.map((el) => el.getAttribute('href')));
results.internalLinks = [...new Set(links)];

// Service row leads to a prefilled contact enquiry
await page.evaluate(() => document.getElementById('capabilities')?.scrollIntoView());
await new Promise((r) => setTimeout(r, 500));
await page.evaluate(() => document.querySelector('.cap-row__link')?.click());
await page.waitForSelector('.service-cta a', { timeout: 15000 });
await page.evaluate(() => document.querySelector('.service-cta a')?.click());
await page.waitForSelector('#event-type', { timeout: 15000 });
results.serviceLink = {
  path: page.url().replace(BASE, ''),
  selectedType: await page.$eval('#event-type', (el) => el.value),
};

// Contact handoff links
results.contactLinks = await page.evaluate(() => ({
  whatsapp: document.querySelector('a[href^="https://wa.me/"]')?.getAttribute('href')?.slice(0, 90),
  email: document.querySelector('a[href^="mailto:"]')?.getAttribute('href')?.slice(0, 90),
}));

// Gallery filter
await go('/gallery');
const before = await page.$$eval('.gallery__item', (els) => els.length);
const corporateButton = await page.$$eval('.gallery .filter', (els) => els.findIndex((el) => el.textContent.trim() === 'Corporate'));
await page.evaluate((i) => document.querySelectorAll('.gallery .filter')[i].click(), corporateButton);
await new Promise((r) => setTimeout(r, 300));
const after = await page.$$eval('.gallery__item', (els) => els.length);
results.galleryFilter = { before, after, pressed: await page.$eval('.gallery .filter[aria-pressed="true"]', (el) => el.textContent.trim()) };

// Lightbox keyboard navigation
await page.evaluate(() => document.querySelectorAll('.gallery .filter')[0].click());
await new Promise((r) => setTimeout(r, 300));
await page.evaluate(() => document.querySelector('.gallery__button')?.click());
await new Promise((r) => setTimeout(r, 500));
const counter1 = await page.$eval('#lightbox-counter', (el) => el.textContent.trim());
await page.keyboard.press('ArrowRight');
await new Promise((r) => setTimeout(r, 300));
const counter2 = await page.$eval('#lightbox-counter', (el) => el.textContent.trim());
await page.keyboard.press('Escape');
await new Promise((r) => setTimeout(r, 400));
results.lightbox = {
  first: counter1,
  afterArrow: counter2,
  closed: (await page.$('.lightbox__content')) === null,
};

// Work filter and anchor links
await go('/work');
const workBefore = await page.$$eval('.project-item', (els) => els.length);
await page.evaluate(() => {
  const btn = [...document.querySelectorAll('.projects .filter')].find((el) => el.textContent.includes('Koito'));
  btn?.click();
});
await new Promise((r) => setTimeout(r, 300));
results.workFilter = { before: workBefore, after: await page.$$eval('.project-item', (els) => els.length) };

// Mobile menu link works
await page.setViewport({ width: 390, height: 844 });
await go('/');
await page.evaluate(() => document.querySelector('.menu-button')?.click());
await new Promise((r) => setTimeout(r, 400));
await page.evaluate(() => document.querySelector('.mobile-nav__link')?.click());
await new Promise((r) => setTimeout(r, 900));
results.mobileNavLink = page.url().replace(BASE, '');

// No route is blank
for (const route of ['/', '/studio', '/services', '/work', '/gallery', '/contact', '/nope']) {
  await go(route);
  results[`route${route}`] = await page.$eval('main', (el) => el.innerText.trim().length);
}

await browser.close();
console.log(JSON.stringify(results, null, 2));
