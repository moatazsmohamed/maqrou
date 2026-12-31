import { ar, pct } from '../lib/arabic';
import type { Analysis } from '../lib/readability';
import { Heatmap } from './Heatmap';

const SEVERITY_LABEL: Record<string, string> = { high: 'مهم', mid: 'متوسط', low: 'ملاحظة' };

export function Analyzer({ analysis }: { analysis: Analysis }) {
  const metrics = [
    {
      k: 'متوسط طول الجملة',
      v: ar(Math.round(analysis.avgSentenceWords)),
      unit: 'كلمة',
      hint: analysis.avgSentenceWords > 20 ? 'طويل' : 'مريح',
      tone: analysis.avgSentenceWords > 20 ? 'warn' : 'ok',
    },
    {
      k: 'كلمات معقدة',
      v: pct(analysis.complexRatio * 100),
      unit: `${ar(analysis.complexWords)} كلمة`,
      hint: '٤ مقاطع أو أكتر',
      tone: analysis.complexRatio > 0.18 ? 'warn' : 'ok',
    },
    {
      k: 'جمل طويلة',
      v: ar(analysis.longSentences),
      unit: 'جملة',
      hint: 'أطول من ٢٥ كلمة',
      tone: analysis.longSentences > 0 ? 'warn' : 'ok',
    },
    {
      k: 'أسلوب رسمي',
      v: ar(analysis.formalMarkers),
      unit: 'علامة',
      hint: 'حيث، بيد أن، في إطار…',
      tone: analysis.formalPer100 > 2.5 ? 'warn' : 'ok',
    },
    {
      k: 'التشكيل',
      v: pct(analysis.diacriticsRatio * 100),
      unit: 'من الحروف',
      hint: analysis.diacriticsRatio === 0 ? 'بدون تشكيل' : 'تشكيل جزئي/كامل',
      tone: '',
    },
    {
      k: 'وقت القراءة',
      v: ar(analysis.readingMinutes),
      unit: 'دقيقة',
      hint: `${ar(analysis.words)} كلمة · ${ar(analysis.sentences)} جملة`,
      tone: '',
    },
  ];

  return (
    <div className="stack" style={{ gap: 18 }}>
      <section>
        <div className="section-title">أرقام النص</div>
        <div className="metrics">
          {metrics.map((metric) => (
            <div key={metric.k} className={`metric ${metric.tone}`}>
              <div className="k">{metric.k}</div>
              <div className="v">
                {metric.v}
                <small>{metric.unit}</small>
              </div>
              <div className="hint">{metric.hint}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-title">فين الصعوبة بالظبط؟</div>
        <div className="issues">
          {analysis.issues.map((issue) => (
            <div className="issue" key={issue.id}>
              <span className={`tag tag-${issue.severity}`}>{SEVERITY_LABEL[issue.severity]}</span>
              <div>
                <b>{issue.title}</b>
                <div className="muted small">{issue.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-title">خريطة النص</div>
        <Heatmap sentences={analysis.sentenceList} />
      </section>

      {analysis.topHardWords.length > 0 && (
        <section>
          <div className="section-title">أثقل الكلمات</div>
          <div className="wordlist">
            {analysis.topHardWords.map((word) => (
              <span className="word-pill" key={word.bare} title={word.gloss ?? ''}>
                <b>{word.word}</b>
                <span>
                  {ar(word.syllables)} مقاطع
                  {word.count > 1 ? ` · ${ar(word.count)}×` : ''}
                </span>
              </span>
            ))}
          </div>
          <p className="tiny muted" style={{ marginBlockStart: 8 }}>
            دوس على أي كلمة في الخريطة تشوف معناها بالعربي البسيط وتسمعها.
          </p>
        </section>
      )}

      <p className="tiny muted">
        معادلة OSMAN المرجعية: {ar(analysis.osman)} · {ar(analysis.words)} كلمة · {ar(analysis.sentences)} جملة ·{' '}
        {ar(analysis.uniqueWords)} كلمة فريدة · متوسط طول الكلمة {ar(analysis.avgWordLetters.toFixed(1))} حرف.
      </p>
    </div>
  );
}
