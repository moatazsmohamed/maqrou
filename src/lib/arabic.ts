/**
 * أدوات معالجة النص العربي: تطبيع، تقسيم جمل وكلمات، وتقدير المقاطع.
 * كل الدوال نقية وقابلة للاختبار.
 */

export const DIACRITICS = /[\u064B-\u0652\u0670\u0640]/g;
export const TATWEEL = /\u0640/g;

/** يحذف التشكيل والتطويل (للمقارنة والبحث فقط، مش للعرض). */
export function stripMarks(text: string): string {
  return text.replace(DIACRITICS, '');
}

/** تطبيع للمقارنة: بدون تشكيل، أ/إ/آ ← ا، ى ← ي، ة ← ه، ؤ/ئ ← ء. */
export function normalizeForMatch(text: string): string {
  return stripMarks(text)
    .replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627')
    .replace(/\u0649/g, '\u064A')
    .replace(/\u0629/g, '\u0647')
    .replace(/[\u0624\u0626]/g, '\u0621')
    .trim();
}

/** هل النص فيه حروف عربية؟ */
export function isArabic(text: string): boolean {
  return /[\u0621-\u064A]/.test(text);
}

const WORD_RE = /[\u0621-\u0652\u0670\u0671]+/g;

/** كلمات النص (حروف عربية + تشكيل)، بدون علامات الترقيم. */
export function extractWords(text: string): string[] {
  return text.match(WORD_RE) ?? [];
}

export type Sentence = { text: string; start: number; end: number; words: number };

/** تقسيم النص لجمل مع مواضعها في النص الأصلي. */
export function splitSentences(text: string): Sentence[] {
  const out: Sentence[] = [];
  const boundary = /([.!؟?…؛]+|\n{2,})/g;
  let last = 0;
  let match: RegExpExecArray | null;
  const push = (start: number, end: number) => {
    const chunk = text.slice(start, end);
    const trimmedStart = start + (chunk.length - chunk.trimStart().length);
    const trimmed = chunk.trim();
    if (!trimmed) return;
    out.push({
      text: trimmed,
      start: trimmedStart,
      end: trimmedStart + trimmed.length,
      words: extractWords(trimmed).length,
    });
  };
  while ((match = boundary.exec(text))) {
    const end = match.index + match[0].length;
    push(last, end);
    last = end;
  }
  if (last < text.length) push(last, text.length);
  return out;
}

const LONG_VOWELS = new Set(['ا', 'و', 'ي', 'ى', 'آ', 'أ', 'إ', 'ؤ', 'ئ']);

/**
 * تقدير عدد مقاطع كلمة عربية.
 * العربية غير المشكولة مش بتوضح الحركات القصيرة، فالتقدير بيعتمد على:
 * حروف المد + الحركات المكتوبة (لو فيه تشكيل) + عدد السواكن التقريبي.
 * ده تقدير مش تفكيك صوتي دقيق، وبيستخدم في تصنيف «الكلمة المعقدة».
 */
export function estimateSyllables(word: string): number {
  const clean = word.replace(TATWEEL, '');
  const letters = [...clean].filter((ch) => /[\u0621-\u064A]/.test(ch));
  if (letters.length === 0) return 0;
  const shortVowels = (clean.match(/[\u064B-\u0650]/g) ?? []).length;
  let longVowels = 0;
  for (let i = 1; i < letters.length; i += 1) {
    if (LONG_VOWELS.has(letters[i])) longVowels += 1;
  }
  const consonants = letters.length - longVowels;
  const estimate = longVowels + shortVowels + Math.round(consonants / 2.8);
  return Math.max(1, Math.min(estimate, 9));
}

export function countDiacritics(text: string): number {
  return (text.match(/[\u064B-\u0650]/g) ?? []).length;
}

export function countArabicLetters(text: string): number {
  return (text.match(/[\u0621-\u064A]/g) ?? []).length;
}

const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

/** أرقام عربية-هندية للعرض. */
export function ar(value: number | string): string {
  return String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)]);
}

/** نسبة مئوية بأرقام عربية. */
export function pct(value: number, digits = 0): string {
  return `${ar(value.toFixed(digits))}٪`;
}

export function plural(count: number, one: string, few: string, many: string): string {
  if (count === 1) return one;
  if (count === 2) return few;
  if (count >= 3 && count <= 10) return few;
  return many;
}
