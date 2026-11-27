import { useState } from 'react';
import type { Vendo } from '../hooks/useVendo';
import type { LogLevel } from '../types';

const DAYS = ['Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const HOURLY = [2, 4, 6, 9, 12, 15, 14, 11, 9, 7, 5, 3];
const HOUR_LABELS = ['6a', '8a', '10a', '12p', '2p', '4p'];
type Filter = 'all' | 'hw' | 'alerts';

function WeeklyBars({ data, coinValue }: { data: number[]; coinValue: number }) {
  const max = Math.max(...data, 1);
  const w = 320;
  const h = 150;
  const bw = 28;
  const gap = (w - bw * data.length) / (data.length + 1);
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} className="chart" role="img" aria-label="Weekly coin count">
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line key={g} x1="0" x2={w} y1={h - h * g} y2={h - h * g} className="grid" />
      ))}
      {data.map((d, i) => {
        const bh = (d / max) * (h - 14);
        const x = gap + i * (bw + gap);
        const today = i === data.length - 1;
        return (
          <g key={i}>
            <rect x={x} y={h - bh} width={bw} height={bh} rx="6" className={today ? 'bar-today' : 'bar-past'} />
            <text x={x + bw / 2} y={h - bh - 5} textAnchor="middle" className="chart-val">
              ₱{d * coinValue}
            </text>
            <text x={x + bw / 2} y={h + 15} textAnchor="middle" className="chart-lbl">
              {DAYS[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function HourlyLine({ data }: { data: number[] }) {
  const w = 320;
  const h = 110;
  const max = Math.max(...data);
  const pts = data.map((d, i) => [(i / (data.length - 1)) * (w - 20) + 10, h - (d / max) * (h - 16) - 4] as const);
  const line = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]} ${h} L${pts[0][0]} ${h} Z`;
  return (
    <svg viewBox={`0 0 ${w} ${h + 22}`} className="chart" role="img" aria-label="Average coins per hour">
      <defs>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#25f4ff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#25f4ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill="url(#areaGrad)" />
      <path d={line} className="line" />
      {HOUR_LABELS.map((l, i) => (
        <text key={l} x={10 + (i * 2 * (w - 20)) / (data.length - 1)} y={h + 16} textAnchor="middle" className="chart-lbl">
          {l}
        </text>
      ))}
    </svg>
  );
}

export default function AnalyticsLog({ v }: { v: Vendo }) {
  const [filter, setFilter] = useState<Filter>('all');
  const shown = v.logs.filter((l) => {
    if (filter === 'hw') return l.level === 'hw';
    if (filter === 'alerts') return l.level === 'warn' || l.level === 'error';
    return true;
  });
  const mark: Record<LogLevel, string> = { info: 'info', ok: 'ok', warn: 'warn', error: 'fault', hw: 'gpio' };
  return (
    <div className="stack">
      <section className="card stack-sm">
        <div className="row between">
          <h2>Coins this week</h2>
          <span className="muted small num">{v.weekly.reduce((a, b) => a + b, 0)} coins</span>
        </div>
        <WeeklyBars data={v.weekly} coinValue={v.config.coinValue} />
      </section>
      <section className="card stack-sm">
        <h2>Busiest hours</h2>
        <HourlyLine data={HOURLY} />
      </section>
      <section className="card stack-sm">
        <div className="row between">
          <h2>Event ledger</h2>
          <div className="chips">
            {(['all', 'hw', 'alerts'] as Filter[]).map((f) => (
              <button key={f} className={`chip ${filter === f ? 'chip-on' : ''}`} onClick={() => setFilter(f)}>
                {f === 'hw' ? 'Hardware' : f === 'alerts' ? 'Alerts' : 'All'}
              </button>
            ))}
          </div>
        </div>
        <ul className="log">
          {shown.length === 0 && <li className="muted small">Nothing matches this filter yet.</li>}
          {shown.map((l) => (
            <li key={l.id} className={`log-row lv-${l.level}`}>
              <span className="log-time num">[{l.time}]</span>
              <span className="log-tag">{mark[l.level]}</span>
              <span className="log-text">{l.text}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
