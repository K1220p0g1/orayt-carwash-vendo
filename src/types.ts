export type Mode = 'wash' | 'soap' | 'blower';
export type Status = 'online' | 'idle' | 'in_use' | 'out_of_order';
export type LogLevel = 'info' | 'ok' | 'warn' | 'error' | 'hw';
export type Board = 'RPI' | 'ESP32' | 'ARDUINO';
export type Transport = 'WEBSOCKET' | 'SERIAL';

export interface Relay {
  mode: Mode;
  label: string;
  pin: number;
  activeLow: boolean;
}

export interface Config {
  board: Board;
  transport: Transport;
  endpoint: string;
  baud: number;
  coinPin: number;
  coinValue: number;
  /** Seconds of service credited per coin, per service mode. */
  rates: Record<Mode, number>;
  relays: Relay[];
}

export interface LogEntry {
  id: number;
  time: string;
  level: LogLevel;
  text: string;
}
