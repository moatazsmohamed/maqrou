import { ar, pct } from '../lib/arabic';
import type { Analysis } from '../lib/readability';
import { IconPrint } from './Icons';

export function Report({
  analysis,
  title,
  simplifiedScore,
}: {
  analysis: Analysis;
  title: string;
  simplifiedScore?: number;
}) {
  const today = new Date().toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const rows: { k: string; v: string }[] = [
    { k: 'درجة المقروءية (من ١٠٠)', v: ar(analysis.score) },
    { k: 'المستوى', v: analysis.bandLabel },
    { k: 'المرحلة المناسبة', v: analysis.grade },
    { k: 'عدد الكلمات', v: ar(analysis.words) },
    { k: 'عدد الجمل', v: ar(analysis.sentences) },
    { k: 'متوسط طول الجملة', v: `${ar(Math.round(analysis.avgSentenceWords))} كلمة` },
    { k: 'كلمات معقدة (٤ مقاطع أو أكتر)', v: `${ar(analysis.complexWords)} (${pct(analysis.complexRatio * 100)})` },
    { k: 'جمل أطول من ٢٥ كلمة', v: ar(analysis.longSentences) },
    { k: 'علامات الأسلوب الرسمي', v: ar(analysis.formalMarkers) },
    { k: 'نسبة التشكيل', v: pct(analysis.diacriticsRatio * 100) },
    { k: 'مؤشر OSMAN المرجعي', v: ar(analysis.osman) },
    { k: 'وقت القراءة التقديري', v: `${ar(analysis.readingMinutes)} دقيقة` },
  ];

  if (typeof simplifiedScore === 'number') {
    rows.push({
      k: 'الدرجة بعد التبسيط',
      v: `${ar(simplifiedScore)} (+${ar(Math.max(0, simplifiedScore - analysis.score))})`,
    });
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      <div className="row no-print" style={{ gap: 8 }}>
        <button className="btn btn-sm" type="button" onClick={() => window.print()}>
          <IconPrint /> اطبع أو احفظ PDF
        </button>
        <span className="tiny muted">التقرير مقاس A4، وبيطلع من المتصفح مباشرة.</span>
      </div>

      <div className="sheet">
        <div className="sheet-head">
          <div>
            <div className="tiny muted">تقرير قابلية قراءة</div>
            <div className="sheet-title">{title}</div>
          </div>
          <div style={{ textAlign: 'end' }}>
            <div style={{ fontSize: '2.4rem', fontWeight: 700, lineHeight: 1 }}>{ar(analysis.score)}</div>
            <div className="tiny muted">من ١٠٠ · {analysis.bandLabel}</div>
          </div>
        </div>

        <table className="sheet-table">
          <tbody>
            {rows.map((row) => (
              <tr key={row.k}>
                <th>{row.k}</th>
                <td>{row.v}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="section-title">أهم الملاحظات</div>
        <ul className="issues" style={{ listStyle: 'none', padding: 0 }}>
          {analysis.issues.slice(0, 4).map((issue) => (
            <li key={issue.id} style={{ fontSize: '0.88rem' }}>
              • <b>{issue.title}</b> — {issue.detail}
            </li>
          ))}
        </ul>

        <div className="verdict">
          <b>الحكم:</b> النص مناسب لـ{analysis.grade}.{' '}
          {analysis.score >= 65
            ? 'النص مقروء لمعظم القراء، ولو هتستخدمه مع طلاب أصغر ممكن تقصّر الجمل الطويلة بس.'
            : 'الأفضل تقصير الجمل فوق ٢٠ كلمة، وتستبدل المصطلحات الرسمية بمرادفات أبسط، قبل ما يتعرض على القارئ المستهدف.'}
          {typeof simplifiedScore === 'number' && simplifiedScore > analysis.score
            ? ` بعد التبسيط القواعدي وصلت الدرجة لـ${ar(simplifiedScore)}.`
            : ''}
        </div>

        <div className="sheet-foot">
          <span>مقروء · قياس وتبسيط قابلية القراءة للنصوص العربية</span>
          <span>{today}</span>
        </div>
      </div>
    </div>
  );
}
