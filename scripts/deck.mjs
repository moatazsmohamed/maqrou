import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto('file:///workspace/maqrou/media/deck.html', { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.pdf({ path: '/workspace/maqrou/media/maqrou-pitch.pdf', width: '1280px', height: '720px', printBackground: true, pageRanges: '1-8' });
console.log('pdf done');
await browser.close();
