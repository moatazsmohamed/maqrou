import { useState } from 'react';
import { ar } from '../lib/arabic';
import { lookupEntry } from '../lib/dictionary';
import { wordDifficulty } from '../lib/readability';
import type { SentenceInfo } from '../lib/readability';
import { IconVolume } from './Icons';

type Popover = { word: string; gloss: string; syllables: number; x: number; y: number };

const WORD = /[\u0621-\u0652\u0670\u0671]/;

function speakWord(word: string) {
  if (!('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = 'ar-EG';
  utterance.rate = 0.85;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang?.toLowerCase().startsWith('ar'));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

export function Heatmap({ sentences }: { sentences: SentenceInfo[] }) {
  const [pop, setPop] = useState<Popover | null>(null);

  const openPopover = (event: React.MouseEvent<HTMLSpanElement>, raw: string) => {
    const bare = raw.replace(/[\u064B-\u0652\u0640]/g, '');
    const entry = lookupEntry(bare);
    const rect = event.currentTarget.getBoundingClientRect();
    setPop({
      word: bare,
      gloss: entry?.gloss ?? 'الكلمة دي طويلة أو ثقيلة. جرّب تستبدلها بكلمة أقصر.',
      syllables: wordDifficulty(raw) + 2,
      x: Math.min(window.innerWidth - 150, Math.max(150, rect.left + rect.width / 2)),
      y: rect.bottom + 8,
    });
  };

  return (
    <>
      <div className="heatmap">
        {sentences.map((sentence, sIndex) => (
          <span key={`${sentence.start}-${sIndex}`} className={sentence.long ? 'sent long' : 'sent'}>
            {sentence.text.split(/(\s+)/).map((token, tIndex) => {
              if (!WORD.test(token)) return <span key={tIndex}>{token}</span>;
              const difficulty = wordDifficulty(token);
              return (
                <span
                  key={tIndex}
                  className={difficulty === 2 ? 'w veryhard' : difficulty === 1 ? 'w hard' : 'w'}
                  onClick={(event) => openPopover(event, token)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') openPopover(event as unknown as React.MouseEvent<HTMLSpanElement>, token);
                  }}
                >
                  {token}
                </span>
              );
            })}{' '}
          </span>
        ))}
      </div>

      <div className="legend">
        <span>
          <i style={{ background: 'color-mix(in srgb, var(--amber) 45%, transparent)' }} />
          كلمة معقدة
        </span>
        <span>
          <i style={{ background: 'color-mix(in srgb, var(--bad) 40%, transparent)' }} />
          مصطلح ثقيل
        </span>
        <span>
          <i style={{ background: 'color-mix(in srgb, var(--gold) 25%, transparent)' }} />
          جملة أطول من ٢٥ كلمة
        </span>
      </div>

      {pop && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 55 }}
            onClick={() => setPop(null)}
            role="presentation"
          />
          <div className="popover" style={{ left: pop.x, top: pop.y, transform: 'translateX(-50%)' }}>
            <b>{pop.word}</b>
            <div>{pop.gloss}</div>
            <div className="tiny" style={{ opacity: 0.65, marginBlockStart: 4 }}>
              {ar(pop.syllables)} مقاطع تقريبًا
            </div>
            <div className="pop-actions">
              <button type="button" onClick={() => speakWord(pop.word)}>
                <IconVolume /> اسمعها
              </button>
              <button type="button" onClick={() => setPop(null)}>
                تمام
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
