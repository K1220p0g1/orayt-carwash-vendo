import { useCallback, useEffect, useRef, useState } from 'react';
import type { Config, LogEntry, LogLevel, Mode, Status } from '../types';

export const MODE_LABEL: Record<Mode, string> = {
  wash: 'High-pressure wash',
  soap: 'Soap spray',
  blower: 'Blower'
};

export const DEFAULT_CONFIG: Config = {
  board: 'RPI',
  transport: 'WEBSOCKET',
  endpoint: 'ws://192.168.1.50:8765',
  baud: 115200,
  coinPin: 27,
  coinValue: 5,
  rates: { wash: 120, soap: 60, blower: 120 },
  relays: [
    { mode: 'wash', label: 'Pump relay', pin: 17, activeLow: true },
    { mode: 'soap', label: 'Soap solenoid', pin: 22, activeLow: true },
    { mode: 'blower', label: 'Blower motor', pin: 23, activeLow: true }
  ]
};

const STORAGE_KEY = 'orayt-vendo-config-v1';
const ZERO: Record<Mode, number> = { wash: 0, soap: 0, blower: 0 };
const WEEK_BEFORE_TODAY = [38, 52, 47, 61, 79, 104];
let seq = 0;

function loadConfig(): Config {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<Config>) };
  } catch {
    /* storage unavailable: fall back to defaults */
  }
  return DEFAULT_CONFIG;
}

const stamp = () => new Date().toLocaleTimeString('en-GB');
const entry = (level: LogLevel, text: string): LogEntry => ({ id: ++seq, time: stamp(), level, text });

export function useVendo() {
  const [config, setConfig] = useState<Config>(loadConfig);
  const [mode, setMode] = useState<Mode>('wash');
  const [paused, setPaused] = useState(true);
  const [credit, setCredit] = useState<Record<Mode, number>>(ZERO);
  const [bought, setBought] = useState<Record<Mode, number>>(ZERO);
  const [lifetimeCoins, setLifetimeCoins] = useState(1284);
  const [sessionCoins, setSessionCoins] = useState(0);
  const [todayCoins, setTodayCoins] = useState(41);
  const [water, setWater] = useState(82);
  const [soap, setSoap] = useState(64);
  const [fault, setFault] = useState<string | null>(null);
  const [logs, setLogs] = useState<LogEntry[]>(() => [
    entry('ok', 'Bridge connected · heartbeat stable'),
    entry('info', 'Orayt Carwash Vendo controller booted'),
    entry('hw', 'Self-test passed on all 3 relays')
  ]);

  const live = useRef({ mode, paused, credit, fault });
  live.current = { mode, paused, credit, fault };
  const cfgRef = useRef(config);
  cfgRef.current = config;

  const addLog = useCallback((level: LogLevel, text: string) => {
    setLogs((prev) => [entry(level, text), ...prev].slice(0, 150));
  }, []);

  const relay = useCallback(
    (m: Mode, on: boolean) => {
      const c = cfgRef.current;
      const r = c.relays.find((x) => x.mode === m);
      if (!r) return;
      const level = on !== r.activeLow ? 'HIGH' : 'LOW';
      addLog('hw', `${c.board} GPIO${r.pin} → ${level} · ${r.label} ${on ? 'on' : 'off'}`);
    },
    [addLog]
  );

  const insertCoin = useCallback(() => {
    const s = live.current;
    const c = cfgRef.current;
    if (s.fault) {
      addLog('warn', `Coin rejected: ${s.fault}`);
      return;
    }
    const add = c.rates[s.mode];
    setLifetimeCoins((n) => n + 1);
    setSessionCoins((n) => n + 1);
    setTodayCoins((n) => n + 1);
    setCredit((p) => ({ ...p, [s.mode]: p[s.mode] + add }));
    setBought((p) => ({ ...p, [s.mode]: p[s.mode] + add }));
    addLog('ok', `${c.coinValue} PHP inserted on GPIO${c.coinPin} → +${add}s ${MODE_LABEL[s.mode]}`);
    if (s.paused && s.credit[s.mode] === 0) {
      setPaused(false);
      relay(s.mode, true);
      addLog('info', `${MODE_LABEL[s.mode]} activated`);
    }
  }, [addLog, relay]);

  const togglePause = useCallback(() => {
    const s = live.current;
    if (s.fault) {
      addLog('warn', `Blocked: ${s.fault}`);
      return;
    }
    if (s.paused) {
      if (s.credit[s.mode] <= 0) {
        addLog('warn', 'No credit for this service. Insert a coin first.');
        return;
      }
      setPaused(false);
      relay(s.mode, true);
      addLog('info', 'Session resumed');
    } else {
      setPaused(true);
      relay(s.mode, false);
      addLog('warn', 'Session paused (relay interrupt)');
    }
  }, [addLog, relay]);

  const selectMode = useCallback(
    (m: Mode) => {
      const s = live.current;
      if (m === s.mode) return;
      if (!s.paused) {
        relay(s.mode, false);
        if (s.credit[m] > 0) relay(m, true);
        else setPaused(true);
      }
      setMode(m);
      addLog('info', `Service mode → ${MODE_LABEL[m]}`);
    },
    [addLog, relay]
  );

  const endSession = useCallback(() => {
    const s = live.current;
    if (!s.paused) relay(s.mode, false);
    setPaused(true);
    setCredit(ZERO);
    setBought(ZERO);
    setSessionCoins(0);
    addLog('info', 'Session closed and credit cleared');
  }, [addLog, relay]);

  const triggerFault = useCallback(
    (reason: string) => {
      const s = live.current;
      if (!s.paused) relay(s.mode, false);
      setPaused(true);
      setFault(reason);
      addLog('error', `Hardware fault: ${reason}`);
    },
    [addLog, relay]
  );

  const clearFault = useCallback(() => {
    setFault(null);
    addLog('ok', 'Fault cleared by operator');
  }, [addLog]);

  const refill = useCallback(
    (kind: 'water' | 'soap') => {
      if (kind === 'water') setWater(100);
      else setSoap(100);
      addLog('ok', `${kind === 'water' ? 'Water tank' : 'Soap tank'} refilled to 100%`);
    },
    [addLog]
  );

  const updateConfig = useCallback((next: Config) => {
    setConfig(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }, []);

  const resetConfig = useCallback(() => {
    updateConfig(DEFAULT_CONFIG);
    addLog('info', 'Hardware config restored to defaults');
  }, [addLog, updateConfig]);

  // One-second countdown that drives the relay timer and drains the tanks.
  useEffect(() => {
    if (paused || fault) return undefined;
    const timer = setInterval(() => {
      const s = live.current;
      const left = s.credit[s.mode];
      if (left <= 0) return;
      setCredit((p) => ({ ...p, [s.mode]: Math.max(0, p[s.mode] - 1) }));
      if (s.mode === 'wash') setWater((w) => Math.max(0, w - 0.06));
      if (s.mode === 'soap') {
        setSoap((w) => Math.max(0, w - 0.15));
        setWater((w) => Math.max(0, w - 0.02));
      }
      if (left === 1) {
        setPaused(true);
        relay(s.mode, false);
        addLog('ok', `${MODE_LABEL[s.mode]} time finished`);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [paused, fault, relay, addLog]);

  // Simulated bridge heartbeat so the log stream always feels alive.
  useEffect(() => {
    const timer = setInterval(() => {
      const c = cfgRef.current;
      const rssi = 48 + Math.floor(Math.random() * 18);
      const ms = 8 + Math.floor(Math.random() * 30);
      addLog('hw', `${c.board} heartbeat ok · ${c.transport.toLowerCase()} · -${rssi} dBm · ${ms} ms`);
    }, 20000);
    return () => clearInterval(timer);
  }, [addLog]);

  // Tank watchdogs.
  const waterLow = water < 20 && water > 0;
  const soapLow = soap < 20 && soap > 0;
  useEffect(() => {
    if (waterLow) addLog('warn', 'Water supply below 20%');
  }, [waterLow, addLog]);
  useEffect(() => {
    if (soapLow) addLog('warn', 'Soap level below 20%');
  }, [soapLow, addLog]);
  useEffect(() => {
    if (water <= 0 && !fault) triggerFault('Water tank empty');
    else if (soap <= 0 && !fault) triggerFault('Soap tank empty');
  }, [water, soap, fault, triggerFault]);

  const hasCredit = credit.wash + credit.soap + credit.blower > 0;
  const status: Status = fault ? 'out_of_order' : !paused ? 'in_use' : hasCredit ? 'online' : 'idle';

  return {
    config,
    mode,
    paused,
    credit,
    bought,
    lifetimeCoins,
    sessionCoins,
    todayCoins,
    revenue: lifetimeCoins * config.coinValue,
    weekly: [...WEEK_BEFORE_TODAY, todayCoins],
    water,
    soap,
    fault,
    logs,
    status,
    insertCoin,
    togglePause,
    selectMode,
    endSession,
    triggerFault,
    clearFault,
    refill,
    updateConfig,
    resetConfig
  };
}

export type Vendo = ReturnType<typeof useVendo>;
