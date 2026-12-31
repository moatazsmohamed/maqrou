import { ar } from '../lib/arabic';
import type { Band } from '../lib/readability';

const COLORS: Record<Band, string> = {
  'very-easy': 'var(--good)',
  easy: 'var(--good)',
  medium: 'var(--mid)',
  hard: 'var(--bad)',
  'very-hard': 'var(--bad)',
};

const CENTER = { x: 100, y: 108 };
const RADIUS = 80;

function pointAt(fraction: number) {
  const angle = Math.PI - Math.PI * fraction;
  return {
    x: CENTER.x + RADIUS * Math.cos(angle),
    y: CENTER.y - RADIUS * Math.sin(angle),
  };
}

export function Gauge({ score, band }: { score: number; band: Band }) {
  const fraction = Math.max(0, Math.min(1, score / 100));
  const end = pointAt(fraction);
  const color = COLORS[band];

  const ticks = Array.from({ length: 11 }, (_, i) => {
    const p = pointAt(i / 10);
    const inner = {
      x: CENTER.x + (RADIUS - 12) * Math.cos(Math.PI - Math.PI * (i / 10)),
      y: CENTER.y - (RADIUS - 12) * Math.sin(Math.PI - Math.PI * (i / 10)),
    };
    return { p, inner, key: i };
  });

  return (
    <div className="gauge" role="img" aria-label={`درجة المقروءية ${score} من 100`}>
      <svg viewBox="0 0 200 124">
        <path
          d={`M${CENTER.x - RADIUS} ${CENTER.y} A${RADIUS} ${RADIUS} 0 0 1 ${CENTER.x + RADIUS} ${CENTER.y}`}
          fill="none"
          stroke="var(--line-2)"
          strokeWidth="12"
          strokeLinecap="round"
          opacity="0.55"
        />
        {fraction > 0.005 && (
          <path
            d={`M${CENTER.x - RADIUS} ${CENTER.y} A${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
          />
        )}
        {ticks.map((tick) => (
          <line
            key={tick.key}
            x1={tick.p.x}
            y1={tick.p.y}
            x2={tick.inner.x}
            y2={tick.inner.y}
            stroke="var(--paper)"
            strokeWidth="1.4"
            opacity="0.85"
          />
        ))}
      </svg>
      <div className="gauge-score">
        {ar(score)}
        <small>من ١٠٠</small>
      </div>
    </div>
  );
}
