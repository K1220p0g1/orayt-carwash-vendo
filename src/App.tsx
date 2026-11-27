import { useState } from 'react';
import type { ReactElement } from 'react';
import { useVendo } from './hooks/useVendo';
import Dashboard, { STATUS_TEXT } from './components/Dashboard';
import ControlPanel from './components/ControlPanel';
import AnalyticsLog from './components/AnalyticsLog';
import HardwareConfig from './components/HardwareConfig';

type Tab = 'dashboard' | 'control' | 'logs' | 'config';

const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Monitor', icon: 'M3 12h4l3-8 4 16 3-8h4' },
  { id: 'control', label: 'Control', icon: 'M12 3v9m6.4-5.4a9 9 0 1 1-12.8 0' },
  { id: 'logs', label: 'Analytics', icon: 'M4 20V10m6 10V4m6 16v-7m4 7H2' },
  { id: 'config', label: 'Hardware', icon: 'M4 6h10m4 0h2M4 12h4m4 0h8M4 18h12m4 0h0M16 4v4M10 10v4M18 16v4' }
];

export default function App(): ReactElement {
  const vendo = useVendo();
  const [tab, setTab] = useState<Tab>('dashboard');

  return (
    <div className="shell">
      <header className="top">
        <div className="brand">
          <span className={`brand-mark mark-${vendo.status}`} aria-hidden="true" />
          <div>
            <h1>Orayt Carwash Vendo</h1>
            <span className="muted small">{STATUS_TEXT[vendo.status]}</span>
          </div>
        </div>
        <span className="muted small num">₱{vendo.revenue.toLocaleString()}</span>
      </header>

      <main className="content">
        {tab === 'dashboard' && <Dashboard v={vendo} />}
        {tab === 'control' && <ControlPanel v={vendo} />}
        {tab === 'logs' && <AnalyticsLog v={vendo} />}
        {tab === 'config' && <HardwareConfig v={vendo} />}
      </main>

      <nav className="tabs" aria-label="Primary">
        {TABS.map((t) => (
          <button key={t.id} className={`tab ${tab === t.id ? 'tab-on' : ''}`} onClick={() => setTab(t.id)} aria-current={tab === t.id ? 'page' : undefined}>
            <Icon d={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
