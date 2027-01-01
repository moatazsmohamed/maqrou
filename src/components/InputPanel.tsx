import { useRef } from 'react';
import { ar } from '../lib/arabic';
import { SAMPLES } from '../lib/samples';
import { IconDoc, IconWand } from './Icons';

export function InputPanel({
  draft,
  setDraft,
  onAnalyze,
  onFile,
  compact = false,
}: {
  draft: string;
  setDraft: (value: string) => void;
  onAnalyze: () => void;
  onFile: (file: File) => void;
  compact?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const words = draft.trim() ? draft.trim().split(/\s+/).length : 0;

  return (
    <div className="card input-card">
      <div className="input-head">
        <span className="dot" />
        <span className="small muted">الصق النص العربي هنا</span>
        <span className="spacer" />
        <span className="tiny muted">{words ? `${ar(words)} كلمة` : 'لسه فاضي'}</span>
      </div>

      <div className="input-body">
        <textarea
          className="textarea"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="الصق أي نص عربي: خبر، ورقة امتحان، عقد، محاضرة، منشور… و«مقروء» هيقيس صعوبته ويقترح تبسيط."
          spellCheck={false}
          aria-label="النص العربي"
        />

      </div>

      <div className="input-foot">
        <button className="btn btn-primary" type="button" onClick={onAnalyze} disabled={!draft.trim()}>
          <IconWand /> حلّل النص
        </button>
        <button className="btn btn-sm" type="button" onClick={() => fileRef.current?.click()}>
          <IconDoc /> من ملف
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".txt,.md,.markdown,text/plain"
          className="visually-hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) onFile(file);
            event.target.value = '';
          }}
        />
        <div className="spacer" />
        <div className="chips">
          {SAMPLES.map((sample) => (
            <button
              key={sample.id}
              className="chip"
              type="button"
              title={sample.hint}
              onClick={() => setDraft(sample.text)}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {!compact && (
        <div className="input-foot" style={{ borderTop: 'none', justifyContent: 'flex-start' }}>
          <p className="tiny muted">
            التحليل والتبسيط في متصفحك، من غير حساب. القراءة الصوتية اختيارية، والصوت ممكن يستخدم خدمة خارجية.
          </p>
        </div>
      )}
    </div>
  );
}
