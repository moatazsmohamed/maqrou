import { DICTIONARY } from './dictionary';
import { normalizeForMatch, stripMarks } from './arabic';

export type Change = {
  from: string;
  to: string;
  count: number;
  kind: 'phrase' | 'word' | 'split' | 'cleanup';
};

export type SimplifyResult = {
  text: string;
  changes: Change[];
  totalEdits: number;
};

/** عبارات رسمية مركبة (الأطول الأول عند التطبيق). */
const PHRASES: { from: string; to: string }[] = [
  { from: 'تجدر الإشارة إلى أن', to: 'لازم نعرف إن' },
  { from: 'تجدر الإشارة إلى', to: 'لازم نعرف' },
  { from: 'من الجدير بالذكر أن', to: 'من المهم إن' },
  { from: 'من الجدير بالذكر', to: 'من المهم' },
  { from: 'على الرغم من أن', to: 'رغم إن' },
  { from: 'على الرغم من', to: 'رغم' },
  { from: 'بالرغم من أن', to: 'رغم إن' },
  { from: 'بالرغم من', to: 'رغم' },
  { from: 'بالإضافة إلى ذلك', to: 'وكمان' },
  { from: 'بالإضافة إلى', to: 'وكمان' },
  { from: 'في حين أن', to: 'بينما' },
  { from: 'في حين', to: 'بينما' },
  { from: 'فيما يتعلق بـ', to: 'بخصوص' },
  { from: 'فيما يتعلق ب', to: 'بخصوص' },
  { from: 'في إطار', to: 'ضمن' },
  { from: 'على صعيد', to: 'في' },
  { from: 'في ضوء', to: 'حسب' },
  { from: 'في أعقاب', to: 'بعد' },
  { from: 'وفقاً لـ', to: 'حسب' },
  { from: 'وفقا لـ', to: 'حسب' },
  { from: 'وفقاً ل', to: 'حسب' },
  { from: 'وفقا ل', to: 'حسب' },
  { from: 'استناداً إلى', to: 'بناءً على' },
  { from: 'استنادا إلى', to: 'بناء على' },
  { from: 'بيد أن', to: 'لكن' },
  { from: 'غير أن', to: 'لكن' },
  { from: 'إلا أن', to: 'لكن' },
  { from: 'ومن ثم', to: 'وبالتالي' },
  { from: 'من شأنه أن', to: 'ممكن' },
  { from: 'من شأنها أن', to: 'ممكن' },
  { from: 'الأمر الذي', to: 'وده اللي' },
  { from: 'على النحو التالي', to: 'كده' },
  { from: 'في الوقت نفسه', to: 'في نفس الوقت' },
  { from: 'في الوقت ذاته', to: 'في نفس الوقت' },
  { from: 'على وجه الخصوص', to: 'بالذات' },
  { from: 'في المقابل', to: 'بس' },
  { from: 'نتيجة لـ', to: 'بسبب' },
  { from: 'نتيجة ل', to: 'بسبب' },
  { from: 'نظراً لـ', to: 'بسبب' },
  { from: 'نظرا لـ', to: 'بسبب' },
  { from: 'نظراً ل', to: 'بسبب' },
  { from: 'نظرا ل', to: 'بسبب' },
  { from: 'بهدف', to: 'عشان' },
  { from: 'سعياً إلى', to: 'عشان' },
  { from: 'سعيا إلى', to: 'عشان' },
  { from: 'حرصاً على', to: 'عشان' },
  { from: 'حرصا على', to: 'عشان' },
  { from: 'تفادياً لـ', to: 'عشان نتجنب' },
  { from: 'تفاديا لـ', to: 'عشان نتجنب' },
  { from: 'قام بـ', to: 'عمل' },
  { from: 'قام ب', to: 'عمل' },
  { from: 'قامت بـ', to: 'عملت' },
  { from: 'قامت ب', to: 'عملت' },
  { from: 'تم إجراء', to: 'اتعمل' },
  { from: 'تم تنفيذ', to: 'اتنفذ' },
  { from: 'تم اعتماد', to: 'اتوافق على' },
  { from: 'تم عقد', to: 'اتعقد' },
  { from: 'تم توقيع', to: 'اتوقّع' },
  { from: 'لا سيما', to: 'خصوصًا' },
  { from: 'بشكل كبير', to: 'بشكل واضح' },
  { from: 'على مستوى', to: 'في' },
  { from: 'فيما يخص', to: 'بخصوص' },
  { from: 'بالنسبة إلى', to: 'بالنسبة لـ' },
  { from: 'من أجل', to: 'عشان' },
  { from: 'حيث أن', to: 'لأن' },
  { from: 'وذلك', to: 'وده' },
  { from: 'وذلك لأن', to: 'وده لأن' },
  { from: 'كافة', to: 'كل' },
  { from: 'جميع', to: 'كل' },
  { from: 'بعضاً من', to: 'بعض' },
  { from: 'بعض من', to: 'بعض' },
  { from: 'بصورة', to: 'بشكل' },
  { from: 'على نحو', to: 'بشكل' },
  { from: 'إلى جانب', to: 'مع' },
  { from: 'في حالة', to: 'لو' },
  { from: 'في حال', to: 'لو' },
  { from: 'يتعين على', to: 'لازم على' },
  { from: 'من الضروري', to: 'لازم' },
  { from: 'من الممكن', to: 'ممكن' },
  { from: 'من المتوقع', to: 'متوقع' },
  { from: 'لا يزال', to: 'لسه' },
  { from: 'ما زال', to: 'لسه' },
  { from: 'من ثم', to: 'وبالتالي' },
];

const AR_LETTER = '\\u0621-\\u0652';
const boundary = (term: string) =>
  new RegExp(`(?<![${AR_LETTER}])${escapeRegExp(term)}(?![${AR_LETTER}])`, 'g');

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const SPLIT_CONNECTORS = ['و', 'ف', 'كما', 'حيث', 'بينما', 'إذ', 'ثم', 'الأمر الذي', 'مما', 'لكن'];

/** تقسيم الجمل الطويلة عند الوصلات الآمنة. */
function splitLongSentences(text: string, maxWords = 22): { text: string; splits: number } {
  let splits = 0;
  const sentences = text.split(/(?<=[.!؟?…])\s+|\n+/);
  const out = sentences.map((sentence) => {
    const words = stripMarks(sentence).split(/\s+/).filter(Boolean);
    if (words.length <= maxWords) return sentence;

    const clauses = sentence.split(/،\s*/);
    if (clauses.length < 2) return sentence;

    const chunks: string[][] = [];
    let current: string[] = [];
    let count = 0;
    for (const clause of clauses) {
      const clauseWords = stripMarks(clause).split(/\s+/).filter(Boolean).length;
      if (count + clauseWords > maxWords && current.length > 0) {
        chunks.push(current);
        current = [clause];
        count = clauseWords;
      } else {
        current.push(clause);
        count += clauseWords;
      }
    }
    if (current.length) chunks.push(current);

    if (chunks.length < 2) return sentence;
    splits += chunks.length - 1;

    return chunks
      .map((chunk, index) => {
        let body = chunk.join('، ').trim();
        if (index > 0) {
          const firstWord = stripMarks(body).split(/\s+/)[0] ?? '';
          const startsWithConnector = SPLIT_CONNECTORS.some((c) => firstWord === c);
          if (!startsWithConnector) body = `و${body}`;
        }
        return body.replace(/[،,]\s*$/, '') + (index === chunks.length - 1 ? sentence.match(/[.!؟?…]\s*$/)?.[0] ?? '.' : '.');
      })
      .join(' ');
  });
  return { text: out.join(' '), splits };
}

/**
 * تبسيط قواعدي (بدون أي خدمة خارجية):
 * ١) استبدال العبارات الرسمية المركبة
 * ٢) استبدال المفردات الثقيلة من القاموس
 * ٣) تقسيم الجمل الطويلة
 * ٤) تنظيف المسافات والترقيم
 */
export function simplify(input: string): SimplifyResult {
  const changes = new Map<string, Change>();
  const record = (from: string, to: string, kind: Change['kind'], count = 1) => {
    if (from === to) return;
    const key = `${kind}:${from}:${to}`;
    const existing = changes.get(key);
    if (existing) existing.count += count;
    else changes.set(key, { from, to, count, kind });
  };

  let text = input;

  for (const phrase of [...PHRASES].sort((a, b) => b.from.length - a.from.length)) {
    const re = boundary(phrase.from);
    const matches = text.match(re);
    if (!matches) continue;
    text = text.replace(re, phrase.to);
    record(phrase.from, phrase.to, 'phrase', matches.length);
  }

  const wordMap = new Map<string, string>();
  for (const entry of DICTIONARY) {
    if (!entry.plain) continue;
    if (entry.plain === entry.term) continue;
    wordMap.set(entry.term, entry.plain);
  }

  for (const [term, plain] of [...wordMap.entries()].sort((a, b) => b[0].length - a[0].length)) {
    const re = boundary(term);
    const matches = text.match(re);
    if (!matches) continue;
    text = text.replace(re, plain);
    record(term, plain, 'word', matches.length);
  }

  const { text: splitText, splits } = splitLongSentences(text);
  if (splits > 0) record('جملة طويلة', 'مقسّمة', 'split', splits);
  text = splitText;

  const before = text;
  text = text
    .replace(/\s+([،.!؟])/g, '$1')
    .replace(/،\s*\./g, '.')
    .replace(/\.{2,}/g, '.')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  if (before !== text) record('مسافات وترقيم', 'تنظيف', 'cleanup', 1);

  const changeList = [...changes.values()].sort((a, b) => b.count - a.count);
  return {
    text,
    changes: changeList,
    totalEdits: changeList.reduce((sum, change) => sum + change.count, 0),
  };
}

export type DiffToken = { value: string; type: 'same' | 'added' | 'removed' };

/** فرق على مستوى الكلمة بين النص الأصلي والمبسّط. */
export function diffWords(before: string, after: string): DiffToken[] {
  const a = before.split(/(\s+)/).filter((t) => t !== '');
  const b = after.split(/(\s+)/).filter((t) => t !== '');
  const n = a.length;
  const m = b.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i -= 1) {
    for (let j = m - 1; j >= 0; j -= 1) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const tokens: DiffToken[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (a[i] === b[j]) {
      tokens.push({ value: a[i], type: 'same' });
      i += 1;
      j += 1;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      tokens.push({ value: a[i], type: 'removed' });
      i += 1;
    } else {
      tokens.push({ value: b[j], type: 'added' });
      j += 1;
    }
  }
  while (i < n) {
    tokens.push({ value: a[i], type: 'removed' });
    i += 1;
  }
  while (j < m) {
    tokens.push({ value: b[j], type: 'added' });
    j += 1;
  }
  return tokens;
}

export const PHRASE_COUNT = PHRASES.length;
export const WORD_RULE_COUNT = DICTIONARY.filter((entry) => entry.plain && entry.plain !== entry.term).length;
export { normalizeForMatch };

export type DiffGroup =
  | { type: 'same'; text: string }
  | { type: 'change'; removed: string; added: string };

/** يجمع الفرق في مجموعات: نص ثابت، أو (اتشال ← اتضاف) — أوضح للعرض من كلمة بكلمة. */
export function groupDiff(tokens: DiffToken[]): DiffGroup[] {
  const groups: DiffGroup[] = [];
  let same = '';
  let removed = '';
  let added = '';

  const flushChange = () => {
    if (!removed && !added) return;
    groups.push({
      type: 'change',
      removed: removed.replace(/\s+/g, ' ').trim(),
      added: added.replace(/\s+/g, ' ').trim(),
    });
    removed = '';
    added = '';
  };

  const flushSame = () => {
    if (!same) return;
    groups.push({ type: 'same', text: same });
    same = '';
  };

  for (const token of tokens) {
    if (token.type === 'same') {
      flushChange();
      same += token.value;
    } else {
      flushSame();
      if (token.type === 'removed') removed += token.value;
      else added += token.value;
    }
  }
  flushChange();
  flushSame();
  return groups;
}
