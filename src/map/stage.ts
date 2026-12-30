/**
 * The West End is one map (D-034; it was two, a stage each, from D-011 to 24 Dec 2026): Soho and Oxford Street, Seven Dials and
 * Covent Garden, from one bake. A stage is where a programme comes from: where it starts, its missions, who rides where in it.
 *
 * World positions are as they were on both of the old maps, which shared one projection origin.
 *
 * Chosen by `?stage=<id>` in the browser. No imports from config: config reads this.
 */

import type { StartSpec } from './starts';

export type StageId = 'soho' | 'dials';

export interface StagePlace {
  name: string;
  kind: string;
  lat: number;
  lon: number;
  spawn?: boolean;
}

/** What there is on the map, whichever programme is on. */
export interface TheMap {
  /** WGS84 playable bbox. */
  bbox: { south: number; west: number; north: number; east: number };
  /** Cached OSM extracts (repo-relative) and the bbox each was fetched for. What is in more than one is taken from the first. */
  osm: readonly { file: string; bbox: { south: number; west: number; north: number; east: number } }[];
  /** Under public/: where the baked city, collision and nav go. */
  mapDir: string;
  /** Hand-placed named places; spawns are snapped to the nearest road. The third spawn seeds the reach flood (`ReachGrid`, plan-cuts, route), so it must be on the open street network. */
  places: StagePlace[];
  /** The Deep Line's stairs, police posts and finger posts, by place name. */
  tube: [string, string][];
  stationPlaces: string[];
  fingerPosts: string[];
  posts: [string, number, number, 'traffic' | 'selfie' | 'dance' | 'notebook'][];
  bushes: string[];
  /** Shopping streets beyond the shared list. */
  shopping: string[];
  /** Streets given over to people (PEOPLE_STREET): no traffic, a crowd on the carriageway, benches. */
  people: string[];
  /** Street acts (ACTS): where, which way they face, and what they are. */
  acts: { x: number; z: number; h: number; kind: 'gold' | 'silver' }[];
  /**
   * Built by hand at runtime (src/slice/landmarks.ts) instead of from the bake: the OSM way or node it stands for. The bake
   * drops a way and every part inside it, keeps its outline as one plain collision wall, and lists it in nav.landmarks.
   */
  landmarks: StageLandmark[];
  /** What the map does not say, and the bake is to know, of a way by its number. */
  tags: Readonly<Record<number, Readonly<Record<string, string>>>>;
  /** City Works' boards on each side; along the north and the south edge, by which half of the map it is (`split`, x). */
  closed: Record<'west' | 'east' | 'north' | 'south' | 'northEast' | 'southEast', readonly string[]>;
  split: number;
}

/** Where a programme comes from. */
export interface District {
  id: StageId;
  /** On the title. */
  title: string;
  /** Where the coverage is "from" (strapline, sign-off). */
  short: string;
  /** Its missions' starts, by place name (`MissionDef.spawn` counts in these); the first is where Free Roam starts. */
  spawns: readonly [string, string, string, string];
  /** The fountain that washes dye off, by place name. */
  fountain: string;
  /** FB-1211-5: missions that start on a named road rather than at a baked spawn (by mission id). */
  starts: Partial<Record<'tutorial' | 'free', StartSpec>>;
  /** The courier mate's slow loop of main roads, in order (4 to 6 points). */
  courierLoop: [number, number][];
  /** Copy that names places: the commentator's local lines, the ticker. */
  local: readonly (readonly [string, string])[];
  ticker: readonly string[];
}

export type Stage = TheMap & District;

export interface StageLandmark {
  id: 'market' | 'church' | 'dial' | 'chapel' | 'hut' | 'kiosk' | 'tea' | 'shed' | 'opera';
  type: 'way' | 'node';
  osm: number;
  /** Collision height (m). */
  h: number;
  /** Step 499: it stands on another building, so high up (m): what is under that stays the bake's. */
  on?: number;
}

/** About 1,460 m by 710 m inside the barriers: from Regent Street and Oxford Circus to Bow Street and the piazza. */
const WEST_END: TheMap = {
  bbox: { south: 51.5106, west: -0.1425, north: 51.5172, east: -0.1212 },
  osm: [
    { file: 'data/soho-overpass.json', bbox: { south: 51.5108, west: -0.1425, north: 51.5172, east: -0.128 } },
    { file: 'data/dials-overpass.json', bbox: { south: 51.5106, west: -0.1312, north: 51.5168, east: -0.1212 } },
  ],
  mapDir: 'assets/map',
  places: [
    { name: 'Oxford Circus', kind: 'junction', lat: 51.51517, lon: -0.14189, spawn: true },
    { name: 'Tottenham Court Road', kind: 'junction', lat: 51.51628, lon: -0.13035, spawn: true },
    { name: 'Soho Square', kind: 'square', lat: 51.5153, lon: -0.13215, spawn: true },
    { name: 'Golden Square', kind: 'square', lat: 51.51165, lon: -0.1371, spawn: true },
    { name: 'Carnaby Street', kind: 'street', lat: 51.51325, lon: -0.1389 },
    { name: 'Berwick Street Market', kind: 'street', lat: 51.5135, lon: -0.1342 },
    { name: 'Great Marlborough Street', kind: 'street', lat: 51.5143, lon: -0.1395 },
    { name: 'Cambridge Circus', kind: 'junction', lat: 51.5131, lon: -0.1287, spawn: true },
    { name: 'Seven Dials', kind: 'junction', lat: 51.51381, lon: -0.12686, spawn: true },
    { name: 'Covent Garden Piazza', kind: 'square', lat: 51.51168, lon: -0.12318, spawn: true },
    { name: 'Covent Garden', kind: 'junction', lat: 51.51296, lon: -0.12424 },
    { name: 'Neal Street', kind: 'street', lat: 51.51446, lon: -0.12645 },
    { name: 'Long Acre', kind: 'street', lat: 51.51268, lon: -0.12573 },
    { name: 'Denmark Street', kind: 'street', lat: 51.51553, lon: -0.12955 },
  ],
  tube: [['THE DEEP LINE: CIRCUS STAIRS', 'Oxford Circus'], ['THE DEEP LINE: EASTERN STAIRS', 'Tottenham Court Road'], ['THE DEEP LINE: MARKET STAIRS', 'Covent Garden']],
  stationPlaces: ['Oxford Circus', 'Tottenham Court Road', 'Covent Garden'],
  fingerPosts: ['Oxford Circus', 'Soho Square', 'Golden Square', 'Tottenham Court Road', 'Cambridge Circus', 'Seven Dials', 'Covent Garden Piazza', 'Covent Garden'],
  posts: [
    ['Oxford Circus', 14, 14, 'traffic'],
    ['Soho Square', 22, 26, 'selfie'],
    ['Golden Square', -18, 14, 'dance'],
    ['Tottenham Court Road', -14, 10, 'notebook'],
    ['Cambridge Circus', 16, -14, 'traffic'],
    ['Seven Dials', 12, 12, 'selfie'],
    ['Covent Garden Piazza', -16, 12, 'dance'],
  ],
  bushes: ['Soho Square Gardens', 'Golden Square', "St Anne's Churchyard", 'Phoenix Garden', "St Paul's Churchyard", 'St Giles in the Fields'],
  // The rest of Neal Street and the piazza are footways already; what is named here is the stretch still mapped as a road.
  people: ['Oxford Street', 'Neal Street'],
  shopping: [
    'Neal Street', 'Long Acre', 'Shorts Gardens', 'Endell Street', 'Mercer Street', 'Shelton Street', 'Floral Street', 'King Street', 'James Street',
    'Henrietta Street', 'Russell Street', 'Wellington Street', 'Bow Street', 'Garrick Street', 'Bedford Street', 'Southampton Street', 'Upper St Martin\'s Lane',
    'St Martin\'s Lane', 'Neal\'s Yard', 'Covent Garden', 'The Piazza', 'Catherine Street', 'St Giles High Street',
  ],
  // A gold statue holding a phone up like a torch, before St Paul's portico; a silver one sitting on nothing, north of it.
  acts: [
    { x: 824, z: 253.6, h: 0.95, kind: 'gold' },
    { x: 804, z: 229, h: 1.9, kind: 'silver' },
  ],
  // The market hall and St Paul's are mapped as dozens of raised parts the bake can only stack; the sundial is a node.
  landmarks: [
    // The timbered hut in Soho Square (GFX-MAP, step 163).
    { id: 'hut', type: 'way', osm: 40952629, h: 8 },
    // Step 286 (src/slice/huts.ts): a paper kiosk on Little Argyll Street, a tea hut off Regent Street, the shed in Golden Square.
    { id: 'kiosk', type: 'way', osm: 1342095480, h: 3.2 },
    { id: 'tea', type: 'way', osm: 65489546, h: 3.4 },
    { id: 'shed', type: 'way', osm: 1334265514, h: 2.8 },
    { id: 'market', type: 'way', osm: 633369346, h: 10 },
    { id: 'church', type: 'way', osm: 173544229, h: 14 },
    { id: 'dial', type: 'node', osm: 344093927, h: 6 },
    // FB-1211-15: the old Soho Baptist Chapel on Shaftesbury Avenue, which the bake gave a shopfront.
    { id: 'chapel', type: 'way', osm: 96237054, h: 16 },
    // The opera house's portico, on the shops under it: its gable's outline, which has its columns in it (GFX-MAP, step 499).
    { id: 'opera', type: 'way', osm: 633220236, h: 23, on: 4.5 },
  ],
  // The opera house's walls are stone; the map gives their colour and not what they are. The shops under the portico are one storey: what is over them is its own foot.
  tags: { 633220239: { 'building:material': 'stone' }, 633220238: { 'building:material': 'stone', height: '4.5' } },
  split: 340,
  closed: {
    west: ['메이페어는 방문을 사양한다고 전해왔습니다. 휴대폰은 모두 뒤쪽에 있습니다.', '이 서쪽은 모든 것이 더 비쌉니다. 훔쳐도 손해입니다.', '메이페어로 가는 길은 더 좋은 것으로 재포장 중입니다. 돌아가십시오.'],
    north: ['피츠로비아는 쉬는 중입니다. 성가시게 굴려면 반대쪽으로 가십시오.', '이 공사는 1998년에 끝났습니다. 우리는 이 바리케이드가 좋아졌습니다.', '이 북쪽은 수년째 아무도 방치된 적이 없습니다. 소호로 가십시오.'],
    south: ['피카딜리는 행렬 때문에 통제 중입니다. 아무도 그 행렬을 본 적이 없는데, 그게 왕실 행렬이라는 증거입니다.', '이 남쪽은 휴대폰이 목걸이에 달려 있습니다. 소호는 뒤쪽입니다.', '저 구덩이는 다른 자치구에서 빌려온 것입니다. 반대쪽으로 돌아가십시오.'],
    east: ['킹스웨이는 의전을 위해 확장 중입니다. 오신 길로 돌아가십시오.', '이 너머는 변호사들입니다. 그들도 휴대폰이 있습니다. 그냥 두십시오.', '스트랜드는 통제 중입니다. 노면전차 때부터 파업 중입니다.'],
    northEast: ['블룸스버리는 독서 중입니다. 조용히 하시고 자전거는 남쪽으로.', '박물관에는 남의 것이었던 물건이 충분히 많습니다.', '홀본은 당신에 대해 전해 들었습니다. 별로 감동하지 않았습니다.'],
    southEast: ['강은 저쪽이고, 자전거는 들어갈 수 없습니다. 광장으로 돌아가십시오.', '트라팔가 광장은 공무 중인 비둘기로 가득합니다.', '스트랜드는 행렬 때문에 통제 중입니다. 아무도 그 행렬을 본 적이 없는데, 그게 왕실 행렬이라는 증거입니다.'],
  },
};

const SOHO: District = {
  id: 'soho',
  title: '소호와 옥스퍼드 스트리트',
  short: '소호',
  spawns: ['Oxford Circus', 'Tottenham Court Road', 'Soho Square', 'Golden Square'],
  fountain: 'Soho Square',
  // On Oxford Street itself, east of the Circus, with the crowd and no traffic (it is a people street).
  starts: {
    tutorial: { road: 'Oxford Street', from: 'Oxford Circus', ahead: 30, toward: Math.PI / 2 },
    free: { road: 'Oxford Street', from: 'Oxford Circus', ahead: 30, toward: Math.PI / 2 },
  },
  local: [['소호의 {day}입니다.', '이 자전거는 다른 사람 것이라고 합니다.']],
  ticker: ['옥스퍼드 스트리트, 추후 공지까지 혼잡 지속', '리전트 스트리트 공사 콘, 11년째', '소호 스퀘어 비둘기, 여전히 그 자리'],
  courierLoop: [[47, -217], [-163, -178], [-297, -22], [-43, -73], [218, -193]],
};

const DIALS: District = {
  id: 'dials',
  title: '세븐다이얼스와 코벤트 가든',
  short: '세븐다이얼스',
  spawns: ['Seven Dials', 'Tottenham Court Road', 'Cambridge Circus', 'Covent Garden Piazza'],
  fountain: 'Seven Dials',
  starts: {
    // The mapped carriageway of Neal Street, heading south-east towards Covent Garden.
    tutorial: { road: 'Neal Street', from: 'Neal Street', ahead: 55, toward: 2.43 },
  },
  local: [
    ['세븐다이얼스의 {day}입니다.', '일곱 개의 길, 여섯 개의 다이얼, 자전거 한 대. 산수는 유리하지 않습니다.'],
    ['그럼 광장으로 넘어가겠습니다.', '저글러가 저글링 중입니다. 여러 명이 그 저글러를 찍고 있습니다. 어떻게 될지 아시겠죠.'],
  ],
  ticker: ['코벤트 가든 저글러, 여전히 저글링 중이라고 관계자 확인', '세븐다이얼스 해시계 "어딘가에는 맑음"', '닐 스트리트, 추후 공지까지 혼잡 지속', '시장 회관 "아무도 필요 없는 것들로 가득"이라고 시장 회관 밝혀', '살아있는 조각상 움직여, 관객 환불 요구'],
  courierLoop: [[580, 38], [708, 303], [425, 82], [438, -167], [577, -31]],
};

export const STAGES: Record<StageId, Stage> = { soho: { ...WEST_END, ...SOHO }, dials: { ...WEST_END, ...DIALS } };

function pick(): StageId {
  let id: string | null | undefined;
  if (typeof location !== 'undefined') id = new URLSearchParams(location.search).get('stage');
  return id && id in STAGES ? (id as StageId) : 'soho';
}

/** The stage this page is for. */
export const STAGE: Stage = STAGES[pick()];
