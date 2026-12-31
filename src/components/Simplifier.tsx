import { useMemo, useState } from 'react';
import { ar } from '../lib/arabic';
import { analyze } from '../lib/readability';
import { diffWords, simplify } from '../lib/simplify';
import { IconBook, IconCheck, IconCopy, IconDownload, IconWand } from './Icons';

const KIND_LABEL: Record<string, string> = {
  phrase: 'عبارة رسمية',
  word: 'كلمة ثقيلة',
  split: 'تقسيم جملة',
  cleanup: 'تنظيف',
};

export function Simplifier({
  text,
  onOpenReader,
}: {
  text: string;
  onOpenReader: (value: string) => void;
}) {
  const result = useMemo(() => simplify(text), [text]);
  const before = useMemo(() => analyze(text), [text]);
  const after = useMemo(() => analyze(result.text), [result.text]);
  const [showDiff, setShowDiff] = useState(false);
  const [copied, setCopied] = useState(false);

  const delta = after.score - before.score;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const download = () => {
    const blob = new Blob([result.text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'maqrou-simplified.txt';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const diff = useMemo(() => (showDiff ? diffWords(text, result.text) : []), [showDiff, text, result.text]);

  return (
    <div className="stack" style={{ gap: 16 }}>
      <div className="card card-pad">
        <div className="row" style={{ gap: 12, flexWrap: 'wrap' }}>
          <div>
            <div className="small muted">الدرجة بعد التبسيط</div>
            <div style={{ fontSize: '1.9rem', fontWeight: 700, lineHeight: 1.2 }}>
              {ar(after.score)}
              <span className="muted" style={{ fontSize: '1rem', fontWeight: 400 }}>
                {' '}
                / ١٠٠
              </span>
            </div>
          </div>
          <div className={`delta ${delta > 0 ? '' : 'flat'}`} style={{ fontSize: '1rem' }}>
            {delta > 0 ? `+${ar(delta)} نقطة` : delta === 0 ? 'زي ما هو' : `${ar(delta)} نقطة`}
          </div>
          <div className="spacer" />
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <button className="btn btn-sm" type="button" onClick={copy}>
              {copied ? <IconCheck /> : <IconCopy />}
              {copied ? 'اتنسخ' : 'انسخ'}
            </button>
            <button className="btn btn-sm" type="button" onClick={download}>
              <IconDownload /> نزّل
            </button>
            <button className="btn btn-sm btn-primary" type="button" onClick={() => onOpenReader(result.text)}>
              <IconBook /> اقرأ المبسّط
            </button>
          </div>
        </div>
        <p className="small muted" style={{ marginBlockStart: 10 }}>
          اتعمل {ar(result.totalEdits)} تعديل بقواعد عربية ثابتة (بدون أي خدمة خارجية): {ar(result.changes.filter((c) => c.kind === 'phrase').length)}{' '}
          عبارة، {ar(result.changes.filter((c) => c.kind === 'word').length)} كلمة، وتقسيم الجمل الطويلة.
        </p>
      </div>

      <div className="row" style={{ gap: 8 }}>
        <button
          className={`chip ${showDiff ? '' : 'is-on'}`}
          type="button"
          aria-pressed={!showDiff}
          onClick={() => setShowDiff(false)}
        >
          جنب بعض
        </button>
        <button className="chip" type="button" aria-pressed={showDiff} onClick={() => setShowDiff(true)}>
          وريني الفرق
        </button>
      </div>

      {!showDiff ? (
        <div className="compare">
          <div className="pane">
            <div className="pane-head">
              <IconWand /> النص الأصلي · {ar(before.score)}/١٠٠
            </div>
            <div className="pane-body">{text}</div>
          </div>
          <div className="pane">
            <div className="pane-head">
              <IconWand /> المبسّط · {ar(after.score)}/١٠٠
            </div>
            <div className="pane-body simplified">{result.text}</div>
          </div>
        </div>
      ) : (
        <div className="pane">
          <div className="pane-head">الأخضر اتضاف · الأحمر اتشال</div>
          <div className="pane-body">
            {diff.map((token, index) =>
              token.type === 'same' ? (
                <span key={index}>{token.value}</span>
              ) : token.type === 'added' ? (
                <ins className="d" key={index}>
                  {token.value}
                </ins>
              ) : (
                <del className="d" key={index}>
                  {token.value}
                </del>
              ),
            )}
          </div>
        </div>
      )}

      <section>
        <div className="section-title">التعديلات</div>
        <ul className="changes">
          {result.changes.map((change) => (
            <li className="change" key={`${change.from}-${change.to}`}>
              <span className="tiny muted nowrap">{KIND_LABEL[change.kind]}</span>
              <s>{change.from}</s>
              <span className="muted">←</span>
              <b>{change.to}</b>
              <span className="n">×{ar(change.count)}</span>
            </li>
          ))}
          {result.changes.length === 0 && (
            <li className="change">
              <span>النص مبسّط بالفعل — مفيش قاعدة انطبقت عليه.</span>
            </li>
          )}
        </ul>
      </section>
    </div>
  );
}
