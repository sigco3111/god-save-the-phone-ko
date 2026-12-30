import { HEALTH, HUD } from '../config';
import { conditionWord } from '../sim/condition';

/** What the gallery knows when it decides what goes on screen. */
export interface Running {
  /** Seconds since going on air. */
  time: number;
  /** A mission, whose brief stays up; or, in Free Roam, phones to stash and the way there (FB-1225-6). */
  brief: boolean;
  phones: number;
  taken: number;
  stars: number;
  combo: number;
  /** Boost in the tank (0..1), and whether it is being used. */
  charge: number;
  boosting: boolean;
  /** Something new can be bought; seconds since the money last changed. */
  canBuy: boolean;
  moneyAge: number;
  /** The rider is hurt and there is somewhere to eat: the goal line points there. */
  hungry: boolean;
  /** TUTORIAL: the tutorial is on. Its panel does the talking. */
  tutorial?: boolean;
}

export interface OnScreen {
  figures: boolean;
  mission: boolean;
  bag: boolean;
  interest: boolean;
  combo: boolean;
  goal: boolean;
  boost: boolean;
  /** Condition and what is held, in panels of their own (FB-1225-4). */
  rider: boolean;
  ticker: boolean;
  /** The commentator and the advice may speak. */
  comment: boolean;
  advice: boolean;
}

/**
 * Nothing is on screen until it has something to say. A ride opens on the title card, then the money, then a voice; the rest turns up when it first matters.
 */
export function onScreen(r: Running): OnScreen {
  const O = HUD.open;
  const on = (t: number): boolean => r.time >= t;
  return {
    figures: on(O.figures),
    mission: r.brief,
    bag: r.phones > 0,
    interest: r.stars > 0,
    combo: r.combo > 0,
    goal: on(O.advice) && (r.canBuy || r.hungry || r.moneyAge < O.money),
    boost: r.boosting || r.charge < 0.995,
    rider: on(O.figures),
    ticker: !r.tutorial && (on(O.ticker) || r.taken > 0),
    comment: !r.tutorial && on(O.comment),
    advice: !r.tutorial && on(O.advice) && r.stars === 0,
  };
}

/** The word, the bar and whether the screen edges dim. */
/** The condition words, as the HUD shows them. */
const CONDITION_KO: Record<string, string> = { Fine: '양호', Bruised: '멍든', Battered: '만신창이', Critical: '위독' };

export function conditionLook(value: number): { word: string; pct: number; low: boolean; critical: boolean } {
  const pct = Math.round(Math.max(0, Math.min(HEALTH.max, value)));
  const word = conditionWord(value);
  return { word: CONDITION_KO[word] ?? word, pct, low: value < HUD.conditionLow, critical: value < HEALTH.low.below };
}
