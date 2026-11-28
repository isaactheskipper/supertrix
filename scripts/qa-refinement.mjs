/** Visual + functional QA for the refinement pass. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = path.resolve(process.argv[3] || 'shots/refinement');
fs.mkdirSync(OUT, { recursive: true });

const VIEWPORTS = [
  ['320', 320, 760], ['375', 375, 812], ['390', 390, 844], ['430', 430, 932],
  ['768', 768, 1024], ['1024', 1024, 768], ['1440', 1440, 900], ['1920', 1920, 1080],
];

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});

const report = {};

async function open(width, height, url = BASE) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 180)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 180)));
  page.on('requestfailed', (r) => failed.push(`${r.url().slice(0, 100)} (${r.failure()?.errorText})`));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 100)} (HTTP ${r.status()})`));
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1700));
  return { page, errors, failed };
}

const qa = () => {
  const vw = document.documentElement.clientWidth;
  return {
    viewport: vw,
    scrollWidth: document.documentElement.scrollWidth,
    overflow: document.documentElement.scrollWidth > vw + 1,
    brokenImages: [...document.images].filter((i) => i.complete && !i.naturalWidth).map((i) => i.currentSrc.slice(0, 90)),
    fonts: [...new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family))],
    h1: document.querySelector('h1')?.innerText.replace(/\n/g, ' ').slice(0, 70),
  };
};

for (const [name, width, height] of VIEWPORTS) {
  const { page, errors, failed } = await open(width, height);
  await page.screenshot({ path: path.join(OUT, `${name}-hero.png`) });
  report[name] = { ...(await page.evaluate(qa)), errors: errors.slice(0, 6), failed: failed.slice(0, 6) };
  await page.close();
}

// Desktop header over bright hero and over dark scrolled sections.
{
  const { page } = await open(1440, 900);
  const headerBright = await page.evaluate(() => {
    const h = document.querySelector('.site-header');
    const img = document.querySelector('.hero__image').getBoundingClientRect();
    return { header: getComputedStyle(h).backgroundImage.slice(0, 120), heroRight: Math.round(img.right), navColour: getComputedStyle(document.querySelector('.nav__link')).color };
  });
  await page.screenshot({ path: path.join(OUT, '1440-header-bright.png') });
  await page.evaluate(() => document.getElementById('process')?.scrollIntoView());
  await new Promise((r) => setTimeout(r, 900));
  const headerDark = await page.evaluate(() => ({
    scrolled: document.querySelector('.site-header').classList.contains('is-scrolled'),
    background: getComputedStyle(document.querySelector('.site-header')).backgroundColor,
  }));
  await page.screenshot({ path: path.join(OUT, '1440-header-dark.png') });
  report.desktopHeader = { bright: headerBright, dark: headerDark };
  await page.close();
}

// Phone sticky sequence: capture five scroll stages inside the manifesto.
{
  const { page } = await open(390, 844);
  const bounds = await page.evaluate(() => {
    const s = document.querySelector('.manifesto');
    const r = s.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  });
  const stages = [];
  for (let i = 0; i < 5; i++) {
    const y = bounds.top - 80 + 844 * 1.5 * (i / 4);
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await new Promise((r) => setTimeout(r, 750));
    const state = await page.evaluate(() => {
      const h = document.querySelector('.manifesto__headline');
      const f = document.querySelector('.manifesto__figure');
      return {
        headlineTop: Math.round(h.getBoundingClientRect().top),
        headlineOpacity: Number(getComputedStyle(h).opacity).toFixed(2),
        headlinePosition: getComputedStyle(h).position,
        figureClip: getComputedStyle(f).clipPath,
        figureTop: Math.round(f.getBoundingClientRect().top),
      };
    });
    stages.push(state);
    await page.screenshot({ path: path.join(OUT, `390-sticky-${i + 1}.png`) });
  }
  report.stickySequence = stages;
  await page.close();
}

// White enquiry form on desktop and phone.
for (const [name, width, height] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
  const { page, errors } = await open(width, height, `${BASE}/contact`);
  await page.evaluate(() => document.querySelector('.contact-form')?.scrollIntoView({ block: 'center' }));
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, `${name}-form.png`) });
  report[`form-${name}`] = {
    ...(await page.evaluate(() => ({
      formBackground: getComputedStyle(document.querySelector('.contact-form')).backgroundColor,
      formRadius: getComputedStyle(document.querySelector('.contact-form')).borderRadius,
      inputBackground: getComputedStyle(document.querySelector('.field input')).backgroundColor,
      inputRadius: getComputedStyle(document.querySelector('.field input')).borderRadius,
      labelColour: getComputedStyle(document.querySelector('.field label')).color,
      primaryButton: getComputedStyle(document.querySelector('.pill--dark')).backgroundColor,
    }))),
    errors: errors.slice(0, 4),
  };
  await page.close();
}

// Border-radius inventory across representative surfaces.
{
  const { page } = await open(1440, 900);
  report.radii = await page.evaluate(() => {
    const selectors = ['.brand', '.pill', '.filter', '.menu-button', '.cap-preview', '.cap-preview__frame',
      '.gallery__button', '.work-card__media', '.hero__plate', '.contact-form', '.field input'];
    const out = {};
    for (const s of selectors) {
      const el = document.querySelector(s);
      out[s] = el ? getComputedStyle(el).borderRadius : 'not-on-page';
    }
    return out;
  });
  await page.close();
}

// Favicon resources.
{
  const { page, failed } = await open(1440, 900);
  report.favicons = await page.evaluate(async () => {
    const urls = ['/brand/favicon.ico', '/brand/favicon-16.png', '/brand/favicon-32.png', '/brand/apple-touch-icon.png'];
    return Promise.all(urls.map(async (u) => ({ url: u, status: (await fetch(u)).status })));
  });
  report.faviconFailures = failed.filter((f) => f.includes('favicon') || f.includes('brand'));
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
