import { CARRY, HABITS, MINIMAP, PED_MODEL } from '../config';
import type { Device } from '../core/device';
import type { ItemKind } from '../sim/items';
import { ITEM_WORDS } from './itemWords';

/**
 * FB-1226-2: How to play, in pictures (Leo: "too wordy, need some graphic"). Four pages, turned with left and right; what is
 * written is a name and a few words. The photographs are the game's own, taken by `npm run scenes -- --only howto`.
 * Text and drawings only: `Menus` puts the pages on screen.
 */
export interface HowCard {
  head: string;
  text: string;
  /** `public/assets/howto/<photo>.jpg`, or an address of its own (the street items). */
  photo?: string;
  picture?: string;
  keys?: readonly string[];
  /** How the key is pressed, where that matters. */
  press?: 'tap' | 'hold';
}

/** A small drawing and what it is. */
export interface HowSign {
  svg: string;
  label: string;
  note?: string;
}

export interface HowPage {
  name: string;
  /** In a row, numbered when they are done in that order. */
  cards?: readonly HowCard[];
  numbered?: boolean;
  /** A second, smaller row. */
  small?: readonly HowCard[];
  /** Said over it, with its key. */
  caption?: { text: string; key: string };
  /** A whole drawing, with what its signs mean beside it. */
  drawing?: string;
  wide?: boolean;
  signs?: readonly HowSign[];
}

const css = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const svg = (view: string, body: string): string => `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const EDGE = MINIMAP.bezelOuter;
const SHOP = MINIMAP.shops;

// --- the radar's marks, as `Minimap` draws them, round (0, 0)
const diamond = (c: string, r = 9): string => `<path d="M0 ${-r}L${r} 0L0 ${r}L${-r} 0Z" fill="${c}" stroke="${EDGE}" stroke-width="3"/>`;
const dot = (c: string, r = 7): string => `<circle r="${r}" fill="${c}" stroke="${EDGE}" stroke-width="3"/>`;
const you = `<path d="M0 -10L8 9L0 4L-8 9Z" fill="${MINIMAP.player}" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/>`;
const patrol = `<rect x="-8" y="-8" width="16" height="16" fill="${MINIMAP.police}" stroke="${EDGE}" stroke-width="3"/><path d="M-8 8V-8H8Z" fill="${MINIMAP.policeAlt}"/>`;
const wheel = `<g fill="none" stroke="${SHOP.bikes}" stroke-width="3"><circle r="8"/><path d="M-8 0H8M-4 -7L4 7M4 -7L-4 7"/></g>`;
const stairs = `${diamond(MINIMAP.tube, 10)}<rect x="-1.5" y="-5" width="3" height="10" fill="${EDGE}"/>`;
const seen = `<circle r="12" fill="${MINIMAP.search}" stroke="${MINIMAP.searchEdge}" stroke-width="1.6" stroke-dasharray="5 3"/><path d="M-5 -5L5 5M5 -5L-5 5" stroke="${MINIMAP.lastSeen}" stroke-width="4" stroke-linecap="round"/>`;
const fading = `<circle r="11" fill="none" stroke="#33406b" stroke-width="4"/><path d="M0 -11A11 11 0 1 1 -11 0" fill="none" stroke="${MINIMAP.cooling}" stroke-width="4" stroke-linecap="round"/>`;
const wayOut = `<path d="M11 0L-7 -10L-3 0L-7 10Z" fill="${MINIMAP.wayOut}" stroke="${EDGE}" stroke-width="3" stroke-linejoin="round"/>`;
const mark = (body: string): string => svg('-15 -15 30 30', body);

const SIGNS: readonly HowSign[] = [
  { svg: mark(you), label: '나' },
  { svg: mark(patrol), label: '패트롤' },
  { svg: mark(dot(HABITS[1]!.color)), label: '상대 라이더', note: '대전에서' },
  { svg: mark(diamond(MINIMAP.dropOff)), label: '휴대폰 맡기기' },
  { svg: mark(dot(MINIMAP.item)), label: '아이템' },
  { svg: mark(wheel), label: '탈것 판매' },
  { svg: mark(diamond(SHOP.candy!)), label: '휴대폰 매입', note: '값을 더 쳐줍니다' },
  { svg: mark(diamond(SHOP.vape!)), label: '베이프' },
  { svg: mark(dot(SHOP.cafe!)), label: '음식', note: '컨디션 회복' },
  { svg: mark(stairs), label: '딥 라인', note: '시내 반대편으로' },
  { svg: mark(wayOut), label: '출구' },
  { svg: mark(seen), label: '패트롤의 시야' },
  { svg: mark(fading), label: '잊어갑니다', note: '링이 차오르면' },
];

const at = (x: number, y: number, body: string, turn = 0): string => `<g transform="translate(${x} ${y})${turn ? ` rotate(${turn})` : ''}">${body}</g>`;
const RADAR = svg('0 0 220 220', `
  <defs><clipPath id="how-dial"><circle cx="110" cy="110" r="100"/></clipPath></defs>
  <circle cx="110" cy="110" r="100" fill="${EDGE}"/>
  <g clip-path="url(#how-dial)" fill="none" stroke-linecap="round">
    <path d="M-5 60L225 34M40 230L22 -5M178 230L164 -5M-5 176L225 150" stroke="${MINIMAP.road}" stroke-width="7"/>
    <path d="M-5 122L225 96M112 230L96 -5" stroke="${MINIMAP.mainRoad}" stroke-width="11"/>
    <path d="M168 103L174 153" stroke="${MINIMAP.wayOut}" stroke-width="5" stroke-dasharray="8 6"/>
    <circle cx="66" cy="50" r="33" fill="${MINIMAP.search}" stroke="${MINIMAP.searchEdge}" stroke-width="2" stroke-dasharray="7 5"/>
  </g>
  <circle cx="110" cy="110" r="100" fill="none" stroke="${EDGE}" stroke-width="10"/>
  <circle cx="110" cy="110" r="102" fill="none" stroke="${MINIMAP.bezelInner}" stroke-width="3"/>
  ${at(66, 50, `<path d="M-6 -6L6 6M6 -6L-6 6" stroke="${MINIMAP.lastSeen}" stroke-width="5" stroke-linecap="round"/>`)}
  ${at(38, 62, patrol)}${at(88, 34, patrol)}${at(150, 42, dot(MINIMAP.item))}${at(48, 172, diamond(MINIMAP.dropOff, 10))}
  ${at(110, 190, wheel)}${at(186, 176, stairs)}${at(168, 106, wayOut, 82)}
  ${at(110, 110, `<circle r="21" fill="none" stroke="${EDGE}" stroke-width="7"/><path d="M0 -21A21 21 0 1 1 -21 0" fill="none" stroke="${MINIMAP.cooling}" stroke-width="5" stroke-linecap="round"/>${you}`)}`);

// --- the controls, drawn
interface Key {
  cap: string;
  does: string;
  x: number;
  y: number;
  w?: number;
  /** The four that a first ride is made of stand out. */
  main?: boolean;
}

/** Where they are on the board; the rest of it is drawn blank. */
export const KEYS: readonly Key[] = [
  { cap: 'Esc', does: '일시정지', x: 0, y: 0 },
  { cap: 'Q', does: '핸드브레이크', x: 1.5, y: 1 },
  { cap: 'W', does: '전진', x: 2.5, y: 1, main: true },
  { cap: 'E', does: '가져오기', x: 3.5, y: 1, main: true },
  { cap: 'R', does: '빠져나오기', x: 4.5, y: 1 },
  { cap: 'A', does: '좌회전', x: 1.75, y: 2, main: true },
  { cap: 'S', does: '브레이크', x: 2.75, y: 2, main: true },
  { cap: 'D', does: '우회전', x: 3.75, y: 2, main: true },
  { cap: 'F', does: '사용: 길게', x: 4.75, y: 2, main: true },
  { cap: 'Shift', does: '부스트: 길게', x: 0, y: 3, w: 2.25, main: true },
  { cap: 'X', does: '아이템', x: 3.25, y: 3 },
  { cap: 'C', does: '뒤돌아보기', x: 4.25, y: 3 },
  { cap: 'V', does: '베이프', x: 5.25, y: 3 },
  { cap: 'Space', does: '톡: 홉 / 길게: 한 바퀴', x: 2.75, y: 4, w: 5, main: true },
];
const BLANK: readonly [x: number, y: number, w?: number][] = [
  [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 0], [8, 0], [0, 1, 1.5], [5.5, 1], [6.5, 1], [7.5, 1], [8.5, 1, 0.5],
  [0, 2, 1.75], [5.75, 2], [6.75, 2], [7.75, 2, 1.25], [2.25, 3], [6.25, 3], [7.25, 3, 1.75], [0, 4, 1.25], [1.25, 4, 1.5], [7.75, 4, 1.25],
];

function keyboard(): string {
  const U = 60;
  const box = (x: number, y: number, w: number, fill: string, line: string): string => `<rect x="${x * U + 2}" y="${y * U + 2}" width="${w * U - 4}" height="${U - 4}" rx="4" fill="${fill}" stroke="${line}"/>`;
  return svg(`0 0 ${9 * U} ${5 * U}`, BLANK.map(([x, y, w = 1]) => box(x, y, w, 'rgba(255,255,255,0.05)', 'rgba(255,255,255,0.14)')).join('')
    + KEYS.map((k) => {
      const w = k.w ?? 1;
      const mid = (k.x + w / 2) * U;
      return `${box(k.x, k.y, w, k.main ? '#fff' : '#c9d2ea', 'none')}<g fill="${EDGE}" text-anchor="middle"><text x="${mid}" y="${k.y * U + 28}" font-size="${k.cap.length > 1 ? 18 : 23}" font-weight="600">${k.cap}</text><text x="${mid}" y="${k.y * U + 47}" font-size="${w > 1 ? 13 : 10.6}">${k.does}</text></g>`;
    }).join(''));
}

/** Buttons on a standard pad: where each is, and where its words stand (`line`: how far down that side, 0 for over it). */
export const BUTTONS: readonly { cap: string; does: string; x: number; y: number; side: -1 | 1; line: number }[] = [
  { cap: 'LT', does: '브레이크', x: 196, y: 38, side: -1, line: 30 },
  { cap: 'LB', does: '사용: 길게', x: 196, y: 66, side: -1, line: 74 },
  { cap: 'Stick', does: '조향', x: 196, y: 128, side: -1, line: 118 },
  { cap: '십자 위', does: '베이프', x: 236, y: 168, side: -1, line: 162 },
  { cap: '십자 아래', does: '아이템', x: 236, y: 196, side: -1, line: 206 },
  { cap: 'Back', does: '빠져나오기', x: 252, y: 112, side: -1, line: 0 },
  { cap: 'RT', does: '전진', x: 344, y: 38, side: 1, line: 30 },
  { cap: 'RB', does: '가져오기', x: 344, y: 66, side: 1, line: 74 },
  { cap: 'B', does: '톡: 홉 / 길게: 한 바퀴', x: 368, y: 128, side: 1, line: 118 },
  { cap: 'X', does: '부스트: 길게', x: 324, y: 128, side: 1, line: 162 },
  { cap: 'A', does: '핸드브레이크', x: 346, y: 150, side: 1, line: 206 },
  { cap: 'Start', does: '일시정지', x: 288, y: 112, side: 1, line: 0 },
];

function gamepad(): string {
  const round = (x: number, y: number, r: number, t = ''): string => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>${t ? `<text x="${x}" y="${y + 4.5}" font-size="13" font-weight="600" text-anchor="middle" fill="${EDGE}">${t}</text>` : ''}`;
  return svg('0 0 610 262', `
    <path d="M196 88H344C392 88 408 128 416 190C421 236 392 250 370 222L342 190H198L170 222C148 250 119 236 124 190C132 128 148 88 196 88Z" fill="#26345f" stroke="rgba(255,255,255,0.3)"/>
    <g fill="#fff"><rect x="170" y="26" width="52" height="24" rx="8"/><rect x="164" y="58" width="64" height="16" rx="6"/><rect x="318" y="26" width="52" height="24" rx="8"/><rect x="312" y="58" width="64" height="16" rx="6"/>
    <rect x="229" y="162" width="14" height="40" rx="3"/><rect x="216" y="175" width="40" height="14" rx="3" opacity="0.4"/><rect x="244" y="112" width="16" height="8" rx="4"/><rect x="280" y="112" width="16" height="8" rx="4"/></g>
    <circle cx="196" cy="128" r="21" fill="${EDGE}"/>${round(196, 128, 15)}${round(368, 128, 11, 'B')}${round(324, 128, 11, 'X')}${round(346, 150, 11, 'A')}<circle cx="346" cy="106" r="11" fill="#fff" opacity="0.25"/>
    ${BUTTONS.map((b) => {
      if (!b.line) return `<path d="M${b.x} ${b.y}V50" stroke="#8fe9ff" stroke-width="1.2" opacity="0.8"/><g text-anchor="middle" fill="#fff"><text x="${b.x + b.side * 3}" y="28" font-size="14" font-weight="600">${b.cap}</text><text x="${b.x + b.side * 3}" y="43" font-size="11" fill="#f4dc94">${b.does}</text></g>`;
      const edge = b.side < 0 ? 104 : 436;
      return `<path d="M${b.x} ${b.y}L${b.side < 0 ? 120 : 420} ${b.line}H${edge}" fill="none" stroke="#8fe9ff" stroke-width="1.2" opacity="0.8"/><g text-anchor="${b.side < 0 ? 'end' : 'start'}" fill="#fff"><text x="${edge + b.side * 5}" y="${b.line - 1}" font-size="14" font-weight="600">${b.cap}</text><text x="${edge + b.side * 5}" y="${b.line + 14}" font-size="12.5" fill="#f4dc94">${b.does}</text></g>`;
    }).join('')}`);
}

/** MOBILE: the buttons on the screen, where they are. `tests/touch.test.ts` holds them to the page. */
export const HANDS: readonly { cap: string; does: string; x: number; y: number; r: number; fill?: string }[] = [
  { cap: '가져오기', does: '휴대폰', x: 57, y: 406, r: 36, fill: '#fff' },
  { cap: '묘기', does: '톡: 홉 / 길게: 한 바퀴', x: 130, y: 414, r: 27 },
  { cap: '부스트', does: '길게', x: 49, y: 332, r: 27 },
  { cap: '아이템', does: '그림을 누름', x: 242, y: 408, r: 32 },
];

function handset(): string {
  const words = (x: number, y: number, cap: string, does: string): string => `<g fill="#fff"><text x="${x}" y="${y}" font-size="19" font-weight="600">${cap}</text><text x="${x}" y="${y + 20}" font-size="15" fill="#c3cbe2">${does}</text></g>`;
  const line = (d: string): string => `<path d="${d}" fill="none" stroke="#8fe9ff" stroke-width="1.4" opacity="0.8"/>`;
  return svg('0 0 520 470', `
    <rect x="4" y="4" width="292" height="462" rx="26" fill="#26345f" stroke="rgba(255,255,255,0.35)" stroke-width="2"/><rect x="14" y="14" width="272" height="442" rx="17" fill="${EDGE}"/>
    <path d="M14 270L120 120H180L286 270V200L186 104H114L14 200Z" fill="rgba(255,255,255,0.05)"/>
    <circle cx="262" cy="38" r="13" fill="#fff"/><path d="M258 32V44M266 32V44" stroke="${EDGE}" stroke-width="3"/>${line('M275 38H318')}${words(324, 36, '일시정지', '')}
    <circle cx="150" cy="170" r="20" fill="rgba(255,255,255,0.28)" stroke="#fff" stroke-width="2"/>
    <path d="M112 158L100 170L112 182M188 158L200 170L188 182M138 208L150 220L162 208" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
    <g fill="#fff" text-anchor="middle"><text x="150" y="112" font-size="17" font-weight="600">아무 데나 손가락을 밀어</text><text x="150" y="132" font-size="13.5" fill="#c3cbe2">좌우: 조향, 뒤로: 브레이크</text></g>
    ${HANDS.map((h) => `<circle cx="${h.x}" cy="${h.y}" r="${h.r}" fill="${h.fill ?? '#c9d2ea'}"/><text x="${h.x}" y="${h.y + 5}" font-size="${h.r > 30 ? 19 : 14}" font-weight="600" text-anchor="middle" fill="${EDGE}">${h.cap}</text>`).join('')}
    ${line('M76 326H318')}${words(324, 322, '부스트', '길게')}${line('M84 379V268H318')}${words(324, 264, '가져오기', '휴대폰')}
    ${line('M274 390H318')}${words(324, 386, '아이템', '그림을 누름')}${line('M130 441V449H318')}${words(324, 444, '묘기', '톡: 홉 / 길게: 한 바퀴')}
    ${words(324, 120, '스로틀 없음', '알아서 갑니다')}${words(324, 190, '좌우 바꾸기', '설정')}`);
}

const phone = (c: string): string => svg('0 0 26 40', `<rect x="2" y="1" width="22" height="38" rx="4" fill="#10131c" stroke="#fff" stroke-width="1.4"/><rect x="5" y="5" width="16" height="28" fill="${c}"/><circle cx="13" cy="36" r="1.4" fill="#fff"/>`);
const TIERS = (['standard', 'flagship', 'battered'] as const).map((t): HowSign => ({ svg: phone(css(PED_MODEL.tierColors[t])), label: `£${CARRY.tiers[t].value}`, note: { standard: '오키드', flagship: '오키드 프로', battered: '아나드로이드. 던지면 더 씁니다' }[t] }));

const ITEMS: Partial<Record<ItemKind, string>> = {
  banana: '뒤따르는 사람을 넘어뜨립니다',
  hands: '근처 휴대폰을 모두 가져옵니다',
  queue: '모두 줄을 섭니다',
  stand: '모두 멈춥니다',
  feed: '당신을 숨겨줍니다',
};
/** D-045: a match has its own. */
const MATCH_ITEMS: Partial<Record<ItemKind, string>> = {
  banana: '뒤따르는 사람을 넘어뜨립니다',
  ball: '앞사람을 떨어뜨립니다',
  horn: '근처 모두를 떨어뜨립니다',
  vest: '아무도 당신을 떨어뜨릴 수 없습니다',
  bird: '선두에게서 2대를 가져옵니다',
  hands: '휴대폰을, 가방까지 가져옵니다',
};

export function howToPages(device: Device, items: Partial<Record<ItemKind, string>>): HowPage[] {
  const pad = device === 'pad';
  const hand = device === 'touch';
  const key = (keyboardKey: string, button: string, touch: string): string[] => [hand ? touch : pad ? button : keyboardKey];
  const small = (list: typeof ITEMS): HowCard[] => (Object.keys(list) as ItemKind[]).map((k) => ({ picture: items[k] ?? '', head: ITEM_WORDS[k].name, text: list[k]! }));
  return [
    {
      name: '할 일',
      numbered: true,
      cards: [
        { photo: 'snatch', head: '휴대폰 가져오기', text: '바짝 붙어서 누르세요', keys: key('E', 'RB', '가져오기') },
        { photo: 'bank', head: '맡기기', text: '청록 링 안에 서세요', keys: key('F', 'LB', '버튼'), press: 'hold' },
        { photo: 'spend', head: '탈것 사기', text: '노란 링. 더 빨라집니다', keys: key('F', 'LB', '버튼'), press: 'hold' },
        { photo: 'hide', head: '패트롤 따돌리기', text: '시야에서 벗어나세요. 골목이 유리합니다' },
      ],
      signs: TIERS,
    },
    { name: '조작', drawing: hand ? handset() : pad ? gamepad() : keyboard(), wide: true },
    {
      name: '묘기와 아이템',
      cards: [
        { photo: 'hop', head: '홉', text: '', keys: key('Space', 'B', '묘기'), press: 'tap' },
        { photo: 'flip', head: '한 바퀴 돌기', text: '홉 다음에', keys: hand ? ['밀기'] : pad ? ['Stick', 'LT'] : ['S', 'A', 'D'] },
        { photo: 'wheelie', head: '한 바퀴 주행', text: '너무 뒤로 젖히지 말고', keys: key('Space', 'B', '묘기'), press: 'hold' },
      ],
      caption: { text: '아이템: 위로 지나가서 줍고, 그다음', key: hand ? '눌러서' : pad ? '십자 아래' : 'X' },
      small: small(ITEMS),
    },
    {
      name: '대전',
      cards: [
        { photo: 'side', head: '옆에서', text: '상대가 넘어집니다. 당신은 계속 달립니다' },
        { photo: 'head', head: '정면 충돌', text: '둘 다 넘어집니다' },
        { photo: 'ram', head: '한 바퀴로', text: '상대가 넘어집니다. 1대를 가져옵니다' },
        { photo: 'leap', head: '한 바퀴 돌며', text: '상대가 넘어집니다. 3대를 가져옵니다' },
      ],
      small: small(MATCH_ITEMS),
    },
    { name: '레이더', drawing: RADAR, signs: SIGNS },
  ];
}
