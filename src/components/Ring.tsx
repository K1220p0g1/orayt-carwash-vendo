interface RingProps {
  value: number;
  total: number;
  size?: number;
  title: string;
  caption: string;
  active: boolean;
}

export const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

export default function Ring({ value, total, size = 248, title, caption, active }: RingProps) {
  const stroke = 12;
  const r = size / 2 - stroke - 6;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={`${title} ${fmt(value)}`}>
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#25f4ff" />
            <stop offset="100%" stopColor="#2b66ff" />
          </linearGradient>
        </defs>
        <circle className="ring-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className={active ? 'ring-bar ring-live' : 'ring-bar'}
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <div className="ring-center">
        <span className="ring-caption">{title}</span>
        <span className="ring-time">{fmt(value)}</span>
        <span className="ring-caption">{caption}</span>
      </div>
    </div>
  );
}
