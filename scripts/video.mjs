import { chromium } from 'playwright';
import { mkdirSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const URL = process.argv[2] ?? 'https://moatazsmohamed.github.io/maqrou/';
const ROOT = '/workspace/maqrou/media';
const CLIPS = `${ROOT}/clips`;
const NARR = `${ROOT}/narration`;
mkdirSync(CLIPS, { recursive: true });
mkdirSync(NARR, { recursive: true });

const SCENES = [
  {
    id: 's1',
    card: 'title',
    narr: 'نصوص عربية كتير مكتوبة بلغة صعبة: عقود، وامتحانات، وأخبار. ومفيش أداة بتقيس صعوبتها بالعربي.',
  },
  {
    id: 's2',
    record: true,
    narr: 'مقروء بيحل ده. الصق أي نص عربي، وهو يطلّعلك درجة من مية، ومستوى الصعوبة، والمرحلة المناسبة. النص القانوني ده خمسة وعشرين: صعب جدًا.',
    actions: async (page) => {
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.waitForTimeout(1500);
      await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
      await page.waitForTimeout(1000);
      await page.getByRole('button', { name: 'حلّل النص' }).click();
      await page.waitForTimeout(4200);
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(3800);
      await page.mouse.wheel(0, 120);
      await page.waitForTimeout(2600);
    },
  },
  {
    id: 's3',
    record: true,
    narr: 'وبيوريك الصعوبة فين بالظبط: كل كلمة معقدة بتتلوّن، وكل جملة طويلة بتتعلم. دوس على أي كلمة تشوف معناها بالبسيط وتسمعها.',
    actions: async (page) => {
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
      await page.getByRole('button', { name: 'حلّل النص' }).click();
      await page.waitForTimeout(1200);
      await page.locator('.heatmap').scrollIntoViewIfNeeded();
      await page.waitForTimeout(3000);
      await page.locator('.heatmap .w.hard').first().click();
      await page.waitForTimeout(4200);
      await page.mouse.click(40, 120);
      await page.waitForTimeout(1800);
    },
  },
  {
    id: 's4',
    record: true,
    narr: 'وبضغطة واحدة يبسّط النص بقواعد عربية، ويوريك الفرق والدرجة قبل وبعد: من خمسة وعشرين لواحد وستين.',
    actions: async (page) => {
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
      await page.getByRole('button', { name: 'حلّل النص' }).click();
      await page.waitForTimeout(900);
      await page.getByRole('tab', { name: 'تبسيط' }).click();
      await page.waitForTimeout(3200);
      await page.mouse.wheel(0, 200);
      await page.waitForTimeout(3000);
      await page.getByRole('button', { name: 'وريني الفرق' }).click();
      await page.waitForTimeout(3200);
    },
  },
  {
    id: 's5',
    record: true,
    narr: 'وفي وضع القراءة تظبط الخط والتباعد والخلفية، وتشغّل التركيز، وتخليه يقرا عليك بصوت وهو بيتابع الكلمة.',
    actions: async (page) => {
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
      await page.getByRole('button', { name: 'حلّل النص' }).click();
      await page.waitForTimeout(900);
      await page.getByRole('tab', { name: 'قراءة' }).click();
      await page.waitForTimeout(2600);
      const sizeSlider = page.locator('input[type=range]').first();
      await sizeSlider.focus();
      for (let i = 0; i < 4; i += 1) await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(2200);
      await page.getByRole('button', { name: 'شغّل التركيز' }).click();
      await page.waitForTimeout(2400);
      await page.getByRole('button', { name: 'داكن' }).click();
      await page.waitForTimeout(3200);
    },
  },
  {
    id: 's6',
    record: true,
    narr: 'وفي الآخر، تقرير جاهز للطباعة للمعلّم: الدرجة والأرقام وأهم الملاحظات.',
    actions: async (page) => {
      await page.goto(URL, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: 'نص رسمي / قانوني' }).click();
      await page.getByRole('button', { name: 'حلّل النص' }).click();
      await page.waitForTimeout(900);
      await page.getByRole('tab', { name: 'تقرير' }).click();
      await page.waitForTimeout(3000);
      await page.mouse.wheel(0, 220);
      await page.waitForTimeout(2600);
    },
  },
  {
    id: 's7',
    card: 'end',
    narr: 'مقروء: عربي أولًا، بدون تسجيل، وكل الحساب جوه متصفحك.',
  },
];

// ---------- narration ----------
function ffprobeDuration(file) {
  const out = execFileSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', file,
  ]).toString().trim();
  return Number(out);
}

async function tts(text, file) {
  const chunks = [];
  let current = '';
  for (const word of text.split(/\s+/)) {
    if ((current + ' ' + word).trim().length > 170) {
      chunks.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) chunks.push(current.trim());

  const buffers = [];
  for (const chunk of chunks) {
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=ar&q=${encodeURIComponent(chunk)}`;
    const response = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!response.ok) throw new Error(`tts failed ${response.status}`);
    buffers.push(Buffer.from(await response.arrayBuffer()));
  }
  writeFileSync(file, Buffer.concat(buffers));
}

const durations = {};
for (const scene of SCENES) {
  const file = `${NARR}/${scene.id}.mp3`;
  await tts(scene.narr, file);
  durations[scene.id] = ffprobeDuration(file);
  console.log('narr', scene.id, durations[scene.id].toFixed(1), 's');
}

// ---------- recording ----------
const browser = await chromium.launch();

for (const scene of SCENES) {
  if (!scene.record) continue;
  const before = new Set(readdirSync(CLIPS));
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: CLIPS, size: { width: 1280, height: 800 } },
    locale: 'ar-EG',
  });
  const page = await context.newPage();
  page.on('pageerror', (error) => console.log('PAGEERROR', scene.id, error.message));
  await scene.actions(page);
  await page.waitForTimeout(700);
  const video = page.video();
  await context.close();
  const file = await video.path();
  const name = file.split('/').pop();
  renameSync(file, `${CLIPS}/${scene.id}.webm`);
  console.log('clip', scene.id, name);
  void before;
}

await browser.close();
writeFileSync(`${ROOT}/durations.json`, JSON.stringify(durations, null, 2));
console.log('done');
