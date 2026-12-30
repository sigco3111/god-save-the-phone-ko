import { STAGE } from '../map/stage';
import { HUD, STUNTS } from '../config';
import { titled } from './words';
import type { GameEvent } from '../sim/events';

/**
 * Civic One, an invented public broadcaster, covers the whole thing live and takes it entirely seriously.
 * Text only. Nothing here names, quotes or imitates a real channel; nobody on screen is given a gender, a face or a faith.
 */
export const CHANNEL = { name: '시빅 원', tag: '방송 허가 심사 중' } as const;

export interface Headline {
  head: string;
  sub: string;
}

/** What the gallery can see when something happens. */
export interface Scene {
  street: string;
  /** Hour of the day, 0..24. */
  hours: number;
  stars: number;
  /** Phones taken since going on air. */
  taken: number;
  bag: number;
  /** The fence paying well today. */
  buyer?: string | undefined;
  /** What the rider is on, as the commentator says it ("bicycle", "motorbike"; FB-1211-20). Unset: "bicycle". */
  ride?: string | undefined;
}

export const INTEREST = ['없음', '약간', '다소', '상당', '중대', '헌법적'] as const;

/** Korean counts in plain numbers: the ordinal is the number and 번째. */
export function ordinal(n: number): string {
  return `${n}번째`;
}
export function daypart(hours: number): string {
  return hours < 5 ? '밤' : hours < 12 ? '아침' : hours < 18 ? '한낮' : hours < 22 ? '저녁' : '밤';
}

type Line = readonly [head: string, sub: string];
/** `{street}`, `{nth}`, `{day}`, `{n}`, `{cash}`, `{name}` and `{ride}` are filled in. */
export const COMMENTARY = {
  open: [
    ['{day}입니다. {street}에서 생방송으로 모시겠습니다.', '아직 아무것도 빼앗기지 않았습니다. 곧 그럴 것 같은 기분이 듭니다.'],
    ['{street}의 라이더와 연결되었습니다.', '군중은 고개를 숙이고 있습니다. 2011년부터 계속 숙이고 있었습니다.'],
    ...STAGE.local,
  ],
  snatch: [
    ['나왔습니다. {day}의 {nth} 휴대폰입니다.', '그 사람이 무슨 글자를 치고 있었는지는 상상에 맡기겠습니다.'],
    ['훌륭합니다.', '손이 나가고, 손이 돌아옵니다. 전화기 자체만큼이나 오래된 광경입니다.'],
    ['{nth}입니다. 하필 {street}에서.', '주인은 아직 그 자세 그대로입니다. 한참 그럴 것 같습니다.'],
    ['참으로 품위 있는 순간입니다.', '{ride}의 솜씨입니다.'],
    ['이렇게 한 손에서 다른 손으로 넘어갑니다.', '가게에서 그랬던 것과 같습니다. 다만 훨씬 빠르게요.'],
    ['{n}번째입니다.', '배터리는 4퍼센트였습니다. 이제 편안히 잠들었습니다.'],
    ['{nth} 휴대폰이 우리를 떠납니다.', '마지막 위치가 마지막 위치를 공유하고 있습니다.'],
    ['잠시 멈추겠습니다.', '라이더는 멈추지 않습니다.'],
  ],
  double: [
    ['둘 다입니다. 세상에.', '봄 이후로 이런 것은 처음 봅니다.'],
    ['한 번에 둘입니다.', '듣기로는 서로에게 문자를 보내던 중이었습니다.'],
    ['왼손, 그리고 오른손.', '종을 울리는 것과 비슷합니다.'],
  ],
  brik: [
    ['아. 아나드로이드입니다.', '메시지가 초록색입니다. 아무도 찾으러 오지 않습니다.'],
    ['아나드로이드입니다, 유감이지만.', '5파운드, 그리고 주인의 감사 인사까지.'],
    ['초록색입니다.', '단체 채팅방은 안도하겠습니다. 사진은 본 적이 없으니까요.'],
  ],
  crash: [
    ['그건 자동차였습니다.', '처음부터 거기 있었습니다.'],
    ['차가 이긴 것 같습니다.', '{ride}는 아주 용감하게 버티고 있습니다.'],
  ],
  stash: [
    ['{n}대를 맡겼습니다. 계좌에 {cash}.', '쓰레기통 뒤에서 열린 작고 사적인 의식입니다.'],
    ['수거가 접수되었습니다.', '{cash}. 지퍼 소리밖에 들리지 않습니다.'],
  ],
  wanted: [
    ['패트롤에 통보되었습니다.', '볼펜을 찾고 있습니다.'],
    ['관심도는 이제 {name}입니다.', '모자를 쓰고 있습니다.'],
    ['관심도: {name}.', '누군가 비스킷 통을 닫았습니다.'],
    ['관심도: {name}.', '이렇게 멀리까지 걸어 다니는 것은 처음 봅니다.'],
    ['관심도는 {name}입니다.', '차는 취소되었습니다. 방금 보기 시작한 시청자를 위해 다시 말씀드립니다.'],
  ],
  escaped: [
    ['라이더를 놓쳤습니다.', '한 신부 들러리 일행이 정중하게 박수했습니다.'],
    ['사라졌습니다.', '패트롤은 오늘을 화요일로 기억할 겁니다.'],
  ],
  packed: [['패트롤이 철수합니다.', '할 수 있는 만큼 했습니다. 거의 세 시입니다.']],
  hurt: [
    ['라이더는 조금 덜 라이더가 되었다고 합니다.', '보도와 이야기를 나눴습니다.'],
    ['그건 서류에 기록됩니다.', '그 칸이 있고, 그 칸은 작습니다.'],
    ['{street}에서 잠시 반성합니다.', '멍에 관리 번호가 부여되었습니다.'],
    ['라이더는 법적인 의미에서 아직 서 있습니다.', '나머지는 논의 중입니다.'],
  ],
  ate: [
    ['라이더가 식사 중입니다.', '전국이 감자튀김 하나가 처리되는 것을 지켜봅니다. 아주 전문적으로 처리됩니다.'],
    ['식사가 이루어졌습니다.', '돈을 냈습니다. 놀라운 일로 받아들이는 중입니다.'],
    ['{street}에서의 점심.', '소금을 요청했고, 정확한 양을 받았습니다.'],
  ],
  hospital: [
    ['라이더가 병원으로 이송되었습니다.', '휴대폰은 보호 조치되었습니다.'],
    ['라이더는 병원에 있습니다.', '클립보드와 볼펜, 그리고 아주 긴 서류를 찾았습니다.'],
    ['라이더를 살피고 있습니다.', '휴대폰도 위원회에서 살피고 있습니다.'],
  ],
  knockdown: [
    ['시민 한 분이 아주 갑자기 앉았습니다.', '보도에 물었고, 이의가 없었습니다.'],
    ['접촉, 그리고 짧은 눕기.', '괜찮을 겁니다. 괜찮을 거라는 점을 기록해달라고 하십니다.'],
    ['한 사람이 아까보다 낮아졌습니다.', '관련 서류를 찾았고, 위원회가 작성 중입니다.'],
  ],
  wheelie: [
    ['앞바퀴는 현재 사용되지 않고 있습니다.', '그동안의 노고에 감사를 표했습니다.'],
    ['바퀴 하나. {street}에서.', '나머지 하나는 {day} 휴무입니다.'],
    ['바퀴를 아껴 쓰는 모양입니다.', '{ride}에는 두 번째 바퀴가 있습니다. 아껴 두는 중입니다.'],
  ],
  turned: [
    ['{ride}가 거꾸로 갔습니다.', '이제 제자리입니다. 넘어가겠습니다.'],
    ['완전히 한 바퀴, 그리고 원래 자리로.', '공적인 삶의 많은 부분이 그렇습니다.'],
    ['규정집이 여기 있습니다.', '안 된다고 적혀 있지는 않습니다.'],
    ['공중제비, 혹은 그 계열의 무언가입니다.', '누가 요청하지 않았습니다. 그냥 해줬습니다.'],
  ],
  fell: [
    ['아.', '라이더와 {ride}가 각자의 길을 갔습니다.'],
    ['아주 잘 되던 참이었는데요.', '어쨌든 가고는 있었습니다.'],
    ['땅은 놓아둔 자리에 그대로 있었습니다.', '땅을 탓할 수는 없습니다.'],
  ],
  slipped: [
    ['바나나 껍질입니다. 이런 시대에.', '이제 없어지는 중이라고 들었습니다.'],
    ['패트롤이 과일을 만났습니다.', '과일은 답변을 거절했습니다.'],
    ['넘어졌습니다. 아주 품위 있게.', '피해자는 모자입니다.'],
  ],
  hands: [
    ['팔이 늘어난 것 같습니다.', '전부 같은 유니폼입니다. 다행입니다.'],
    ['손이 많으면 일이 가볍습니다.', '{street}의 주머니는 확실히 가벼워졌습니다.'],
  ],
  queue: [
    ['{street}에 줄이 생겼습니다.', '줄에 선 사람 중 아무도 목적을 모릅니다. 아무도 묻지 않을 겁니다.'],
    ['표지판이 있고, 그래서 줄이 있습니다.', '우리를 붙들어 주는 것은 그것뿐입니다.'],
  ],
  stand: [
    ['모두 일어서 주시기 바랍니다.', '라이더는 일어서지 않았습니다. 넘어가겠습니다.'],
    ['거리가 하나가 되어 일어섰습니다.', '{ride}는 안타깝게도 계속 달리고 있습니다.'],
  ],
  feed: [
    ['비둘기에게 점심이 주어졌습니다.', '아는 비둘기를 모두 데려왔습니다.'],
    ['비둘기 뒤로 화면을 잃었습니다.', '비둘기 여러 마리입니다. 말로 설명해 드리겠습니다.'],
  ],
  thrown: [['라이더가 쓰러졌습니다.', '안타깝게도 수집품도 함께.']],
  cut: [['{name}을 통해, 오래된 권리에 따라.', '자동차는 따라올 수 없습니다. 표지판을 보고 있습니다.']],
  heli: [['헬기가 머리 위에서 합류합니다.', '누군가 열쇠를 찾았습니다.']],
  golden: [['서류가 검토되었습니다.', '전문이, 사람 손으로. 저도 놀랍습니다.']],
  reference: [['범죄 접수 번호가 발급되었습니다.', '{name}입니다. 다시 물어보지는 않을 겁니다.']],
  reclaimed: [['되찾아 갔습니다.', '감탄하지 않을 수 없습니다. 굳이 말할 필요는 없지만.']],
  ned: [['세차장 WASH THIS가 탱크를 싣고 왔습니다.', '내용물은 빨간색입니다. 이유는 모릅니다. 우리가 알 바 아닙니다.']],
  marked: [['라이더가 빨개졌습니다.', '전통적인 처방은 세차입니다.']],
  closed: [['길이 여기서 끝납니다.', '공사는 길보다 오래 있었습니다.']],
  bought: [['새 탈것입니다. 값을 치렀습니다.', '"치렀다"는 말을 확인 중입니다.']],
  idle: [
    ['{street}은 조용합니다.', '누군가 커피를 찍고 있습니다.'],
    ['지금 화면은 비둘기인 것 같습니다.', '빼앗을 만한 것은 없습니다.'],
    ['오늘 합창단의 목소리가 좋습니다.', '돌려받고 싶어 합니다.'],
    ['{street}. 연석이 생기기 전 시대에 그려진 거리입니다.', '연석에 주의하십시오.'],
    ['라디오로 듣는 시청자께: 아무 일도 일어나지 않고 있습니다.', '아주 훌륭하게 일어나고 있습니다.'],
    ['전화기는 사람이 다른 곳에 있기 위해 발명되었습니다.', '라이더는 전화기가 그 길을 가도록 도울 뿐입니다.'],
  ],
} as const satisfies Record<string, readonly Line[]>;
export type Moment = keyof typeof COMMENTARY;

/** What runs along the bottom when there is no news, which is mostly. */
export const STANDING = [
  '패트롤 "보고 인지", 보고 측은 "패트롤 인지"라고 밝혀',
  '전 국민, 주머니를 알파벳순으로 확인 요청',
  '합창단, 흥분했다는 의혹 부인',
  '주머니부 장관 "우리 모두 주머니가 있다"',
  '날씨: 있음',
  '5분이라던 사람, 40분을 의미했던 것으로 확인',
  '서류에 관한 서류, 서류 때문에 지연',
  '휴대폰 주인들에게 매일 아침 인사 권고, 만일을 위해',
  ...STAGE.ticker,
];

const WEIGHT: Partial<Record<Moment, number>> = { idle: 0, open: 2, snatch: 1, brik: 1, double: 2, wanted: 3, escaped: 3, thrown: 3, wheelie: 2, turned: 2, slipped: 3, hands: 3, queue: 3, stand: 3, feed: 3, fell: 3, hurt: 2, hospital: 3, ate: 1, knockdown: 2, golden: 3, heli: 3, ned: 2, marked: 2, bought: 3, closed: 2 };
const HOLD = 4.6;
const REST = 1.4;
const QUIET = 15;
const NEWS = 4;

/** Decides what the commentator says and what runs along the bottom. View only: it may use its own counters, never the sim's. */
export class Broadcast {
  /** On screen now, or null. */
  line: Headline | null = null;
  /** Goes up whenever the ticker's running order changes. */
  edition = 0;
  private left = 0;
  private rest = 0;
  private weight = 0;
  private quiet = QUIET * 0.4;
  private readonly turn: Partial<Record<Moment, number>> = {};
  private news: string[] = [];
  /** Seconds on air, and when each line (by its head) was last said. */
  private clock = 0;
  private readonly said = new Map<string, number>();
  private standing = 0;
  private taken = 0;

  /** The top of the running order has only just happened. */
  breaking = false;

  get phones(): number {
    return this.taken;
  }

  /** A new programme. */
  open(s: Scene): void {
    this.taken = 0;
    this.news = [];
    this.breaking = false;
    this.edition++;
    this.line = null;
    this.rest = 0;
    this.weight = 0;
    this.remark('open', s);
  }

  /** Off air. */
  clear(): void {
    this.line = null;
    this.left = 0;
  }

  /** `busy`: something else has the viewers' attention. A line keeps; nothing new is begun. */
  step(dt: number, s: Scene, busy = false): void {
    this.clock += dt;
    if (busy && (!this.line || this.left >= HOLD - 0.1)) return;
    if (this.line) {
      this.left -= dt;
      if (this.left <= 0) {
        this.line = null;
        this.weight = 0;
        this.rest = REST;
      }
      this.quiet = QUIET;
      return;
    }
    this.rest = Math.max(0, this.rest - dt);
    this.quiet -= dt;
    if (this.quiet <= 0 && s.stars === 0) this.remark('idle', s);
  }

  /** The running order: what has happened, newest first, then the wires. */
  headlines(): string[] {
    const out = [...this.news];
    for (let i = 0; i < 5; i++) out.push(STANDING[(this.standing + i) % STANDING.length]!);
    return out;
  }
  /** The ticker has been round once. */
  nextEdition(): void {
    this.standing = (this.standing + 5) % STANDING.length;
    this.news = this.news.slice(0, 2);
    this.breaking = false;
    this.edition++;
  }

  remark(m: Moment, s: Scene, more: { n?: number; cash?: number; name?: string } = {}): void {
    const w = WEIGHT[m] ?? 1;
    // The commentator finishes a sentence unless something rather more important happens.
    if (this.line ? w <= this.weight : this.rest > 0 && w < 2) return;
    const list: readonly Line[] = COMMENTARY[m];
    // Stars are told in order; the rest go round, skipping anything said in the last few minutes (FB-1211-13).
    let pick = -1;
    if (m === 'wanted') pick = Math.max(0, Math.min(list.length - 1, s.stars - 1));
    else if (m === 'open') {
      // The welcome is a welcome, however soon the next programme starts.
      const i = this.turn[m] ?? 0;
      this.turn[m] = i + 1;
      pick = i % list.length;
    } else {
      const i = this.turn[m] ?? 0;
      for (let k = 0; k < list.length && pick < 0; k++) {
        const j = (i + k) % list.length;
        const said = this.said.get(list[j]![0]);
        if (said === undefined || this.clock - said >= HUD.repeatGap) pick = j;
      }
      if (pick < 0) {
        this.quiet = QUIET;
        return;
      }
      this.turn[m] = pick + 1;
    }
    const [head, sub] = list[pick]!;
    this.said.set(head, this.clock);
    const fill = (t: string): string =>
      t
        .replaceAll('{street}', s.street)
        .replaceAll('{day}', daypart(s.hours))
        .replaceAll('{nth}', ordinal(this.taken))
        .replaceAll('{n}', String(more.n ?? this.taken))
        .replaceAll('{cash}', `£${more.cash ?? 0}`)
        .replaceAll('{name}', more.name ?? '')
        .replaceAll('{ride}', s.ride ?? 'bicycle');
    this.line = { head: fill(head), sub: fill(sub) };
    this.left = HOLD;
    this.weight = w;
  }

  private report(text: string): void {
    this.news = [text, ...this.news.filter((t) => t !== text)].slice(0, NEWS);
    this.breaking = true;
    this.edition++;
  }

  /** Something happened. */
  event(e: GameEvent, s: Scene): void {
    switch (e.type) {
      case 'snatch':
        this.taken++;
        if (e.also) break;
        if (this.taken % 5 === 1) this.report(`${this.taken === 1 ? '휴대폰 1대 빼앗김' : `휴대폰 ${this.taken}대 빼앗김`}, ${s.street}`);
        this.remark(e.double ? 'double' : e.tier === 'battered' ? 'brik' : 'snatch', s);
        break;
      case 'ped_hit':
        this.remark('knockdown', s);
        break;
      case 'crash':
        this.remark('crash', s);
        break;
      case 'ate':
        this.remark('ate', s);
        break;
      case 'banked':
        this.report(`${s.street} 근처 쓰레기통에서 £${e.cash} 접수`);
        this.remark('stash', s, { n: e.phones, cash: e.cash });
        break;
      case 'wanted_changed':
        if (e.stars > e.previous) {
          const name = INTEREST[e.stars]!.toLowerCase();
          this.report(`패트롤 관심도 ${name}`);
          this.remark('wanted', { ...s, stars: e.stars }, { name });
        }
        break;
      case 'escaped':
        this.report('패트롤 "라이더 더 이상 없음"이라며 손가락질');
        this.remark('escaped', s);
        break;
      case 'packed_up':
        this.report('런던 중심부 전역에 주전자 올라');
        this.remark('packed', s);
        break;
      case 'knocked_off':
        this.report(`${s.street}에서 라이더 낙차, 거리는 무사`);
        this.remark('thrown', s);
        break;
      case 'wheelie':
        if (e.seconds >= STUNTS.remark) this.remark('wheelie', s);
        break;
      case 'landed':
        if (e.trick !== 'spin') this.report(`${s.street}에서 공중제비, 허가 없이`);
        this.remark('turned', s);
        break;
      case 'fell':
        if (e.phones > 0) this.report(`${s.street}에 휴대폰 잠시 나와`);
        this.remark('fell', s);
        break;
      case 'item_used':
        // (A match's own things are between the riders.)
        if (e.kind === 'banana' || e.kind === 'ball' || e.kind === 'horn' || e.kind === 'vest' || e.kind === 'bird') break;
        if (e.kind === 'hands') this.report(`${s.street} 주인들 "팔이 여러 개였다"`);
        if (e.kind === 'queue') this.report(`${s.street}에 줄, 목적 추후 발표`);
        if (e.kind === 'stand') this.report(`${s.street} 일어섬, 대부분`);
        if (e.kind === 'feed') this.report(`${s.street}에 비둘기 모여, 회의록 작성 예정`);
        this.remark(e.kind, s);
        break;
      case 'slipped':
        this.report('패트롤, 바나나에 대한 입장 재검토');
        this.remark('slipped', s);
        break;
      case 'buyer_changed':
        if (s.buyer) this.report(`오늘은 ${s.buyer}에서 휴대폰 값을 더 쳐줍니다. 다른 매입처에도 통보됨`);
        break;
      case 'cut_found':
        this.remark('cut', s, { name: titled(e.name) });
        break;
      case 'heli_inbound':
        this.report('헬기 발견, 열쇠를 먼저 발견');
        this.remark('heli', s);
        break;
      case 'escalated':
        this.report('서류 검토됨');
        this.remark('golden', s);
        break;
      case 'reference':
        this.remark('reference', s, { name: e.number });
        break;
      case 'reclaimed':
        this.remark('reclaimed', s);
        break;
      case 'creator':
        this.remark('ned', s);
        break;
      case 'sprayed':
        if (e.hit) this.remark('marked', s);
        break;
      case 'hurt':
        // Reaching 0 is told as the hospital, which comes with the bust.
        if (e.value > 0) this.remark('hurt', s);
        break;
      case 'busted':
        this.report(e.how === 'hospital' ? '라이더 병원 이송, 휴대폰 보호 조치' : `라이더 검거, 휴대폰 ${e.lostPhones}대 주인에게`);
        this.clear();
        if (e.how === 'hospital') this.remark('hospital', s);
        break;
      default:
        break;
    }
  }
}

/** Whose subtitle it is. Colours by speaker are how public television has always done it. */
export function speakerClass(who: string): 'patrol' | 'street' | 'works' | 'advice' | 'online' {
  if (who === '시티 패트롤' || who === '패트롤 신고센터') return 'patrol';
  if (who === '시 공사') return 'works';
  if (who === '안내') return 'advice';
  if (who === 'WASH THIS') return 'online';
  return 'street';
}
