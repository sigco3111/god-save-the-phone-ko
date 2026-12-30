import type { Rng } from '../core/rng';

/** Short invented lines. Pools are picked by situation; the same line never comes up twice in quick succession. */
export const BARKS = {
  low: [
    '접수했습니다. 범죄 접수 번호는... 잠깐, 볼펜 있는 사람?',
    '그 자리에 계실 수 있나요? 40분에서 60분, 업무 시간 기준으로 도착하겠습니다.',
    '차 아직 돌아가나? 좋아. 서류 위에 비스킷 하나 올려놔.',
    '자전거 한 대 확인. 수상한 것일 수도, 회의에 늦은 것일 수도. 이거 한 입 먹고 보겠습니다.',
    '부인, 서류에 관한 서류를 작성해 주셔야겠습니다.',
    '생선튀김집 먼저, 추격은 그다음. 아마 규정집에 있을 겁니다.',
    '대런, 카메라 앞에서 한 바퀴 돌아봐. 지역 사회 교류다.',
    '보실 것 없습니다, 그냥 범죄입니다. 가 보세요, 저 통화 대기 중입니다.',
  ],
  online: ['온라인으로 신고해 주세요.', '시민의 전화는 중요합니다. 기다리신 뒤 온라인으로 신고해 주세요.', '범죄를 선택해 주셔서 감사합니다. 웹사이트는 이용해 보셨나요?', '절도는 1번, 절도에 관한 서류는 2번을 눌러 주세요.', '대기 순번은 406번입니다.', '계정으로 서류가 발송되었습니다.'],
  officer: ['접수 번호 여기 있습니다. 그런데 내 차는 어디 갔지?', '접수. 철함. 망각. 다음.', '전부 봤습니다. 컵에 적어뒀습니다.'],
  escalated: ['상향 처리되었습니다. 누군가 첨부 파일을 열었습니다.', '좋아. 스프레드시트로 갔습니다. 이제 큰일 났습니다.', '접수 번호가 상향 처리되었습니다.', '샤론이 볼펜을 찾았습니다.'],
  shout: ['휴대폰 도둑! 휴대폰 도둑!', '도둑! 도둑! 도둑!', '저 자전거 세워!', '누구 좀 해봐요! 저는 당연히 아니고.', '방금 봤어요? 찍은 사람 있어요?', '저놈이 가져갔어!', '누가 좀 잡아요!', '야! 그거 휴대폰이야!', '패트롤 불러!', '찍고 있어요!'],
  victim: ['내 휴대폰 가져갔어요!', '내 인생 전부가 거기 들어 있다고요!', '또야! 벌써 세 번째라고!', '그거 내 휴대폰이에요!', '서류는 벌써 냈다고요!', '또 한 명이네.'],
  mouth: ['저건 골목이고, 이건 차입니다. 우리는 서로 이해했습니다.', '용의자가 연석 없는 곳으로 갔습니다. 대기합니다. 영구히.', '이거 긁히면 안 됩니다. 제가 서명하고 받았습니다.'],
  packed: ['이 정도면 됐습니다. 주전자 올리고, 클립보드 내려놓으세요.', '전 대원, 할 수 있는 만큼 했습니다. 얼마간은요.'],
  tube: ['용의자가 딥 라인으로 내려갔습니다. 제겐 표가 없습니다.'],
  mid: [
    '2호기, 추격 중... 잠깐, 저거 카페인가?',
    '용의자가 아주 빠릅니다. 저희도 원칙적으로는 빠릅니다.',
    '안내방송: 실례합니다, 비싼 것을 떨어뜨리셨습니다. 그리고 범죄 접수 번호도 여기 있습니다.',
    '지원 요청합니다. 지원 쪽은 휴식 요청 중입니다.',
    '관제, 시도했다는 점 확인합니다. 시도한 사실은 기록에 남습니다.',
  ],
  serious: ['이제 진지하게 대응합니다.', '모두 진지한 표정 하세요. 비스킷 말고, 표정만요.'],
  high: ['전 대원, 이제 "접수만" 하는 상황이 아닙니다.', '셀카는 취소. 비스킷은 나중을 위해 남겨두세요.'],
  cancelled: ['차는 취소되었습니다. 다시 말씀드립니다. 차는 취소입니다.'],
  heli: ['헬기가 떴습니다. 누군가 진짜로 열쇠를 찾았습니다.'],
  spotlight: ['공원에 조명을 비춥니다. 덤불을 껴안고 있다면 그 덤불도 보고서에 넣어주세요.', '조명에 잡혔습니다. 다들 손 흔들어 주세요.'],
  dog: ['보도에 개 부대 투입. 발목 조심하세요, 시 자산입니다.'],
  tea: ['철수합니다. 주전자는 스스로를 지켜보지 않습니다.', '2호기, 차 마시러 정차합니다. 작전상의 차입니다.', '전 대원 비스킷 시간. 용의자에게 선수를 쳐도 좋습니다.'],
  lost: ['놓쳤습니다. 그럼... 한 바퀴 돌겠습니다. 말 그대로는 아니고 그런 셈으로.', '시야 확보 불가. 수첩을 펴고, 사건을 접습니다.'],
  offroad: ['보도로 내려갔습니다. 그건 도로가 아니에요, 샤론. 보도는 5시 전엔 안 다닙니다.', '차도 밖입니다. 누군가 결재하기 전까지는 우리 부서 일이 아닙니다.'],
  stall: ['오토바이가 또 시동이 꺼졌습니다. 정비소에 삐졌다고 전해주세요.'],
  busted: ['좋아. 가방 속 휴대폰. 영수증은 언젠가 드립니다.', '기록에 남기겠습니다. 기록은 아주 깁니다.', '시민적이고 비례적인 방식으로 검거되었습니다.'],
  decoy: ['모퉁이에서 소리. 비싼 소리였다가 싼 소리였습니다. 확인해 보겠습니다.', '앞쪽에서 뭔가 깨졌습니다. 전 대원, 가서 보세요.'],
  brik: ['솔직히? 그냥 가지세요.', '오히려 잘됐어요, 친구.', '충전기도 가져가세요.'],
  chaser: ['그거 내 휴대폰이야!', '돌려줘!', '이번 달에 할부 끝냈다고!'],
  hero: ['야! 내 거리에서 그러지 마.', '그럼 한번 해봐.', '그 자전거에서 내려!'],
  filmer: ['이거 올릴 거야.', '다들 봐봐.', '잡았다.'],
  ned: ['가만히 있어, 아주 교육적인 썸네일이 될 거야.', '빨간색 잘 어울려. 오늘 밤에 올라간다.', '세차장은 저쪽이야, 영웅.'],
} as const;

export type BarkPool = keyof typeof BARKS;

/** Who a line comes from, as the HUD prints it. */
export const SPEAKER: Partial<Record<BarkPool, string>> = { online: '패트롤 신고센터', shout: '거리', victim: '피해자', ned: 'WASH THIS', chaser: '피해자', brik: '피해자', hero: '구경꾼', filmer: '구경꾼' };

/** Seconds before a line may be repeated, and between ordinary lines. */
const REPEAT = 10;
const GAP = 4.5;

export class BarkBox {
  private time = 0;
  private lastAny = -Infinity;
  private readonly lastSaid = new Map<string, number>();

  constructor(private readonly rng: Rng) {}

  step(dt: number): void {
    this.time += dt;
  }

  /** A number from the chatter's own stream. */
  roll(): number {
    return this.rng.next();
  }

  /** A fresh line for the street: it does not wait its turn on the radio. */
  line(pool: BarkPool): string | null {
    const fresh = BARKS[pool].filter((l) => this.time - (this.lastSaid.get(l) ?? -Infinity) >= REPEAT);
    if (fresh.length === 0) return null;
    const line = fresh[this.rng.int(fresh.length)]!;
    this.lastSaid.set(line, this.time);
    return line;
  }

  reset(): void {
    this.lastSaid.clear();
    this.lastAny = -Infinity;
  }

  /** A line, or null if it is too soon to speak. `urgent` lines talk over the gap. */
  pick(pool: BarkPool, urgent = false): string | null {
    if (!urgent && this.time - this.lastAny < GAP) return null;
    const fresh = BARKS[pool].filter((l) => this.time - (this.lastSaid.get(l) ?? -Infinity) >= REPEAT);
    if (fresh.length === 0) return null;
    const line = fresh[this.rng.int(fresh.length)]!;
    this.lastSaid.set(line, this.time);
    this.lastAny = this.time;
    return line;
  }
}
