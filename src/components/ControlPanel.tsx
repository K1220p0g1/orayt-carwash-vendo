import type { Mode } from '../types';
import type { Vendo } from '../hooks/useVendo';
import { MODE_LABEL } from '../hooks/useVendo';
import Ring, { fmt } from './Ring';

const MODES: Mode[] = ['wash', 'soap', 'blower'];

export default function ControlPanel({ v }: { v: Vendo }) {
  const running = v.status === 'in_use';
  const remaining = v.credit[v.mode];
  const caption = v.fault ? 'Fault' : running ? 'Relay on' : remaining > 0 ? 'Relay off, paused' : 'Insert coin';
  return (
    <div className="stack">
      <section className="card center-col">
        <Ring size={260} value={remaining} total={v.bought[v.mode]} active={running} title={MODE_LABEL[v.mode]} caption={caption} />
        <div className="row gap">
          <button className={`btn ${running ? 'btn-amber' : 'btn-green'}`} onClick={v.togglePause} disabled={!!v.fault}>
            {running ? 'Pause' : 'Resume'}
          </button>
          <button className="btn btn-ghost" onClick={v.insertCoin}>
            Insert ₱{v.config.coinValue}
          </button>
          <button className="btn btn-ghost" onClick={v.endSession}>
            End session
          </button>
        </div>
      </section>

      <section className="card stack-sm">
        <h2>Service mode</h2>
        <p className="muted small">Only one relay runs at a time. Coins add time to the selected service.</p>
        <div className="modes">
          {MODES.map((m) => {
            const selected = v.mode === m;
            return (
              <button key={m} className={`mode ${selected ? 'mode-on' : ''}`} onClick={() => v.selectMode(m)} aria-pressed={selected}>
                <span className="strong">{MODE_LABEL[m]}</span>
                <span className="num mode-time">{fmt(v.credit[m])}</span>
                <span className="muted small">
                  ₱{v.config.coinValue} = {v.config.rates[m] / 60} min
                </span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
