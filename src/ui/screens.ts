import { LOOK } from '../config';
import type { Device } from '../core/device';
import { resolutionName } from '../render/resolution';
import { TIME_LABEL, TIME_MODES } from '../sim/clock';
import { onAir, runSummary, sentence, titled } from './words';
import { type RunStats, newRunStats } from '../sim/runStats';
import { MISSIONS, PROGRAMMES, type MissionDef, type MissionId, type MissionRun } from '../sim/missions';
import type { MenuScreen } from './Menus';
import { type Settings, loadBest } from './settings';
import { STAGE } from '../map/stage';
import { partCard } from './tutorialWords';
import { howToPages } from './howto';
import type { ItemKind } from '../sim/items';
import type { MatchResult } from '../sim/versus';

/** What the menus can ask the game to do. */
export interface MenuActions {
  /** The game's live settings object. */
  settings: Settings;
  startMission: (id: MissionId) => void;
  /** VERSUS: against this many. */
  startMatch: (rivals: number) => void;
  resume: () => void;
  restart: () => void;
  toTitle: () => void;
  show: (screen: MenuScreen) => void;
  /** Called after any setting changes so it is applied and saved. */
  settingsChanged: () => void;
  /** Wipe cash, vehicles and upgrades. */
  startOver: () => void;
  /** Nothing has been learnt yet: the running order opens on the tutorial, not on Free Roam. */
  newcomer: () => boolean;
  /** Leave out this part of the tutorial. */
  movePart: () => void;
  /** What it is being played with: a pad's buttons are shown, or the screen's, not the keys. */
  device: () => Device;
  /** Pictures of the street items, by kind. */
  itemPictures: () => Partial<Record<ItemKind, string>>;
}

const OSM_URL = 'https://www.openstreetmap.org/copyright';
const ODBL_URL = 'https://opendatacommons.org/licenses/odbl/1-0/';
// FB-1211-21: the keys a first ride needs; the rest are in How to play.
const CONTROLS = 'WASD 주행 · E 훔치기 · F 사용(길게) · Shift 부스트 · Space 묘기 · Esc 일시정지   |   패드: RT/LT · 스틱 · RB 훔치기 · LB 사용 · X 부스트 · B 묘기   |   나머지: 플레이 방법';
const BY_HAND = '자전거는 알아서 갑니다. 손가락을 밀어 방향을 잡고, 뒤로 당겨 브레이크를 잡으세요. 나머지: 플레이 방법';
const controls = (a: MenuActions): string => (a.device() === 'touch' ? BY_HAND : CONTROLS);

const clock = (seconds: number): string => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;


export function titleScreen(a: MenuActions): MenuScreen {
  const best = loadBest();
  return {
    kind: 'title',
    title: 'GOD SAVE\nTHE PHONE',
    ident: '생방송',
    strap: `국가적 휴대폰 징발 사건, ${STAGE.short}에서 생중계`,
    subtitle: '만화로 그린 국가적 행사, 전 과정 생중계. 전부 허구입니다.',
    start: MISSIONS.findIndex((m) => m.id === (a.newcomer() ? 'tutorial' : 'free')),
    items: [
      ...MISSIONS.map((m) => {
        const b = best[m.id];
        const record = b ? `   최고 점수 ${b.score}${b.time !== undefined ? `, 최단 기록 ${clock(b.time)}` : ''}` : '';
        return { slot: onAir(m.hour), label: titled(m.title), hint: `${m.brief}${record}`, action: () => (m.id === 'versus' ? a.show(versusScreen(a)) : a.startMission(m.id)) };
      }),
      { label: '플레이 방법', action: () => a.show(helpScreen(a, () => a.show(titleScreen(a)))) },
      { label: '설정', action: () => a.show(settingsScreen(a, () => a.show(titleScreen(a)))) },
      { label: '크레딧 및 라이선스', action: () => a.show(creditsScreen(() => a.show(titleScreen(a)))) },
    ],
    // The OpenStreetMap credit is in the corner throughout, and in full under Credits (FB-1211-21).
    footer: controls(a),
  };
}

/** VERSUS: how many against. */
export function versusScreen(a: MenuActions): MenuScreen {
  const back = (): void => a.show(titleScreen(a));
  return {
    ident: '대전',
    title: '상대가 몇 명인가요?',
    subtitle: '3분 남짓, 몇 개의 거리에서. 휴대폰을 가장 많이 모은 사람이 이깁니다. 상대를 떨어뜨리세요. 패트롤은 나중에 모두에게 옵니다.',
    items: [
      ...['상대 1명', '상대 2명', '상대 3명'].map((label, i) => ({ label, action: () => a.startMatch(i + 1) })).reverse(),
      { label: '뒤로', action: back },
    ],
    onBack: back,
  };
}

const phones = (n: number): string => (n === 1 ? '휴대폰 1대' : `휴대폰 ${n}대`);

/** VERSUS: how it came out. */
export function matchScreen(a: MenuActions, r: MatchResult): MenuScreen {
  const you = r.order.find((p) => p.you)!;
  const first = r.order[0]!;
  const money = you.out ? '끝나기 전에 붙잡혀서 이번엔 돈이 없습니다.' : `가방: £${r.cash}${r.won ? `. 우승 보너스: £${r.bonus}` : ''}. 은행에 넣었습니다.`;
  return {
    kind: r.won ? 'result-win' : 'result-fail',
    ident: '결과',
    strap: '대전',
    title: r.won ? '승리' : `${first.name} 승리`,
    subtitle: you.out === 'hospital' ? money.replace('붙잡혀서', '병원에 실려 가서') : money,
    body: r.order.map((p, i) => ({ text: `${i + 1}. ${p.name}, ${phones(p.phones)}${p.out === 'patrol' ? ', 붙잡힘' : p.out ? ', 병원행' : ''}` })),
    items: [
      { label: '다시 하기', action: a.restart },
      { label: '상대 바꾸기', action: () => a.show(versusScreen(a)) },
      { label: '타이틀로', action: a.toTitle },
    ],
    onBack: a.toTitle,
  };
}

export function pauseScreen(a: MenuActions, mission: MissionDef, run: MissionRun): MenuScreen {
  return {
    kind: 'interlude',
    ident: '중간 방송',
    strap: '일시정지',
    title: '곧 돌아오겠습니다',
    subtitle: `${titled(mission.title)}: ${run.tutorial ? (partCard(run.tutorial, 'keys', 0)?.head ?? '') : run.objective}`,
    items: [
      { label: '방송 재개', action: a.resume },
      ...(run.tutorial ? [{ label: '다음 단계로 넘어가기', action: a.movePart }] : []),
      { label: '처음부터 다시', action: a.restart },
      { label: '플레이 방법', action: () => a.show(helpScreen(a, () => a.show(pauseScreen(a, mission, run)))) },
      { label: '설정', action: () => a.show(settingsScreen(a, () => a.show(pauseScreen(a, mission, run)))) },
      { label: '크레딧 및 라이선스', action: () => a.show(creditsScreen(() => a.show(pauseScreen(a, mission, run)))) },
      { label: '타이틀로', action: a.toTitle },
    ],
    footer: controls(a),
    onBack: a.resume,
  };
}

/** In pictures (FB-1226-2): `howto.ts` has the pages. */
export function helpScreen(a: MenuActions, back: () => void): MenuScreen {
  return {
    kind: 'help',
    ident: '시청자 안내',
    title: '플레이 방법',
    pages: howToPages(a.device(), a.itemPictures()),
    items: [{ label: '뒤로', action: back }],
    onBack: back,
  };
}

export function settingsScreen(a: MenuActions, back: () => void): MenuScreen {
  const s = a.settings;
  const hand = a.device() === 'touch';
  const percent = (v: number): string => `${Math.round(v * 100)}%`;
  const volume = (key: 'master' | 'music' | 'sfx' | 'voice' | 'ambience') => ({
    get: () => s[key],
    set: (v: number) => {
      s[key] = v;
      a.settingsChanged();
    },
    min: 0,
    max: 1,
    step: 0.1,
    format: percent,
  });
  return {
    ident: '수신 상태',
    title: '수상기 조정',
    subtitle: hand ? '줄의 왼쪽을 누르면 줄고, 오른쪽을 누르면 늘어납니다.' : '좌우로 조절합니다.',
    items: [
      { label: '전체 음량', slider: volume('master') },
      { label: '음악', slider: volume('music') },
      { label: '효과음', slider: volume('sfx') },
      { label: '음성', slider: volume('voice') },
      { label: '거리 소리', slider: volume('ambience') },
      { label: '음소거', toggle: { get: () => s.muted, set: (v) => ((s.muted = v), a.settingsChanged()) } },
      ...(hand ? [{ label: '버튼을 오른쪽에', hint: '가져오기·묘기·부스트는 오른쪽, 아이템은 왼쪽.', toggle: { get: () => s.actsRight, set: (v: boolean) => ((s.actsRight = v), a.settingsChanged()) } }] : [{
        label: '시점 감도',
        slider: { get: () => s.mouseSensitivity, set: (v: number) => ((s.mouseSensitivity = v), a.settingsChanged()), min: 0.2, max: 3, step: 0.2, format: (v: number) => `${v.toFixed(1)}x` },
      }]),
      {
        label: '시간대',
        slider: {
          get: () => TIME_MODES.indexOf(s.timeMode),
          set: (v) => ((s.timeMode = TIME_MODES[Math.round(v)] ?? 'cycle'), a.settingsChanged()),
          min: 0,
          max: TIME_MODES.length - 1,
          step: 1,
          format: (v) => TIME_LABEL[TIME_MODES[Math.round(v)] ?? 'cycle'] ?? '',
        },
      },
      ...(hand ? [] : [
        {
          label: '해상도',
          slider: { get: () => s.resolution, set: (v: number) => ((s.resolution = Math.round(v)), a.settingsChanged()), min: 0, max: LOOK.heights.length - 1, step: 1, format: (v: number) => resolutionName(Math.round(v)) },
        },
        { label: '모션 블러', toggle: { get: () => s.motionBlur, set: (v: boolean) => ((s.motionBlur = v), a.settingsChanged()) } },
        { label: '필름 그레인', toggle: { get: () => s.grain, set: (v: boolean) => ((s.grain = v), a.settingsChanged()) } },
      ]),
      { label: '처음부터 시작', hint: '자전거 한 대와 빈 지갑으로 돌아갑니다.', action: () => a.show(startOverScreen(a, () => a.show(settingsScreen(a, back)))) },
      { label: '뒤로', action: back },
    ],
    onBack: back,
  };
}

function startOverScreen(a: MenuActions, back: () => void): MenuScreen {
  return {
    title: '처음부터 시작할까요?',
    subtitle: '맡긴 돈, 탈것, 업그레이드, 베이프가 모두 사라집니다. 되돌릴 수 없습니다.',
    items: [
      { label: '아니요, 그대로 둡니다', action: back },
      { label: '네, 지웁니다', action: () => (a.startOver(), back()) },
    ],
    onBack: back,
  };
}

export function creditsScreen(back: () => void): MenuScreen {
  return {
    ident: '방송 종료',
    title: '크레딧 및 라이선스',
    body: [
      { text: '지도 데이터' },
      { text: '지도 데이터: OpenStreetMap, © OpenStreetMap 기여자.', href: OSM_URL },
      { text: '이 게임의 거리 배치, 건물 외곽선과 높이는 Open Database License(ODbL) 1.0으로 제공되는 OpenStreetMap 데이터에서 가져왔습니다. 이 프로젝트에 추출·가공된 지도 데이터는 ODbL을 따릅니다.' },
      { text: 'Open Database License 1.0 — opendatacommons.org/licenses/odbl/1-0/', href: ODBL_URL },
      { text: 'www.openstreetmap.org/copyright', href: OSM_URL },
      { text: '그 밖의 모든 것' },
      { text: 'Pedestrians and how they move: Microsoft Rocketbox (MIT, Copyright (c) 2020 Microsoft). From Sketchfab, under CC BY 4.0, all changed for the game: the cars and box truck by Daniel Zhabotinsky (Ace \'11, Kiri \'10, Sigil \'07, Urban \'10, LCT 3000 \'07), the Patrol motorbike by solid3DDD (Sport touring motorcycle), the hand sprayer by Pixman (Garden Pump Sprayer). All other models and HUD art are generated by the game’s own code; music and many sounds were generated for it with Higgsfield (ElevenLabs Music, Seed Audio, Mirelo), and short tunes are played by the MuseScore General soundfont (MIT); wall and ground textures start from CC0 photographs by Poly Haven (polyhaven.com); the letters on the shop signs are outlines made from 35 typefaces under the SIL Open Font License (openfontlicense.org), listed with their makers in the full list below. Every business and character is invented. "City Patrol" is an invented force; any resemblance to a real police service is unintended. This is a cartoon, not a how-to.' },
      { text: '크레딧과 라이선스 전문 보기', href: `${import.meta.env.BASE_URL}licences.txt` },
      { text: 'Creative Commons Attribution 4.0 — creativecommons.org/licenses/by/4.0/', href: 'https://creativecommons.org/licenses/by/4.0/' },
      { text: '"시빅 원"은 가상의 방송사입니다. 실제 방송사와 아무 관련이 없으며 라이선스도 없습니다.' },
      { text: 'Three.js, Rapier, Howler.js, Vite, TypeScript로 만들었습니다.' },
    ],
    items: [{ label: '뒤로', action: back }],
    onBack: back,
  };
}

export function resultScreen(a: MenuActions, mission: MissionDef, run: MissionRun, score: number, newBest: boolean, stats: RunStats = newRunStats()): MenuScreen {
  const won = run.status === 'won';
  // FB-1211-11: the mission after this one, round to the first.
  // (After the tutorial, that is Free Roam; nothing leads back to it.)
  const at = PROGRAMMES.findIndex((m) => m.id === mission.id);
  const next = PROGRAMMES[(at + 1) % PROGRAMMES.length]!;
  return {
    kind: won ? 'result-win' : 'result-fail',
    ident: 'RESULT',
    strap: titled(mission.title),
    title: won && run.tutorial ? '튜토리얼 완료' : won ? '임무 완료' : '임무 실패',
    subtitle: won ? `${clock(run.time)}에 종료. ${STAGE.short}에서의 방송을 마칩니다.` : `${sentence(run.failReason)}. 합창단으로 돌아갑니다.`,
    body: [{ text: `점수 ${score}${newBest ? ', 신기록' : ''}` }, ...runSummary(stats).map((text) => ({ text }))],
    items: [
      ...(won ? [{ label: `다음: ${titled(next.title)}`, action: () => a.startMission(next.id) }] : []),
      { label: won ? '다시 하기' : '다시 도전', action: a.restart },
      ...(won ? [] : [{ label: `다음: ${titled(next.title)}`, action: () => a.startMission(next.id) }]),
      { label: '타이틀로', action: a.toTitle },
    ],
    onBack: a.toTitle,
  };
}
