import { useEffect, useMemo, useState } from 'react';
import { ar } from './lib/arabic';
import { analyze, PENALTY_CAPS } from './lib/readability';
import { simplify } from './lib/simplify';
import { Analyzer } from './components/Analyzer';
import { InputPanel } from './components/InputPanel';
import { Reader } from './components/Reader';
import { Report } from './components/Report';
import { Simplifier } from './components/Simplifier';
import { Gauge } from './components/Gauge';
import {
  IconBook,
  IconDoc,
  IconGauge,
  IconMoon,
  IconSun,
  IconWand,
} from './components/Icons';

type View = 'analyze' | 'simplify' | 'reader' | 'report';

const TABS: { id: View; label: string; icon: typeof IconGauge }[] = [
  { id: 'analyze', label: 'تحليل', icon: IconGauge },
  { id: 'simplify', label: 'تبسيط', icon: IconWand },
  { id: 'reader', label: 'قراءة', icon: IconBook },
  { id: 'report', label: 'تقرير', icon: IconDoc },
];

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [draft, setDraft] = useState('');
  const [text, setText] = useState('');
  const [sourceLabel, setSourceLabel] = useState('');
  const [view, setView] = useState<View>('analyze');
  const [readerText, setReaderText] = useState('');

  useEffect(() => {
    const stored = window.localStorage.getItem('maqrou-theme');
    if (stored === 'dark' || stored === 'light') setTheme(stored);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('maqrou-theme', theme);
  }, [theme]);

  const analysis = useMemo(() => (text.trim() ? analyze(text) : null), [text]);
  const simplified = useMemo(() => (text.trim() ? simplify(text) : null), [text]);
  const simplifiedScore = useMemo(
    () => (simplified && simplified.text !== text ? analyze(simplified.text).score : undefined),
    [simplified, text],
  );

  const handleAnalyze = () => {
    if (!draft.trim()) return;
    setText(draft);
    setSourceLabel('');
    setView('analyze');
  };

  const handleFile = (file: File) => {
    if (file.size > 400_000) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? '').trim();
      if (content) {
        setDraft(content);
        setText(content);
        setSourceLabel(file.name);
        setView('analyze');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  const reset = () => {
    setText('');
    setDraft('');
    setSourceLabel('');
    setView('analyze');
  };

  const openReader = (value: string) => {
    setReaderText(value);
    setView('reader');
  };

  const tone = !analysis ? '' : analysis.score >= 65 ? 'band-good' : analysis.score >= 50 ? 'band-mid' : 'band-bad';

  return (
    <div className="app">
      <header className="topbar">
        <div className="wrap topbar-inner">
          <div className="brand">
            <div className="brand-mark">
              مقروء<span>.</span>
            </div>
            <div className="brand-tag">قارئ عربي بيقيس ويبسّط</div>
          </div>
          <div className="spacer" />
          <button
            className="btn btn-sm btn-ghost"
            type="button"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label="تبديل الوضع الليلي"
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
          </button>
          {text && (
            <button className="btn btn-sm" type="button" onClick={reset}>
              نص جديد
            </button>
          )}
        </div>
      </header>

      <main className="wrap" style={{ flex: 1 }}>
        {!analysis && (
          <>
            <section className="hero">
              <h1>
                أي نص عربي… يبقى <em>مقروء</em>.
              </h1>
              <p className="lead">
                الصق أي نص عربي، و«مقروء» يقيس صعوبته بمعايير عربية، يوريك فين بالظبط الجملة أو الكلمة اللي بتوقف
                القارئ، ويبسّطه بقواعد عربية — وبعدين يقراه عليك بصوت وهو بيتابع الكلمة.
              </p>
              <div className="hero-badges">
                <span className="badge">
                  <b>بدون تسجيل</b> ولا حساب
                </span>
                <span className="badge">
                  <b>كل الحساب</b> جوه المتصفح
                </span>
                <span className="badge">
                  <b>مصمّم للعربي</b> مش ترجمة لأداة إنجليزية
                </span>
              </div>
            </section>

            <InputPanel
              draft={draft}
              setDraft={setDraft}
              onAnalyze={handleAnalyze}
              onFile={handleFile}
            />
          </>
        )}

        {analysis && (
          <>
            <section className="card score-card">
              <Gauge score={analysis.score} band={analysis.band} />
              <div className="score-meta">
                <h2>{analysis.bandLabel}</h2>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBlockStart: 6 }}>
                  <span className={`band-pill ${tone}`}>{analysis.grade}</span>
                  <span className="badge">
                    <b>{ar(analysis.words)}</b> كلمة
                  </span>
                  <span className="badge">
                    <b>{ar(analysis.sentences)}</b> جملة
                  </span>
                  <span className="badge">قراءة ~{ar(analysis.readingMinutes)} دقيقة</span>
                  {sourceLabel && (
                    <span className="badge" style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {sourceLabel.slice(0, 30)}
                    </span>
                  )}
                </div>
                <div className="score-actions">
                  <button className="btn btn-primary btn-sm" type="button" onClick={() => setView('simplify')}>
                    <IconWand /> بسّط النص
                  </button>
                  <button
                    className="btn btn-sm"
                    type="button"
                    onClick={() => openReader(text)}
                  >
                    <IconBook /> اقرأ بصوت
                  </button>
                  <button className="btn btn-sm btn-ghost" type="button" onClick={() => setView('report')}>
                    <IconDoc /> تقرير للطباعة
                  </button>
                </div>
              </div>

              <div className="breakdown">
                {[
                  { key: 'sentenceLength', label: 'طول الجملة' },
                  { key: 'hardWords', label: 'كلمات معقدة' },
                  { key: 'formalStyle', label: 'أسلوب رسمي' },
                  { key: 'longSentences', label: 'جمل طويلة' },
                ].map((row) => {
                  const value = analysis.penalties[row.key as keyof typeof analysis.penalties];
                  const cap = PENALTY_CAPS[row.key as keyof typeof PENALTY_CAPS];
                  return (
                    <div key={row.key} className="bar-row">
                      <span className="bar-label">{row.label}</span>
                      <span className="bar">
                        <i style={{ width: `${Math.min(100, (value / cap) * 100)}%` }} />
                      </span>
                      <span className="bar-value">−{ar(Math.round(value))}</span>
                    </div>
                  );
                })}
                <p className="tiny muted" style={{ marginBlockStart: 2 }}>
                  الدرجة = ١٠٠ ناقص مجموع العقوبات الأربعة.
                </p>
              </div>
            </section>

            <nav className="tabs" role="tablist" aria-label="أقسام التحليل">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    className="tab"
                    role="tab"
                    aria-selected={view === tab.id}
                    onClick={() => {
                      if (tab.id === 'reader' && !readerText) setReaderText(text);
                      setView(tab.id);
                    }}
                    type="button"
                  >
                    <Icon /> {tab.label}
                  </button>
                );
              })}
            </nav>

            {view === 'analyze' && <Analyzer analysis={analysis} />}
            {view === 'simplify' && <Simplifier text={text} onOpenReader={openReader} />}
            {view === 'reader' && <Reader text={readerText || text} />}
            {view === 'report' && (
              <Report analysis={analysis} title="النص المحلَّل" simplifiedScore={simplifiedScore} />
            )}
          </>
        )}
      </main>

      <footer className="footer">
        <div className="wrap footer-row">
          <span>مقروء · أداة عربية لقابلية القراءة والتبسيط</span>
          <span className="spacer" />
          <span>مؤشر المقروءية مبني على عوامل عربية (طول الجملة، الكلمات المعقدة، الأسلوب الرسمي)</span>
          <span>Syntax Hacks 2026</span>
        </div>
      </footer>

      {analysis && (
        <nav className="bottomnav no-print" aria-label="تنقل سريع">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={view === tab.id}
                onClick={() => {
                  if (tab.id === 'reader' && !readerText) setReaderText(text);
                  setView(tab.id);
                }}
              >
                <Icon />
                {tab.label}
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
