import { useState } from 'react';
import { ar } from '../lib/arabic';
import { SAMPLES } from '../lib/samples';
import { IconLink, IconWand } from './Icons';

export function InputPanel({
  draft,
  setDraft,
  onAnalyze,
  onFetchUrl,
  loadingUrl,
  urlError,
  compact = false,
}: {
  draft: string;
  setDraft: (value: string) => void;
  onAnalyze: () => void;
  onFetchUrl: (url: string) => void;
  loadingUrl: boolean;
  urlError: string;
  compact?: boolean;
}) {
  const [url, setUrl] = useState('');
  const [showUrl, setShowUrl] = useState(false);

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

        {showUrl && (
          <form
            className="link-form"
            onSubmit={(event) => {
              event.preventDefault();
              onFetchUrl(url);
            }}
          >
            <input
              className="field"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://example.com/article"
              inputMode="url"
              dir="ltr"
              aria-label="لينك المقال"
            />
            <button className="btn btn-sm" type="submit" disabled={loadingUrl || !url.trim()}>
              {loadingUrl ? <span className="sr-loading" /> : <IconLink />}
              هات النص
            </button>
          </form>
        )}

        {urlError && (
          <p className="tiny" style={{ color: 'var(--bad)', marginBlockStart: 8 }}>
            {urlError}
          </p>
        )}
      </div>

      <div className="input-foot">
        <button className="btn btn-primary" type="button" onClick={onAnalyze} disabled={!draft.trim()}>
          <IconWand /> حلّل النص
        </button>
        <button
          className="btn btn-sm"
          type="button"
          onClick={() => setShowUrl((value) => !value)}
          aria-pressed={showUrl}
        >
          <IconLink /> من لينك
        </button>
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
            كل الحساب بيحصل في متصفحك — مفيش نص بيتبعت لأي سيرفر، ومفيش تسجيل ولا حساب.
          </p>
        </div>
      )}
    </div>
  );
}
