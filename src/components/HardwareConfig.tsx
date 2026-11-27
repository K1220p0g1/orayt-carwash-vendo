import type { Board, Config, Mode, Relay, Transport } from '../types';
import type { Vendo } from '../hooks/useVendo';
import { MODE_LABEL } from '../hooks/useVendo';

const BOARDS: Board[] = ['RPI', 'ESP32', 'ARDUINO'];
const BOARD_NAME: Record<Board, string> = { RPI: 'Raspberry Pi', ESP32: 'ESP32', ARDUINO: 'Arduino bridge' };
const MODES: Mode[] = ['wash', 'soap', 'blower'];

const num = (value: string, fallback: number) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : fallback;
};

export default function HardwareConfig({ v }: { v: Vendo }) {
  const c = v.config;
  const set = (patch: Partial<Config>) => v.updateConfig({ ...c, ...patch });
  const setRelay = (mode: Mode, patch: Partial<Relay>) =>
    set({ relays: c.relays.map((r) => (r.mode === mode ? { ...r, ...patch } : r)) });

  return (
    <div className="stack">
      <section className="card stack-sm">
        <h2>Controller bridge</h2>
        <div className="chips">
          {BOARDS.map((b) => (
            <button key={b} className={`chip ${c.board === b ? 'chip-on' : ''}`} onClick={() => set({ board: b })}>
              {BOARD_NAME[b]}
            </button>
          ))}
        </div>
        <div className="chips">
          {(['WEBSOCKET', 'SERIAL'] as Transport[]).map((t) => (
            <button key={t} className={`chip ${c.transport === t ? 'chip-on' : ''}`} onClick={() => set({ transport: t })}>
              {t === 'WEBSOCKET' ? 'WebSocket' : 'USB serial'}
            </button>
          ))}
        </div>
        {c.transport === 'WEBSOCKET' ? (
          <label className="field">
            <span>WebSocket endpoint</span>
            <input value={c.endpoint} onChange={(e) => set({ endpoint: e.target.value })} inputMode="url" autoCapitalize="none" />
          </label>
        ) : (
          <label className="field">
            <span>Baud rate</span>
            <input value={c.baud} inputMode="numeric" onChange={(e) => set({ baud: num(e.target.value, 115200) })} />
          </label>
        )}
        <label className="field">
          <span>Coin acceptor input pin (GPIO)</span>
          <input value={c.coinPin} inputMode="numeric" onChange={(e) => set({ coinPin: num(e.target.value, 27) })} />
        </label>
      </section>

      <section className="card stack-sm">
        <h2>Relay pin map</h2>
        {MODES.map((m) => {
          const r = c.relays.find((x) => x.mode === m) as Relay;
          return (
            <div key={m} className="relay">
              <div className="row between">
                <span className="strong">{MODE_LABEL[m]}</span>
                <label className="switch">
                  <input type="checkbox" checked={r.activeLow} onChange={(e) => setRelay(m, { activeLow: e.target.checked })} />
                  <span>Active low</span>
                </label>
              </div>
              <div className="row gap">
                <label className="field grow">
                  <span>Label</span>
                  <input value={r.label} onChange={(e) => setRelay(m, { label: e.target.value })} />
                </label>
                <label className="field pin">
                  <span>GPIO</span>
                  <input value={r.pin} inputMode="numeric" onChange={(e) => setRelay(m, { pin: num(e.target.value, r.pin) })} />
                </label>
              </div>
            </div>
          );
        })}
      </section>

      <section className="card stack-sm">
        <h2>Time per coin</h2>
        <p className="muted small">Seconds credited for each ₱{c.coinValue} coin. The effective price per minute updates as you calibrate.</p>
        {MODES.map((m) => (
          <div key={m} className="row between">
            <label className="field grow">
              <span>{MODE_LABEL[m]} (seconds)</span>
              <input
                value={c.rates[m]}
                inputMode="numeric"
                onChange={(e) => set({ rates: { ...c.rates, [m]: num(e.target.value, c.rates[m]) } })}
              />
            </label>
            <span className="price num">₱{((c.coinValue * 60) / c.rates[m]).toFixed(2)}/min</span>
          </div>
        ))}
        <label className="field">
          <span>Coin value (PHP)</span>
          <input value={c.coinValue} inputMode="numeric" onChange={(e) => set({ coinValue: num(e.target.value, 5) })} />
        </label>
      </section>

      <section className="card stack-sm">
        <h2>Bench tools</h2>
        <div className="row gap wrap">
          <button className="btn btn-red" onClick={() => v.triggerFault('Pump jam detected')}>
            Simulate pump jam
          </button>
          <button className="btn btn-red" onClick={() => v.triggerFault('Coin acceptor offline')}>
            Simulate coin fault
          </button>
          <button className="btn btn-ghost" onClick={v.resetConfig}>
            Restore defaults
          </button>
        </div>
      </section>
    </div>
  );
}
