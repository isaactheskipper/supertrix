/** Focused live verification of the Cloudflare deployment. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://supertrix.pages.dev';
const OUT = path.resolve('shots/live-update-final');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});
const report = {};

async function visit(route, width = 1440, height = 900) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 140)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 140)));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 80)} HTTP${r.status()}`));
  for (let attempt = 1; attempt <= 3; attempt++) {
    await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle2', timeout: 90000 });
    try {
      await page.waitForSelector('h1', { timeout: 12000 });
      break;
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise((r) => setTimeout(r, 2500));
    }
  }
  await new Promise((r) => setTimeout(r, 900));
  return { page, errors, failed };
}

const routes = ['/', '/work', '/studio', '/services', '/gallery', '/contact'];
report.routes = {};
for (const route of routes) {
  const { page, errors, failed } = await visit(route);
  report.routes[route] = {
    ...(await page.evaluate(() => ({
      h1: document.querySelector('h1')?.innerText.replace(/\n/g, ' ').slice(0, 55),
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      base: document.querySelector('base')?.getAttribute('href'),
      assetPrefix: [...document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src')).join(','),
    }))),
    errors: errors.slice(0, 3), failed: failed.slice(0, 3),
  };
  await page.close();
}

report.serviceDetails = {};
for (const slug of ['weddings-and-engagements', 'corporate-events', 'bespoke-structural-venues', 'sporting-events']) {
  const { page, errors, failed } = await visit(`/services/${slug}`);
  await page.screenshot({ path: path.join(OUT, `1440-${slug}.png`) });
  report.serviceDetails[slug] = {
    ...(await page.evaluate(() => ({
      h1: document.querySelector('h1')?.innerText.trim(),
      paragraphs: document.querySelectorAll('.service-intro__paragraph').length,
      offerings: document.querySelectorAll('.service-offering').length,
      chapters: document.querySelectorAll('.service-chapter').length,
      gallery: document.querySelectorAll('.service-gallery__item').length,
      brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).length,
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
      cta: document.querySelector('.service-cta a')?.getAttribute('href'),
    }))),
    errors: errors.slice(0, 3), failed: failed.slice(0, 3),
  };
  await page.close();
}

// Navigation from listing to detail.
{
  const { page } = await visit('/services');
  await page.evaluate(() => document.querySelector('.cap-row__link')?.click());
  await page.waitForFunction(() => location.pathname.startsWith('/services/'), { timeout: 20000 });
  await page.waitForSelector('h1');
  report.serviceNavigation = { url: page.url().replace(BASE, ''), h1: await page.$eval('h1', (e) => e.innerText.trim()) };
  await page.close();
}

// Mobile inputs and chat.
report.mobile = {};
for (const width of [320, 375, 390]) {
  const { page, errors } = await visit('/contact', width, width === 320 ? 760 : 844);
  await page.evaluate(() => document.querySelector('.contact-form')?.scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join(OUT, `${width}-contact.png`) });
  const fields = await page.evaluate(() => ({
    input: getComputedStyle(document.querySelector('.field input')).fontSize,
    select: getComputedStyle(document.querySelector('.field select')).fontSize,
    textarea: getComputedStyle(document.querySelector('.field textarea')).fontSize,
    overflow: document.documentElement.scrollWidth > innerWidth + 1,
  }));
  await page.evaluate(() => document.querySelector('.concierge-launcher')?.click());
  await page.waitForSelector('.concierge__composer textarea', { timeout: 20000 });
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: path.join(OUT, `${width}-chat.png`) });
  const chatFont = await page.$eval('.concierge__composer textarea', (e) => getComputedStyle(e).fontSize);
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'Tell me about weddings');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 1200));
  report.mobile[width] = {
    ...fields, chatFont,
    messages: await page.$$eval('.concierge__message', (e) => e.length),
    errors: errors.slice(0, 3),
  };
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
