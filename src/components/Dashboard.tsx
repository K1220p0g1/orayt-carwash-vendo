import type { Status } from '../types';
import type { Vendo } from '../hooks/useVendo';
import { MODE_LABEL } from '../hooks/useVendo';
import Ring, { fmt } from './Ring';

export const STATUS_TEXT: Record<Status, string> = {
  online: 'Online, ready',
  idle: 'Idle, waiting for coin',
  in_use: 'In use',
  out_of_order: 'Out of order'
};

function Level({ name, pct, onRefill }: { name: string; pct: number; onRefill: () => void }) {
  const tone = pct < 10 ? 'red' : pct < 25 ? 'amber' : 'cyan';
  const note = pct < 10 ? 'Critical. Refill now' : pct < 25 ? 'Running low' : 'Healthy';
  return (
    <div className="level">
      <div className="row between">
        <span className="strong">{name}</span>
        <span className={`tone-${tone} strong num`}>{pct.toFixed(0)}%</span>
      </div>
      <div className="bar">
        <div className={`bar-fill fill-${tone}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="row between">
        <span className="muted small">{note}</span>
        <button className="link" onClick={onRefill}>
          Mark refilled
        </button>
      </div>
    </div>
  );
}

export default function Dashboard({ v }: { v: Vendo }) {
  const remaining = v.credit[v.mode];
  const total = v.bought[v.mode];
  const sessionCredit = v.credit.wash + v.credit.soap + v.credit.blower;
  return (
    <div className="stack">
      <section className={`hero hero-${v.status}`}>
        <div className="hero-head">
          <span className={`badge badge-${v.status}`}>
            <i className="dot" />
            {STATUS_TEXT[v.status]}
          </span>
          <span className="muted small">Bay 1 · 5 PHP coin slot</span>
        </div>
        {v.fault ? (
          <div className="fault">
            <strong>{v.fault}</strong>
            <span>The machine rejects coins until an operator clears this fault.</span>
            <button className="btn btn-red" onClick={v.clearFault}>
              Clear fault
            </button>
          </div>
        ) : (
          <div className="hero-body">
            <Ring
              size={200}
              value={remaining}
              total={total}
              active={v.status === 'in_use'}
              title={MODE_LABEL[v.mode]}
              caption={v.status === 'in_use' ? 'Running' : remaining > 0 ? 'Paused' : 'No credit'}
            />
            <div className="hero-side">
              <span className="muted small">Credit left in session</span>
              <span className="big num">{fmt(sessionCredit)}</span>
              <button className="btn btn-cyan" onClick={v.insertCoin}>
                Simulate ₱{v.config.coinValue} coin
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="grid3">
        <div className="card">
          <span className="muted small">Gross revenue</span>
          <span className="stat num">₱{v.revenue.toLocaleString()}</span>
          <span className="tone-green small">+₱{v.todayCoins * v.config.coinValue} today</span>
        </div>
        <div className="card">
          <span className="muted small">Lifetime coins</span>
          <span className="stat num">{v.lifetimeCoins.toLocaleString()}</span>
          <span className="muted small">₱{v.config.coinValue} each</span>
        </div>
        <div className="card">
          <span className="muted small">This session</span>
          <span className="stat num">{v.sessionCoins}</span>
          <span className="muted small">₱{v.sessionCoins * v.config.coinValue} collected</span>
        </div>
      </section>

      <section className="card stack-sm">
        <h2>Tank levels</h2>
        <Level name="Water supply" pct={v.water} onRefill={() => v.refill('water')} />
        <Level name="Car soap and shampoo" pct={v.soap} onRefill={() => v.refill('soap')} />
      </section>
    </div>
  );
}
