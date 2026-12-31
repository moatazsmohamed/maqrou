import { chromium } from 'playwright';

const BASE = process.argv[2] ?? 'http://localhost:4173/';
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 3 });
const page = await context.newPage();
page.on('pageerror', (error) => console.log('PAGEERROR', error.message));

await page.goto(BASE, { waitUntil: 'networkidle' });

const labels = ['نص رسمي / قانوني', 'خبر صحفي', 'درس علوم', 'منشور سوشيال'];
for (const label of labels) {
  await page.getByRole('button', { name: label }).click();
  await page.getByRole('button', { name: 'حلّل النص' }).click();
  await page.waitForTimeout(350);
  const score = (await page.locator('.gauge-score').innerText()).replace(/\n/g, ' ');
  const band = await page.locator('.score-meta h2').innerText();
  const words = await page.locator('.badge').first().innerText();
  console.log(`${label}: score=${score} | ${band} | ${words}`);
  if (label === 'نص رسمي / قانوني') {
    await page.locator('.score-card').screenshot({ path: '/workspace/shots/gauge.png' });
  }
  await page.getByRole('button', { name: 'نص جديد' }).click();
  await page.waitForTimeout(200);
}

await browser.close();
