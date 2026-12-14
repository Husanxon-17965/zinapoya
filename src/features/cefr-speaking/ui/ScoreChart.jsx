// Score by week (spec S16): one line, a dashed goal line (name + number at its end), hairline grid,
// crosshair + tooltip on hover/keyboard, and a table view. Built to the dataviz rules: 2px line, end dot
// r=4 with a 2px surface ring, text in text inks; line colour validated per mode (#12AE9D dark /
// #0D9488 light, both ≥ 3:1 on the card).
import { useEffect, useId, useRef, useState } from 'react';
import { useT } from '../../../i18n/index.js';

const H = 180;
const PAD = { l: 34, r: 64, t: 14, b: 26 };

export default function ScoreChart({ points, goal, goalLabel }) {
  const t = useT();
  const id = useId();
  const svgRef = useRef(null);
  const [hover, setHover] = useState(null);
  const [table, setTable] = useState(false);
  const boxRef = useRef(null);
  // Drawn at its real width, so the labels keep their size on a phone.
  const [W, setW] = useState(560);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [table]);

  const values = points.map((p) => p.value);
  const lo = Math.max(0, Math.floor((Math.min(...values, goal) - 6) / 5) * 5);
  const hi = Math.min(75, Math.ceil((Math.max(...values, goal) + 6) / 5) * 5);
  const x = (i) => (points.length === 1 ? (PAD.l + W - PAD.r) / 2 : PAD.l + (i * (W - PAD.l - PAD.r)) / (points.length - 1));
  const y = (v) => PAD.t + ((hi - v) * (H - PAD.t - PAD.b)) / (hi - lo || 1);
  const ticks = [lo, Math.round((lo + hi) / 2), hi];
  const fmt = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  // Month labels under the first week of each month.
  const months = points.map((p, i) => ({ i, m: p.week.slice(0, 7) })).filter((p, k, arr) => k === 0 || p.m !== arr[k - 1].m);
  const last = points.length - 1;

  function pick(clientX) {
    const r = svgRef.current.getBoundingClientRect();
    const px = ((clientX - r.left) / r.width) * W;
    let best = 0;
    points.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    });
    setHover(best);
  }
  function onKey(e) {
    if (e.key === 'ArrowLeft') setHover((h) => Math.max(0, (h ?? last) - 1));
    else if (e.key === 'ArrowRight') setHover((h) => Math.min(last, (h ?? -1) + 1));
    else if (e.key === 'Escape') setHover(null);
    else return;
    e.preventDefault();
  }

  const h = hover != null ? points[hover] : null;
  const summary = t('Score by week, from {a} to {b}. Goal {g}.', { a: points[0].value, b: points[last].value, g: goal });

  return (
    <div className="zs-chart">
      <div className="zs-chart__top">
        <span className="zs-muted">{t('Score by week')}</span>
        <button type="button" className="zs-chart__toggle" aria-pressed={table} onClick={() => setTable((v) => !v)}>
          {table ? t('Show as chart') : t('Show as table')}
        </button>
      </div>
      {table ? (
        <table className="zs-chart__table">
          <caption className="zs-sr">{summary}</caption>
          <thead>
            <tr>
              <th scope="col">{t('Week of')}</th>
              <th scope="col">{t('Score')}</th>
              <th scope="col">{t('Answers')}</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p) => (
              <tr key={p.week}>
                <td>{fmt(p.week)}</td>
                <td>{p.value}</td>
                <td>{p.n}</td>
              </tr>
            ))}
            <tr>
              <td>{goalLabel}</td>
              <td>{goal}</td>
              <td />
            </tr>
          </tbody>
        </table>
      ) : (
        <div className="zs-chart__plot" ref={boxRef}>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label={summary}
            aria-describedby={h ? `${id}-tip` : undefined}
            tabIndex={0}
            onPointerMove={(e) => pick(e.clientX)}
            onPointerLeave={() => setHover(null)}
            onKeyDown={onKey}
            onBlur={() => setHover(null)}
          >
            {ticks.map((v) => (
              <g key={v}>
                <line className="zs-chart__grid" x1={PAD.l} x2={W - PAD.r} y1={y(v)} y2={y(v)} />
                <text className="zs-chart__axis" x={PAD.l - 8} y={y(v) + 4} textAnchor="end">
                  {v}
                </text>
              </g>
            ))}
            <line className="zs-chart__goal" x1={PAD.l} x2={W - PAD.r} y1={y(goal)} y2={y(goal)} />
            <text className="zs-chart__goaltext" x={W - PAD.r + 6} y={y(goal) + 4}>
              {goalLabel} · {goal}
            </text>
            {months.map(({ i, m }) => (
              <text key={m} className="zs-chart__axis" x={x(i)} y={H - 6} textAnchor={i === 0 ? 'start' : 'middle'}>
                {new Date(`${m}-15T12:00:00`).toLocaleDateString(undefined, { month: 'short' })}
              </text>
            ))}
            {h && <line className="zs-chart__cross" x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} />}
            {points.length > 1 && <polyline className="zs-chart__line" points={points.map((p, i) => `${x(i)},${y(p.value)}`).join(' ')} />}
            <circle className="zs-chart__dot" cx={x(last)} cy={y(points[last].value)} r="4" />
            {h && hover !== last && <circle className="zs-chart__dot" cx={x(hover)} cy={y(h.value)} r="4" />}
          </svg>
          {h && (
            <div id={`${id}-tip`} className="zs-chart__tip" role="status" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.value) / H) * 100}%` }}>
              <strong>{h.value}</strong>
              <span>
                {t('Week of {d}', { d: fmt(h.week) })} · {h.n === 1 ? t('1 answer') : t('{n} answers', { n: h.n })}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
