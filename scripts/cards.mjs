import { chromium } from 'playwright';
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
for (const card of ['title', 'end']) {
  await page.goto(`file:///workspace/maqrou/media/cards/card.html?card=${card}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `/workspace/maqrou/media/cards/${card}.png` });
  console.log('card', card);
}
await browser.close();
