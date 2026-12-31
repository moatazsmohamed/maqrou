import { describe, expect, it } from 'vitest';
import {
  estimateSyllables,
  extractWords,
  normalizeForMatch,
  splitSentences,
} from './arabic';
import { analyze, bandOf, scoreFromMetrics } from './readability';
import { simplify } from './simplify';
import { SAMPLES } from './samples';

const legal = SAMPLES.find((sample) => sample.id === 'legal')!.text;
const news = SAMPLES.find((sample) => sample.id === 'news')!.text;
const school = SAMPLES.find((sample) => sample.id === 'school')!.text;
const social = SAMPLES.find((sample) => sample.id === 'social')!.text;

describe('arabic helpers', () => {
  it('normalizes alef, hamza and taa marbuta for matching', () => {
    expect(normalizeForMatch('أحمد')).toBe('احمد');
    expect(normalizeForMatch('إدارة')).toBe('اداره');
    expect(normalizeForMatch('مدرسة')).toBe('مدرسه');
    expect(normalizeForMatch('مُستشفى')).toBe('مستشفي');
  });

  it('counts words without punctuation', () => {
    expect(extractWords('الخلية وحدة بناء، في الكائن الحي.')).toHaveLength(6);
  });

  it('splits sentences on Arabic and latin stops', () => {
    expect(splitSentences('أولاً. ثانياً؟ ثالثاً!')).toHaveLength(3);
    expect(splitSentences('جملة واحدة بدون نقطة')).toHaveLength(1);
  });

  it('estimates syllables in a sane range', () => {
    expect(estimateSyllables('في')).toBeGreaterThanOrEqual(1);
    expect(estimateSyllables('الكتاب')).toBe(3);
    expect(estimateSyllables('استقلالية')).toBeGreaterThanOrEqual(4);
    expect(estimateSyllables('')).toBe(0);
  });
});

describe('readability scoring', () => {
  it('orders the four samples from hardest to easiest', () => {
    const scores = [legal, news, school, social].map((text) => analyze(text).score);
    expect(scores[0]).toBeLessThan(scores[1]);
    expect(scores[1]).toBeLessThan(scores[2]);
    expect(scores[2]).toBeLessThanOrEqual(scores[3]);
  });

  it('keeps every score inside 0..100', () => {
    for (const text of [legal, news, school, social, 'كلمة']) {
      const score = analyze(text).score;
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  it('penalizes long sentences and complex words', () => {
    const simple = scoreFromMetrics({
      avgSentenceWords: 10,
      complexRatio: 0.05,
      hardRatio: 0.05,
      formalPer100: 0,
      longSentenceRatio: 0,
    });
    const heavy = scoreFromMetrics({
      avgSentenceWords: 34,
      complexRatio: 0.35,
      hardRatio: 0.4,
      formalPer100: 9,
      longSentenceRatio: 0.8,
    });
    expect(simple).toBeGreaterThan(heavy);
    expect(heavy).toBeGreaterThanOrEqual(0);
  });

  it('maps scores to bands', () => {
    expect(bandOf(95)).toBe('very-easy');
    expect(bandOf(70)).toBe('easy');
    expect(bandOf(55)).toBe('medium');
    expect(bandOf(40)).toBe('hard');
    expect(bandOf(10)).toBe('very-hard');
  });

  it('reports concrete metrics for the legal sample', () => {
    const result = analyze(legal);
    expect(result.words).toBeGreaterThan(90);
    expect(result.sentences).toBeGreaterThan(2);
    expect(result.formalMarkers).toBeGreaterThan(5);
    expect(result.issues.length).toBeGreaterThan(0);
  });
});

describe('simplification', () => {
  it('replaces formal connectors with plain Arabic', () => {
    const result = simplify('بيد أن اللائحة أجازت ذلك، حيث أن الأمر واضح.');
    expect(result.text).toContain('لكن');
    expect(result.text).toContain('لأن');
    expect(result.text).not.toContain('بيد أن');
  });

  it('does not lose content words', () => {
    const result = simplify('قامت الجهة المختصة باستكمال الإجراءات.');
    expect(result.text).toContain('الجهة');
    expect(result.text).toContain('الإجراءات');
  });

  it('improves or keeps the score on the legal sample', () => {
    const result = simplify(legal);
    expect(result.totalEdits).toBeGreaterThan(5);
    expect(analyze(result.text).score).toBeGreaterThanOrEqual(analyze(legal).score);
  });

  it('is idempotent enough: simplifying twice does not break the text', () => {
    const once = simplify(legal).text;
    const twice = simplify(once).text;
    expect(twice.length).toBeGreaterThan(once.length * 0.7);
    expect(twice).not.toMatch(/\s{3,}/);
  });
});
