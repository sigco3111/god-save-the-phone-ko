import type { GameEvent } from '../sim/events';
import type { RunStats } from '../sim/runStats';
import { CARRY } from '../config';

/** "TWO WHEELS GOOD" -> "Two wheels good"; proper names in mixed case are left alone, and so is a price. */
export function sentence(t: string): string {
  return /[a-z]/.test(t) ? t : t.charAt(0) + t.slice(1).toLowerCase().replace(/(: )([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase());
}

/** "SOHO GETAWAY" -> "Soho Getaway". */
export function titled(t: string): string {
  return t.toLowerCase().replace(/(^|[\s-])([a-z])/g, (_, p: string, c: string) => p + c.toUpperCase()).replace(/\b(Of|And|The)\b/g, (w, _g, at: number) => (at === 0 ? w : w.toLowerCase()));
}

/** A broadcaster's clock: 13.05. */
export function onAir(hours: number): string {
  const m = Math.floor(hours * 60) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}.${String(m % 60).padStart(2, '0')}`;
}

/** The line on the busted screen. A ride that ends in hospital is not a bust, and says what it cost. */
export function bustedDetail(e: Extract<GameEvent, { type: 'busted' }>, cash: number): string {
  if (e.how === 'hospital') {
    const fine = e.fine > 0 ? `은행에서 £${e.fine}의 벌금을 가져갔습니다. £${cash}이 남았습니다.` : '가져갈 것이 없어서 벌금은 없습니다.';
    return `라이더는 병원으로 이송되었습니다. 휴대폰은 보호 조치되었습니다. ${fine}`;
  }
  const phones = e.lostPhones === 0 ? '휴대폰 0대' : e.lostPhones === 1 ? '휴대폰 1대' : `휴대폰 ${e.lostPhones}대`;
  return `붙잡혔습니다. ${phones}를 주인에게 돌려주었습니다${e.lostValue > 0 ? ` (£${e.lostValue})` : ''}. 은행에 있는 £${cash}은 안전합니다.`;
}

/** Who made the arrest, or what put the rider in hospital (FB-1211-11). */
export function caughtHow(e: Extract<GameEvent, { type: 'busted' }>): string {
  if (e.how === 'hospital') {
    const what: Record<string, string> = { traffic: '차량', hero: '용감한 시민', patrol: '패트롤', dog: '개', wall: '벽' };
    return `${what[e.by ?? 'wall'] ?? '벽'} 때문에 라이더가 넘어졌습니다`;
  }
  const who: Record<string, string> = { foot: '도보 경찰관', moped: '패트롤 오토바이', car: '패트롤 차량', dog: '개' };
  return `${who[e.by ?? 'foot'] ?? '도보 경찰관'}에게 붙잡혔습니다`;
}

/** The lines under a result: what was done, the best of it, and how it ended. */
export function runSummary(s: RunStats): string[] {
  const lines: string[] = [];
  const phones = s.taken === 0 ? '가져온 휴대폰 없음' : s.taken === 1 ? '휴대폰 1대' : `휴대폰 ${s.taken}대`;
  lines.push(`${phones}, £${s.banked} 맡김`);
  const moments: string[] = [];
  if (s.best) moments.push(`${titled(CARRY.tiers[s.best.tier].label)} £${s.best.gain}어치`);
  if (s.longest >= 3) moments.push(`${s.longest}연속`);
  if (moments.length > 0) lines.push(`최고의 순간: ${moments.join(', ')}`);
  if (s.topStars > 0) lines.push(`최고 수배: 별 ${s.topStars}개`);
  if (s.lastBust) {
    const lost = s.lastBust.lostPhones === 0 ? '잃은 것 없음' : `${s.lastBust.lostPhones === 1 ? '휴대폰 1대' : `휴대폰 ${s.lastBust.lostPhones}대`} 잃음${s.lastBust.lostValue > 0 ? ` (£${s.lastBust.lostValue})` : ''}`;
    lines.push(`${caughtHow(s.lastBust)}, ${lost}${s.lastBust.fine > 0 ? `, £${s.lastBust.fine} 벌금` : ''}`);
  }
  return lines;
}

/** STUNTS: what was just done, as it would be read out. */
export function turnWords(trick: 'backflip' | 'frontflip' | 'spin', turns: number): string {
  const what = trick === 'spin' ? '한 바퀴 회전' : trick === 'backflip' ? '뒤로 한 바퀴' : '앞으로 한 바퀴';
  return turns === 1 ? what : `${what}, ${turns === 2 ? '두 번' : `${turns}번`}`;
}

const phones = (n: number): string => (n === 1 ? '휴대폰 1대' : `휴대폰 ${n}대`);

const USE_ICONS = {
  stash: 'M12 2.5V12M8 8.5L12 12.5L16 8.5M5 11H3.5V21H20.5V11H19',
  food: 'M7 3V9A2.5 2.5 0 0 1 4.5 9V3M5.8 11.5V21M17 21V3C14.5 4.5 13.5 8 14 13H17',
  shop: 'M4 9L5.5 3.5H18.5L20 9M4 9H20M5.5 9V20.5H18.5V9M10 20.5V14H14V20.5',
  wash: 'M12 3C8 8.5 6 11.5 6 14.5A6 6 0 0 0 18 14.5C18 11.5 16 8.5 12 3Z',
  down: 'M3.5 5H8.5V10H13.5V15H18.5V20',
} as const;

/** MOBILE (D-058): what can be used here, as a button: one word, what it costs or how many, and a picture (24 x 24, drawn in lines). */
export function useButton(o: { id: string; label: string }): { word: string; icon: string } {
  const [kind] = o.id.split(':');
  const cost = /£\d+/.exec(o.label)?.[0];
  if (kind === 'stash') return { word: `맡기기 ${/\d+/.exec(o.label)?.[0] ?? ''}`.trim(), icon: USE_ICONS.stash };
  if (kind === 'food') return { word: `먹기 ${cost ?? ''}`.trim(), icon: USE_ICONS.food };
  if (kind === 'shop') return { word: '상점', icon: USE_ICONS.shop };
  if (kind === 'wash') return { word: '씻기', icon: USE_ICONS.wash };
  return { word: '내려가기', icon: USE_ICONS.down };
}

/** VERSUS: this rider is off, by whom, and what it cost. */
export function rammedWords(e: Extract<GameEvent, { type: 'rammed' }>): string {
  if (!e.by) return `내 바나나 껍질. 도로에 ${phones(e.phones)}`;
  if (e.what === 'banana') return `${e.by}의 바나나 껍질. 넘어졌습니다`;
  if (e.what === 'ball') return `${e.by}에게 얻어맞았습니다`;
  if (e.what === 'horn') return `${e.by}의 에어 혼. 넘어졌습니다`;
  if (e.what === 'vest') return `${e.by}는 형광 조끼를 입었습니다. 넘어졌습니다`;
  if (e.how === 'head') return `${e.by}와 정면 충돌. 둘 다 넘어졌습니다`;
  return e.taken > 0 ? `${e.by}가 당신을 떨어뜨리고 ${phones(e.taken)}를 가져갔습니다` : `${e.by}가 당신을 떨어뜨렸습니다`;
}

/** VERSUS: somebody else is, by this rider. */
export function ramWords(e: Extract<GameEvent, { type: 'ram_landed' }>): string {
  const how = e.how === 'turn' ? '한 바퀴 타격. ' : e.how === 'wheelie' ? '한 바퀴 주행 타격. ' : '';
  return e.taken > 0 ? `${how}${e.who}에게서 +${phones(e.taken)}` : `${how}${e.who}가 넘어졌습니다`;
}

/** VERSUS (D-045): a stunt or a thing that came to nothing, and why. */
export function missWords(e: Extract<GameEvent, { type: 'ram_missed' }>): string {
  if (e.why === 'up') return `빗나감. ${e.who}는 방금 일어났습니다`;
  if (e.why === 'vest') return `빗나감. ${e.who}는 형광 조끼를 입었습니다`;
  return e.by < 0.75 ? `${e.who}를 아슬아슬하게 놓쳤습니다` : `${e.who}를 ${Math.round(e.by)}m 차이로 놓쳤습니다`;
}

/** VERSUS (D-045): phones gone out of the bag without a fall. */
export function robbedWords(e: Extract<GameEvent, { type: 'robbed' }>): string {
  return e.what === 'bird' ? `${e.by}의 비둘기가 ${phones(e.phones)}를 가져갔습니다` : `${e.by}의 만인의 손이 ${phones(e.phones)}를 가져갔습니다`;
}
