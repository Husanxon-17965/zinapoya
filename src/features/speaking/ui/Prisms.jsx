// The slow floating shapes behind every Speaking page (guide 7.3, 11 "Prism drift").
// 2–3 soft prisms near the edges, behind the content, never behind small text. Each drifts ±40 px
// and turns ±20° over 18–34 s. They stop for "reduce motion" (tokens.css) and are hidden from
// screen readers. Wrap the page content in `position: relative; z-index: 1` (see .sp-stage).
import { useId } from 'react';
import './prisms.css';

const SHAPES = {
  // Regular polygons in a 100×100 box (polygon tool: 5, 3 and 6 points).
  pentagon: '50,4 96,38 78,94 22,94 4,38',
  triangle: '50,6 96,90 4,90',
  hexagon: '27,6 73,6 96,50 73,94 27,94 4,50',
};

// Fills: mostly green, some amber → coral, some rose (guide 7.3).
const GRADS = {
  green: ['var(--sp-green)', 'var(--sp-green-600)'],
  warm: ['var(--sp-amber)', 'var(--sp-coral)'],
  rose: ['var(--sp-rose)', 'var(--sp-peach)'],
};

// Ready-made sets. x / y in % of the page area, size in px, dur in s, delay in s (negative = already moving).
export const PRISM_SETS = {
  hub: [
    { shape: 'pentagon', grad: 'green', x: 88, y: 4, size: 240, rot: 12, dur: 30, delay: -6 },
    { shape: 'triangle', grad: 'warm', x: -4, y: 38, size: 150, rot: -8, dur: 24, delay: -12 },
    { shape: 'hexagon', grad: 'rose', x: 94, y: 70, size: 170, rot: 20, dur: 34, delay: -3 },
  ],
  exam: [
    { shape: 'triangle', grad: 'warm', x: 6, y: 14, size: 170, rot: -14, dur: 26, delay: -4 },
    { shape: 'hexagon', grad: 'rose', x: 92, y: 6, size: 110, rot: 10, dur: 22, delay: -9 },
    { shape: 'pentagon', grad: 'warm', x: 90, y: 72, size: 200, rot: 6, dur: 32, delay: -15 },
  ],
  result: [
    { shape: 'triangle', grad: 'warm', x: 2, y: 4, size: 160, rot: -6, dur: 28, delay: -2 },
    { shape: 'pentagon', grad: 'rose', x: 92, y: 14, size: 220, rot: 18, dur: 34, delay: -11 },
    { shape: 'hexagon', grad: 'green', x: 96, y: 66, size: 140, rot: -12, dur: 20, delay: -7 },
  ],
  quiet: [
    { shape: 'pentagon', grad: 'green', x: 92, y: 8, size: 200, rot: 10, dur: 30, delay: -8 },
    { shape: 'hexagon', grad: 'rose', x: -3, y: 62, size: 130, rot: -16, dur: 26, delay: -2 },
  ],
};

export default function Prisms({ set = 'hub', items }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const list = items || PRISM_SETS[set] || PRISM_SETS.hub;
  return (
    <div className="sp-prisms" aria-hidden="true">
      {list.map((p, i) => {
        const [a, b] = GRADS[p.grad] || GRADS.green;
        const gid = `spg${uid}${i}`;
        return (
          <svg
            key={i}
            className="sp-prism"
            viewBox="0 0 100 100"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size,
              '--rot': `${p.rot || 0}deg`,
              '--dur': `${p.dur || 26}s`,
              '--delay': `${p.delay || 0}s`,
            }}
          >
            <defs>
              <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" style={{ stopColor: a }} />
                <stop offset="100%" style={{ stopColor: b }} />
              </linearGradient>
            </defs>
            <polygon points={SHAPES[p.shape] || SHAPES.pentagon} fill={`url(#${gid})`} />
          </svg>
        );
      })}
    </div>
  );
}
