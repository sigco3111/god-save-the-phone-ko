import { DAYNIGHT } from '../config';

export const TIME_MODES = ['cycle', 'day', 'dusk', 'night'] as const;
/** What each is called on screen. */
export const TIME_LABEL: Record<string, string> = { cycle: '순환', day: '낮', dusk: '해질녘', night: '밤' };
export type TimeMode = (typeof TIME_MODES)[number];

/** The game's time of day, in hours (0..24). Pure: stepped by the sim, read by the sky and the HUD. */
export interface Clock {
  hours: number;
  mode: TimeMode;
}

export function createClock(mode: TimeMode = 'cycle'): Clock {
  const c: Clock = { hours: DAYNIGHT.startHour, mode };
  setTimeMode(c, mode);
  return c;
}

/** A preset jumps to its hour and holds it; `cycle` carries on from wherever the clock is. */
export function setTimeMode(c: Clock, mode: TimeMode): void {
  c.mode = mode;
  if (mode !== 'cycle') c.hours = DAYNIGHT.presets[mode];
}

export function tickClock(c: Clock, dt: number): void {
  if (c.mode === 'cycle') c.hours = (c.hours + dt / DAYNIGHT.secondsPerHour) % 24;
}

/** "3:05 PM" */
export function clockText(hours: number): string {
  const total = Math.floor(hours * 60) % 1440;
  const h = Math.floor(total / 60);
  return `${h % 12 === 0 ? 12 : h % 12}:${String(total % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}

/** Position in a sorted list of hours that wraps at midnight: the two neighbours and the blend between them. */
export function keyframeAt(keys: readonly number[], hours: number): { a: number; b: number; t: number } {
  const n = keys.length;
  let a = n - 1;
  for (let i = 0; i < n; i++) if (keys[i]! <= hours) a = i;
  if (hours < keys[0]!) a = n - 1;
  const b = (a + 1) % n;
  const span = (keys[b]! - keys[a]! + 24) % 24 || 24;
  return { a, b, t: ((hours - keys[a]! + 24) % 24) / span };
}
