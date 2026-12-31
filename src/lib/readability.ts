import { DICTIONARY, lookupEntry } from './dictionary';
import {
  countArabicLetters,
  countDiacritics,
  estimateSyllables,
  extractWords,
  normalizeForMatch,
  splitSentences,
} from './arabic';

export type Band = 'very-easy' | 'easy' | 'medium' | 'hard' | 'very-hard';

export type Issue = {
  id: string;
  severity: 'high' | 'mid' | 'low';
  title: string;
  detail: string;
};

export type HardWord = {
  word: string;
  bare: string;
  count: number;
  syllables: number;
  gloss?: string;
  plain?: string;
};

export type SentenceInfo = {
  text: string;
  start: number;
  end: number;
  words: number;
  long: boolean;
};

export type Analysis = {
  chars: number;
  letters: number;
  words: number;
  uniqueWords: number;
  sentences: number;
  avgSentenceWords: number;
  avgWordLetters: number;
  longSentences: number;
  longSentenceRatio: number;
  complexWords: number;
  complexRatio: number;
  hardWordTypes: number;
  diacriticsRatio: number;
  formalMarkers: number;
  formalPer100: number;
  osman: number;
  penalties: Penalties;
  score: number;
  band: Band;
  bandLabel: string;
  grade: string;
  readingMinutes: number;
  issues: Issue[];
  topHardWords: HardWord[];
  sentenceList: SentenceInfo[];
};

/** مؤشرات الرسمية الشائعة في النصوص العربية المكتوبة. */
export const FORMAL_MARKERS = [
  'حيث',
  'بيد أن',
  'إذ',
  'إلا أن',
  'غير أن',
  'في إطار',
  'على صعيد',
  'وفقاً ل',
  'وفقا ل',
  'استناداً إلى',
  'استنادا إلى',
  'تجدر الإشارة',
  'من الجدير بالذكر',
  'بالإضافة إلى ذلك',
  'في ضوء',
  'فيما يتعلق',
  'لاسيما',
  'يتعين',
  'ينبغي',
  'بموجب',
  'حيال',
  'بشأن',
  'من شأنه',
  'سعياً إلى',
  'سعيا إلى',
  'بغية',
  'حرصاً على',
  'تفادياً ل',
  'إبان',
  'في أعقاب',
  'على النحو',
  'كلما كان',
  'تجدر',
  'المذكور',
  'المشار إليه',
  'الآنف',
  'عليه',
];

const BANDS: Record<Band, { label: string; grade: string }> = {
  'very-easy': { label: 'سهل جدًا', grade: 'ابتدائي (٤–٦)' },
  easy: { label: 'سهل', grade: 'إعدادي' },
  medium: { label: 'متوسط', grade: 'ثانوي' },
  hard: { label: 'صعب', grade: 'جامعي' },
  'very-hard': { label: 'صعب جدًا', grade: 'متخصص / قانوني' },
};

export function bandOf(score: number): Band {
  if (score >= 80) return 'very-easy';
  if (score >= 65) return 'easy';
  if (score >= 50) return 'medium';
  if (score >= 35) return 'hard';
  return 'very-hard';
}

export function bandLabel(band: Band): string {
  return BANDS[band].label;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * مؤشر «مقروء» = ١٠٠ − مجموع العقوبات.
 * العقوبات مستمدة من عوامل معروفة في أدبيات قابلية القراءة العربية:
 * طول الجملة، الكلمات المعقدة (٤ مقاطع أو أكتر)، الأسلوب الرسمي، والجمل الطويلة.
 */
export type Penalties = {
  sentenceLength: number;
  hardWords: number;
  formalStyle: number;
  longSentences: number;
};

export function penaltiesOf(m: {
  avgSentenceWords: number;
  complexRatio: number;
  hardRatio: number;
  formalPer100: number;
  longSentenceRatio: number;
}): Penalties {
  return {
    sentenceLength: clamp((m.avgSentenceWords - 12) * 1.6, 0, 34),
    hardWords: clamp(Math.max(m.complexRatio, m.hardRatio) * 100 * 1.0, 0, 30),
    formalStyle: clamp(m.formalPer100 * 1.3, 0, 14),
    longSentences: clamp(m.longSentenceRatio * 100 * 0.12, 0, 5),
  };
}

export const PENALTY_CAPS: Penalties = {
  sentenceLength: 34,
  hardWords: 30,
  formalStyle: 14,
  longSentences: 5,
};

export function scoreFromMetrics(m: {
  avgSentenceWords: number;
  complexRatio: number;
  hardRatio: number;
  formalPer100: number;
  longSentenceRatio: number;
}): number {
  const p = penaltiesOf(m);
  return Math.round(clamp(100 - (p.sentenceLength + p.hardWords + p.formalStyle + p.longSentences), 0, 100));
}

/** معادلة OSMAN المنشورة (Al-Tamimi et al.) — بنعرضها كرقم مرجعي خام. */
export function osmanIndex(words: number, sentences: number, complexWords: number): number {
  if (!words || !sentences) return 0;
  const value = 200.791 - 1.015 * (words / sentences) - 24.181 * (complexWords / words);
  return Math.round(value * 10) / 10;
}

export function analyze(text: string): Analysis {
  const clean = text.trim();
  const sentenceList: SentenceInfo[] = splitSentences(clean).map((s) => ({
    text: s.text,
    start: s.start,
    end: s.end,
    words: s.words,
    long: s.words > 25,
  }));

  const rawWords = extractWords(clean);
  const words = rawWords.length;
  const sentenceCount = Math.max(sentenceList.length, 1);
  const avgSentenceWords = words / sentenceCount;

  const bareWords = rawWords.map((w) => normalizeForMatch(w));
  const unique = new Set(bareWords);
  const avgWordLetters = words
    ? rawWords.reduce((sum, w) => sum + countArabicLetters(w), 0) / words
    : 0;

  let complexWords = 0;
  const hardMap = new Map<string, HardWord>();
  rawWords.forEach((word, index) => {
    const syllables = estimateSyllables(word);
    const bare = bareWords[index];
    const entry = lookupEntry(bare);
    const isComplex = syllables >= 4;
    if (isComplex) complexWords += 1;
    if (isComplex || entry) {
      const existing = hardMap.get(bare);
      if (existing) {
        existing.count += 1;
      } else {
        hardMap.set(bare, {
          word,
          bare,
          count: 1,
          syllables,
          gloss: entry?.gloss,
          plain: entry?.plain,
        });
      }
    }
  });

  const hardWordsCount = [...hardMap.values()].reduce((sum, w) => sum + w.count, 0);
  const longSentences = sentenceList.filter((s) => s.long).length;
  const letters = countArabicLetters(clean);
  const diacriticsRatio = letters ? countDiacritics(clean) / letters : 0;

  const lower = clean.toLowerCase();
  const formalMarkers = FORMAL_MARKERS.reduce((sum, marker) => {
    const hits = lower.split(marker).length - 1;
    return sum + Math.max(0, hits);
  }, 0);
  const formalPer100 = words ? (formalMarkers / words) * 100 : 0;

  const complexRatio = words ? complexWords / words : 0;
  const hardRatio = words ? hardWordsCount / words : 0;
  const longSentenceRatio = sentenceList.length ? longSentences / sentenceList.length : 0;

  const score = scoreFromMetrics({
    avgSentenceWords,
    complexRatio,
    hardRatio,
    formalPer100,
    longSentenceRatio,
  });
  const band = bandOf(score);

  const issues: Issue[] = [];
  if (avgSentenceWords > 20) {
    issues.push({
      id: 'sentence-length',
      severity: avgSentenceWords > 28 ? 'high' : 'mid',
      title: 'جمل طويلة',
      detail: `متوسط طول الجملة ${Math.round(avgSentenceWords)} كلمة. الأسهل للقراءة تحت ٢٠ كلمة.`,
    });
  }
  if (longSentences > 0) {
    issues.push({
      id: 'long-sentences',
      severity: longSentences > sentenceList.length / 3 ? 'high' : 'mid',
      title: `${longSentences} جملة طويلة`,
      detail: 'جمل فوق ٢٥ كلمة بتحمّل الذاكرة العاملة أكتر من اللازم. التقسيم بيقلل الحمل.',
    });
  }
  if (hardRatio > 0.18) {
    issues.push({
      id: 'hard-words',
      severity: hardRatio > 0.3 ? 'high' : 'mid',
      title: 'كلمات معقدة',
      detail: `${Math.round(hardRatio * 100)}٪ من الكلمات إما ٤ مقاطع أو أكتر أو من المصطلحات الثقيلة.`,
    });
  }
  if (formalPer100 > 2.5) {
    issues.push({
      id: 'formal',
      severity: formalPer100 > 6 ? 'high' : 'mid',
      title: 'أسلوب رسمي',
      detail: `${formalMarkers} علامة أسلوب رسمي (حيث، بيد أن، في إطار…). الاستبدال بيقصّر الجملة ويوضّحها.`,
    });
  }
  if (diacriticsRatio > 0 && diacriticsRatio < 0.25 && letters > 120) {
    issues.push({
      id: 'partial-diacritics',
      severity: 'low',
      title: 'تشكيل جزئي',
      detail: `${Math.round(diacriticsRatio * 100)}٪ من الحروف مشكّلة. التشكيل الجزئي بيبطّأ القراءة أكتر من عدم التشكيل أو التشكيل الكامل.`,
    });
  }
  if (words > 40 && unique.size / words > 0.72) {
    issues.push({
      id: 'lexical-density',
      severity: 'low',
      title: 'تنوع لغوي عالي',
      detail: 'نسبة الكلمات الفريدة عالية، وده بيزود الحمل المعرفي على القارئ.',
    });
  }
  if (issues.length === 0) {
    issues.push({
      id: 'clean',
      severity: 'low',
      title: 'مفيش مشاكل واضحة',
      detail: 'طول الجمل والكلمات في المدى المريح. النص مناسب لقارئ عادي بدون مساعدة.',
    });
  }

  const topHardWords = [...hardMap.values()]
    .sort((a, b) => b.count * b.syllables - a.count * a.syllables)
    .slice(0, 14);

  return {
    chars: clean.length,
    letters,
    words,
    uniqueWords: unique.size,
    sentences: sentenceList.length,
    avgSentenceWords,
    avgWordLetters,
    longSentences,
    longSentenceRatio,
    complexWords,
    complexRatio,
    hardWordTypes: hardMap.size,
    diacriticsRatio,
    formalMarkers,
    formalPer100,
    osman: osmanIndex(words, sentenceList.length, complexWords),
    penalties: penaltiesOf({
      avgSentenceWords,
      complexRatio,
      hardRatio,
      formalPer100,
      longSentenceRatio,
    }),
    score,
    band,
    bandLabel: BANDS[band].label,
    grade: BANDS[band].grade,
    readingMinutes: Math.max(1, Math.round(words / 160)),
    issues,
    topHardWords,
    sentenceList,
  };
}

/** هل الكلمة تعتبر صعبة للعرض في الخريطة الحرارية؟ */
export function wordDifficulty(word: string): 0 | 1 | 2 {
  const bare = normalizeForMatch(word);
  const entry = DICTIONARY.find((e) => e.match === bare);
  const syllables = estimateSyllables(word);
  if (entry?.weight === 2 || syllables >= 5) return 2;
  if (entry || syllables >= 4) return 1;
  return 0;
}
