/** Browser QA for the Supertrix Concierge. */
import puppeteer from 'puppeteer';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5180';
const OUT = path.resolve(process.argv[3] || 'shots/concierge');
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
  protocolTimeout: 180000,
});
const report = {};

async function open(width, height) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  const errors = [], failed = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text().slice(0, 160)));
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 160)));
  page.on('requestfailed', (r) => failed.push(`${r.url().slice(0, 90)} (${r.failure()?.errorText})`));
  page.on('response', (r) => r.status() >= 400 && failed.push(`${r.url().slice(0, 90)} HTTP${r.status()}`));
  await page.goto(BASE, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1300));
  return { page, errors, failed };
}

// Desktop: launcher, welcome, suggestions, conversation, links, keyboard.
{
  const { page, errors, failed } = await open(1440, 900);
  await page.screenshot({ path: path.join(OUT, '1440-launcher.png') });
  report.launcher = await page.evaluate(() => {
    const el = document.querySelector('.concierge-launcher');
    const r = el.getBoundingClientRect();
    return { label: el.getAttribute('aria-label'), expanded: el.getAttribute('aria-expanded'), right: Math.round(innerWidth - r.right), bottom: Math.round(innerHeight - r.bottom), size: Math.round(r.width) };
  });

  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT, '1440-welcome.png') });
  report.welcome = await page.evaluate(() => ({
    open: !!document.querySelector('.concierge-panel'),
    title: document.querySelector('.concierge__title')?.textContent,
    status: document.querySelector('.concierge__status')?.textContent,
    suggestions: [...document.querySelectorAll('.concierge__suggestion')].map((e) => e.textContent.trim()),
    focused: document.activeElement?.id,
  }));

  // Suggestion click → grounded answer with a working internal link.
  await page.evaluate(() => document.querySelectorAll('.concierge__suggestion')[0].click());
  await new Promise((r) => setTimeout(r, 1400));
  await page.screenshot({ path: path.join(OUT, '1440-conversation.png') });
  report.suggestion = await page.evaluate(() => ({
    messages: document.querySelectorAll('.concierge__message').length,
    last: document.querySelector('.concierge__message:last-of-type p')?.textContent.slice(0, 180),
    links: [...document.querySelectorAll('.concierge__inline-link')].map((e) => ({ text: e.textContent, href: e.getAttribute('href') })),
  }));

  // Typed question, Enter to send, Shift+Enter newline.
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'Corporate events');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 1400));
  report.enterSend = await page.evaluate(() => ({
    inputCleared: document.querySelector('#concierge-input').value === '',
    messageCount: document.querySelectorAll('.concierge__message').length,
    last: document.querySelector('.concierge__message:last-of-type p')?.textContent.slice(0, 140),
  }));
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'line one');
  await page.keyboard.down('Shift');
  await page.keyboard.press('Enter');
  await page.keyboard.up('Shift');
  await page.type('#concierge-input', 'line two');
  report.shiftEnter = await page.$eval('#concierge-input', (el) => el.value.includes('\n'));

  // Multiple messages, then clear + Escape + focus return.
  await page.evaluate(() => { document.querySelector('#concierge-input').value = ''; });
  await page.click('.concierge__clear');
  await new Promise((r) => setTimeout(r, 300));
  report.clear = await page.evaluate(() => ({
    messages: document.querySelectorAll('.concierge__message').length,
    suggestionsBack: document.querySelectorAll('.concierge__suggestion').length,
  }));
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 400));
  report.escape = await page.evaluate(() => ({
    closed: !document.querySelector('.concierge-panel'),
    focusReturned: document.activeElement?.getAttribute('aria-label') === 'Chat with Supertrix',
    expanded: document.querySelector('.concierge-launcher')?.getAttribute('aria-expanded'),
  }));

  // Internal link from an answer navigates and closes the panel.
  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => document.querySelectorAll('.concierge__suggestion')[4].click());
  await new Promise((r) => setTimeout(r, 1300));
  const link = await page.$('.concierge__inline-link');
  if (link) {
    await link.click();
    await new Promise((r) => setTimeout(r, 800));
  }
  report.navLink = { path: page.url().replace(BASE, ''), panelClosed: (await page.$('.concierge-panel')) === null };
  report.desktopErrors = errors.slice(0, 5);
  report.desktopFailed = failed.slice(0, 5);
  await page.close();
}

// Loading and error states via intercepted API responses.
{
  const { page } = await open(1440, 900);
  await page.setRequestInterception(true);
  page.on('request', async (request) => {
    if (request.url().endsWith('/api/chat')) {
      await new Promise((r) => setTimeout(r, 1400));
      await request.respond({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: 'We plan weddings and corporate events. See [services](/services).', mode: 'guided' }) });
    } else request.continue();
  });
  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 400));
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'Hello');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 350));
  await page.screenshot({ path: path.join(OUT, '1440-typing.png') });
  report.typing = await page.evaluate(() => ({
    shown: !!document.querySelector('.concierge__typing'),
    sendDisabled: document.querySelector('.concierge__send')?.disabled,
  }));
  await new Promise((r) => setTimeout(r, 1400));
  report.loadingResolved = await page.evaluate(() => !document.querySelector('.concierge__typing'));
  await page.close();
}
{
  const { page } = await open(1440, 900);
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    if (request.url().endsWith('/api/chat')) request.respond({ status: 500, contentType: 'application/json', body: JSON.stringify({ error: 'Test failure' }) });
    else request.continue();
  });
  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 350));
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'What do you offer?');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 900));
  await page.screenshot({ path: path.join(OUT, '1440-error.png') });
  report.errorState = await page.evaluate(() => ({
    errorShown: !!document.querySelector('.concierge__message.is-error'),
    retryShown: !!document.querySelector('.concierge__retry'),
    text: document.querySelector('.concierge__message.is-error p')?.textContent.slice(0, 130),
  }));
  await page.close();
}

// Mobile sizes: panel geometry, input visibility, launcher/menu layering.
for (const [width, height] of [[320, 760], [375, 812], [390, 844], [430, 932]]) {
  const name = String(width);
  const { page, errors } = await open(width, height);
  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 600));
  await page.screenshot({ path: path.join(OUT, `${name}-chat.png`) });
  const geometry = await page.evaluate(() => {
    const panel = document.querySelector('.concierge-panel').getBoundingClientRect();
    const input = document.querySelector('.concierge__composer').getBoundingClientRect();
    return {
      panelLeft: Math.round(panel.left),
      panelRight: Math.round(innerWidth - panel.right),
      panelBottom: Math.round(innerHeight - panel.bottom),
      panelWidth: Math.round(panel.width),
      inputBottom: Math.round(innerHeight - input.bottom),
      overflow: document.documentElement.scrollWidth > innerWidth + 1,
    };
  });
  await page.focus('#concierge-input');
  await page.type('#concierge-input', 'Tell me about weddings');
  await page.keyboard.press('Enter');
  await new Promise((r) => setTimeout(r, 1300));
  await page.screenshot({ path: path.join(OUT, `${name}-chat-message.png`) });
  report[name] = {
    ...geometry,
    messages: await page.$$eval('.concierge__message', (els) => els.length),
    errors: errors.slice(0, 4),
  };
  // Mobile menu must sit above the launcher.
  await page.keyboard.press('Escape');
  await new Promise((r) => setTimeout(r, 300));
  await page.evaluate(() => document.querySelector('.menu-button')?.click());
  await new Promise((r) => setTimeout(r, 400));
  report[name].menuAboveLauncher = await page.evaluate(() => {
    const menu = getComputedStyle(document.querySelector('.mobile-nav')).zIndex;
    const launcher = getComputedStyle(document.querySelector('.concierge-launcher')).zIndex;
    return Number(menu) > Number(launcher);
  });
  await page.close();
}

// Reduced motion.
{
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844 });
  await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(BASE, { waitUntil: 'networkidle2' });
  await new Promise((r) => setTimeout(r, 600));
  await page.click('.concierge-launcher');
  await new Promise((r) => setTimeout(r, 350));
  await page.screenshot({ path: path.join(OUT, '390-reduced-motion.png') });
  report.reducedMotion = await page.evaluate(() => ({
    open: !!document.querySelector('.concierge-panel'),
    animation: getComputedStyle(document.querySelector('.concierge-panel')).animationName,
  }));
  await page.close();
}

await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
