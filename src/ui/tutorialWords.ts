import { TUTORIAL } from '../config';
import type { Device } from '../core/device';
import { PARTS, type PartId, type Tutorial, partOf } from '../sim/tutorial';

/** What the tutorial says: which part, what it is, the keys to press, what to do with them, and where the arrow points. */
export interface Card {
  title: string;
  head: string;
  keys: readonly string[];
  text: string;
  /** How to leave a part out, once it has gone on a while. */
  aside: string;
  goal: 'Stash' | 'Item' | null;
  done: boolean;
}

interface Part {
  head: string;
  keys: readonly string[];
  pad: readonly string[];
  /** The buttons on a touch screen, and what to do with them where that is not the same. */
  touch: readonly string[];
  text: string;
  byHand?: string;
  /** Said when it has been done. */
  thanks: string;
}

const WORDS: Record<PartId, Part> = {
  ride: { head: '주행', keys: ['W', 'A', 'D'], pad: ['RT', 'Stick'], touch: [], byHand: '알아서 갑니다. 화면 아무 데나 손가락을 밀어 방향을 잡고, 뒤로 당겨 브레이크를 잡으세요', text: '가고, 꺾으세요. 길을 따라 조금 내려가 보세요', thanks: '무난한 출발입니다' },
  boost: { head: '부스트', keys: ['Shift'], pad: ['X'], touch: ['부스트'], text: '달리는 중에 누르고 있으면 더 빨라집니다', thanks: '서두름이 확인되었습니다' },
  snatch: { head: '휴대폰 가져오기', keys: ['E'], pad: ['RB'], touch: ['가져오기'], text: '다이아몬드 아래 사람에게 바짝 붙어서 누르세요', thanks: '주인에게 통보되었습니다' },
  double: { head: '한 번에 두 대', keys: ['E', 'E'], pad: ['RB', 'RB'], touch: ['가져오기', '가져오기'], text: '두 사람이 붙어 있으면 빠르게 두 번 누르세요', thanks: '한 쌍이 맞춰졌습니다' },
  stash: { head: '휴대폰 맡기기', keys: ['F'], pad: ['LB'], touch: [], byHand: '손가락을 뒤로 당겨 청록 링 안에 서고, 나타나는 버튼을 길게 누르세요', text: '청록 링 안에 서서 길게 누르세요. 맡긴 휴대폰은 안전합니다', thanks: '모두 정리되었습니다' },
  hop: { head: '홉', keys: ['Space'], pad: ['B'], touch: ['묘기'], text: '달리는 중에 톡 누르세요', thanks: '잠깐 공중에 떴습니다' },
  wheelie: { head: '한 바퀴 주행', keys: ['Space'], pad: ['B'], touch: ['묘기'], text: '달리는 중에 2초 동안 누르고 있다가 놓으세요', thanks: '바퀴 하나로 충분했습니다' },
  item: { head: '아이템 사용', keys: ['X'], pad: ['십자 아래'], touch: [], byHand: '사람들 근처에서 그림을 누르세요', text: '사람들 근처에서 사용하세요', thanks: '대체로 의도대로' },
  throw: { head: '패트롤 유인', keys: ['X'], pad: ['십자 아래'], touch: ['던지기'], text: '아나드로이드를 던지세요. 라이더를 놓친 패트롤은 그것을 보러 갑니다', thanks: '한참 걸릴 겁니다' },
  escape: { head: '도망치기', keys: [], pad: [], touch: [], text: '시야에서 벗어나 별이 사라질 때까지 숨어 있으세요. 골목이면 충분합니다', thanks: '예정대로 놓쳤습니다' },
};

const keysOf = (w: Part, d: Device): readonly string[] => (d === 'pad' ? w.pad : d === 'touch' ? w.touch : w.keys);
const textOf = (w: Part, d: Device): string => (d === 'touch' ? w.byHand : undefined) ?? w.text;
const titleOf = (r: Tutorial): string => `튜토리얼 ${r.at + 1}/${PARTS.length}`;

/** The instruction, given while the world is stopped. */
export function briefCard(r: Tutorial, device: Device): Card | null {
  const part = partOf(r);
  if (part === null) return null;
  const w = WORDS[part];
  const card: Card = { title: titleOf(r), head: w.head, keys: keysOf(w, device), text: textOf(w, device), aside: '', goal: null, done: false };
  return part === 'item' && r.lacking ? { ...card, keys: [], text: `금빛 불빛 아래 물건 위로 지나가서 줍습니다. 그다음 ${device === 'touch' ? '그림을 누른 채' : `${card.keys[0]}를 누른 채`} 사람들 근처에서 사용하세요` } : card;
}

/** The panel while the rider is at it. `held`: street items in hand (X uses those before it throws anything). */
export function partCard(r: Tutorial, device: Device, held: number): Card | null {
  const part = partOf(r);
  if (part === null) return null;
  const w = WORDS[part];
  const card: Card = { title: titleOf(r), head: w.head, keys: keysOf(w, device), text: textOf(w, device), aside: '', goal: part === 'stash' ? 'Stash' : null, done: false };
  if (r.rest > 0) return { ...card, keys: [], text: `완료. ${w.thanks}`, goal: null, done: true };
  // The street goes on for a moment, until there is something to show.
  if (r.brief) return { ...card, keys: [], text: part === 'throw' ? '패트롤이 오고 있습니다' : w.head, goal: null };
  if (r.waited > TUTORIAL.nudge) card.aside = `${device === 'pad' ? 'Start' : device === 'touch' ? '일시정지' : 'Esc'}를 누른 뒤 "건너뛰기"를 고르면 이 단계를 건너뜁니다`;
  if (part === 'stash' && r.lacking) return { ...card, keys: keysOf(WORDS.snatch, device), text: '맡길 것이 없습니다. 먼저 휴대폰을 가져오세요', goal: null };
  if (part === 'item' && r.lacking) return { ...card, keys: [], text: '금빛 불빛 아래 물건 위로 지나가서 주우세요', goal: 'Item' };
  if (part === 'item' && !r.ready) return { ...card, text: '휴대폰을 꺼내 든 사람들 근처에서 사용하세요' };
  if (part === 'throw' && held > 0) return { ...card, text: '들고 있는 것을 먼저 쓰세요. 다음에 누르면 아나드로이드를 던집니다' };
  return card;
}
