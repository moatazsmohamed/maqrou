import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const OUT = process.argv[3] ?? '/workspace/shots';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch();

async function shoot(page, name, fullPage = true) {
  await page.waitForTimeout(600);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage });
  console.log('shot', name);
}

// ---------- desktop ----------
const desktop = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
const page = await desktop.newPage();
page.on('pageerror', (error) => console.log('PAGEERROR', error.message));
page.on('console', (message) => {
  if (message.type() === 'error') console.log('CONSOLE', message.text());
});

await page.goto(BASE, { waitUntil: 'networkidle' });
await shoot(page, 'desktop-home');

await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
await page.getByRole('button', { name: 'حلّل النص' }).click();
await page.waitForTimeout(500);
await shoot(page, 'desktop-analyze');

const scoreText = await page.locator('.gauge-score').innerText();
console.log('score', scoreText.replace(/\n/g, ' '));

await page.getByRole('tab', { name: 'تبسيط' }).click();
await page.waitForTimeout(400);
await shoot(page, 'desktop-simplify');

await page.getByRole('tab', { name: 'قراءة' }).click();
await page.waitForTimeout(400);
await shoot(page, 'desktop-reader');

await page.getByRole('tab', { name: 'تقرير' }).click();
await page.waitForTimeout(400);
await shoot(page, 'desktop-report');

// ---------- mobile ----------
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const mpage = await mobile.newPage();
await mpage.goto(BASE, { waitUntil: 'networkidle' });
await shoot(mpage, 'mobile-home');
await mpage.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
await mpage.getByRole('button', { name: 'حلّل النص' }).click();
await mpage.waitForTimeout(500);
await shoot(mpage, 'mobile-analyze');
await mpage.getByRole('button', { name: 'تبسيط' }).last().click();
await mpage.waitForTimeout(400);
await shoot(mpage, 'mobile-simplify');
await mpage.getByRole('button', { name: 'قراءة' }).last().click();
await mpage.waitForTimeout(400);
await shoot(mpage, 'mobile-reader');

// dark mode
await mpage.getByRole('button', { name: 'تبديل الوضع الليلي' }).click();
await mpage.waitForTimeout(300);
await shoot(mpage, 'mobile-reader-dark');

await browser.close();
console.log('done');
