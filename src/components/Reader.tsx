import { useMemo, useState } from 'react';
import { useSpeech } from '../hooks/useSpeech';
import { ar, splitSentences } from '../lib/arabic';
import { IconPause, IconPlay, IconStop, IconVolume } from './Icons';

const WORD = /[\u0621-\u0652\u0670\u0671]/;

type Token = { value: string; wordIndex: number };

function tokenizeSentence(sentence: string): Token[] {
  let wordIndex = -1;
  return sentence.split(/(\s+)/).map((value) => {
    if (WORD.test(value)) {
      wordIndex += 1;
      return { value, wordIndex };
    }
    return { value, wordIndex: -1 };
  });
}

const FONTS: { id: string; label: string; css: string }[] = [
  { id: 'naskh', label: 'نسخ', css: 'var(--font-read)' },
  { id: 'plex', label: 'حديث', css: 'var(--font-ui)' },
  { id: 'kufi', label: 'كوفي', css: 'var(--font-kufi)' },
];

const SKINS: { id: string; label: string }[] = [
  { id: 'paper', label: 'ورقي' },
  { id: 'sepia', label: 'سيبيا' },
  { id: 'dark', label: 'داكن' },
  { id: 'contrast', label: 'تباين عالي' },
];

export function Reader({ text }: { text: string }) {
  const sentences = useMemo(() => splitSentences(text).map((s) => s.text), [text]);
  const speech = useSpeech(sentences);

  const [font, setFont] = useState('naskh');
  const [size, setSize] = useState(22);
  const [lineHeight, setLineHeight] = useState(2.1);
  const [wordSpacing, setWordSpacing] = useState(0.04);
  const [skin, setSkin] = useState('paper');
  const [focus, setFocus] = useState(false);

  const fontCss = FONTS.find((item) => item.id === font)?.css ?? 'var(--font-read)';
  const isPlaying = speech.state.speaking && !speech.state.paused;

  return (
    <div className="stack" style={{ gap: 14 }}>
      <div className="reader-grid">
        <aside className="card controls">
          <div className="control">
            <label>الخط</label>
            <div className="segmented">
              {FONTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={font === item.id}
                  onClick={() => setFont(item.id)}
                  style={{ fontFamily: item.css }}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control">
            <label>
              حجم الخط <b>{ar(size)}</b>
            </label>
            <input
              type="range"
              min={17}
              max={38}
              value={size}
              onChange={(event) => setSize(Number(event.target.value))}
            />
          </div>

          <div className="control">
            <label>
              تباعد السطور <b>{ar(lineHeight.toFixed(1))}</b>
            </label>
            <input
              type="range"
              min={1.5}
              max={3}
              step={0.1}
              value={lineHeight}
              onChange={(event) => setLineHeight(Number(event.target.value))}
            />
          </div>

          <div className="control">
            <label>
              تباعد الكلمات <b>{ar(Math.round(wordSpacing * 100))}٪</b>
            </label>
            <input
              type="range"
              min={0}
              max={0.5}
              step={0.01}
              value={wordSpacing}
              onChange={(event) => setWordSpacing(Number(event.target.value))}
            />
          </div>

          <div className="control">
            <label>الخلفية</label>
            <div className="segmented" style={{ flexWrap: 'wrap' }}>
              {SKINS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={skin === item.id}
                  onClick={() => setSkin(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="control">
            <label>
              وضع التركيز <b>{focus ? 'شغال' : 'مقفول'}</b>
            </label>
            <button className="btn btn-sm" type="button" onClick={() => setFocus((value) => !value)}>
              {focus ? 'اقفل التركيز' : 'شغّل التركيز'}
            </button>
            <p className="tiny muted" style={{ marginBlockStart: 6 }}>
              بيخفّف كل الجمل ما عدا الجملة اللي بتقراها.
            </p>
          </div>
        </aside>

        <div>
          <div
            className="reader-surface"
            data-skin={skin}
            data-focus={focus ? 'on' : 'off'}
            style={{
              fontFamily: fontCss,
              fontSize: `${size}px`,
              lineHeight,
              wordSpacing: `${wordSpacing}em`,
            }}
          >
            <div className="reader-text">
              {sentences.map((sentence, sIndex) => {
                const isActive = speech.state.sentence === sIndex;
                return (
                  <span
                    key={sIndex}
                    className={`s ${isActive ? 'active' : ''}`}
                    onClick={() => speech.speakFrom(sIndex)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') speech.speakFrom(sIndex);
                    }}
                  >
                    {tokenizeSentence(sentence).map((token, tIndex) =>
                      token.wordIndex === -1 ? (
                        <span key={tIndex}>{token.value}</span>
                      ) : (
                        <span
                          key={tIndex}
                          className={`w ${isActive && speech.state.word === token.wordIndex ? 'hl' : ''}`}
                        >
                          {token.value}
                        </span>
                      ),
                    )}{' '}
                  </span>
                );
              })}
            </div>
          </div>

          <p className="tiny muted" style={{ marginBlockStart: 10 }}>
            دوس على أي جملة عشان القراءة تبدأ منها.
          </p>
        </div>
      </div>

      <div className="ttsbar no-print">
        <button
          className="tts-play"
          type="button"
          aria-label={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
          onClick={() => {
            if (isPlaying) speech.pause();
            else if (speech.state.paused) speech.resume();
            else speech.speakFrom(Math.max(0, speech.state.sentence));
          }}
        >
          {isPlaying ? <IconPause /> : <IconPlay />}
        </button>

        <button className="btn-ghost" type="button" aria-label="إيقاف" onClick={speech.stop} style={{ color: 'inherit' }}>
          <IconStop />
        </button>

        <div className="tts-info">
          {speech.state.sentence >= 0
            ? `جملة ${ar(speech.state.sentence + 1)} من ${ar(sentences.length)}`
            : `${ar(sentences.length)} جملة جاهزة للقراءة`}
        </div>

        <div className="spacer" />

        <IconVolume />
        <input
          type="range"
          min={0.6}
          max={1.5}
          step={0.05}
          value={speech.rate}
          aria-label="سرعة القراءة"
          onChange={(event) => speech.setRate(Number(event.target.value))}
        />

        {speech.voices.length > 0 && (
          <select
            className="field"
            style={{ height: 32, maxWidth: 150, background: 'transparent', color: 'inherit', borderColor: 'rgba(255,255,255,0.25)' }}
            value={speech.voiceURI}
            onChange={(event) => speech.setVoiceURI(event.target.value)}
            aria-label="الصوت"
          >
            <option value="">صوت تلقائي</option>
            {speech.voices.map((voice) => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name}
              </option>
            ))}
          </select>
        )}
      </div>

      {speech.supported && speech.arabicVoiceCount === 0 && (
        <div className="notice">
          <span>
            المتصفح ده مش لاقي صوت عربي مثبّت. القراءة الصوتية بالعربي شغالة على Chrome و Edge، أو بعد تثبيت صوت عربي
            في النظام.
          </span>
        </div>
      )}

      {!speech.supported && (
        <div className="notice">
          <span>المتصفح ده مش بيدعم القراءة الصوتية. باقي مميزات القارئ شغالة عادي.</span>
        </div>
      )}
    </div>
  );
}
