import type { Device } from '../core/device';
import type { ItemKind } from '../sim/items';
import type { UnitKind } from '../sim/Police';

/** ITEMS: what each is called, and what is said on finding it, on using it (`n`: phones), and when it is over. Deadpan; never exclaims. */
export const ITEM_WORDS: Record<ItemKind, { name: string; found: string; used: (n: number) => string; over?: string }> = {
  banana: { name: '바나나 껍질', found: '바나나 껍질. X, 뒤따르는 사람에게', used: () => '껍질을 내려놓았습니다' },
  hands: { name: '만인의 손', found: '만인의 손. X, 휴대폰이 여럿 있는 곳에서', used: (n) => (n === 1 ? '손은 많고, 휴대폰은 한 대' : `손이 많으면 일이 가볍습니다. 휴대폰 ${n}대`) },
  queue: { name: '여기서 줄 서기', found: '표지판. X, 사람들이 줄을 섭니다', used: () => '줄이 생겼습니다', over: '무엇을 위한 줄도 아니었습니다' },
  stand: { name: '일어서 주세요', found: '일어서 주세요. X, 사람들이 정말 일어섭니다', used: () => '일어서 주세요', over: '이제 앉으셔도 됩니다' },
  ball: { name: '크리켓 공', found: '크리켓 공. X, 앞에 있는 사람에게', used: () => '아웃' },
  horn: { name: '에어 혼', found: '에어 혼. X, 라이더가 가까이 있을 때', used: () => '혼을 울렸습니다' },
  vest: { name: '형광 조끼', found: '형광 조끼. X, 아무도 당신을 떨어뜨릴 수 없습니다', used: () => '형광 조끼를 입은 사람은 아무도 의심하지 않습니다', over: '조끼를 벗었습니다' },
  bird: { name: '전서구', found: '비둘기. X, 가장 많이 가진 사람에게서 털기', used: () => '비둘기에게 임무를 내렸습니다' },
  feed: { name: '비둘기 모이', found: '비둘기 모이. X, 눈에 덜 띄려면', used: () => '비둘기들에게 알렸습니다' },
};

/** What is said on finding one; on a touch screen its picture is the button (MOBILE). */
export const foundText = (kind: ItemKind, device: Device): string => (device === 'touch' ? ITEM_WORDS[kind].found.replace('. X, ', '. 눌러서 ') : ITEM_WORDS[kind].found);

/** X, with nothing here for it to do. */
export const ITEM_IDLE: Partial<Record<ItemKind, string>> = {
  hands: '손이 닿을 곳에 휴대폰이 없습니다',
  ball: '앞에 향할 상대가 없습니다',
  horn: '혼이 들릴 만큼 가까운 라이더가 없습니다',
  bird: '비둘기를 보낼 만한 가방이 없습니다',
};

export const SLIPPED: Record<UnitKind, string> = {
  foot: '경찰관이 바나나를 만났습니다',
  moped: '패트롤 오토바이가 바나나를 만났습니다',
  car: '패트롤 차량이 바나나를 만났습니다',
  dog: '개가 바나나를 만났습니다',
};
