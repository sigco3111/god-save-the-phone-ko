import { LESSONS } from '../config';
import type { Device } from '../core/device';
import type { GameEvent } from '../sim/events';
import type { LessonId } from '../sim/profile';

/**
 * FB-1211-7: the first rides teach by doing. Each lesson is said when it is about to be useful (a phone in reach, a
 * heavy bag, the first star) and is ticked off, for good, when the player does the thing. How to play stays as the
 * reference. View only: it reads what the HUD already knows and the events, and decides nothing in the sim.
 */
export type { LessonId } from '../sim/profile';

export interface LessonView {
  /** Seconds since going on air. */
  airTime: number;
  /** Someone in reach of the arm. */
  inReach: boolean;
  phones: number;
  stars: number;
  /** An Anadroid in the bag to throw. */
  canThrow: boolean;
  /** Things in hand (ITEMS). */
  items: number;
}

export interface Lesson {
  id: LessonId;
  text: string;
  /** Said at once over the commentary (the chase is on), rather than waiting for quiet as advice does. */
  urgent: boolean;
}

const TEXT: Record<LessonId, string> = {
  snatch: '다이아몬드는 휴대폰을 보고 있는 사람입니다. 옆으로 붙어 지나가며 E(패드 RB)를 누르세요.',
  double: '다이아몬드 두 개가 나란히 있으면 E를 빠르게 두 번 눌러 둘 다 가져오세요.',
  bank: '가방 속 휴대폰은 아직 돈이 아닙니다. 레이더의 £를 따라 맡기기 지점으로 가서 F(패드 LB)를 길게 누르세요.',
  escape: '수배 중입니다. 시야에서 벗어나 계속 숨어 있으세요. 패트롤이 놓치면 별이 사라집니다. 골목과 딥 라인이 도움이 됩니다.',
  stunt: 'Space(패드 B)를 톡 누르면 홉, 길게 누르면 앞바퀴를 듭니다. 각도에 주의하세요. 한 바퀴로 달리면 휴대폰 값이 더 나갑니다.',
  throw: 'X(패드 십자 아래)를 누르면 아나드로이드를 던집니다. 경찰관이 주우러 멈춥니다.',
  item: '길에 물건이 떨어져 있고, 레이더에 금색으로 보입니다. 그 위로 지나간 뒤 X(패드 십자 아래)로 사용하세요. 하나에 한 번, 최대 두 개입니다.',
};

/** MOBILE: the same, where the button is on the screen and has its name on it. */
const BY_HAND: Partial<Record<LessonId, string>> = {
  snatch: '다이아몬드는 휴대폰을 보고 있는 사람입니다. 옆으로 붙어 지나가며 가져오기를 누르세요.',
  double: '다이아몬드 두 개가 나란히 있으면 가져오기를 빠르게 두 번 눌러 둘 다 가져오세요.',
  bank: '가방 속 휴대폰은 아직 돈이 아닙니다. 레이더의 £를 따라 맡기기 지점으로 가서, 손가락을 뒤로 당겨 서고 버튼을 길게 누르세요.',
  stunt: '묘기를 톡 누르면 홉, 길게 누르면 앞바퀴를 듭니다. 각도에 주의하세요. 한 바퀴로 달리면 휴대폰 값이 더 나갑니다.',
  throw: '던지기를 누르면 아나드로이드를 던집니다. 경찰관이 주우러 멈춥니다.',
  item: '길에 물건이 떨어져 있고, 레이더에 금색으로 보입니다. 그 위로 지나간 뒤 그림을 눌러 사용하세요. 하나에 한 번, 최대 두 개입니다.',
};

export class Lessons {
  private readonly said = new Set<LessonId>();

  constructor(private readonly done: Set<string>, private readonly device: Device = 'keys') {}

  /** A new ride: anything not yet done may be said again. */
  reset(): void {
    this.said.clear();
  }

  isDone(id: LessonId): boolean {
    return this.done.has(id);
  }

  /** The lesson worth saying now, if any; it is then not said again this ride. */
  next(v: LessonView): Lesson | null {
    const pick = (id: LessonId, when: boolean, urgent = false): Lesson | null => {
      if (!when || this.done.has(id) || this.said.has(id)) return null;
      this.said.add(id);
      return { id, text: (this.device === 'touch' ? BY_HAND[id] : undefined) ?? TEXT[id], urgent };
    };
    return (
      pick('escape', v.stars > 0, true) ??
      pick('throw', v.stars > 0 && v.canThrow && v.items === 0 && this.done.has('escape'), true) ??
      pick('item', v.items > 0) ??
      pick('snatch', v.stars === 0 && v.airTime > LESSONS.after) ??
      pick('bank', v.stars === 0 && v.phones >= LESSONS.bankAt && this.done.has('snatch')) ??
      pick('double', v.stars === 0 && v.inReach && this.done.has('snatch') && this.done.has('bank')) ??
      pick('stunt', v.stars === 0 && !v.inReach && v.airTime > LESSONS.stuntAfter && this.done.has('snatch'))
    );
  }

  /** What the player did; returns the lessons just learnt, to be saved (a double is a snatch too). */
  learn(e: GameEvent): LessonId[] {
    const ids: LessonId[] =
      e.type === 'snatch' ? (e.double ? ['snatch', 'double'] : ['snatch'])
      : e.type === 'banked' ? ['bank']
      : e.type === 'escaped' ? ['escape']
      : e.type === 'thrown' ? ['throw']
      : e.type === 'item_used' ? ['item']
      : e.type === 'hop' || e.type === 'wheelie' ? ['stunt']
      : [];
    const fresh = ids.filter((id) => !this.done.has(id));
    for (const id of fresh) this.done.add(id);
    return fresh;
  }
}
