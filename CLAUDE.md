# CLAUDE.md: architecture guide

Orayt Carwash Vendo is a mobile monitoring and control dashboard for a ₱5 coin-operated carwash. It currently runs against a **simulated** controller; every hardware touchpoint is isolated in one hook so a real bridge can replace it.

## Stack
React 18 + TypeScript + Vite, wrapped by Capacitor for Android. No UI library, no router, no chart library (charts are inline SVG). Native Android projects are generated, never committed.

## Layout
| Path | Role |
|---|---|
| `src/hooks/useVendo.ts` | Single source of truth: state, timers, relay commands, log stream, persisted config |
| `src/types.ts` | Shared types (`Mode`, `Status`, `Config`, `Relay`, `LogEntry`) |
| `src/App.tsx` | Shell, header, bottom tab navigation |
| `src/components/Dashboard.tsx` | Status hero, coin counters, tank levels |
| `src/components/ControlPanel.tsx` | Countdown ring, pause/resume, service mode selector |
| `src/components/AnalyticsLog.tsx` | Weekly and hourly SVG charts, filterable event ledger |
| `src/components/HardwareConfig.tsx` | Board, transport, GPIO map, time-per-coin calibration, fault injection |
| `src/components/Ring.tsx` | Glowing SVG countdown ring and `fmt` mm:ss helper |
| `src/styles.css` | Design tokens (CSS variables) and all styling |

## Domain rules
- ₱5 buys: 120 s high-pressure wash, 60 s soap spray, 120 s blower (`DEFAULT_CONFIG.rates`).
- A coin credits the **currently selected** mode. Only one relay is energised at a time.
- Status is derived, never stored: fault → `out_of_order`; running → `in_use`; paused with credit → `online`; otherwise `idle`.
- Tanks drain only while their service runs. Empty tanks raise a fault and block coins.

## Conventions
- Components receive the whole `Vendo` object as `v`; they hold only UI state (tab, log filter).
- Mutating actions are `useCallback`s that read fresh state from the `live` ref, so the 1 s interval never goes stale.
- Colours come from CSS variables. Cyan = flow/active, green = ready, amber = low, red = fault.
- Keep copy in sentence case, plain verbs.

## Wiring real hardware
1. In `relay()` send a command (WebSocket frame or serial line) next to the `addLog('hw', …)` call.
2. Replace `insertCoin()` calls from the UI with an incoming coin-pulse event from the bridge.
3. Replace the tank percentages with sensor readings.
Keep `addLog` calls so the ledger stays the audit trail.

## Build notes
`npm run build` type-checks then bundles to `dist/`. APKs are built by `.github/workflows/build-apk.yml` because Gradle and the Android SDK are unreliable under Termux.
