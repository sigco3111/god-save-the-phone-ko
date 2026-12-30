import type { SurfaceKind } from './sim/impacts';
/**
 * All tunables live here. Systems must not bury magic numbers.
 *
 * WORLD AXIS CONVENTION (used everywhere: bake scripts, sim, view):
 *   - Units are metres. Origin is the bbox centre.
 *   - +X = east, +Y = up, -Z = north (so +Z = south).
 *   This is right-handed with Three.js defaults, and a top-down view with
 *   the camera's "up" set to -Z reads like a normal north-up map.
 */

import { PALETTE } from './palette';
import { STAGE } from './map/stage';

export const MAP = {
  /** WGS84 playable bbox. */
  bbox: STAGE.bbox,
  /** Local-metre projection origin: Soho's bbox centre, shared by every stage so world positions agree (STAGE-DIALS). */
  origin: { lat: 51.514, lon: -0.13525 },
  /** Equirectangular projection constants (metres per degree). */
  metresPerDegLon: 111_320,
  metresPerDegLat: 110_540,
} as const;

/** Loading: the longest each stage waits for its place on the bar to be seen (ms), `src/core/shown.ts`. */
export const LOADING = { wait: 120, /** LOAD: how long (ms) the town may be built in one go behind the title before the player is heard. */ breath: 30 } as const;

/** A file that did not come is asked for again after each of these (ms). */
export const DOWNLOAD = { waits: [500, 1500, 4000, 8000] } as const;

export const SIM = {
  /** Fixed simulation rate. */
  hz: 60,
  /** Largest frame delta fed to the accumulator (s). Stops a tab-switch exploding the sim. */
  maxFrameDt: 0.25,
  /** Hard cap on sim steps per rendered frame. */
  maxStepsPerFrame: 8,
  /** Seed for the sim RNG. No Math.random() in sim code. */
  seed: 0x50_4e_53_4e,
} as const;

export const PHYSICS = {
  gravity: { x: 0, y: -9.81, z: 0 },
} as const;

/**
 * MOBILE (D-053): played with the thumbs. `reach`: how far one slides for full lock (px); `dead`: how much of that does nothing;
 * `bend`: gentle near the middle; `brake`: pulled back this far, it brakes; `still`: under this (m/s) it has stopped; `upright`: less far
 * down than this share of how far across is a thumb swinging, not braking.
 */
export const TOUCH_PAD = { reach: 52, dead: 0.1, bend: 1.35, brake: 0.55, still: 0.6, upright: 0.8 } as const;

/** MOBILE: pixels per point, sharpest first; a step down after this long (s) under this many frames a second. Portrait sees this much more, up and down. */
export const PHONE_PICTURE = { ratios: [1.6, 1.3, 1], slow: 40, after: 4, settle: 6, /** At so many frames a second for so long (s; twice that each time it was not kept up) it goes back up a step. */ quick: 55, again: 20, /** How near the haze comes for one that has gone down (`PHONE_LESS`), a share of what it was. */ haze: 0.6, fov: 24 } as const;

export const RENDER = {
  maxPixelRatio: 2,
  /** Ground bounce: hemisphere light's lower colour, as a fraction of the sky's. */
  groundBounce: { r: 0.78, g: 0.72, b: 0.66 },
  fovDeg: 60,
  near: 0.2,
  far: 4000,
  /** Overcast sky. */
  sunPosition: { x: -0.35, y: 1, z: 0.5 },
  /** Dark apron under and around the baked city so the edge of the world is not sky. */
  apronSize: 8000,
  apronColor: 0x2a2d31,
} as const;

/**
 * The PS2-era image (docs/archive/ART_DIRECTION_PS2.md): perspective-correct, trilinear, vertex-lit, long haze. These are the defaults;
 * the live values are in `renderSettings` (src/render/look.ts).
 */
export const LOOK = {
  /**
   * Internal height choices, 0 = native canvas resolution (the default, multisampled). The others go through an offscreen
   * target and a bilinear upscale: 448 lines is the period framebuffer.
   */
  heights: [0, 720, 448] as readonly number[],
  resolution: 0,
  samples: 4,
  /** Optional film grain strength when switched on. */
  grain: 0.035,
  /** Haze begins at this fraction of its far distance (which is a DAYNIGHT key). */
  fogNearFraction: 0.16,
  /** [ ] scale the haze distance. */
  fogScaleStep: 0.1,
  fogScaleMin: 0.3,
  fogScaleMax: 2,
  anisotropy: 4,
  mipBias: 0,
  /** Most a landmark may fade into the haze (1 = all the way). Below `Low` metres it fades fully, above `High` it is capped. */
  landmarkHaze: 0.72,
  landmarkHazeLow: 12,
  landmarkHazeHigh: 75,
  /** Awnings fade out between these distances from the camera (m), so a shopfront never blinds the player. */
  awningFade: { gone: 1.1, full: 2.6 },
  /** People and vehicles thin out over this last stretch, inside their spawn rings, so nobody pops in. */
  figureFade: { from: 104, to: 124 },
  /** How much of the sky vehicles pick up. */
  gloss: { paint: 0.34, glass: 0.5 },
  vehicleFade: { from: 150, to: 178 },
  /** A chunk is hidden this far past the end of the haze, and shown again this far before it (m). */
  cullHide: 30,
  cullShow: 6,
} as const;

/** Contact shadows, coronas and light trails (src/render/Effects.ts). Sizes in metres. */
export const EFFECTS = {
  shadowOpacity: 0.42,
  shadow: { ped: 0.42, moped: 0.75, tree: 2.1 },
  corona: {
    lamp: 3.2,
    signal: 0.9,
    belisha: 1.6,
    head: 1.7,
    tail: 0.85,
    /** Signals and belishas show a little even by day. */
    dayLevel: 0.22,
    strength: 0.75,
    /** Pulled this far towards the camera so a lamp does not clip its own glow. */
    bias: 0.4,
    maxPixels: 220,
  },
  /** Step 70, a zebra crossing's beacon: seconds from one flash to the next, how dim it goes between, how far apart (m) two are for a whole beat between them. */
  blink: { period: 1.6, low: 0.1, apart: 17 },
  colors: { lampAmber: PALETTE.sodium, lampWhite: PALETTE.coolWhite, head: 0xfff0d0, tail: 0xff2a1c, belisha: 0xffa024 },
  /**
   * GFX-MAP, step 168: the mark on the ground where there is something to ride to (`src/render/MarkerView.ts`): the ring's line and its soft
   * edges (m), the light inside it (as a share of the way in, and how strong), its light upwards (m, strength), in `dashes`
   * that go round at `turn` rad/s; the column's half width and height (m) and strength; seconds to come and to go.
   */
  marker: { line: 0.07, soft: 0.12, inside: 0.5, glow: 0.2, wall: 1.0, wallGlow: 0.3, dashes: 12, turn: 0.35, sides: 72, beam: 0.55, high: 60, beamGlow: 0.5, ring: 0.85, fade: 0.45 },
  /** GFX-MAP, step 65: headlamps on the road at night: how far they reach (m), how wide they get beyond the vehicle's own width, how many times brighter the road is (step 118). `rider`: the same for the rider's own, which begins `ahead` m on (step 165). `tail`: what the tail lamps redden behind, at rest and braking, of that (step 127). */
  beam: { length: 13, spread: 3.4, gain: 16, color: 0xfff0cc, tail: { length: 5.5, spread: 1.4, level: 0.35, brake: 1 }, rider: { ahead: 3, wide: 7, far: 26, level: 0.3 } },
  trail: { seconds: 0.35, points: 14, width: 0.16, opacity: 0.5 },
} as const;

export const INPUT = {
  /** Gamepad stick deadzone (0..1). */
  stickDeadzone: 0.18,
} as const;

/**
 * Player bike: arcade handling on top of a Rapier kinematic character controller.
 * Speeds in m/s, accelerations in m/s², angles in radians, rates per second.
 */
export const BIKE = {
  /** Upright capsule used for collisions (wheels and body are visual only). */
  capsuleRadius: 0.4,
  capsuleHalfHeight: 0.35,
  /** Gap the character controller keeps from surfaces (m). */
  skin: 0.03,
  /** The ground (road, pavements, kerbs): the bike reads its height and never collides with it. */
  groundGroup: 0x0008,
  /** Kerbs and steps up to this height are ridden straight over, up or down (m). */
  stepHeight: 0.3,
  /** The collision capsule rides this far off the ground. */
  clearance: 0.05,
  gravity: 22,

  maxSpeed: 15,
  maxReverseSpeed: 3.5,
  /** Throttle acceleration at standstill; tapers linearly to zero at top speed. */
  accel: 11,
  /** Never let the taper drop below this fraction, so the last few m/s are not sluggish. */
  accelFloor: 0.18,
  brakeDecel: 20,
  reverseAccel: 5,
  /** Coasting deceleration with no throttle. */
  rollDecel: 1.6,

  boostAccel: 20,
  /** Near, but not past, a five-star patrol car: boost is for reaching the next gap in the wall. */
  boostMaxSpeed: 18,
  /** Seconds of boost in a full tank. */
  boostTank: 2.4,

  /** How fast the bars follow the input, and how fast they centre again. */
  steerRate: 7,
  steerReturnRate: 10,
  /** Yaw rate at full lock: at walking pace and at top speed. */
  turnRateLow: 2.5,
  turnRateHigh: 1.25,
  /** Below this speed the turn rate scales down to zero, so the bike cannot spin on the spot. */
  turnMinSpeed: 2.5,
  /** Fraction of the walking-pace turn rate available at a standstill with the throttle open (to steer off a wall). */
  blockedTurnScale: 0.55,

  /** Sideways velocity bleeds off at this rate while the tyres grip. */
  grip: 14,
  /** Cornering demand (speed x yaw rate) above this breaks traction. */
  gripLimit: 18,
  /** Sideways bleed rate while sliding. */
  slideGrip: 4.5,
  /** Traction returns once demand is under gripLimit x this and the slip is below slideRecoverSlip. */
  slideRecoverFactor: 0.85,
  slideRecoverSlip: 1.6,
  /** Extra forward deceleration while sliding. */
  slideScrub: 2.5,

  handbrakeGrip: 1.4,
  handbrakeDecel: 9,
  handbrakeTurnBoost: 1.5,

  maxLean: 0.52,
  slideLean: 0.12,
  leanRate: 9,

  /** A tick that climbs at least this much (m) is a kerb; the bike keeps this fraction of its speed, three times over. */
  kerbRise: 0.05,
  kerbSpeedKeep: 0.985,
  /** Losing more than this (m/s per second) to a collision counts as touching a wall. */
  wallContactLoss: 3,
  /** On a glancing hit the nose swings along the wall at this rate, if the deflection is under the max angle. */
  wallAlignRate: 4.5,
  wallAlignMaxAngle: 1.1,
  wallAlignMinSpeed: 1,
  /**
   * FB-1211-6, corner slip: riding along a run of fronts, the next front often stands a little further out and the capsule
   * stopped dead on its corner. When a move at `minSpeed` or more keeps under `blocked` of its length, look `steps` metres
   * to each side: if from there a move of `look` metres the same way would get `clear` of it through, the corner is small, so ease out
   * sideways at `rate` m/s (plus `carry` of the move) keeping `keep` of the speed per tick. A long wall frees nothing
   * within `steps` (at `look` 1.6 m and `clear` 0.85, nothing hit at more than about 26 degrees), and below that angle
   * the plain slide already keeps over `blocked` of the move, so walls stop or slide the ride as before.
   */
  cornerSlip: { minSpeed: 3, blocked: 0.85, steps: [0.2, 0.4, 0.6], /** A sidestep counts if it gets this share of the way out. */ stepped: 0.8, look: 1.6, clear: 0.85, rate: 5, carry: 18, keep: 0.97 },

  /** A sudden loss of at least this much speed counts as an impact (for the debug overlay). */
  impactSpeed: 4,
  /** Reset to the spawn when below this height or outside the playable bounds by this margin. */
  fallResetY: -6,
  outOfBoundsMargin: 6,
} as const;

/** Procedural low-poly moped + rider. Dimensions in metres. */
export const BIKE_MODEL = {
  wheelRadius: 0.27,
  wheelWidth: 0.11,
  wheelSegments: 20,
  wheelbase: 1.25,
  /** Max visual steering angle of the front fork. */
  barSteer: 0.5,
  /** Rate at which each wheel follows a kerb, so a 14 cm step is a lift of the nose, not a teleport; and the camera, which barely notices. */
  heightFollowRate: 18,
  cameraFollowRate: 6,
  colors: {
    body: 0xd5432f,
    accent: 0xf2e7c8,
    trim: 0x2b2d33,
    light: 0xfff2b0,
    tail: 0xd8231c,
  },
} as const;

/** Pedestrians: a recycled pool walking the baked pavement graph around the player. */
export const PEDS = {
  count: 360,
  /** New walkers appear in this ring around the player (m), where LOOK.figureFade has them invisible. */
  spawnMin: 124,
  spawnMax: 146,
  /** At start-up (and after a respawn) they may appear this close. */
  initialMin: 12,
  /** Put down (reset, respawn) less than this from where they were (m), the rider finds the same people and cars there. */
  sameStreet: 40,
  /** Walkers further than this from the player are recycled. */
  despawn: 156,
  /** Chance that a new walker appears ahead of the player rather than anywhere in the ring. */
  spawnAheadBias: 0.6,
  maxSpawnsPerTick: 2,
  /** Fraction of walkers holding a phone, and the fraction of those standing still while they text. */
  phoneFraction: 0.72,
  phoneStandingFraction: 0.34,
  /** Streets the crowd belongs on: within this of a main road or a shopping street. Elsewhere most arrivals are turned away. */
  busyReach: 13,
  busyClasses: ['primary', 'secondary', 'tertiary'] as string[],
  /** Squares and gardens are busy too. */
  busyPlaces: ['square', 'park', 'garden'] as string[],
  busyPlaceReach: 48,
  quietChance: 0.5,
  busyTurn: 4,
  /**
   * FB-1211-16: the grand shopping streets are packed at three in the afternoon. With the rider within `reach` (m) of their
   * pavements, this share of arrivals turn up on them (their own random stream).
   */
  grand: { streets: ['Regent Street'] as string[], draw: 0.2, reach: 45 },
  phoneSpeedFactor: 0.65,
  walkSpeed: { min: 1.05, max: 1.7 },
  /** Chance per second that a walker stops for a moment, and for how long. */
  idleChance: 0.035,
  idleTime: { min: 1.5, max: 4 },
  alarmedSpeed: 3.6,
  alarmedTime: 4,
  /**
   * FB-1211-8: a fright spreads out from where it happened at `spread` m/s, and each bystander takes a further 0 to
   * `lag` s to take it in, so a crowd never moves in step. Each runs at `pace` of the alarmed speed, for `last` of the time.
   */
  fright: { spread: 7, lag: 0.7, pace: { min: 0.6, max: 1.2 }, last: { min: 0.6, max: 1.4 } },
  /** Further than this from a snatch, someone on their phone often does not even look up. */
  /**
   * GFX-LIFE: walking round each other. Bodies want `clear` m between centres; they look `ahead` m along their line.
   * A walker may be up to `left` m left of the path's centre-line and `right` m right of it. The step sideways is at
   * most `rate` m/s and never more than `share` of the pace they are walking at (nobody slides). They come back to
   * their line `hold` s after the way is clear. Somebody within `slower` m/s of their own pace is followed, not passed;
   * closer than `close` m and still in the way, they ease off. Head-on within `shoulderAt` m a shoulder turns.
   * Somebody is drawn on to their line only as fast as they are walking (in full from `settle` m/s): standing, they stay put.
   * While passing they stay out until the other is a body behind and `margin` m clear to the side, so they do not weave.
   * Nobody is ever brought to a dead stop by somebody else: `creep` of their pace is the least, so two cannot wait on each other for ever.
   * Two level with each other (within `beside` m along the path) and overlapping move apart, half each.
   */
  round: { clear: 0.6, ahead: 2.4, left: 0.5, right: 1.6, rate: 1.1, share: 0.6, hold: 0.5, slower: 0.2, close: 0.7, shoulderAt: 1.4, turnRate: 8, beside: 0.5, creep: 0.2, margin: 0.35, settle: 0.6 },
  /**
   * GFX-LIFE: near a snatch, people who do not run still do something small: look round, step back, a hand to the
   * mouth, a check of their own pocket. Within `radius` m; it lasts `time` s; a step back is `step` m.
   */
  gawk: { radius: 26, time: { min: 1.3, max: 2.6 }, step: 0.45 },
  absorbedFrom: 5,
  absorbedChance: 0.65,
  /** How a fright shows: shares of running, freezing, pointing and cowering (the rest run). */
  flinch: { freeze: 0.2, point: 0.24, cower: 0.16 },
  /** A bike passing this close at this speed makes people jump back. */
  dodgeRadius: 1.9,
  dodgeSpeed: 6,
  dodgePush: 2.6,
  dodgeTime: 1.1,
  /**
   * GFX-LIFE: the bike coming past, by how near it will pass (`miss`, m), how fast it is going (m/s) and how soon (`lead`, s;
   * nobody looks further ahead than `horizon`). `notice`: a look, from within `range`. `give`: a step of `step` m aside.
   * `jump` (at `dodgeRadius` and `dodgeSpeed`): `step` m clear, then `watch` s looking after the rider; `shout` of them say so.
   * Steps are taken at up to `speed`, gathering at `accel`: nobody slides. `hold`: how long a look or a step aside lasts.
   * `nerve`: each person's own delay before a look or a step (a jump is a reflex). `maxFromCentre`: no step carries anyone
   * further than this from the middle of their pavement.
   */
  brush: {
    horizon: 1.5,
    notice: { miss: 5, speed: 2.5, range: 7 },
    give: { miss: 2.6, speed: 3.5, lead: 0.9, step: 0.5, speed2: 1.6, accel: 9 },
    jump: { lead: 0.3, step: 1.0, speed: 3.2, accel: 16, watch: 2.4, shout: 0.35 },
    hold: 1.3,
    nerve: { min: 0.05, max: 0.45 },
    maxFromCentre: 1.8,
  },
  /** Getting hit by the bike: down for this long, shoved along by this much (m/s, decaying). */
  knockedTime: 3,
  /**
   * FB-1211-19: the last seconds of being down are getting up: on the knees for `kneel` (leaning `kneelTilt` of the fall),
   * then up over `stand`; up again, they shout after the rider `shout` of the time.
   */
  getUp: { kneel: 1.1, stand: 0.6, kneelTilt: 0.18, shout: 0.6 },
  knockRadius: 0.8,
  knockMinSpeed: 2.5,
  knockPush: 3,
  knockPushDecay: 4,
  /** The bike keeps this fraction of its speed after clipping someone. */
  knockBikeSpeedKeep: 0.55,
  /** Walkers keep this far to the right of the path centre-line (m), plus or minus the jitter. */
  laneOffset: 0.55,
  laneJitter: 0.35,
  /** Slow down when someone is closer than this ahead (m). */
  separation: 0.9,
  /** GFX-LIFE: nobody arrives within this of somebody already there (m): they are put a little further along, up to `spawnTries` times. */
  spawnClear: 0.5,
  spawnTries: 4,
  /** Relative likelihood of choosing a road crossing at a junction (1 = same as any pavement). */
  crossingWeight: 0.25,
  turnRate: 7,
  /** Spawn candidates are sampled every this many metres along the pavements, bucketed in cells of this size. */
  sampleSpacing: 10,
  cellSize: 32,
  /** Walk-cycle radians per metre walked. */
  strideRate: 4.2,
} as const;

/** Procedural low-poly people. Dimensions in metres. */
/** The player's rider on the moped (bike model space, metres and radians). */
/** How far the cranks turn for a metre ridden (radians): the e-bike's motor does most of it, so its rider turns them slower (VEH-EBIKE). */
export const PEDAL_GEAR = { bicycle: 1.4, ebike: 0.72 } as const;

export const RIDER_MODEL = {
  sides: 12,
  hip: { y: 0.85, z: 0.27 },
  foot: { x: 0.14, y: 0.3, z: -0.17 },
  /** Forward lean of the back. */
  lean: 0.42,
  /** Extra body lean / twist / look per unit of bike lean or bar angle. */
  bodyLean: 0.25,
  twist: 0.35,
  look: 0.7,
  lookUp: 0.75,
  headUpright: 0.6,
  /**
   * The snatch (FB-1211-1): the arm on the victim's side reaches out, closes on the phone, pulls it in to the chest and
   * goes back to the bar. Seconds per beat; `at` is the height of the phone being reached for (m above the ground);
   * `pocket` is where it is pulled to, in the rider's frame (x times the side, y, z; nose is -z).
   */
  grab: { reach: 0.13, close: 0.07, pull: 0.17, back: 0.15, at: 1.25, pocket: [0.12, 1.32, 0.12] as const, lean: 0.22 },
} as const;

export const PED_MODEL = {
  /** Somebody, their dog, their shopping and their shadow fit in this (m). */
  cullRadius: 1.8,
  /** GFX-LIFE: the shoulder turned (rad) when passing somebody head-on. */
  round: { shoulder: 0.45 },
  /** GFX-LIFE: the robbed (empty hand, then the point) and the small acts of those near. */
  robbed: { hand: { arm: 0.85, elbow: 1.7, nod: 0.5 }, point: { arm: 1.5, elbow: 0.05, lean: 0.07 } },
  gawk: { ease: 5, back: -0.06, mouth: { arm: 0.9, elbow: 2.5 }, pocket: { arm: 0.35, elbow: 1.5, nod: 0.45 } },
  /** GFX-LIFE: following the bike with the body (`turn` rad at most, `share` of it in the torso), and the pose of a jump clear. */
  brush: { turn: 1.1, share: 0.6, jump: { arm: 2.0, elbow: 0.9, lean: -0.1 } },
  legSwing: 0.62,
  kneeBend: 0.85,
  armSwing: 0.5,
  /**
   * Where a phone is held, and the palm(s) round it: metres from the base of the skull (in the head's own space) for `ear`, and from the
   * hip joint (in the chest's space) for the others. -z is forward. Never out at arm's length: nobody is offering it.
   */
  phoneHold: {
    ear: { phone: [0.132, 0.085, -0.03], turn: [0.42, 0, 0.1], palm: [0.15, 0.045, -0.055], pole: [0.3, -1, -0.75], flat: 'x' },
    screen: { phone: [0.06, 0.4, -0.265], turn: [-0.95, 0, 0], palm: [0.085, 0.365, -0.245], pole: [0.45, -1, 0.35], flat: 'z' },
    film: { phone: [0, 0.69, -0.3], turn: [0, 0, 1.571], palm: [0.095, 0.665, -0.285], pole: [0.6, -1, 0], flat: 'z' },
  },
  /** GFX-MAP, step 189: what a screen gives by night to whoever holds it: `level`; `round`: how much of it what faces away gets; `tint`: how much of it is in the phone's own colour. */
  screenLight: { level: 0.1, round: 0.15, tint: 0.3 },
  /** Of every ten people on the phone, this many are talking into it; the rest are reading it. */
  phoneCallers: 4,
  phoneNod: 0.72,
  callTilt: 0.06,
  alarmedArm: 2.65,
  knockTilt: 1.45,
  /** FB-1211-19: the kneeling pose on the way back up: hip lowered by `drop` m, legs and arms to these angles. */
  kneel: { drop: 0.44, thigh: 0.12, knee: -1.6, arm: 0.45, elbow: 0.7, nod: 0.25 },
  phoneColor: 0xa8f7ff,
  /** What the screen says about the phone: green messages, blue ones, gold. */
  tierColors: { battered: 0x35e05a, standard: 0x8fdcff, flagship: 0xffc93a },
  phoneSize: { x: 0.095, y: 0.175, z: 0.022 },
  highlightColor: 0xff4fd8,
  /**
   * FB-1211-3: who can be robbed. A small diamond in the phone's colour floats over everyone on the phone within `range`
   * metres (screens are too small to read from the chase camera); past `near` metres from the camera it grows by `grow` of the
   * extra distance so it stays readable. The one the arm would take now is bigger and white-edged.
   */
  cue: { range: 34, above: 2.2, size: [0.16, 0.26, 0.16] as const, near: 8, grow: 0.6, target: 1.6, /** The white edge round the one in reach, over its diamond. */ edge: 1.25, bob: 0.05, rate: 3.2, spin: 1.6 },
  trousers: [0x2b2d33, 0x3d4a5c, 0x5a5346, 0x35507a, 0x24395e, 0x4a3f36, 0x6a6458],
  /** Skin tones with the hair that goes with them, by rough share of a central London street. */
  complexions: [
    { weight: 30, skins: [0xf2cfb4, 0xe9c0a0, 0xf6d8c4, 0xe0b08c], hairs: [0x5a3a1e, 0x7a5a34, 0xc9a45a, 0x2a1e16, 0x8a3a1c], coily: false },
    { weight: 12, skins: [0xe6bd98, 0xd9a981, 0xeec9a8], hairs: [0xb08a52, 0x8a6a42, 0x3a2a1e, 0x5a4632], coily: false },
    { weight: 14, skins: [0xeac69c, 0xe0b98e, 0xd3a878], hairs: [0x17120f, 0x221a16, 0x3a2a22, 0x6a3a24], coily: false },
    { weight: 18, skins: [0xb98258, 0xa36d45, 0x8f5c38, 0xc89468], hairs: [0x17120f, 0x1f1712, 0x2c1f18], coily: false },
    { weight: 17, skins: [0x6b432b, 0x54331f, 0x7d5033, 0x452a1b, 0x8f5f3c], hairs: [0x14100e, 0x1c1512, 0x2a1d16], coily: true },
    { weight: 9, skins: [0xc99a70, 0xd8a981, 0xb5835a], hairs: [0x1c1512, 0x2a1d16, 0x3f2a1c], coily: true },
  ],
  greys: [0x8a8478, 0xa9a59c, 0xc9c5bc, 0x6a665e],
  greyShare: 0.1,
  hijabShare: 0.16,
  kufiShare: 0.04,
  hats: [0x6f302c, 0x22252a, 0x38505f, 0x8a744a, 0x55594f],
  tweeds: [0x8a7a5a, 0x6a6458, 0x5a5f55, 0x7a6a58],
  kufis: [0xf2eee2, 0x2a2c32, 0x8a7a5a, 0x3f5a4a],
  scarves: [0x2a2c34, 0x6a3f4a, 0x9a8468, 0x3f5f6a, 0xd8cdb8, 0x4a5a3f, 0x7a6a9a, 0xb0604a],
  helmets: [0xf2f0e8, 0x2a2c30, 0xc2503f, 0x3a7ab0],
  packs: [0x3d5560, 0x6e3c30, 0x3a3d42],
} as const;

/** The snatch: get close to someone on their phone and press the button. */
/**
 * FB-1211-12: each snatch lands. The world runs at `slow` for `hold` seconds and eases back over `ease` (off: D-028); the phone's name
 * and value rise from the victim (`pop`, metres above the ground, rising `rise` metres over `time` seconds); a short
 * piece of the motif ringtone plays (`ring` seconds, faded over `fade`; the knock-off one for an Anadroid).
 */
export const SNATCH_MOMENT = {
  /** 1: a snatch does not slow the bike or the world (D-028; it was 0.45). */
  slow: 1,
  hold: 0.1,
  ease: 0.22,
  pop: { above: 2, rise: 1.2, time: 1.3 },
  ring: 1.1,
  fade: 0.3,
  ringVolume: 0.75,
} as const;

export const SNATCH = {
  range: 2.6,
  /** Seconds before another attempt after a grab, and after grabbing at thin air. */
  cooldown: 0.4,
  missCooldown: 0.18,
  /** A second tap: the next phone along has this long before its owner looks up, and may be this far off. */
  second: { window: 0.6, reach: 4.2, cooldown: 0.06, lead: 0.2 },
  /** A press a moment too soon still counts (s), and the arm reaches further the faster it goes by (m per m/s, at most). */
  buffer: 0.22,
  reachPerSpeed: 0.05,
  reachMax: 1.2,
  /** Taken at speed (m/s), a phone is worth this much more. Nothing is ever dropped. */
  flying: { from: 11, bonus: 0.25 },
  /** Walkers within this distance of a snatch see it, panic, and count as witnesses. */
  witnessRadius: 16,
} as const;

export const SCORE = {
  /** Frenzy: seconds to land the next snatch, by star level (index 0 also covers the golden hour). */
  comboWindow: [6, 6, 6, 5.5, 5, 4.5],
  comboMax: 8,
  /** Frenzy: what each phone of a run is worth (1st, 2nd, 3rd ...), and the most it can be by star level. */
  frenzy: [1, 1, 2, 2, 3, 3, 3, 4],
  frenzyCap: [4, 3, 3, 2, 2, 1.5],
} as const;

export type VehicleId = 'bicycle' | 'scooter' | 'ebike' | 'motorbike';

/** Rides, cheapest first. `tuning` overrides BIKE. */
export const VEHICLES = {
  bicycle: {
    name: '자전거', price: 0, blurb: '조용하고, 좁은 곳에 강하고, 느립니다. 남의 자물쇠입니다.', interest: '낮음', threat: 0.85, engine: 0, pavement: 0.6, tight: true,
    tuning: { maxSpeed: 12, accel: 10, boostMaxSpeed: 15.2, boostAccel: 15, boostTank: 1.7, turnRateLow: 2.9, turnRateHigh: 1.75, gripLimit: 21, brakeDecel: 17, kerbSpeedKeep: 0.985 },
  },
  scooter: {
    name: '전동 킥보드', price: 600, blurb: '날렵하고, 예민하고, 조금 창피합니다. 연석을 싫어합니다.', interest: '중하', threat: 0.92, engine: 0.3, pavement: 1.5, tight: true,
    tuning: { maxSpeed: 14, accel: 12.5, accelFloor: 0.26, boostMaxSpeed: 17, boostAccel: 17, boostTank: 1.8, turnRateLow: 3.2, turnRateHigh: 1.8, gripLimit: 17, brakeDecel: 18, kerbSpeedKeep: 0.94 },
  },
  ebike: {
    name: '전기 자전거', price: 1800, blurb: '안정적이고 충분히 빠릅니다. 이제 문제는 자동차입니다.', interest: '중간', threat: 1, engine: 1, pavement: 1, tight: true,
    // Holds the road on full lock up to top speed (Leo, 26 December); boosting too, once it has the better tyres.
    tuning: { maxSpeed: 16.4, accel: 13.5, boostMaxSpeed: 19.8, boostAccel: 22, gripLimit: 22 },
  },
  motorbike: {
    name: '오토바이', price: 5200, blurb: '큰길에서는 빠릅니다. 골목과 아케이드에는 너무 넓고, 모두가 쳐다봅니다.', interest: '높음', threat: 1.45, engine: 1.3, pavement: 3, tight: false,
    tuning: { maxSpeed: 23, accel: 22, accelFloor: 0.3, boostMaxSpeed: 28, boostAccel: 32, boostTank: 2.8, turnRateLow: 2.1, turnRateHigh: 0.95, gripLimit: 22, brakeDecel: 26, kerbSpeedKeep: 0.94 },
  },
} as const;

export const UPGRADES = {
  battery: { name: '대용량 배터리', price: 450, scale: 1.35, blurb: '부스트 탱크가 3분의 1 늘어납니다.' },
  tyres: { name: '접지력 좋은 타이어', price: 350, scale: 1.14, blurb: '코너를 조금 더 오래 버팁니다.' },
} as const;

/** Wide vehicles in tight places, and how quietly a small one passes. */
export const VEHICLE_RULES = { /** Nudge towards the bike shop once something new is affordable. */ nudgeEvery: 180,  mewsSpeedScale: 0.5, scrapeInterval: 2.5, scrapeHeat: 3, quietStars: 3, shopHold: 0.5, shopRadius: 3.2, rideShopRadius: 5.5, shopCall: 22 } as const;

/** Ned Weller: an original parody character (see CLAUDE.md: never a real person). */
export const CREATORS = {
  spawnMin: 48,
  spawnMax: 112,
  openSpawn: 106,
  leash: 165,
  sight: 46,
  directRange: 42,
  losInterval: 6,
  fieldInterval: 0.6,
  contact: 1,
  contactSpeed: 3.5,
  stunTime: 3.2,
  /** Heat for running Ned over: it will be uploaded. */
  hitHeat: 14,
  /** Extra chance that a bystander starts filming while the rider is marked. */
  markFilmers: 0.18,
  /** Comes at `stars`, a star sooner for a heavy bag; on the radar within `pip` m. */
  ned: { stars: 3, pip: 80, speed: 12.4, keep: 4, giveUp: 10, rest: 30, range: 7, windup: 0.7, hitChance: 0.75, cooldown: 50, missCooldown: 3.5 },
  /** Being red. */
  mark: { time: 65, sight: 1.3, witness: 1.3, tint: 0xff6a5c, washHold: 1.4, fountainHold: 4.5, fountainRadius: 8, fountain: STAGE.fountain,
    /** How the dye lies on somebody: how big its splashes, runs and specks are (per m), how much of each there is (more: less), how much is covered (more: less), how shiny it is. */
    splash: { big: 8, small: 21, runs: [42, 5], specks: 70, runsLess: 0.22, specksLess: 0.28, from: 0.44, rough: 0.28 },
    /** Hand sprayer: from the palm to the end of the nozzle, along and up (m). */
    nozzle: { along: 0.16, up: 0.04 } },
} as const;

/** The courier mate: a delivery rider on a moped who takes phones from a rider alongside. Metres, seconds, metres per second. */
export const COURIER = {
  /** Cruising speed, the reach for the use key, and the hold. An offer is made at up to `speed + speedMargin`. */
  speed: 4.5,
  speedMargin: 1.5,
  radius: 3,
  hold: 0.8,
  /** Metres from a loop point at which the next is the target. */
  arrive: 22,
  /** Seconds on one leg before the courier gives up on it and takes the next (a dead end, a blocked road). */
  routeTimer: 90,
  /** Metres off the centre-line. */
  lane: 1.5,
  /** Turn rate of the courier (rad/s). */
  turn: 5,
  /** Shown on the radar and in the offer. */
  name: '배달 라이더',
  /** A plain box: a palette colour, no text, no livery. */
  box: PALETTE.concrete,
  loop: STAGE.courierLoop,
} as const;

/** Buyers: every `every` seconds one fence (a sweet shop or repair counter) is paying well, `bonus` times the usual. */
export const BUYERS = { every: 300, bonus: 1.5 } as const;

/** Counters that buy phones (multiples of a phone's stash value, by tier) and what the vape shops sell. */
export const SHOPS = {
  fences: {
    candy: { battered: 2, standard: 1.1, flagship: 1 },
    repair: { battered: 1.1, standard: 1.3, flagship: 1.5 },
  },
  vape: {
    price: 45,
    slots: 2,
    flavours: ['옥스퍼드 미스트', '커브 베리', '정체불명의 안개'] as readonly string[],
    /** A puff helps, mildly, for a while. Then it does not. */
    buff: { time: 10, speed: 1.14, accel: 1.25 },
    cough: { time: 5, speed: 0.7, accel: 0.6 },
    coughEvery: 1.1,
  },
  can: { price: 30 },
} as const;

/** The bag: phones are only worth anything once they are stashed or sold. */
export const CARRY = {
  tiers: {
    battered: { weight: 0.28, value: 5, label: '아나드로이드' },
    standard: { weight: 0.52, value: 100, label: '오키드' },
    flagship: { weight: 0.2, value: 220, label: '오키드 프로' },
  },
  /** No limit, but a big bag shows: from `noticed` phones witnesses see further, from `heavy` it slows you and draws Ned. */
  noticed: 5,
  profilePerPhone: 0.06,
  profileMax: 1.75,
  heavy: 10,
  heavyPerPhone: 0.012,
  heavyMin: 0.82,
  /** Stashing or selling a haul in one go pays this much more per phone past the first few. */
  bonusFrom: 4,
  bonusPerPhone: 0.05,
  bonusMax: 0.75,
  /** Hitting traffic faster than this throws the rider off. */
  knockSpeed: 10.5,
  /** Seconds on the floor, and before it can happen again. */
  knockTime: 1.7,
  knockGrace: 3,
  knockDrag: 5,
  knockLean: 1.35,
} as const;

/** Throwing a worthless phone: it smashes, and the Patrol goes to see what that was. */
/** `lies`: s it and its glass stay on the ground, the last `goes` of them going. */
export const THROW = { distance: 24, speed: 19, gravity: 16, height: 1.5, minStars: 1, lies: 4, goes: 0.4 } as const;

export const STASH = {
  radius: 3.4,
  hold: { bin: 0.6, kebab: 1, bush: 0.9, repair: 1, phonebox: 0.8, locker: 1.2, cafe: 1, courier: COURIER.hold },
  bushes: STAGE.bushes,
  bushOffset: 6,
  binSpacing: 190,
  binClear: 60,
  /** Deep Line lockers keep this far apart, and this far beyond TUBE.radius from the stairs (which have a prompt of their own). */
  lockerSpacing: 30,
  lockerStairsMargin: 1,
} as const;

/** Stashes that close after use (stocktake), and are watched once a chase has been about. Seconds and metres. */
export const STASH_FLOW = { closed: 240, sweepStars: 3, swept: 120, sweptHeat: 30, radarRange: 150, phoneboxSpacing: 150 } as const;

/** Hold-to-use. */
export const INTERACT = { maxSpeed: 4, decay: 2 } as const;

/** How bystanders take it. Rolled from their own random stream: never from how someone looks. */
export const REACT = {
  weights: { chaser: 0.16, hero: 0.07, filmer: 0.14 },
  /** Victims who give chase, and bystanders who have a go. */
  chaseSpeed: 6.4,
  chaseTime: 7.5,
  heroSpeed: 6.8,
  heroTime: 5,
  /** Everyone needs a moment to take in what just happened. */
  startle: 0.9,
  tagRadius: 1.35,
  /** A have-a-go hero lands it this often; a rider on the boost is never caught. */
  heroHit: 0.65,
  /** Faster than this and a grab just misses. */
  tagMaxSpeed: 8.5,
  missTime: 1.6,
  filmTime: 15,
  filmRange: 34,
  /** Heat drains at this fraction of the usual rate while somebody is filming. */
  filmDecay: 0.5,
  losEvery: 6,
} as const;

/** Wanted level: heat accumulates from crimes, stars are thresholds on it. */
export const WANTED = {
  /** Heat needed for 1..5 stars: a street's worth of phones, not one. (NEXT_PROMPT_3 E; docs/archive/BALANCE_PASS.md had 35 / 90 / 160 / 250 / 360.) */
  starThresholds: [35, 80, 130, 185, 240],
  maxHeat: 300,
  /** A snatch nobody saw adds this; a witnessed one adds `snatchHeat`. Neither guarantees a star. */
  unseenSnatchHeat: 2,
  snatchHeat: 6,
  /** Extra heat per recent snatch, up to `streakMax` of them (the streak fades by one every `streakFade` seconds). */
  repeatHeat: 1,
  streakMax: 6,
  streakFade: 18,
  /** Snatching with police watching (a knockdown goes through the same snatch heat, at any star level). */
  nearPoliceHeat: 8,
  /** A knockdown is heat like a witnessed snatch, but at most this many count in any rolling second (a bus-stop pile-up is not two stars). */
  knockdownsPerSecond: 3,
  /** The rolling window, in seconds, over which `knockdownsPerSecond` is counted. */
  knockWindow: 1,
  officerHitHeat: 45,
  /** The golden hour: no stars until this many snatches AND this many seconds after the first, whichever ends later. */
  goldenSnatches: 8,
  goldenSeconds: 75,
  /** An officer this close to a golden-hour snatch hands over a reference number. */
  goldenOfficer: 34,
  /**
   * Getting away, by star level 0..5 (docs/archive/BALANCE_PASS.md 2.2). alert: seconds after a reported crime before any hiding counts.
   * hide: seconds out of sight before cooling starts. decay: heat per second while hidden. clear: how long the last star lingers.
   */
  byStar: {
    alert: [2, 4, 6, 8, 12, 16],
    hide: [0.8, 1.2, 1.8, 2.5, 4, 6],
    decay: [10, 9, 7, 5, 3, 1.6],
    clear: [1.5, 1.5, 1.5, 2.5, 4, 6],
    /** Share of a snatch's or knockdown's heat that counts at this star level: the climb slows as it goes, slowest from 3 to 4 (D-023). Penalties are not scaled. */
    climb: [0.85, 0.75, 0.65, 0.4, 0.6, 1],
  },
  /** The same, where no star level is given (one star's). */
  alertTime: 4,
  hideDelay: 1.2,
  decayRate: 9,
  clearDelay: 1.5,
  /** Alley, pass-through, stairs or crowd: the waiting goes this much faster. */
  coverSpeed: 2,
  /** Heat that has not earned a star fades at this share of the usual rate. */
  subStarFade: 0.02,
} as const;

/** Police ("City Patrol": an invented force and livery, no real-world marks). */
export const POLICE = {
  maxUnits: 8,
  /** Which units are on the street at each star level (index = stars). */
  roster: [
    [],
    ['foot'],
    ['foot', 'foot', 'moped'],
    ['foot', 'foot', 'moped', 'car'],
    ['moped', 'moped', 'car', 'car', 'moped', 'foot'],
    ['moped', 'moped', 'car', 'car', 'car', 'moped', 'moped', 'car'],
  ] as ('foot' | 'moped' | 'car')[][],
  speed: { foot: 5.4, moped: 13.6, car: 15.6, dog: 8.4 } as Record<'foot' | 'moped' | 'car' | 'dog', number>,
  /** Everyone gets this much faster per star above the first. */
  speedPerStar: 0.035,
  accel: { foot: 9, moped: 8, car: 7, dog: 11 } as Record<'foot' | 'moped' | 'car' | 'dog', number>,
  turnRate: { foot: 6, moped: 3.2, car: 2.6, dog: 7 } as Record<'foot' | 'moped' | 'car' | 'dog', number>,
  /** Step 232: a Patrol wheel slides faster than `from` m/s when turned harder than `across` or braked harder than `brake` (m/s2), and `hold` s after. */
  slides: { from: 6, across: 22, brake: 12, hold: 0.12 },
  /** Contact radius against the player (m). */
  radius: { foot: 0.8, moped: 1.05, car: 1.7, dog: 0.8 } as Record<'foot' | 'moped' | 'car' | 'dog', number>,
  /** Units drive this far to the left of the road centre-line (m). */
  laneOffset: { foot: 3, moped: 1.4, car: 1.6, dog: 2.6 } as Record<'foot' | 'moped' | 'car' | 'dog', number>,
  searchSpeedFactor: 0.6,
  /** Corner harder than this (rad) at a junction and the unit scrubs speed. */
  cornerAngle: 0.9,
  cornerSpeedKeep: 0.55,

  /** New units appear on a road in this ring, out of sight (beyond the fog or behind a building). */
  /** Nearer than this a unit must appear out of sight; beyond it the haze hides the arrival. */
  openSpawnMin: 105,
  spawnMin: 42,
  spawnMax: 112,
  spawnInterval: 1.4,
  /** Seconds a fresh unit takes to get going. */
  spawnDelay: 0.6,
  /** Units further than this are removed (and replaced if still wanted). */
  leash: 150,
  despawnDistance: 70,

  /** Sight: distance, half-angle of the forward cone, and an all-round radius for anyone close by. */
  /** Sight distance by star level: the less they care, the less they notice. */
  sightByStar: [28, 28, 36, 48, 62, 74],
  sightHalfAngle: 1.9,
  nearSight: 14,
  eyeHeight: 1.4,
  /** A unit re-checks its line of sight every this many ticks (staggered). */
  losInterval: 6,
  /** With a clear line this close, units leave the road and come straight at you. */
  directRange: 48,
  /** Seconds since the last sighting before chasers start searching instead. */
  searchAfter: 2.5,
  /** The route-to-player field over the road graph is rebuilt this often (s). */
  fieldInterval: 0.5,
  roadSampleSpacing: 12,
  roadCellSize: 40,

  /** Busted: a unit within `catchRadius` of its contact radius while you are below `catchSpeed`, for `bustTime` seconds. */
  catchRadius: 2.1,
  /** By star level: how slow you must be, for how long, and how fast the meter falls back when you get away. */
  catchSpeed: [2.5, 2.5, 2.8, 3.2, 4, 4.6],
  bustTime: [3, 2.8, 2.5, 2.2, 1.6, 1.35],
  bustDecay: [2, 2, 1.8, 1.5, 0.7, 0.55],
  /** Riding into a unit at speed: you keep this much speed, they are stunned for a moment. */
  ramSpeedKeep: 0.6,
  ramStun: 0.7,
  /** From this many stars, meeting a car or moped faster than this puts you on the floor. */
  ramKnockStars: 4,
  ramKnockSpeed: 8.5,
  officerKnockTime: 2.6,
  /** Busted penalty: every carried phone is confiscated. Banked cash is safe. */
  /** No new units arrive for this long after a bust (a breather at the respawn). */
  respawnGrace: 5,
  /** Seconds the busted screen stays up before the respawn. */
  bustedScreenTime: 2.6,
  separation: 2.4,
} as const;

/** Procedural police models. */
/** The boost meter: hold to spend, earn it back by riding, faster by coasting, at once from a pickup. */
export const BOOST = {
  /** Seconds of charge needed to start a burst. */
  minStart: 0.35,
  /** Charge regained per second: on the throttle, and rolling without it. */
  recharge: 0.12,
  coastRecharge: 0.34,
  coastMinSpeed: 2,
  pickups: { max: 40, spacing: 48, minAlley: 14, parkKinds: ['park', 'garden', 'square'] as string[], parkReach: 30, radius: 2.1, respawn: 40, charge: 1.6 },
} as const;

/**
 * STUNTS (D-036). One button: held, the front wheel comes up; tapped, the bike hops, and a fresh direction in the air turns it over.
 * Angles in radians, times in seconds. The bike's solid shape stays on the ground: `over` says what a hop is let over.
 */
export const STUNTS = {
  /** Let go sooner than this and it was a tap. */
  tap: 0.18,
  wheelie: {
    /** Slower than this without pulling away, the wheel only nods: the button always does something (Leo, 25 December). */
    minSpeed: 4,
    /** Slower than this, and not pulling away, it comes down by itself. */
    keepSpeed: 2.2,
    kick: 1.7,
    /** Where it would stand by itself, and past which nothing brings it back. */
    balance: 0.8,
    tip: 1.35,
    /** How hard it falls away from the balance, what W and S do about it, how the air resists, and coming down once let go. */
    topple: 1,
    lift: 0.8,
    lower: 3.4,
    damp: 2.6,
    drop: 9,
    /** What is left of the bars and of the brakes on one wheel. */
    steer: 0.5,
    brake: 0.2,
    /** Boost back a second: at once, more for each second up, at most. */
    charge: { from: 0.2, grow: 0.1, most: 0.6 },
    /** A phone is worth this much more: at once, more for each second up, at most. */
    bonus: { from: 0.25, grow: 0.15, most: 1 },
    /** Shorter than this is not mentioned. */
    told: 1.2,
  },
  /** From a standstill (`slow`) to flat out. */
  hop: { gravity: 14, slow: 3.6, fast: 7.2, fastAt: 11, boost: 1.2, wait: 0.25, /** D-058: a tap this long (s) before the next hop is possible still counts. */ early: 0.22 },
  /** Turns in the air: how fast to be going, the boost it takes, how fast it goes round, and how far out the wheels may land. */
  turn: { minSpeed: 5, cost: 0.4, rate: 10.5, forgive: 1.05, back: 0.7, bonus: 0.5, bonusTime: 4 },
  /** How high to be to clear people and officers, and street furniture; vehicles by their own height, less this. */
  over: { people: 1.05, things: 0.55, roof: 0.12 },
  /** Nobody can take a phone turned further over than this. */
  snatchTurn: 0.7,
  /** Back upright after a fall (rad/s). */
  settle: 9,
  spill: { near: 1.4, far: 4, tries: 8, wait: 2, lies: 20, reach: 1.3 },
  /** Drawn: the middle it turns over about, how much of the height the camera follows; dropped phones' size and when they start to blink (s) and how fast. */
  look: { middle: 0.75, camera: 0.5, phone: 1.9, blinkFrom: 4, blink: 14 },
  /** One wheel this long is worth a remark. */
  remark: 3,
} as const;

/** ITEMS (D-036): one-use things found in the road, two carried at most. */
export const ITEMS = {
  hold: 2,
  /** How far apart they lie, how far from a battery pack and from the edge of the map, how close to ride, how long until another lies there, and how far to the left of the middle (m, s). */
  spots: { spacing: 45, clear: 14, edge: 10, radius: 1.7, again: 40, beside: 1.2 },
  /** How often each turns up. */
  weights: { banana: 3, hands: 2, queue: 2, stand: 1.4, feed: 2 },
  /** The Patrol gets wise: each sign or anthem in one chase holds them for this share of the last. */
  wise: 0.6,
  /** Dropped this far behind; how long it lies; how close each comes to meet it; how long they are down; how long a vehicle goes round. */
  banana: { behind: 1.3, lies: 20, reach: { foot: 0.9, dog: 0.9, moped: 1.2, car: 1.7 }, down: { foot: 3.2, dog: 2.6, moped: 3.2, car: 2.6 }, spin: 1.1 },
  /** How far the arms go, how many there are, and the heat of each phone after the first. */
  hands: { reach: 8, most: 12, heat: 1.5 },
  /** How long it stands, how far off people and officers come from, the places and how many of them people take, the first and the rest (m), their pace, how often somebody joins (s); an officer is in place this close, and slows as they near it; and the ways the line may run, off the rider's heading (rad), the first with room for it. */
  queue: { lasts: 14, behind: 1.5, people: 16, officers: 26, places: 12, most: 8, first: 1, gap: 0.8, walk: 2.6, march: 4, every: 0.5, there: 0.2, settle: { least: 0.6, per: 3 }, turns: [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI] },
  /** The choir fades out over the last of it (`fade`, s). */
  stand: { lasts: 5, fade: 0.8 },
  /** Thrown this far behind; how long they stay, how wide the flock is, how much of it hides what is behind, and what is left of the speed of any of the Patrol in it. */
  feed: { behind: 3, lasts: 8, radius: 5, hides: 4.2, slow: 0.3 },
  /** Drawn: how near (m); how long a horn's ring takes to go out (s); the glow; how long the arms take (s): out, holding, back; the birds and how high they go. */
  look: { range: 110, wave: 0.55, glow: 0xffc65a, arms: { out: 0.22, hold: 0.3, back: 0.38, least: 8 }, birds: 56, high: 3.4 },
} as const;

/** Riding where bikes should not: slower, and people notice. */
export const PAVEMENT = {
  speedScale: 0.84,
  /** Further than this past the carriageway edge it is a park or a square, not a pavement. */
  reach: 7,
  minSpeed: 4.5,
  witnessRadius: 10,
  interval: 3.5,
  heat: 1.6,
} as const;

/** Step 156: a ride shop's signs, from its spot on the pavement: how far back its wall is, and the tags by the rides (m). */
export const RIDE_SIGN = { wall: 1.5, tag: 0.75 } as const;

/** Door-to-door cut-throughs: ride in one side of the block, come out of the other. */
/** Signposted cut-throughs (P0-ALLEYS): the posts, the painted arrows, the radar pointer and what finding one is worth. */
export const CUTS = {
  sign: { length: 2.3, height: 0.86, at: 3.0 },
  /** `rim`: green left round the arrows (m); how many `chevrons`, the `share` of their pitch that is light, how far their point is ahead of their ends (m). */
  paint: { length: 4.2, width: 1.5, rim: 0.1, chevrons: 3, share: 0.42, rise: 0.55, green: 0x2f7d57, light: 0xe6f5dc },
  /** Close enough to the line, and far enough in, to have used one. */
  reach: 2.6,
  depth: 8,
  /** Cash and boost (s) the first time. */
  cash: 25,
  charge: 2,
  /** The radar points at the best one within `range`; one behind counts as this much further, and it takes `stick` metres to change its mind. */
  range: 160,
  behind: 0.8,
  stick: 12,
  /** A patrol vehicle this near and behind brings the pointer up whatever the stars say. */
  tail: 45,
  /** Tip about the arrow at the start of each chase until this many have been found. */
  teach: 3,
} as const;

export const ARCADE = { radius: 2.3, facing: 0.55, minSpeed: 2.5, minTime: 0.7, maxTime: 2.2, cooldown: 2.5, exitSpeed: 8 } as const;

/** How much the Patrol can be bothered, by star level (docs/archive/GAMEPLAY_DESIGN.md section 2). */
export const PATROL = {
  /**
   * speed: multiplier on top speed and pull. searchAfter: seconds unseen before a chase turns into looking.
   * giveUp: seconds of looking before they pack up. stall: moped stalls per second.
   */
  effort: [
    { speed: 0.4, searchAfter: 0.8, giveUp: 1.5, stall: 0 },
    { speed: 0.45, searchAfter: 1, giveUp: 2, stall: 0 },
    { speed: 0.55, searchAfter: 1.2, giveUp: 3, stall: 0.14 },
    { speed: 0.65, searchAfter: 1.6, giveUp: 4, stall: 0.1 },
    { speed: 0.9, searchAfter: 3, giveUp: 12, stall: 0 },
    { speed: 1.05, searchAfter: 4, giveUp: Infinity, stall: 0 },
  ],
  /** Up to this many stars a car will follow you round one corner, and not a second. */
  oneTurnStars: 3,
  turnAngle: 0.9,
  teaTime: { min: 9, max: 15 },
  /** A fresh report leaves this much tea to finish. */
  teaFinish: 2,
  /** Passing this close to a tea point while looking, they stop. */
  teaReach: 16,
  /** Riding this close in front of an officer on a break is taking liberties. */
  teaInterrupt: 9,
  idleSight: 14,
  /** Close enough to the last known position to look round and lose interest. */
  sceneRadius: 22,
  stallTime: 1.8,
  /** Officers as street scenery up to this star level. */
  postMaxStars: 2,
  postMax: 3,
  postNear: 14,
  postCheck: 30,
  dogStars: 5,
  dogSlot: 100,
  vignettes: { low: ['tea', 'biscuit', 'chips', 'selfie', 'notebook', 'dance'], high: ['tea', 'notebook', 'radio'] } as {
    low: ('tea' | 'biscuit' | 'chips' | 'selfie' | 'notebook' | 'dance')[];
    high: ('tea' | 'notebook' | 'radio')[];
  },
  /** Scenery at named places, as well as every cafe and chippy front: [place, offset x, offset z, what they are up to]. */
  placePosts: STAGE.posts,
} as const;

/** Evading, made legible. */
export const EVADE = {
  /** Patrol vehicles stop this close to someone who has gone where they cannot. */
  mouthRange: 26,
  /** "Where they cannot" means off the road and at least this far from anywhere a car can go. */
  mouthClear: 15,
  /** Seconds a unit sits at the mouth before it has had enough, by star level. */
  mouthPatience: [2, 2, 3, 4, 12, 18],
  /** Search area on the radar round the last sighting: starts this big and grows (m, m/s), up to a limit. */
  searchStart: 16,
  searchGrow: 2.2,
  searchMax: 48,
} as const;

/** The Deep Line: an invented railway with one stop each side of the map. */
export const TUBE = {
  ends: STAGE.tube,
  step: 2.2,
  radius: 3.6,
  hold: 0.45,
  ride: 3.2,
  cooldown: 25,
  exitSpeed: 3,
} as const;

/**
 * The stair heads of the Deep Line, as things in the way (GFX-MAP): the plinth, railings and well of the `station` model
 * (`src/slice/props.ts`), in its own space: `half` m either side, from `z0` to `z1` down the steps, `height` m of railing.
 * People look `ahead` m and pass `clear` m wide of it, and keep out while within `margin` more. A mapped footway that
 * stops dead with `flight` m of it inside one is the flight of steps, and nobody is sent down it.
 */
export const STAIRS = {
  half: 1.3, z0: 0.42, z1: 3.48, height: 1.3, ahead: 5, clear: 0.45, margin: 0.35, flight: 1,
  /** Step 223: the same for the things on a pavement, which are small and seen late; `half`: of those `TIDY` does not know. */
  things: { ahead: 2.2, clear: 0.3, margin: 0.05, cell: 4, half: { planter: [0.45, 0.45], wheelie: [0.3, 0.36], barrel: [0.32, 0.32], table: [0.36, 0.36], keepleft: [0.25, 0.25], stand_blooms: [0.66, 0.32], stand_fruit: [0.7, 0.32], stand_books: [0.62, 0.23], stand_cards: [0.24, 0.24], stand_sleeves: [0.68, 0.29], cabinet: [0.46, 0.25], hire_bike: [0.86, 0.28], hire_down: [0.86, 0.5], bay_plate: [0.08, 0.08], no_wait: [0.08, 0.08], no_stop: [0.08, 0.08], no_entry: [0.08, 0.08], one_way: [0.08, 0.08], pay_post: [0.2, 0.18], pedicab_plum: [1.25, 0.52], pedicab_spots: [1.25, 0.52], pedicab_mint: [1.25, 0.52], drop_kegs: [0.62, 0.24], drop_crates: [0.64, 0.24] } as Record<string, readonly [number, number]> },
} as const;

/** Walking pace in a crowd: just another cyclist. `sight` multiplies how far the Patrol can pick you out, easy and hard. */
export const BLEND = { maxSpeed: 2.6, seconds: 2.5, radius: 8, people: 8, tooClose: 8, sight: [0.3, 0.3, 0.35, 0.4, 0.65, 0.75] } as const;

/** A different look: a change of hood at a stash, another bike, or a delivery jacket. The description on the radio is out of date. */
export const DISGUISE = {
  /** Seconds each lasts, and how soon a stash will lend you another hood. */
  stash: 22, swap: 26, jacket: 45, outfitCooldown: 90,
  jacketPrice: 90,
  /** How far off officers recognise you, by star level: nobody is fooled at four and five. */
  sight: [0.4, 0.4, 0.4, 0.5, 1, 1],
  jacketSight: [0.2, 0.2, 0.2, 0.25, 1, 1],
  witness: 0.6, heatKeep: 0.6, stashTint: 0x7fb08a, jacketTint: 0x63d8d0,
} as const;

/** The clothes shop's rack (GP-CLOTHES): worn over the balaclava, never instead of it. Changing in the shop is a disguise like the jacket. */
export const OUTFITS = {
  /** Seconds a change of outfit keeps the description out of date (the same as the delivery jacket). */
  wearDisguise: 45,
  list: [
    { id: 'hoodie', name: '후드티, 회색, 무지', price: 30, colour: PALETTE.granite },
    { id: 'waxed', name: '왁스 재킷, 이끼색', price: 55, colour: PALETTE.leafDark },
    { id: 'puffer', name: '패딩 재킷, 벽돌색', price: 75, colour: PALETTE.clay },
    { id: 'bomber', name: '보머 재킷, 우체통 빨강', price: 95, colour: PALETTE.kioskRed },
    { id: 'coat', name: '오버코트, 오트밀색', price: 120, colour: PALETTE.stockPale },
  ],
} as const;

/** Street shouts after a snatch. */
/**
 * GFX-LIFE: who may be heard, and when in their action the line comes.
 * `view`: the shot as the rules see it (camera `back` m behind the bike; `spread` is sideways reach per metre ahead).
 * `robbed`: the victim looks at the empty hand until `look`, up until `point`, then points (the line lands there) and goes at `total`.
 * `filmUp`: a filmer speaks this long after the phone starts to come up. `stale`: a line not said within this of its moment is dropped.
 */
export const SAID = {
  view: { back: 7, near: 1.5, range: 30, spread: 0.95 },
  robbed: { look: 0.28, point: 0.5, total: 1.15, handIn: 0.12 },
  filmUp: 0.5,
  stale: 1.6,
  /** Nobody else starts a line until this long after the victim's point. */
  victimFirst: 0.1,
  /** A victim already moving faster than this (m/s) has gone past the moment for their line. */
  standing: 0.5,
} as const;

export const SHOUT = { gap: 1.2, bystander: 0.45, bystanderRange: 12, delay: 0.9, range: 60 } as const;

/** The five-star helicopter. */
export const HELI = {
  stars: 5,
  delay: 4,
  height: 58,
  speed: 26,
  orbit: 26,
  orbitRate: 0.35,
  arriveFrom: 190,
  leaveAt: 230,
  spotRadius: 7.5,
  /** In an alley the walls cut the light down. */
  tightRadius: 4,
  spotSpeed: 13.5,
  lightReach: 70,
  sweepRate: 0.9,
  sweepGrow: 3,
  sweepMax: 34,
  color: 0xfff6d8,
  /** The beam in the air: how bright at the lamp, and the share of that left where it lands. */
  shaft: { level: 0.3, foot: 0.16, /** What is left of it to an eye inside it. */ inside: 0.12 },
  poolOpacity: 0.4,
  /** Step 181: its light on what is there: how strong, its colour, and how far off (m) something can stand and still throw a shadow in it. */
  lit: { level: 1.9, color: [1, 0.95, 0.84] as readonly [number, number, number], shade: 5 },
  /** Its light by day, as a share of what it is by night. */
  byDay: 0.18,
  rotorRate: 26,
  soundRange: 150,
  soundVolume: 0.35,
} as const;

export const POLICE_MODEL = {
  moped: { body: 0xeceff1, accent: 0x12a5a0, trim: 0x1d2330, light: 0xfff2b0, tail: 0xd8231c },
  /** How its rider sits (m, rad), and where the flashing light is and how big: on the motorbike, and on the moped built in code. */
  bike: { hip: 0.86, seat: 0.26, lean: 0.2, thigh: 1.1, knee: -1.85, straddle: 0.2, arm: 0.95, elbow: 0.35, spread: 0.2, light: [0, 1.09, 1.06], lamp: [0.095, 0.12, 0.095] as [number, number, number] },
  scooter: { hip: 0.85, seat: 0.24, lean: 0.2, thigh: 1.15, knee: -1.0, straddle: 0.16, arm: 0.95, elbow: 0.35, spread: 0.12, light: [0, 1.0, 0.94], lamp: [0.1, 0.16, 0.1] as [number, number, number] },
  skins: [0xe0b08c, 0x8d5a3b, 0xc69a78],
  lightA: 0x39c8ff,
  lightB: 0xff3b6b,
  /** The two halves of the car's roof bar as they flash: out to each side, height, along (nose -z); then width, height, length (m). `plain`: on the body built in code. */
  roof: { at: [0.33, 1.385, -0.25], size: [0.51, 0.12, 0.28], plain: [0.28, 1.58, 0.1], plainSize: [0.4, 0.14, 0.26] },
  /** The halo's height above the flashing light: the car's, the motorbike's (m). */
  halo: { car: 0.14, bike: 0.12 },
  /** Light bar flashes per second. */
  flashRate: 5,
  losSeenColor: 0xff3b30,
  losBlockedColor: 0x7dff6b,
} as const;

/** Missions and the drop-off. */
export const MISSION = {
  /** FB-1211-14: the hour each programme is on air; starting it sets the cycling clock there. Free Roam keeps `DAYNIGHT.startHour`. */
  freeHour: 15,
  /** Seconds the result banner waits before the result screen takes over. */
  resultDelay: 1.6,
} as const;

/** VERSUS (D-041): a match against one to three computer riders. */
export const VERSUS = {
  /** How long (s), when on air, and how many rivals at the most. */
  time: 200,
  hour: 16.25,
  rivals: 3,
  /** What it is about is said for this long (s). */
  brief: 15,
  /** More people, as the riders go their own ways: this many over `PEDS.count`. */
  spare: { people: 360 },
  /**
   * D-043: the few streets a match is ridden in (`src/map/areas.ts`). This share of those who turn up at the start do so inside them,
   * evenly along the pavements within `beside` (m) of a road. Nobody there has a go at a rider: that is what the other riders are for.
   * D-047: there are always about so many `phones` out, few enough that two riders want the same one. When one has gone, somebody
   * takes out another where they are thinnest (counting those within `thin` m, the near ones more), one every so long (`every`, s), with
   * no rider this near (`clear`, m); whoever was robbed not for a while (`again`, s). So the side streets are worth as much as the big ones.
   */
  area: { crowd: 0.3, beside: 14, phones: 60, thin: 45, every: 0.5, again: 25, clear: 13 },
  /**
   * D-043: everybody is as wanted as everybody else, by how long the match has gone on: the first star after so many seconds, the
   * second after so many. None for the first part, which is for the riders. `roster`: who is sent after each rider, by stars.
   */
  wanted: [73, 113, 150, 180] as readonly number[],
  roster: [[], ['foot'], ['foot'], ['foot', 'moped'], ['foot', 'moped'], ['foot', 'moped', 'car']] as readonly (readonly ('foot' | 'moped' | 'car')[])[],
  /**
   * D-043, two riders meeting: `reach` between their middles (m), at `closing` m/s or more. Whoever has the other in `front` of them (the
   * cosine) rides into them and stays on; the other is off. Both in front of each other, both are off; at a crossing it is whoever was
   * the straighter by `even`. This `share` of the bag, and at least one phone (`drops`), goes on the road at any fall in a match. On one wheel (`pitch`, rad) or turning over
   * in the air (from the moment it is begun until `after` s down again) the hitter wins any meeting, and takes `takes` out of the bag.
   * D-045: those reach further and ask less than a plain hit does (`stunt`; below 0: even at somebody getting away that fast), as they
   * are harder to bring off. Gone by with one, this near (`close`, m), it is said by how much it missed; and nothing twice in `told` s.
   */
  ram: { reach: 1.45, closing: 3.5, front: 0.62, even: 0.12, keep: 0.8, solid: 0.9, drops: { least: 1, share: 0.1 }, pitch: 0.1, after: 0.8, stunt: { wheelie: { reach: 2.1, closing: 1.5, front: 0.35 }, turn: { reach: 2.7, closing: -2, front: -1 } }, close: 6, told: 2, takes: { side: 0, head: 0, wheelie: 1, turn: 3 } },
  /** A skin: how near, and how long before its owner can come to grief on it (s). */
  skin: { reach: 1, own: 1 },
  /** Put back on the road: only this slow (m/s), and not with a rival or the Patrol this close (m), unless stuck this long (s). */
  rescue: { speed: 2, clear: 20, stuck: 5 },
  /** The bag, cashed at the end at this share of what it is worth, and what winning adds. */
  pay: { share: 1, win: 450 },
  /** D-045: what everybody rides, whatever the player has in Free Roam, with nothing bolted on. */
  ride: 'ebike' as VehicleId,
  /** How that one rides in a match: on full lock it holds the road, boosting too, where the shop's skidded and lost a third of its speed (D-046: it holds too now, but not boosting); it is away sooner after a fall, and stops shorter. */
  fit: { accel: 20, accelFloor: 0.3, gripLimit: 25, brakeDecel: 24 },
  /** Without boost to turn over with, enough for one comes back at this much a second. */
  charge: 0.25,
  /**
   * D-045: what lies about in a match (`src/sim/matchItems.ts`): how far apart, how long until another lies there, and how often each turns up.
   * The ball goes to whoever is most nearly ahead (within `aim`, the cosine) and in `range`, bending this much (rad/s), and gets them this near.
   * The horn is heard as far as `reach`. In the vest nobody can knock the rider off, and whoever tries is off. The pigeon takes this many
   * out of the fullest bag. The arms take this many out of each bag in their reach.
   */
  items: {
    spacing: 26,
    again: 14,
    weights: { banana: 2, ball: 3, horn: 2, vest: 2, bird: 1.6, hands: 1.4 } as Partial<Record<string, number>>,
    ball: { aim: 0.8, range: 40, speed: 27, lasts: 1.9, bend: 1.1, reach: 1.2 },
    horn: { reach: 11 },
    vest: { lasts: 8, color: 0xd6ff1f },
    bird: { speed: 25, reach: 1.4, takes: 2 },
    hands: { takes: 1 },
  },
  /** Rivals: see `RIVAL`. Colours are for the hood, the list and the radar. */
  player: '#ffffff',
  /** Names over the others no further off than this, and drawn close up within this (m). */
  names: 45,
  fineWithin: 22,
} as const;

/**
 * D-058: one rider hitting another is felt. By how it was done: the world all but stops (`slow`) for `hold` s and eases back over
 * `ease`; the camera shakes (`shock`, 0 to 1) and closes in (`kick`, degrees); whoever is hit is sent off at `push` m/s and `up`, the
 * rider `far` m clear of the bike and `high` m up on the way, `round` times over; never straight on, where whoever hit them would hide
 * them and ride over them, but `aside` rad off at the least. `thrown`: when they are down, get up and are back in the saddle (s, all within
 * `CARRY.knockTime`), how low they lie, how high they fly (m), how far they topple (rad). `level`: how loud.
 */
export const BLOW = {
  side: { slow: 0.04, hold: 0.05, ease: 0.08, shock: 0.6, kick: 2.5, push: 4, up: 1.4, far: 1.1, high: 0.35, round: 0, level: 0.85 },
  head: { slow: 0.04, hold: 0.08, ease: 0.1, shock: 0.85, kick: 3.5, push: 5, up: 2, far: 1.3, high: 0.5, round: 0, level: 1 },
  wheelie: { slow: 0.03, hold: 0.09, ease: 0.11, shock: 0.8, kick: 5, push: 7, up: 3, far: 1.7, high: 0.75, round: 0, level: 1 },
  turn: { slow: 0.02, hold: 0.13, ease: 0.14, shock: 1, kick: 7, push: 9.5, up: 4.2, far: 2.2, high: 1.1, round: 1, level: 1 },
  aside: 0.75,
  thrown: { fly: 0.5, lie: 1.05, up: 1.62, low: 0.17, over: 1.42, bounce: { time: 0.2, high: 0.1 } },
} as const;

/** VERSUS: how a computer rider sees, decides and steers. The same for all of them; `habits` is what differs. */
export const RIVAL = {
  /** Seconds between looks round, and between new routes. */
  think: 0.2,
  route: 0.8,
  /** How far off it notices a phone, something in the road, a rival (m), and how many of the best it checks for a clear way. */
  sight: { phone: 62, item: 26, loose: 40 },
  /** D-045, what it does with what it finds: a ball at somebody this near, a vest with somebody this near (m), a pigeon when this hungry; and it looks at a thing this long first (s). */
  uses: { ball: 26, vest: 9, bird: 0.35, after: 4 },
  best: 6,
  /** Aims this far ahead along a road: at a standstill, and more per m/s (m); this far left of the middle (m); steering per radian off. */
  ahead: { base: 6, per: 0.55 },
  lane: 1.3,
  steer: 2.4,
  /** Rides by a walker this far to the side (m). */
  beside: 1.5,
  /** Goes no faster than this in these streets, but when getting away (m/s). */
  top: 16,
  /** Speeds (m/s) for a turn this sharp (rad) or sharper. */
  corners: [[1.5, 3], [0.9, 5], [0.5, 8], [0.28, 12]] as readonly (readonly [number, number])[],
  /** Looks this far ahead for vehicles (s, and at least m), and goes round with this much room (m). */
  cars: { look: 1.1, least: 7, room: 1.3 },
  /** Looks this far ahead for people (s, and between so many m), with this much room (m); the turns it considers (rad), and what bending costs, in people. */
  people: { look: 0.95, least: 4, most: 16, room: 1.05, turns: [0, 0.12, -0.12, 0.26, -0.26, 0.45, -0.45, 0.7, -0.7], bend: 0.9, brake: 0.22, gap: 0.9, hurry: 14 },
  /** Hops over somebody from this fast (m/s), this straight (rad), and so far off (s); and not again for so long (s). */
  over: { speed: 7.5, sharp: 0.3, from: 0.24, to: 0.55, every: 1.4 },
  /** Going nowhere: slower than this (m/s) for so long (s); backs out for so long; and after so many times running is put back on the road. */
  stuck: { speed: 0.8, after: 0.9, back: 0.9, times: 3, forget: 12 },
  /** Going somewhere: how far off, at least and at most (m). */
  roam: [30, 110],
  /** Running: how many places it considers, how near and far they are (m), for how long it keeps to one (s); what a way without traffic is worth (m).
   * From an officer as near as its `Habit.fear` (m), until none is within `gone` times that. */
  flee: { gone: 1.7, tries: 12, near: 25, far: 110, keep: 5, close: 16, quiet: 15 },
  /** Somebody robbed is after it, this near (m): rides on, this far (m). */
  hero: { near: 11, boost: 6, clear: 13, on: [22, 60] as readonly [number, number] },
  /** Gives up on somebody after so long (s), and leaves them alone for so long. */
  giveUp: 6,
  avoid: 8,
  /** Everybody can see the order: this many phones ahead of the next it takes its time, this many behind the first it takes every chance. */
  hunger: { ahead: 3, behind: 6, /** Between rivals, the first so many do not count (D-043): whoever is new to it is not left behind by their race. */ among: 8, /** The last so many seconds are the time to catch up with somebody who is out. */ late: 45 },
  /** Comes up to a phone at this speed (m/s), and more per metre off. */
  approach: { base: 6.5, per: 0.6 },
  /**
   * D-043, going for another rider: at least this near and at most this far (m), ahead of it (cosine), for so long (s). It rides for where they
   * will be, up to `lead` s on; at somebody coming straight at it (`oncoming`, cosine) `aside` m to one side of them, to turn in late, `turnIn` m off.
   * A wheel goes up `up` s before they meet and comes down after `hold` s; a hop with a turn is begun `hop` s before.
   * D-047: ready for one and nobody by, it takes the phones that lie towards whoever is worth it (`drift`, m: what the wrong way counts
   * for): everybody can see on the radar where the others are.
   */
  ram: { near: 3, far: 38, drift: 22, ahead: -0.2, last: 5, lead: 1, oncoming: 0.75, aside: 2.4, turnIn: 7, up: 0.75, hold: 1.05, hop: 0.42, speed: 5.5, sharp: 0.35 },
} as const;

export interface Habit {
  id: 'careful' | 'greedy' | 'reckless';
  name: string;
  color: string;
  /** Gets away from an officer this near (m). */
  fear: number;
  /** Seconds from a phone being in reach to taking it, and between one phone, or pair, and the next: well ahead, and well behind. */
  react: readonly [number, number];
  gap: readonly [number, number];
  /** How often it takes the next one along as well (0 to 1): well ahead, and well behind. */
  pair: readonly [number, number];
  /** How much a crowd of phones is worth going further for. */
  crowd: number;
  /** Seconds between goes at another rider, and twice that when well ahead (Infinity: never), and how often one is on one wheel, or a hop with a turn (0 to 1). */
  ram: number;
  wheelie: number;
  turn: number;
  /** How much of its top speed it uses when nobody is after it. */
  pace: number;
}

export const HABITS: readonly Habit[] = [
  { id: 'reckless', name: 'Cone', color: '#ff7a2e', fear: 13, react: [0.4, 0.15], gap: [7, 0.45], pair: [0, 1], crowd: 0.35, ram: 3.5, wheelie: 0.3, turn: 0.17, pace: 1 },
  { id: 'careful', name: 'Umbrella', color: '#4fc3f7', fear: 26, react: [0.6, 0.25], gap: [9, 1.2], pair: [0, 0.7], crowd: 0.45, ram: 9, wheelie: 0.3, turn: 0, pace: 0.85 },
  { id: 'greedy', name: 'Biscuit', color: '#b6e35a', fear: 18, react: [0.45, 0.15], gap: [8, 0.6], pair: [0, 1], crowd: 0.8, ram: 5, wheelie: 0.4, turn: 0.12, pace: 0.95 },
];

/** Audio: everything is synthesised at start-up (no sound files, nothing licensed). */
export const AUDIO = {
  sampleRate: 22050,
  /** Engine loop playback rate at standstill and at top speed. */
  engineRate: { idle: 0.62, top: 2.1 },
  engineVolume: { idle: 0.16, top: 0.34 },
  /** Music volume multiplier while wanted. */
  /** Siren is audible when a chasing unit is within this distance (m). */
  sirenRange: 70,
  sirenVolume: 0.3,
  /** Recorded music: stars at which it changes, seconds to change, level. */
  chaseStars: 1,
  franticStars: 4,
  crossfade: 1.6,
  musicGain: 0.85,
  /** Voices: level, how far one carries (m), and how much the music leans back. */
  voice: 1,
  voiceRange: 55,
  talkDuck: 0.4,
  /** MOBILE: a line that has to be fetched first is dropped if that takes longer than this (s). */
  tooLate: 1.2,
  /** Music level while a sung sting plays. */
  hush: 0.12,
  fileGain: 1.3,
  ambience: 0.5,
  /** Recorded ride loops: level, share kept at idle, playback rate from standstill to top speed. */
  rides: {
    bicycle: { volume: 0.5, idle: 0, rate: [0.7, 1.5] },
    scooter: { volume: 0.42, idle: 0.05, rate: [0.6, 1.6] },
    ebike: { volume: 0.42, idle: 0.2, rate: [0.65, 1.6] },
    motorbike: { volume: 0.6, idle: 0.4, rate: [0.7, 1.75] },
  } as Record<'bicycle' | 'scooter' | 'ebike' | 'motorbike', { volume: number; idle: number; rate: [number, number] }>,
  defaults: { master: 0.8, music: 0.55, sfx: 0.9, voice: 0.9, ambience: 0.8 },
  /** Cut-offs (Hz): music while paused, the world in an alley or arcade, and wide open. */
  muffle: { pause: 800, inside: 4000, open: 20000, time: 0.12 },
  /** Under speech: attack and release (s), and how far (the talkDuck share). */
  duckTime: { attack: 0.08, release: 0.4 },
  /** One-shots at once; past this the least important gives way. */
  voices: 24,
  sting: 0.8,
} as const;

/** Street dressing built from nav.json props and road centre-lines (visual only, no collision). */
export const DRESSING = {
  chunkSize: 128,
  colors: {
    metal: PALETTE.castIron,
    lampHead: 0xfff0b8,
    bin: 0x1f2a24,
    wood: 0x7a5a3a,
    rack: 0x8d949a,
    phoneBox: PALETTE.kioskRed,
    postBox: PALETTE.kioskRed,
    busSign: 0xe8c531,
    signalRed: 0xe03a2f,
    signalAmber: 0xe8a531,
    signalGreen: 0x3fbf5a,
    belisha: 0xffa024,
  },
  /**
   * The light on the ground under each street lamp at night (step 118: the ground made brighter, not covered; `groundLight`).
   * `radius`: how far it reaches (m), further from the tall white ones of the main roads (step 122); `gain`: how many times brighter it is under the lamp. `sharp`: how quickly it falls
   * away (`lampFalloff`, step 46; 0 is a wide shoulder); `round` (step 187): how much its peak is held down to the rest. `box`: how far a phone box's light reaches, and how strong it is to a lamp's (step 71). `clear` (step 184): how much of the sky's colour is taken out of the ground under a white lamp.
   */
  lampPool: { clear: 0.75, box: { reach: 2.4, level: 0.3 }, sharp: 6, round: 0.4, amber: { color: PALETTE.sodium, gain: 5.4, radius: 12 }, white: { color: PALETTE.coolWhite, gain: 8.8, radius: 20 } },
  /**
   * The same light on people and vehicles (step 129, `src/render/lampMap.ts`). `cell`: metres a point of the picture, and `most` points
   * along a side; `top`: the brightest it holds, of one lamp; `step`: how far off it looks for the brighter side (m); `power`: how
   * strong; `round`: what the side away from the lamp gets of it; `height`: gone between these heights (m), above the lamps;
   * `wall`, `wallRound` (step 131): how strong on walls, and what one that faces away gets. `ground` (step 151): what lies flat below
   * the first height (m) is the ground, which has its own patch of light, and above the second is not; `under` (step 183): below the first height all is seen through that patch, however it faces, and has its light from it alone; `mirror`: how much of that brightening is kept off what puddles show, which is light already (1: all of it; less, and wet stone glitters more under a lamp); `cloth`: `wall` and `wallRound` of an awning, which light comes through; `own` (step 194): what glows more than this by itself takes none.
   */
  lampLit: { own: 0.2, cell: 1.5, most: 1024, top: 2, step: 1.5, power: 11.5, round: 0.3, height: [5, 8], wall: 0.6, wallRound: 0.05, ground: [0.3, 0.8], under: [0.16, 0.24], /** Step 464: how high (m) the patch lies, and from where up a wall's foot is seen through it (below is the kerb's own face). */ patch: 0.2, foot: 0.15, mirror: 0.55, cloth: { much: 0.24, round: 0.45 }, /** Step 485: what a thing sends back of the lamps' light is left alone up to `from`, and never passes that by more than `room`. */ burn: { from: 0.45, room: 0.5, /** Step 520: the same for a wall. */ wall: { from: 0.35, room: 0.45 } }, /** Step 584: a strong colour in warm light washes out: by how much, from what strength of colour to what, and from what brightness to what (low: a door's lamp multiplies it again). */ wash: { much: 0.6, strong: [0.84, 0.99], bright: [0.02, 0.12] } },
} as const;

/** Street acts (STAGE-DIALS, Stage.acts): passers-by stop in a ring round them; those with phones film. */
export const ACTS = {
  /** How near a passer-by must come, and the chance a second they stop (with room in the ring). */
  reach: 14,
  chance: 0.5,
  /** The ring: spots, radius (every other one a step further back), the gap behind the act (rad). */
  spots: 16,
  ring: 3.6,
  gap: 1.3,
  time: { min: 18, max: 50 },
  walk: 1.1,
  /** How big the act is to ride into (m). */
  solid: 0.8,
  acts: STAGE.acts,
} as const;

/**
 * GFX-MAP, step 34: rubbish put out against the wall in the narrow streets (src/map/backStreets.ts), which had nothing in
 * them: wheelie bins and heaps of sacks. Looks only: nothing to hit. `widest`: the widest carriageway that counts as a back
 * street (m); one place every `spacing` m a side, taken with chance `share`; `pavement` and `deepest`: the least and most room between
 * kerb and wall; `off`: how far its middle stands from the wall; `reach`: how far to look for the wall; the rest are clearances (m), `mainClear` from the kerb of any wider street.
 * Step 41: `half`, `back`, `front`: the ground one covers (half its length along the wall, and how far it reaches towards the wall and the road from its middle), which no wall may cross; `walk`: clear of the lines people walk.
 */
export const BACK_STREET = { widest: 4.5, spacing: 11, share: 0.8, sacks: 0.55, /** Step 409: of those, how many are flattened boxes, and how many what somebody no longer wants. */ cartons: 0.32, castoff: 0.28, pavement: 0.9, deepest: 4, off: 0.45, reach: 12, doorClear: 3, spawnClear: 3, propClear: 1.6, junction: 0.5, mainClear: 5, edge: 6, half: 0.65, back: 0.38, front: 0.32, walk: 0.4 } as const;

/**
 * GFX-MAP, step 516: what belongs on the pavement stands on it (src/map/upKerb.ts), m. `half`: how far round its middle there is to be paving; `high`: from where up
 * ground is no road; it is moved `step` by step, no further than `move`; `walk` from the lines people walk (or as near as it was), `apart` from other things.
 */
export const UP_KERB = {
  half: { tree: 0.8, lamp: 0.2, signal: 0.2, belisha: 0.15, bin: 0.3, post_box: 0.3, bollard: 0.12, no_entry: 0.12, one_way: 0.12, no_stop: 0.12, no_wait: 0.12, pay_post: 0.2, bay_plate: 0.12 } as Record<string, number>,
  high: 0.08, step: 0.1, move: 1.6, walk: 0.45, apart: 0.55,
} as const;

/**
 * GFX-MAP, step 208: which things of the street stand in one another (src/map/tidy.ts). `half`: half of what each covers, along and across (m); `gives`: which give
 * way, the last of them first (any other stays); `end`: how far along from a bench's middle a bin that was in it goes; `cell`: no two that meet are further apart.
 */
export const TIDY = {
  half: { bench: [0.86, 0.33], bin: [0.3, 0.3], lamp: [0.14, 0.14], tree: [0.3, 0.3], phone_box: [0.46, 0.46], post_box: [0.26, 0.26], bike_rack: [0.42, 0.06], bollard: [0.09, 0.09], signal: [0.12, 0.12], bus_stop: [0.1, 0.1], belisha: [0.1, 0.1], fingerpost: [0.1, 0.1], aboard: [0.3, 0.3] } as Record<string, readonly [number, number]>,
  gives: ['lamp', 'bench', 'bike_rack', 'bollard', 'aboard', 'bin'] as readonly string[],
  end: 1.24,
  cell: 2.5,
} as const;

/**
 * GFX-MAP, step 206: what stands in the open squares and yards (src/map/yards.ts), m. `cell`: how finely the map is looked at; clear of the walls, of a
 * carriageway's edge, of the lines people walk and the ways through, of what stands there already, doors, starting places, the street acts and their ring, the closure
 * and the grass (`lawn`); `least`: the smallest ground left (m2) that counts; `apart`: from one thing to the next along a row; `seat`: from a tree to its bench.
 */
export const YARDS = { cell: 1, wall: 3.4, road: 2.6, walk: 2.4, prop: 4.2, door: 5, spawn: 7, act: 7.5, edge: 8, lawn: 2.4, least: 24, apart: 7, seat: 1.9 } as const;

/**
 * GFX-MAP, step 379: a flag on a house (src/slice/houseFlags.ts), m: its pole's length and rake (rad), from where to where along it the cloth is held (shares), how `deep` it hangs; its
 * pleats, how far they stand out, how far they draw together at the foot (share), how `loose` it is in the wind (share), across how many breadths it is made, the size of its device.
 */
export const HOUSE_FLAG = {
  long: 4.2, rake: 0.72, from: 0.36, to: 0.96, deep: 1.7, pleats: 2.7, fold: 0.19, gather: 0.22, loose: 0.3, across: 18, device: 0.56,
  colours: [0x8f1a26, 0x1d2c56] as readonly number[], gilt: 0xd9ae4c, cream: 0xf0e6cc, see: 420,
} as const;

/**
 * GFX-MAP, step 371: flags and lamps on wires across the great streets (src/map/overStreet.ts, src/slice/strings.ts), m. `streets`: which; `every` along one; `clear` of a side
 * street's middle and the map's closure; `up`: how high at the walls, which are `tall` or more; `span`: the narrowest and the widest; `sag`: how far the middle hangs, a share of the
 * span; `askew`: how unlike the street's two sides may be (the wire's ends to the wall square on); `flag`: how wide, how deep, from one to the next; `see`: from how far they are drawn.
 */
export const OVER_STREET = {
  streets: ['Regent Street', 'Long Acre', 'Monmouth Street'] as readonly string[], every: 26, clear: 9, edge: 10, up: 9.9, tall: 11.5, span: [9, 36] as readonly [number, number], sag: 0.035,
  flag: { wide: 1.2, deep: 1.75, every: 1.9, tail: 0.36, colours: [0x8f1a26, 0x1d2c56] as readonly number[], gilt: 0xd9ae4c, cream: 0xf0e6cc }, bulb: 0xffdca0, see: 420,
} as const;

/**
 * GFX-MAP, step 370: trees along the broad pavements (src/map/avenue.ts), m. `apart` along the kerb, their middles `kerb` in from it; clear of the houses (`wall`), of the
 * lines people walk, of what stands there already, of crossings and of other roads (`junction`), doors, starting places, the ways through and the closure.
 * `share`: how many of the places have one.
 */
export const AVENUE = { apart: 15, step: 1, kerb: 0.85, wall: 3.2, walk: 0.95, prop: 2.4, tree: 7, crossing: 5, junction: 7, door: 5, spawn: 7, cut: 3, edge: 8, share: 0.85, seats: 0.3, /** Bare for its long curve of stone to be seen, as it is in truth: planters and seats there (step 382). */ stone: ['Regent Street'] as readonly string[], /** None within the last of (x, z): the great screens are to be seen (step 414). */ views: [[362, -141, 12]] as readonly (readonly [number, number, number])[] } as const;

/**
 * GFX-MAP, step 377: scaffolding on houses (src/map/scaffolds.ts, src/slice/scaffold.ts), m. Where: walls `long` by `tall`, `far` at the most from the kerb, clear of it (`kerb`),
 * of the lines people walk, of trees and other things; `most` of them, `apart`. Its poles stand `inner` and `outer` from the wall, a `bay` apart, `pole` thick to a bike; people go under
 * the `deck`, over it are lifts, up to `under` below the house's top. `cloths`: what hangs on it, and how much of it is left open; `chutes`: the share with one.
 */
export const SCAFFOLD = {
  long: [7, 17] as readonly number[], tall: [11, 24] as readonly number[], inset: 0.3, edge: 12, kerb: 0.35, far: 7, walk: 0.45, cut: 3, tree: 2.6, prop: 0.7, apart: 95, most: 18,
  /** x, z, how far round: a landmark's walls have no builders (the great screens). */
  not: [[367, -152, 20]] as readonly (readonly [number, number, number])[],
  inner: 0.55, outer: 1.65, bay: 2.3, pole: 0.09, deck: 4.4, lift: 2, under: 1.3, see: 330, chutes: 0.45,
  /** Step 378: the builders on it: how many are drawn at once, from how far (m), and from when until when. */
  crew: { most: 6, reach: 75, hours: [7.5, 18] as readonly number[] },
  sleeve: 0xe3b21c, board: 0x23344c, gilt: 0xe2b64e,
  cloths: [{ color: 0x2f6b4a, gaps: 0.18 }, { color: 0xd4d2c8, gaps: 0 }, { color: 0x3d5f86, gaps: 0.12 }, { color: 0x8f9490, gaps: 0.3 }, { color: 0xffffff, gaps: 0, print: 0 }, { color: 0xffffff, gaps: 0, print: 1 }] as readonly { color: number; gaps: number; print?: number }[],
  /** Step 412: how far (m) the middle of a sheet stirs in the wind, before `GFX.hung.cloth` has its share; how long to its height the picture of the house on a printed one is. */
  stir: 0.17, picture: 0.8,
} as const;

/**
 * GFX-MAP, step 111: tables outside cafes and pubs (src/map/tables.ts), against the glass. Looks only, but a bike feels one
 * (`IMPACT.soft`). `types`: which shops, and what they put out; `share`: how many of them do; `kinds`: how far the middle stands from
 * the wall, and the ground covered (half along the wall, towards it, towards the road); `walk`: clear of the lines people walk, as far
 * as they step aside and half their width; `kerb`: clear of the road; `unit`: the shortest shopfront; `inset`: from its end; `two`: as long as this has another, `apart` from the first; `door`: how far a door's middle keeps from a table's (m).
 */
export const TABLES = {
  types: { cafe: 'table', coffee: 'table', bakery: 'table', restaurant: 'table', moon: 'table', lunch: 'table', pub: 'barrel', bar: 'barrel',
    /** Step 384: and the trades that put their goods out. */
    florist: 'stand_blooms', corner: 'stand_fruit', foodhall: 'stand_fruit', books: 'stand_books', gifts: 'stand_cards', records: 'stand_sleeves' } as Record<string, string>,
  share: 0.75,
  kinds: { table: { off: 0.48, half: 0.8, back: 0.34, front: 0.34 }, barrel: { off: 0.5, half: 0.36, back: 0.36, front: 0.36 },
    stand_blooms: { off: 0.48, half: 0.72, back: 0.34, front: 0.34 }, stand_fruit: { off: 0.48, half: 0.72, back: 0.36, front: 0.34 }, stand_books: { off: 0.45, half: 0.64, back: 0.27, front: 0.25 }, stand_cards: { off: 0.48, half: 0.25, back: 0.25, front: 0.25 }, stand_sleeves: { off: 0.45, half: 0.7, back: 0.34, front: 0.34 } } as Record<string, { off: number; half: number; back: number; front: number }>,
  walk: 1.85,
  kerb: 0.7,
  unit: 3.4,
  inset: 1.25,
  two: 7.5,
  apart: 1.75,
  /** Where the street shows another shop than the map's units say: a landmark's front, or a corner that is the neighbour's (x, z, and how far round; found by asking `Town` of every table, both maps). */
  not: [[-209.9, 135.7, 2], [-195, 71, 2], [-465.2, -206, 2], [27.5, -236, 2], [358.3, -106.4, 5], [167.2, -259.5, 1], [-295.2, 10.5, 1], [384.3, -134.7, 2], [660, 237.5, 2], [356.1, 303.7, 2], [48, 105.8, 2], [-237, -60.3, 2], [211.8, 291.1, 1], [-382.9, -58.4, 1]] as readonly (readonly [number, number, number])[],
  door: 1.4,
  /** Step 112: how many tables have nobody, one, two at them; how far from a barrel's middle somebody stands (m). */
  taken: [0.4, 0.27, 0.33] as readonly number[],
  stand: 0.6,
  /** Step 207: how many benches have nobody, one, two on them; how far along from its middle they sit, and back from it (m); the share with a coffee; nobody on one with another within `clear` m. */
  bench: { taken: [0.4, 0.36, 0.24] as readonly number[], along: 0.4, back: 0.03, cup: 0.35, clear: 1.75 },
  doorClear: 3,
  spawnClear: 3,
  propClear: 1.7,
  edge: 6,
} as const;

/** GFX-MAP, step 388: agents' boards on houses (src/map/lettings.ts), m: which walls, `inset` from the end of one, the panel's `foot` over the pavement; the invented agent, and what the boards say (`/` for a new line). */
export const LETTINGS = {
  long: [5, 16] as readonly number[], tall: [10, 24] as readonly number[], inset: 0.42, foot: 4.9, board: [0.78, 1.04] as const, edge: 8, far: 5, tree: 4.5, post: 2.2, apart: 48, most: 50, see: 170,
  agent: 'CROWN & CUPBOARD',
  words: [['TO/LET', 'Viewings by/royal appointment'], ['LET/AGREED', 'Subject to/ceremony'], ['TO/LET', 'One room,/adjoining kettle'], ['UNDER/OFFER', 'Kindly do/not hope']] as readonly (readonly string[])[],
  colours: [['#1d3557', '#f5efdf'], ['#8c1c22', '#f5efdf'], ['#1f4a37', '#ecd9a0'], ['#c9992f', '#1c1d20']] as readonly (readonly string[])[],
} as const;

/** GFX-MAP, step 389: deliveries not yet taken in (src/slice/drops.ts), put down as the tables are, where those have left room. */
export const DROPS = {
  types: { pub: 'drop_kegs', bar: 'drop_kegs', restaurant: 'drop_crates', chinese: 'drop_crates', cafe: 'drop_crates', coffee: 'drop_crates', lunch: 'drop_crates', bakery: 'drop_crates', chicken: 'drop_crates', takeaway: 'drop_crates', moon: 'drop_crates' } as Record<string, string>,
  share: 0.6, two: Infinity, salt: 71, spread: 24,
  kinds: { drop_kegs: { off: 0.42, half: 0.72, back: 0.3, front: 0.3 }, drop_crates: { off: 0.42, half: 0.72, back: 0.3, front: 0.3 } } as Record<string, { off: number; half: number; back: number; front: number }>,
} as const;

/** GFX-MAP, step 477: aerials on the chimneys (src/slice/aerials.ts): the `share` of stacks with one; how tall a `mast` (m, from, to); which way all of them look (a heading, radians: the hill in the south-east that sends to them), how far one may be `off`. */
export const AERIALS = { share: 0.62, mast: [1.7, 3.3], towards: 2.75, off: 0.5 } as const;

/** GFX-MAP, step 476: hired bicycles left about (`hireBikes` in src/map/kerbThings.ts), m: a draw `each` so far along both kerbs, `share` of them a lot of `few` to `many`, `apart` from each other, `off` from the kerb to the middle; they need `wall` to the houses and `walk` to the walkers' line; `skew` (radians) as they come; `down`: the share lying on their side. Where a pavement is too narrow, one alone along the kerb. */
export const HIRE_BIKES = { each: 38, end: 10, share: 0.42, few: 2, many: 5, apart: 0.82, off: 1.06, wall: 2.3, walk: 1.2, skew: 0.3, down: 0.16, alone: { off: 0.42, wall: 1.7, walk: 0.7, share: 0.5 } } as const;

/** GFX-MAP, step 473: along the kerbs (src/map/kerbThings.ts), m: a draw `each` so far along both sides of a street, not within `end` of its ends; `share` of the draws each kind has, how far (`off`) its middle is from the kerb, half its length; clear of walls, other things, doors, walkers' lines, crossings, the map's edge. */
export const KERB_THINGS = {
  each: 17, end: 9, wall: 1.75, clear: 1.7, door: 3, walk: 0.72, crossing: 3.5, edge: 8,
  kinds: { cabinet: { share: 0.24, off: 0.5, half: 0.46 }, bay_plate: { share: 0.4, off: 0.38, half: 0.17 }, pay_post: { share: 0.13, off: 0.42, half: 0.2 }, no_wait: { share: 0, off: 0.38, half: 0.14 }, no_stop: { share: 0, off: 0.38, half: 0.14 } } as Record<string, { share: number; off: number; half: number }>,
  /** Step 475: what stands there instead beside no lines, yellow ones, red ones. */
  lined: { bay_plate: ['bay_plate', 'no_wait', 'no_stop'], pay_post: ['pay_post', '', ''] } as Record<string, readonly string[]>,
  /** Step 474: signs at the ends of one-way streets, on both kerbs: how far in from the crossing's middle, at least beyond the other street's kerb, and at most. */
  ways: { off: 0.42, from: 2, to: 14, step: 0.7, kinds: { no_entry: { half: 0.32 }, one_way: { half: 0.2 } } as Record<string, { half: number }> },
} as const;

/** GFX-MAP, step 472: the streets' names on their corners (src/map/streetNames.ts, src/slice/streetPlate.ts), m: how far a wall may be from the kerb (`pavement`), the shortest wall with one (`least`), a plate's `size`, how far `inset` from the wall's end (`quoined`: past corner stones), how much the letters show by night (`glows`); `sheet`: px, and how many plates across and down. */
export const STREET_NAMES = { pavement: 7, least: 3, size: [1.3, 0.244] as const, inset: 0.32, quoined: 0.78, glows: 0.45, sheet: { w: 2048, h: 2048, across: 6, down: 32 } } as const;

/** GFX-MAP, step 471: pedicabs outside the theatres (src/map/pedicabs.ts), put down as the tables are: `at` which shops; `clear` of anything else (m); `kind.offs`: how far from the wall, from, to and step, m: the furthest that will do, so at the kerb and never against a door. `dress`: their paint, hood, fur and lamps. */
export const PEDICABS = {
  at: ['theatre', 'hotel', 'department'] as readonly string[], share: 0.6, two: Infinity, salt: 471, spread: 32,
  clear: 2.3, kerb: 1.15, kind: { off: 2.3, offs: [2.3, 7.5, 0.3] as readonly [number, number, number], half: 1.3, back: 0.56, front: 0.56 },
  dress: { pedicab_plum: { paint: 0x5a2470, cloth: 0x7a2f94, fur: 0xf4eee4, tube: 0xff5ad0 }, pedicab_spots: { paint: 0xc9356a, cloth: 0xe0487e, fur: 0xd8a860, spots: 0x4a2c1a, tube: 0xffc04a }, pedicab_mint: { paint: 0x1f7a70, cloth: 0x2f9a8c, fur: 0xf2b8c8, tube: 0x5ae0ff } } as Record<string, { paint: number; cloth: number; fur: number; spots?: number; tube: number }>,
} as const;

/** GFX-MAP, step 392: people looking in at shop windows (src/slice/browsers.ts): at which shops, what share of them, how far apart (m), how many are in twos; how many are drawn, from how far, from when until when. */
export const BROWSERS = {
  types: ['clothes', 'shoes', 'guitars', 'gallery', 'tailor', 'jeweller', 'department', 'sport', 'tech', 'boutique', 'beauty', 'toys', 'books', 'records', 'gifts', 'bakery', 'phones'] as readonly string[],
  share: 0.5, kind: { off: 0.66, half: 0.6, back: 0.3, front: 0.3 }, apart: 14, two: 0.45, most: 6, reach: 45, hours: [8.5, 20.5],
} as const;

/** GFX-MAP, step 391: who stands outside the pubs of an evening (src/slice/drinkers.ts): how far `along` the front from a barrel and `off` it a ring may be (m), the ring's radius for three and for four, rings to a barrel; `walk` from where people walk; how many are drawn, from how far, from when until when. */
export const DRINKERS = {
  along: [1.7, -1.7, 2.6, -2.6, 3.6, -3.6], off: [0.5, 0.8, 0.2, 1.2], ring: [0.56, 0.66], rings: 1, walk: 0.5,
  most: 8, reach: 48, hours: [16.5, 23.2], wear: ['hoodie', 'denim', 'suit', 'coat', 'windbreaker', 'puffer', 'office', 'dress', 'elder', 'mayfair', 'student'] as string[],
} as const;

/** GFX-MAP, step 390: street sweepers (src/slice/sweepers.ts), as the window cleaners. `off` the kerb, `walk` from where people walk, `wall` and `clear` from walls and things (m); `barrow`: how far behind them it stands; `least`: the shortest straight of road; `stroke`, `rest`: seconds. */
export const SWEEPERS = {
  share: 0.7, least: 14, apart: 90, off: 0.76, walk: 0.7, wall: 0.7, clear: 1.1, edge: 12, barrow: 1.25,
  most: 2, reach: 90, hours: [6, 19] as readonly number[], stroke: 1.5, rest: 17,
} as const;

/** GFX-MAP, step 405: buskers (src/slice/buskers.ts): how far `off` the wall, the `case` before them, `road` and `walk` from the carriageway and from where people walk (m); `places`: where somebody may stop to listen (angle, m); `stroke`: seconds to a pull and push of the bellows; how many are drawn, from how far, from when until when. */
export const BUSKERS = {
  share: 0.5, apart: 110, off: 0.62, case: 0.95, road: 1.4, walk: 0.75, edge: 14, reachOut: 5,
  places: [[0.42, 2.3], [-0.5, 2.2], [0.05, 2.7], [0.95, 2.0], [-1.0, 2.1]] as readonly (readonly [number, number])[],
  stroke: 2.3, most: 6, wear: 6, reach: 80, hours: [10.5, 22.5],
} as const;

/** GFX-MAP, step 411: roller shutters (src/slice/shutter.ts): which shops may have one, the share by name that do and of those the ones with a `grille`; down from when until when, how long one `takes` (h); `foot` above the pavement, `off` the front, a `slat`'s height (m); `lamps`: how much light the lamps over the board throw on it. */
export const SHUTTERS = {
  types: ['books', 'records', 'guitars', 'barber', 'gifts', 'jeweller', 'gallery', 'florist', 'tailor', 'bakery', 'phones', 'optician', 'tattoo', 'toys', 'bank', 'chemist', 'value', 'sport', 'tech', 'lunch', 'coffee', 'boutique', 'beauty', 'repair', 'bikes', 'shoes', 'clothes'] as readonly string[],
  share: 0.6, grille: 0.6, hours: [21, 7.5], takes: 0.3, foot: 0.03, off: 0.215, slat: 0.085, /** Step 465: a grille's diamonds, how wide and tall (m), and half a bar's part of one. */ /** Step 469: how many of the solid ones have something painted on them, of how many kinds, and how wide one must be for it (m). */ murals: { share: 0.7, kinds: 4, least: 2.6 }, lattice: { wide: 0.17, tall: 0.24, bar: 0.055 }, lamps: 0.55, /** Step 466: how much of a shop's light is left on behind its grille. */ left: 0.3, /** Step 424: a table on the pavement is a shop's within so far of it (m). */ tables: 4,
  colors: [0x9aa0a2, 0x8a8f90, 0xa8a59c, 0x647a8c, 0x688574, 0xa05f52],
} as const;

/** GFX-MAP, step 387: window cleaners (src/slice/cleaners.ts), at shops that put nothing out. How many are drawn at once, from how far, from when until when; `apart` from each other (m); `turn`: seconds from one stoop to the bucket to the next. */
export const CLEANERS = {
  types: ['clothes', 'shoes', 'guitars', 'gallery', 'tailor', 'phones', 'optician', 'jeweller', 'department', 'basics', 'sport', 'tech', 'boutique', 'beauty', 'chemist', 'barber', 'value', 'toys', 'bank'] as readonly string[],
  share: 0.6, kind: { off: 0.6, half: 0.5, back: 0.3, front: 0.3 }, apart: 55, most: 2, reach: 70, hours: [6, 17] as readonly number[], turn: 15, bucket: 0.46,
} as const;

/** Streets given over to people (src/map/peopleStreet.ts): no traffic, a crowd on the carriageway, and things to sit on. */
export const PEOPLE_STREET = {
  names: STAGE.people as readonly string[],
  /** Live roads of these classes are kept clear where they cross, and get a board where they would have turned in. */
  keepOff: ['primary', 'secondary', 'tertiary'] as readonly string[],
  /** How far a junction may be from the pavement it is joined to (m). */
  join: 24,
  /** Walkers keep this far in from the sides of the carriageway, and out from its middle (m): room for a bike between them. */
  shy: 0.45,
  slot: 0.95,
  /** With the rider within `reach` of it, this share of arrivals turn up on the street: `road` of them on the carriageway, the rest on the pavements `beside` it (m). */
  crowd: { reach: 30, draw: 0.2, road: 0.6, beside: 15 },
  /** Benches and planters: one this often, clear of junctions, doors, spawns, other furniture and the edge of the map (m). */
  spacing: 15,
  junction: 9,
  doorClear: 3,
  spawnClear: 9,
  propClear: 1.6,
  edge: 8,
  /** An island between two carriageways, as wide as this; otherwise by the kerb, where the road is this wide. */
  island: { least: 1.2, most: 5 },
  kerbside: 5.5,
  kerbInset: 0.55,
  board: { width: 2.2, over: 0.5, clear: 3, apart: 14 },
  /** Patrol cars pick their way through the crowd, up to this many stars. */
  patrol: { speed: 0.7, stars: 3 },
} as const;

/** A little civilian traffic on the main roads. */
export const TRAFFIC = {
  count: 18,
  classes: ['primary', 'secondary', 'tertiary'] as string[],
  speed: 8.5,
  accel: 5,
  /** Standing on the brakes: for whatever is suddenly before it (m/s2). Step 212: `ease`: how it slows for what it sees coming, up to `sees` m off; `corner`: how fast it goes round one (m/s); `slides`: from this fast its wheels slide when it stands on the brakes. */
  brake: 14,
  ease: 3.4,
  sees: 26,
  corner: 4.6,
  slides: 2.5,
  /** Held down this long before the wheels slide (s); and how much nearer than it means to follow one going the same way it stands on them (m). */
  slidesAfter: 0.1,
  hardGap: 1.5,
  /** What it leaves between itself and the one in front along its way (m; step 217). */
  behind: 1.2,
  /**
   * Step 219, somebody on foot in the road (lower than `kerb` m): it stops `gap` m short of anyone who is within `room` m of its flanks, or will be
   * when it gets there (as far ahead as it can `think`, s, and `clear` s after). One who only stands there it drives round after `patience` s.
   */
  foot: { kerb: 0.07, room: 0.35, gap: 1.4, think: 3, clear: 0.6, patience: 9 },
  laneOffset: 2.1,
  /** Cars appear in this ring around the player (beyond LOOK.vehicleFade) and are recycled past `despawn`. */
  initialMin: 26,
  spawnMin: 180,
  spawnMax: 225,
  despawn: 245,
  /** Stop for the player or another car this close ahead (m). */
  followDistance: 8,
  /** Only what is in the way: this much room either side of it for the rider, and for another vehicle (m). */
  roomRider: 0.95,
  roomCar: 0.25,
  /** Two that have each stopped for the other (crossing, or nose to nose): after this long one goes first (s). */
  patience: 5,
  /** How quickly the body catches up with its place on the road (per second): it rolls on by speed / this after braking. */
  settle: 3,
  /** Gap kept between bodies for a contact, and the fraction of speed the bike keeps after a crash. */
  contactMargin: 0.55,
  /** The same at the ends, where the bike meets it nose first. */
  contactEnd: 0.9,
  /** Solid this much inside the contact (so a touch is noticed before it is stopped), and most it can push the bike (m/s). */
  solid: 0.08,
  pushMax: 12,
  crashSpeedKeep: 0.35,
  crashMinSpeed: 2,
  /** Relative chance of turning onto a minor road at a junction. */
  minorRoadWeight: 0.12,
  sampleSpacing: 14,
  cellSize: 40,
  /** What London buys: white, silver, greys and black, now and then a blue, a red or a green. */
  colors: [0xd6d8d9, 0x4b5056, 0x14161a, 0x9aa0a5, 0x1c3560, 0x14161a, 0x7c1a1e, 0x62676c, 0x4d6f8f, 0x2f4239],
  /** Share of each kind on ordinary roads; buses only appear on `busClasses`. */
  mix: { car: 0.42, cab: 0.33, van: 0.25 },
  busClasses: ['primary'] as string[],
  busChance: 0.34,
  /**
   * GFX-MAP, step 148: the way on is chosen `ahead` m before a junction, so the turn can be told; it is a turn from `angle` (rad), judged
   * `reach` m either side of the junction, and told until the body is within `done` (rad) of its new road. `blinks` a second.
   */
  signal: { ahead: 26, angle: 0.6, reach: 6, done: 0.25, blinks: 1.4 },
} as const;

/**
 * GFX-MAP, step 220: the walking lines on the pavements (`src/map/kerbside.ts`, m). A line within 0 to `most` of a kerb goes to the middle of the pavement, or `most`
 * from the kerb; `body`: what a person needs to each side; `least`: narrower than this is no pavement; `step`: how often a line is looked at; `far`: no further
 * than this. `along`: cosine to the road from which it goes along it; `middle`: this near the middle of a road there is no telling which side it is for.
 */
export const KERBSIDE = { most: 1.3, body: 0.3, least: 0.55, step: 3, far: 4.5, along: 0.7, middle: 0.7, headroom: 2 } as const;

/**
 * GFX-MAP, step 217: traffic signals (`src/sim/lights.ts`, `src/render/SignalView.ts`). Seconds: `ready` red and amber, `green`, `amber`, `clear` red for
 * everybody between two roads' turns; a signal on one road only: `alone` green, then red for `walk`. Signals within `crossing` m of each other are one
 * junction. A signal is for whoever goes its way (`facing`: cosine) with it up to `beside` m to their left; the line is `line` m before it. At amber
 * a car goes on if it would have to brake harder than `amberStop` (m/s2). `lens`: how bright each lamp is; `glow`: seen within so many metres.
 */
export const LIGHTS = {
  /**
   * Step 218, people and signals: a crossing is held by one whose traffic goes across it (`across`: cosine) from `before` m short of the signal to
   * `past` m beyond, within `beside` m to its side. This share of people are in a `hurry` and do not wait; on a wide road the others set off within `start` s of red.
   */
  people: { across: 0.5, before: 4, past: 14, beside: 14, hurry: 0.2, start: 2 },
  ready: 1.5, green: 12, amber: 3, clear: 1.5, alone: 20, walk: 9, crossing: 30, facing: 0.8, beside: 9.5, line: 1.6, short: 0.5, amberStop: 4.5,
  lens: { red: [3.2, 0.12, 0.06], amber: [3, 1.1, 0.06], green: [0.1, 1.9, 0.75] } as Record<'red' | 'amber' | 'green', readonly [number, number, number]>,
  glow: 130,
  /**
   * Step 228: the light for people crossing, on the same post, facing over the road: the green man goes `clear` s before the traffic's turn. How high the middles of the
   * two are (m over the pavement), how far out from the pole they stand, a man's size to the one drawn, and how bright.
   */
  /** Step 231: the lamp on the button box that says wait: how high, how far before the pole (m), its size to a lens. */
  wait: { high: 1.225, out: 0.149, size: 0.3 },
  man: { clear: 4, red: 2.36, green: 2.12, out: 0.262, size: 1, lens: { red: [2.6, 0.1, 0.05], green: [0.1, 1.9, 0.7] } as Record<'red' | 'green', readonly [number, number, number]> },
} as const;

/** Vehicle sizes (m) and looks. Wheel positions are fractions of the length from the nose. */
export const TRAFFIC_MODEL = {
  clearance: 0.18,
  kinds: {
    car: { length: 4.2, width: 1.75, height: 1.35, wheel: { radius: 0.33, at: [0.19, 0.8], rim: 'alloy' } },
    cab: { length: 4.6, width: 1.8, height: 1.72, wheel: { radius: 0.35, at: [0.17, 0.81], rim: 'steel' } },
    van: { length: 5.2, width: 1.95, height: 2.1, wheel: { radius: 0.36, at: [0.17, 0.77], rim: 'steel' } },
    bus: { length: 9.6, width: 2.5, height: 4.2, wheel: { radius: 0.5, at: [0.21, 0.74], rim: 'steel' } },
  },
  /** Step 234: people on a bus: the share of its seats taken, and the most of them. */
  riders: { taken: 0.24, most: 9 },
  vanColors: [0xe4e5e4, 0xe4e5e4, 0x27466b, 0x9ba0a4, 0x3a3f45],
  /** VEHICLES-REAL: which bodies the rules' cars and vans have, in turn by their look. */
  bodies: { car: ['car', 'saloon', 'suv', 'estate'], van: ['van', 'truck', 'van'] },
  /** A vehicle with the camera inside it, or this close to its skin (m), is not drawn; the rest thins out this near the lens. */
  lens: 0.35,
  lensFade: { from: 0.5, to: 1.5 },
  /** Full model inside this (m), simple one outside it, with a band so nobody flickers; wheels turn only on the full one. */
  near: 46,
  band: 5,
  /**
   * FB-1210-1: no vehicle changes model in one frame. Each pixel goes from one model to the next across these distances from
   * the lens (m): detailed (src/slice/fleet.ts) to full over `fine`, full to simple over `near`. A model is drawn while any of
   * it can be in its band: half the vehicle's length plus `slack` past it. `always` is a band nothing reaches (always in).
   */
  dissolve: { fine: [33, 41] as readonly [number, number], near: [43, 51] as readonly [number, number], slack: 1, always: [-2, -1] as readonly [number, number] },
  /** Half the width of a detailed wheel (m): the full model's are set to stand as far out. */
  wheelHalf: 0.111,
  /**
   * GFX-MAP, step 213: the body on its springs (`src/render/springs.ts`): how far it dips and leans (rad for each m/s2, on a car's length),
   * at `most`; the springs' stiffness and damping; how quickly it feels a change of speed (per second).
   */
  sway: { pitch: 0.0036, roll: 0.006, most: 0.05, stiff: 90, damp: 8, quick: 12 },
  /** Step 214: two wheels in a corner (the Patrol's mopeds, the creators, the courier): most they lean (rad), and how quickly (per second). */
  bank: { most: 0.42, rate: 6 },
  /** Most the front wheels turn (rad), and how quickly they follow. */
  steer: 0.5,
  steerRate: 8,
} as const;

/** "Am I stuck?" hint: throttle held with almost no speed for this long. */
/** Street furniture that stops a bike (radius by prop type, m). Cameras and eyes look straight past it. */
export const SOLIDS = {
  radius: { lamp: 0.2, garden_lamp: 0.14, signal: 0.13, belisha: 0.13, bus_stop: 0.13, fingerpost: 0.13, tree: 0.32, phone_box: 0.5, post_box: 0.36, keepleft: 0.28, newsstand: 0.75 } as Record<string, number>,
  height: 2.6,
  doorClear: 1.6,
  spawnClear: 4,
  touch: 0.75,
  group: 0x0002,
  /** Softest knock that makes a noise (m/s lost), the loudest, and the gap between two. */
  minBump: 3,
  fullBump: 11,
  gap: 0.45,
} as const;

/** What the bike runs into (src/sim/impacts.ts). Speeds in m/s. */
export const IMPACT = {
  light: 2,
  heavy: 6,
  /** Seconds before the same kind of thing is heard again; before the same bin can be hit again. */
  cooldown: 0.15,
  softWait: 1.2,
  /** Ticks over which one blow is added up. */
  gather: 3,
  touch: 0.75,
  cell: 8,
  /** Not solid, but not nothing: how near, and how much speed is kept. */
  soft: {
    bin: { surface: 'bin', reach: 0.6, keep: 0.86 },
    bollard: { surface: 'bollard', reach: 0.42, keep: 0.72 },
    aboard: { surface: 'board', reach: 0.6, keep: 0.94 },
    bench: { surface: 'board', reach: 0.8, keep: 0.8 },
    bike_rack: { surface: 'rack', reach: 0.8, keep: 0.8 },
    planter: { surface: 'bollard', reach: 0.85, keep: 0.75 },
    table: { surface: 'rack', reach: 0.8, keep: 0.8 },
    barrel: { surface: 'board', reach: 0.7, keep: 0.75 },
    stand_blooms: { surface: 'board', reach: 0.8, keep: 0.8 },
    stand_fruit: { surface: 'board', reach: 0.8, keep: 0.8 },
    stand_books: { surface: 'board', reach: 0.75, keep: 0.8 },
    stand_cards: { surface: 'rack', reach: 0.5, keep: 0.9 },
    stand_sleeves: { surface: 'board', reach: 0.8, keep: 0.8 },
    drop_kegs: { surface: 'rack', reach: 0.7, keep: 0.75 },
    drop_crates: { surface: 'board', reach: 0.75, keep: 0.8 },
    hire_bike: { surface: 'rack', reach: 0.8, keep: 0.75 },
    hire_down: { surface: 'rack', reach: 0.8, keep: 0.7 },
    cabinet: { surface: 'bin', reach: 0.7, keep: 0.7 },
    no_entry: { surface: 'bollard', reach: 0.4, keep: 0.8 },
    one_way: { surface: 'bollard', reach: 0.4, keep: 0.8 },
    no_wait: { surface: 'bollard', reach: 0.4, keep: 0.8 },
    no_stop: { surface: 'bollard', reach: 0.4, keep: 0.8 },
    bay_plate: { surface: 'bollard', reach: 0.4, keep: 0.8 },
    pay_post: { surface: 'bollard', reach: 0.5, keep: 0.72 },
    pedicab_plum: { surface: 'rack', reach: 1.05, keep: 0.5 },
    pedicab_spots: { surface: 'rack', reach: 1.05, keep: 0.5 },
    pedicab_mint: { surface: 'rack', reach: 1.05, keep: 0.5 },
    street_board: { surface: 'board', reach: 0.9, keep: 0.9 },
  } as Record<string, { surface: string; reach: number; keep: number }>,
  kerbRise: 0.03,
  kerbSpeed: 5.5,
  kerbWait: 1.1,
  /** Speed lost (m/s per second) and kept while scraping a wall. */
  scrapeLoss: 4,
  scrapeSpeed: 3,
  /** Three crashes in this long earn a ta-da, five the music box. */
  run: 4,
} as const;

/** HUD timings. */
export const HUD = { /** FB-1211-2: seconds the condition line stays up, the first hurt of a ride and after. */ hurtFirst: 3, hurtLine: 1.2, radioTime: 2.2, radioPerLetter: 0.035, /** Ticker heights a second. */ tickerSpeed: 2.4,
  /** A ride opens quietly: seconds on air before each thing may appear, then how long the savings stay up. */
  open: { figures: 3.2, comment: 4.5, advice: 16, ticker: 24, money: 6 },
  /** FB-1225-4: condition is always shown; its bar is amber below this. FB-1211-13: no commentary line comes round again within `repeatGap` seconds. */
  conditionLow: 50,
  repeatGap: 180,
  /** FB-1211-14: the street shown is the nearest named road within `streetReach` m of its kerb, looked up every `streetEvery` frames. */
  streetReach: 18,
  streetEvery: 15,
} as const;

/** The map ends in roadworks: barriers the bike bounces off, boards that say so, and a word in good time. */
export const EDGE = {
  /** Collision group of the walls of the world: the camera looks through them. */
  group: 0x0004,
  /** Panel length (m), how far outside the line they stand (a wheel's reach), and the planner's scan. */
  panel: 2,
  /** Panels are drawn in stretches this long (m). */
  stretch: 160,
  setBack: 0.45,
  look: 0.7,
  /** ...and this close to the line, for slivers a slanted wall leaves (STAGE-DIALS). */
  lineLook: 0.5,
  bridge: 1.6,
  lap: 0.6,
  sign: { width: 2.4, foot: 1.3, height: 0.5 },
  /** The works start this far beyond the line. */
  works: 10,
  /** Touching distance, the softest hit that bounces (m/s), how much comes back, and the most that can. */
  touch: 0.1,
  /** A match's barriers go round corners in straight pieces: this much nearer still counts as touching (m). */
  bend: 0.15,
  minHit: 2,
  rebound: 0.36,
  reboundMax: 4,
  /** A slanting hit turns the bike along them: slowest slide that counts, for how long, how fast (rad/s). */
  swing: { min: 2.5, time: 0.4, rate: 2.6 },
  rock: { reach: 3.2, gain: 0.75, max: 6.5, stiff: 80, damp: 6, back: 0.06 },
  /** Say so this many seconds ahead, and never later than this far (m). */
  notice: 2.1,
  warn: 3.2,
  /** Seconds between flashes, and between remarks. */
  every: 4,
  remark: 14,
  /** People and vehicles turn round this far short of it, on either side; vehicles beyond also clear the works. */
  people: 0.9,
  vehicles: 1.4,
  beyond: 17,
  /** The Patrol's roads stop this far short. */
  patrol: 3,
} as const;

export const STUCK = { speed: 0.4, hintAfter: 4 } as const;

/** Round radar in the corner; it turns with the bike, so ahead is always up. */
/** The flood fill that says where the bike can go (src/map/reach.ts): the radar paints only that. */
export const REACH = {
  cell: 0.5,
  /** Walls that start above this (m) are arches and bridges: ridden under. */
  headroom: 1.64,
  /** Furthest a street is looked across for its walls (m). */
  across: 30,
  /** How far past the bike's centre the ground it can ride on is taken to go (m). */
  skirt: 0.9,
} as const;

export const MINIMAP = {
  /** Backing pixels of the round canvas (its on-screen size is in index.html). */
  size: 360,
  /** Metres from the player to the rim. */
  radius: 95,
  /** Offscreen road map resolution (pixels per metre). */
  scale: 2,
  /** Rim width as a fraction of the size. */
  bezel: 0.045,
  rings: [0.5],
  background: 'rgba(11, 20, 51, 0.9)',
  ring: 'rgba(255, 244, 214, 0.16)',
  bezelOuter: '#0b1433',
  bezelInner: '#d9b65a',
  tick: '#b80f1e',
  road: '#7f8bb0',
  /** A road that goes nowhere. */
  shutRoad: '#39426a',
  bar: '#ff4b36',
  barBand: '#fff4d6',
  /** Thickness of a bar (m). */
  barWidth: 4.5,
  beyond: 'rgba(6, 11, 32, 0.85)',
  roadEdge: '#0b1433',
  mainRoad: '#dfe4f2',
  player: '#ffc62e',
  /** The fence paying well today. */
  buyer: '#f2c14e',
  ned: '#ff4b36',
  lastSeen: '#ff4b36',
  search: 'rgba(255, 75, 54, 0.16)',
  searchEdge: 'rgba(255, 75, 54, 0.75)',
  cooling: '#6ff0ff',
  cup: '#fff4d6',
  tube: '#ffb13a',
  police: '#ff4b36',
  policeAlt: '#39c8ff',
  dropOff: '#6ff0ff',
  /** Stashes shut for stocktake, and the pip on one the Patrol is watching. */
  stashShut: 'rgba(111, 240, 255, 0.28)',
  stashWatch: '#39c8ff',
  closed: 'rgba(255, 75, 54, 0.85)',
  shortcut: 'rgba(125, 255, 176, 0.62)',
  pickup: '#7dffb0',
  item: '#ffc65a',
  wayOut: '#3dff8a',
  shops: { bikes: '#ffc62e', candy: '#ff9ac2', vape: '#b8f04a', repair: '#e6e0f0', wash: '#6ac8ff', cafe: '#ff8a4a', chippy: '#ff8a4a', steak: '#ff8a4a' } as Record<string, string>,
  /** FB-1211-10: kitchens are round marks, not diamonds; the nearest ride shop sits on the rim at `rideRim` size until it can be afforded. */
  foodKinds: ['cafe', 'chippy', 'steak'] as string[],
  rideRim: 10,
  parkKinds: ['park', 'garden', 'square'] as string[],
  parkReach: 32,
} as const;

/** Third-person chase camera (the gameplay default). */
export const CHASE_CAM = {
  /** Orbit distance from the look target at rest, and extra distance at top speed. */
  distance: 6.8,
  speedDistance: 1,
  /** Elevation of the camera above the target. */
  elevation: 0.29,
  /** Height above the ground of the point the camera orbits. */
  targetHeight: 1.4,
  /** How fast the camera swings in behind the bike. */
  yawFollowRate: 3.5,
  /** The camera leads into a turn by this much at full lock. */
  steerLead: 0.22,
  /** The look point is pushed this far along the velocity at top speed. */
  lookAhead: 3.2,
  lookAheadRate: 5,
  fovDeg: 65,
  speedFovDeg: 4.5,
  /**
   * FB-1226-8: a screen wider than high shows so much to either side that the rider was a sixth of its height. Nearer, lower and
   * through a longer lens there: all of it from `full` (width over height) on, none at `from` or below (a phone held upright).
   * At speed it draws back, comes down a little and opens up (`speed...`: at top speed), and eases in again as the rider slows (`out`, `back`: how fast).
   */
  wide: { from: 1, full: 1.5, distance: 5, speedDistance: 1.5, elevation: 0.26, speedElevation: -0.03, targetHeight: 1.6, fovDeg: 55, speedFovDeg: 8, out: 1.6, back: 1.8 },
  fovRate: 2.5,
  /** Manual look (mouse / right stick). */
  mouseSensitivity: 0.003,
  stickLookSpeed: 2.6,
  minElevation: -0.12,
  maxElevation: 1.15,
  /** Seconds without look input before the camera eases back behind the bike. */
  returnDelay: 1.1,
  returnRate: 3.5,
  /**
   * Wall avoidance: the lens is a ball of this radius (m) and stays this much further in front of whatever it meets, always
   * (step 633: it used to be eased towards the wall, and was in the house on every corner for some frames).
   */
  ball: 0.4,
  collisionMargin: 0.12,
  minDistance: 0.35,
  /**
   * Step 633: feelers either side of the line from bike to lens ([rad, how much it counts]): a wall on one side swings the lens
   * to the other (`swing`: rad/s at the most) and, the nearer the line the sooner (`feel`), draws it in before it is in the way.
   */
  feelers: [[0.14, 1.2], [0.35, 0.8], [0.65, 0.5]] as readonly (readonly [number, number])[],
  swing: 4,
  feel: 2,
  /** Step 633: under a house built over the way it ducks to this elevation, so fast, and comes up again so slowly; the undersides are felt so far (m) below where the map has them. */
  duck: { to: 0.05, ahead: 0.14, down: 7, up: 2.5 },
  overhead: 1.2,
  /** How fast the camera moves back out after being pulled in. */
  /** How fast it moves in when blocked: quick, but not a one-frame jump. */
  pullInRate: 16,
  /** GFX-MAP, step 192: a blow (`src/render/jolt.ts`): `most` rad, `drop` m, how fast it goes to and fro (rad/s) and how soon it is quiet; how much a hard knock is, a light one, a kerb. */
  jolt: { most: 0.024, drop: 0.07, rate: 42, calm: 9, hard: 1, light: 0.4, kerb: 0.16 },
  /** D-058: a blow from another rider: `most` rad each way at the worst, gone in so many s, how fast (rad/s); and how soon the view opens again after closing in (`BLOW.kick`). */
  shock: { most: 0.05, lasts: 0.5, rate: 34, open: 6.5 },
  pullOutRate: 5,
  /** Hide the bike when the camera is squeezed closer than this, so the rider does not fill the screen. */
  hideBikeDistance: 1.7,
} as const;

/** Inspection camera (F4 debug toggle). */
export const FLY_CAM = {
  speed: 40,
  fastMultiplier: 5,
  /** Radians per pixel of mouse travel. */
  mouseSensitivity: 0.0025,
  /** Radians per second at full right-stick deflection. */
  stickLookSpeed: 2.2,
  /** Opening shot: oblique view over the whole slice from the south. */
  start: { x: 0, y: 330, z: 640, yaw: 0, pitch: -0.5 },
  /** Top-down, north-up overview (O). */
  overviewHeight: 900,
  /** Eye height when jumping to a spawn point (1-9). */
  spawnEyeHeight: 2.2,
} as const;

/** Debug line colours and offsets. */
export const MAP_DEBUG = {
  roadColor: 0xffd23f,
  pavementColor: 0x39d0ff,
  crossingColor: 0xff5ad1,
  spawnColor: 0xffffff,
  boundsColor: 0xff3b30,
  colliderColor: 0x7dff6b,
  movingColliderColor: 0xffffff,
  /** Nav lines are drawn this far above the ground so they do not z-fight (m). */
  lift: 0.35,
  spawnPoleHeight: 40,
} as const;

export const DEBUG = {
  /** Overlay refresh interval (s). */
  overlayInterval: 0.25,
} as const;

/** Build-time map bake tunables (scripts/). Shared here so runtime and bake agree. */
export const LOOK_WORDS = {
  /** GFX-MAP, step 227: "LOOK RIGHT" and "LOOK LEFT" on the road at a crossing (`src/map/lookSpots.ts`, `src/render/lookWords.ts`), in metres: from the foot of the kerb, a letter, between two, a stroke, the arrow. */
  off: 0.62, letter: 0.25, high: 0.36, gap: 0.1, stroke: 0.055, arrow: { long: 0.9, high: 0.2 },
  /** How high over the tar (as the map's own markings, and a hair more), and the paint. */
  y: 0.032, white: [0.66, 0.66, 0.61] as readonly number[],
  /** The share of crossings without lights that have them; none this near a zebra's beacon, nor on a street narrower than this. */
  share: 0.35, zebra: 6, narrowest: 4.5,
} as const;

/**
 * GFX-MAP, step 83: blister paving where a crossing leaves the kerb (`scripts/lib/tactile.ts`, `src/render/tactile.ts`):
 * how deep (m), the widths tried, how far past its mapped ends a crossing is looked for a kerb, how near two may lie (m);
 * the size of a paver, how far it stands over the slabs (m); red at lights and zebras, buff at the rest.
 * `drop`: step 94, the kerb brought down there (`src/map/drops.ts`): how high it still stands, how wide the slope at each
 * side is, how far from a straight line the kerb may stray along it, and how far in front of that line the low part reaches (m).
 */
export const TACTILE = { depth: 0.8, widths: [2.4, 1.6, 1.2] as readonly number[], past: 1.2, apart: 2.2, paver: 0.4, proud: 0.012, red: 0x9c5546, buff: 0xc2ac7e, drop: { low: 0.02, flare: 0.6, straight: 0.2, lip: 0.25, step: 0.2 } } as const;

/**
 * GFX-MAP, step 98: ironwork in the ground, all over the map (m). Kinds, along the kerb by across it: 0 a manhole, 1 a gully, 2 a
 * cover of two lids, 3 a tray with a slab in it, 4 a valve. `every`: apart, give or take a third; `ends`: how far from a corner;
 * `in`: a gully's middle off the kerb; `back`: how far behind the kerbstones the covers go; `post`: clear of what stands there.
 */
export const IRON = {
  kinds: [{ w: 0.68, d: 0.68 }, { w: 0.45, d: 0.4 }, { w: 0.62, d: 0.45 }, { w: 0.75, d: 0.6 }, { w: 0.24, d: 0.24 }] as readonly { w: number; d: number }[],
  round: { every: 34, ends: 3 },
  gully: { every: 24, ends: 0.6, in: 0.22 },
  cover: { every: 9, ends: 0.8, back: 1.3, post: 0.45 },
  proud: 0.006,
  shades: [0x77797b, 0x6d6a66, 0x80796f, 0x5f6163] as readonly number[],
  /** In the road the wheels keep it bright. */
  worn: [0xc4c2bc, 0xb3aba0, 0xacafb2] as readonly number[],
  stone: 0xa19d95,
} as const;

export const BAKE = {
  /** A raised volume with less than `least` of its underside held up stands on the ground instead, unless `beside` of its outline is against another; sampled every `step` m. `thick`: twice its area by its outline, at least, to count as a storey and no ledge (m, step 454). */
  support: { gap: 1.2, step: 1, least: 0.3, touch: 0.7, beside: 0.15, thick: 1.5 },
  /** Top of a canopy nobody has measured (m). */
  canopy: 3.6,
  /** Step 286: a kiosk or a shed nobody has measured, and any building of under `area` m² with nothing within `clear` m, is this high (m). */
  hut: { height: 3.2, kinds: ['kiosk', 'shed', 'hut', 'garage', 'toilets'] as readonly string[], area: 16, clear: 0.5 },
  /** Small roads that run through a mapped building get an arch at ground level. `clear`: collider headroom. */
  arch: { classes: ['service', 'unclassified', 'residential'] as string[], halfWidth: 1.9, footHalfWidth: 1.6, step: 0.25, minHeight: 2.6, clear: 4.4 },
  /** Extra area fetched around the playable bbox so the edge of the world is not a void. */
  fetchMarginDeg: { lat: 0.0008, lon: 0.0012 },
  /** Metres of baked geometry kept beyond the playable bbox (must fit inside the fetch margin). */
  renderMargin: 80,
  /** The player is kept this far inside the bbox (m). */
  boundsInset: 8,
  /** Height of the invisible world-bound walls (m). */
  boundsWallHeight: 40,
  /** Meshes are split into square chunks of this size (m) so they can be frustum-culled. */
  chunkSize: 128,
  /** Pavement sits this far above the road surface (m). */
  kerbHeight: 0.14,
  /** How wide the kerbstones are on top (m): GFX-MAP, step 82. */
  kerbStone: 0.3,
  /** How far the back of the kerbstones may stray from that, to save corners (m). */
  kerbStray: 0.03,
  /** How far past where one may ride the kerbs still have them (m). */
  kerbReach: 30,
  /**
   * GFX-MAP, step 84: street corners turn on an arc of `radius` m (`scripts/lib/corners.ts`), drawn within `arc` m of true;
   * between `least` and `most` m2 each; left sharp where a post stands within `post` m or a wall within `wall` m of it.
   */
  corner: { radius: 4, /** Step 138: where that does not fit, the first of these that does. */ smaller: [3, 2, 1.3, 0.8], arc: 0.06, least: 1.2, most: 10.4, post: 0.35, wall: 0.5, /** Step 242: arcs wider than `over` keep this far from walls and people's way. */ wide: { over: 2, wall: 1.6, walk: 0.45 } },
  /** Step 140: setts go this far past their street's width where there is road (m), and no patch of them is under `least` m2 (`scripts/lib/setts.ts`). */
  setts: { reach: 1.6, least: 2, arc: 0.05 },
  /** Step 139: the kerb's burrs, spurs and notches go (`smoothKerb`): up to twice `radius` wide; the kerb strays by `hair` at most (m). */
  smooth: { radius: 0.5, arc: 0.03, hair: 0.05 },
  /** Step 154: then every angle of the kerb over `turn` rad is taken in bends of `bend` at most (`softKerb`), no piece shorter than `piece` m, the kerb straying by `stray` m at most. */
  soft: { turn: 0.3, bend: 0.24, stray: 0.09, piece: 0.08 },
  /**
   * GFX-MAP, step 164: hoarded building sites (`scripts/lib/sites.ts`), m. `max`: the longest and widest one gets; `least`: a plot
   * narrower is not begun. How far one keeps from a `road`'s and a pavement's or cut-through's (`walk`) middle, a `wall`, a `prop`.
   */
  sites: { max: [40, 32] as readonly [number, number], least: 12, road: 7, walk: 3.6, wall: 3, prop: 2, place: 8, join: 25, hoarding: 2.5 },
  /** GFX-MAP, step 161: paved paths across a garden (`scripts/lib/gardens.ts`): how wide (m), how much grass is left round a tree beside one, how far (m) a round corner may be out, and the surfaces that are no paving. */
  garden: { path: 2.4, /** Step 456: slabs before a house (m), and no ribbon of grass beyond them narrower than this. */ wall: 1.3, ribbon: 1.2, tree: 0.95, arc: 0.03, trodden: ['dirt', 'earth', 'grass', 'ground', 'mud', 'sand', 'woodchips'] as string[] },
  /** GFX-MAP, step 100: a street that gets narrower does so over `slope` m for each metre its kerb moves (if `least` m or more; not where it turns by over `turn` rad); `wall`: clear of buildings by (m). */
  taper: { slope: 6, least: 0.2, turn: 0.6, wall: 0.9 },
  /** GFX-MAP, step 345: pavement before walls that stand close to the road (`scripts/lib/footways.ts`), m: see `FootwayRules`. */
  footway: { wide: 1.5, sill: 0.5, even: 2, core: { usual: 2.3, main: 3.2, least: 1.4 }, back: 10, mains: ['primary', 'primary_link', 'secondary', 'secondary_link'] as readonly string[], stray: 0.12, least: 6, crumb: 3 },
  /** GFX-MAP, step 97: furniture mapped in the road goes to the pavement: how far at most, in what steps, how many ways tried; and how far off the kerb each kind needs to be (m). */
  offRoad: {
    reach: 6,
    step: 0.15,
    ways: 32,
    least: 0.2,
    body: { tree: 0.6, bike_rack: 0.45, bench: 0.6, phone_box: 0.6, post_box: 0.35, bin: 0.35, bus_stop: 0.5, lamp: 0.2, belisha: 0.2 } as Record<string, number>,
  },
  /** Max deviation when rounding road corners (m). Bigger = chunkier. */
  arcTolerance: 0.3,
  /** Footprint simplification tolerance for render / collision (m). */
  ringTolerance: 0.2,
  collisionTolerance: 0.3,
  /**
   * Buildings with no height or levels tag get a stable per-building height in this range
   * instead of a flat 10 m, so untagged terraces do not form a dead-level skyline.
   */
  untaggedHeight: { min: 10, max: 18 },
  /**
   * FB-1211-16: the grand streets' buildings, standing within `reach` (m) of the road's centre line, have tall storeys:
   * `storey` m a level where the map gives levels, otherwise a height in `untagged`. Regent Street is five or six tall
   * Portland stone storeys, not a Georgian terrace. A mapped height is kept as it is.
   */
  grand: { streets: ['Regent Street'] as readonly string[], reach: 16, storey: 4.2, untagged: { min: 21, max: 25 } },
  /** Carriageway widths (m) by OSM highway class, used when there is no width/lanes tag. */
  roadWidth: {
    primary: 12,
    primary_link: 8,
    secondary: 10.5,
    secondary_link: 7,
    tertiary: 9,
    tertiary_link: 6.5,
    unclassified: 7,
    residential: 6.5,
    living_street: 5.5,
    service: 4,
  } as Record<string, number>,
  laneWidth: 3.1,
  /** Each half of a dual carriageway is drawn as its own way; scale the class width down. */
  dualCarriagewayFactor: 0.6,
  minRoadWidth: 3,
  maxRoadWidth: 16,
  /** Width of pedestrianised streets drawn as paving (m). */
  pedestrianWidth: 5,
  /** Generated sidewalk centre-lines sit this far outside the kerb (m). */
  sidewalkGap: 1.5,
  /** Heights (m) for named landmarks that carry no usable height tag. */
  landmarks: { 'Centre Point': 117 } as Record<string, number>,
} as const;

/** Building and ground detail added by the bake (scripts/lib/buildings.ts). Lengths in metres. */
export const CITY_DETAIL = {
  bayWidth: 2.7,
  /** Storey height assumed when a building has no level count. */
  storeyHeight: 3.2,
  /** A part of a building smaller than this (m2) is a post. */
  post: 1.5,
  groundFloor: { factor: 1.15, min: 2.9, max: 4.2 },
  /** Walls shorter than this get no windows. */
  minWindowWall: 1.8,
  /** Step 96: a wall over a lower neighbour has windows if at least this many storeys of it stand clear, from this far over the roof (m), and it is this long (m). */
  clearWall: { storeys: 3, over: 0.8, least: 3 },
  /** Long walls are cut into columns so affine warping stays bounded. */
  maxWallColumn: 8.2,
  maxBackColumn: 18,
  /** Walls are probed for neighbours every `coverStep` metres, `coverProbe` metres in front of the face. */
  coverStep: 0.5,
  coverProbe: 0.25,
  /** Step 281: storeys that begin `from` m or more up, but within the ground storey, begin at its top, if at least `least` m of them is left; one that stands (with over `share` m² of it) on something lower, by up to `gap` m, stays. */
  raised: { from: 2.5, least: 2.5, gap: 1, share: 1 },
  /** Step 280: a neighbour this `near` (m) all along, looked at `every` so often, touches: no wall is drawn between. */
  touching: { near: 0.02, every: 0.15 },
  /** A wall with a neighbour this close in front of it (m) has no gap to be seen through. */
  sunkProbe: 0.02,
  /** Two buildings share a face when their walls are parallel and this close (m). */
  faceMatch: 0.2,
  /** A wall counts as street-facing when a road or pedestrian street lies this close in front of it. */
  streetReach: 11,
  /** Step 274: a shop goes on round its corner on a wall with a road this far in front (`from` to `to` m, looked for every `step`) or `open` m of open ground (an alley, step 278), cut as the town cuts it: a wall over `long` m in parts of about `part`, about one shopfront every `bay` m; `seen`: of a wall partly behind next door, the least that shows (step 279). */
  wrap: { open: 2, from: 2.5, to: 18, step: 1.5, least: 3, seen: 2.1, long: 15, part: 8, bay: 8 },
  shopStreetChance: 0.9,
  shopSideChance: 0.22,
  fascia: { depth: 0.22 },
  /** Modelled shopfronts (m): window and door recesses, joinery, most things in one window. */
  shopfront: { door: 1.15, pilaster: 0.2 },
  awning: { chance: 0.3, drop: 0.55, depth: 1.15, valance: 0.22 },
  stringCourse: { chance: 0.6, height: 0.22, depth: 0.14 },
  cornice: { chance: 0.9, height: 0.42, depth: 0.4 },
  parapet: { chance: 0.85, min: 0.55, max: 1.05 },
  chimney: { chance: 0.78, width: 1.5, depth: 0.62, height: 1.7, pot: 0.45 },
  /** Roof slopes are only inferred (no roof:shape tag) on small brick or stucco buildings. */
  inferredGable: 0.2,
  inferredMansard: 0.44,
  slopeMaxStoreys: 6,
  gableMaxArea: 260,
  mansard: { height: 2.7, inset: 1.15 },
  gable: { pitch: 0.75, maxHeight: 4.2 },
  /** Visual offsets that keep overlapping volumes off the same plane (collision is untouched). */
  roofLift: 0.08,
  setback: { min: 0.03, spread: 0.12 },
  tuck: 0.4,
  /** Filler town outside the baked slice (`scripts/lib/farTown.ts`), m; step 243: in houses with roofs and stacks up to `near` from it. */
  farBlocks: { depth: 430, near: 130, pitch: 46, gap: 12, angle: 0.17, height: { min: 13, max: 27 } },
  hut: { maxArea: 60, height: 4.6 },
  /** Vertex ambient occlusion multipliers (1 = none). `archSoffit`: the ceiling of a way through a building (step 45). */
  ao: { base: 0.42, groundTop: 0.88, corner: 0.55, cornerReach: 1.8, underLedge: 0.46, soffit: 0.28, archSoffit: 0.62, ledgeTop: 1, roofEdge: 0.72, recess: 0.8 },
  /** Metres per tile on blank walls, roofs and ground. */
  blankTile: 4.2,
  groundTile: { gnd_asphalt: 5, gnd_paving: 2.6, gnd_plaza: 2.4, gnd_setts: 1.8, gnd_grass: 4, gnd_kerb: 1.4, gnd_water: 5 } as Record<string, number>,
  /** Typologies (docs/archive/ART_DIRECTION_PS2.md §2.1). Distances in metres, map coords. */
  district: {
    circus: { x: -460, z: -133, radius: 78 },
    tudorId: 48180840,
    palaceMinArea: 1300,
    squarePavilion: { x: 214, z: -143, radius: 22 },
  },
  dormer: { every: 3, width: 1.25, height: 1.5 },
  /** Step 282 (`scripts/lib/attics.ts`): an attic storey to every so many metres of a street wall at least `from` m long on a roof over `high` m, `back` m from the edge, so wide (alternate ones up to `wider` more) and deep, its wall so high and its roof `roof` m over that; a window to `bay` m; `clear` m of roof round it. */
  attic: { from: 26, every: 26, high: 11, back: 1.25, width: [6, 10], wider: 4, deep: 4.2, wall: [3.5, 4.4], roof: 2.4, bay: 2.7, clear: 0.3 },
  /** Step 284: a turret on the corner of two street walls, each at least `wall` m, that end within `gap` m of it: its radius, sides, how high its wall and its dome are; on houses over `high` m, by the first chance on a corner of the great `streets` and by the second elsewhere. */
  turret: { streets: ['Regent Street', 'Oxford Street', 'Shaftesbury Avenue', 'Charing Cross Road'] as readonly string[], wall: 10, gap: 5, r: 2.4, sides: 8, drum: 5.2, dome: 3.4, high: 12, chance: [0.34, 0.02] },
  /** Step 244, on flat roofs (`scripts/lib/roofs.ts`): one thing to so many square metres, at the most so many, so far (m) from the edge and each other. */
  roofThings: { minArea: 130, per: 280, most: 6, clear: 0.6 },
  aircon: { chance: 0.28, size: 0.75 },
  hangingSign: { chance: 0.3, size: 0.85, y: 3.05, out: 0.2 },
  poster: { chance: 0.2, width: 4.2, height: 4.2 },
  flagpole: { chance: 0.16 },
  canopy: { depth: 2, height: 0.95 },
  /** Streets where nearly every ground floor is a shop. */
  shoppingStreets: [
    'Oxford Street', 'Regent Street', 'Carnaby Street', 'Berwick Street', 'Old Compton Street', 'Wardour Street', 'Dean Street', 'Frith Street',
    'Greek Street', 'Charing Cross Road', 'Tottenham Court Road', 'Shaftesbury Avenue', 'Brewer Street', 'Great Marlborough Street', 'Kingly Street',
    "Foubert's Place", 'Ganton Street', 'Rupert Street', 'Gerrard Street', 'Lisle Street', 'Newport Place', 'Monmouth Street', 'Earlham Street',
    'New Oxford Street', 'Denmark Street', 'Cranbourn Street', 'Coventry Street', 'Argyll Street', 'Beak Street', 'Newburgh Street', 'Hanway Street', 'Moor Street',
    ...STAGE.shopping,
  ] as readonly string[],
  /** Sett-paved lanes: OSM surface tags, plus lanes picked for looks. */
  settSurfaces: ['sett', 'cobblestone', 'unhewn_cobblestone'] as readonly string[],
  settStreets: ['Bourchier Street', 'Meard Street', 'Hanway Place', 'Wardour Mews', 'Portland Mews', 'Denmark Place', 'Manette Street', 'Bridle Lane'] as readonly string[],
} as const;

/** London street layer added by the bake (scripts/lib/london.ts). Lengths in metres. */
export const LONDON = {
  lampClasses: ['primary', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street'] as readonly string[],
  lampSpacing: 42,
  lampMinGap: 21,
  lampKerb: 0.6,
  markingHeight: 0.03,
  markingStep: 5,
  junctionClear: 5,
  zebra: { stripe: 0.6, length: 3 },
  /** Chance that an unsignalled side-street crossing becomes a zebra. */
  extraZebraChance: 0.16,
  /** Centre-line dashes. */
  dash: { classes: ['primary', 'secondary', 'tertiary'] as readonly string[], length: 2.6, gap: 5.4, width: 0.18, clear: 4 },
  yellowClasses: ['primary', 'secondary', 'tertiary', 'unclassified', 'residential'] as readonly string[],
  yellowChance: 0.55,
  /** Life-size kerb lines. Red on the red-route classes, yellow elsewhere. */
  redClasses: ['primary'] as readonly string[],
  yellow: { inset: 0.28, width: 0.085, gap: 0.2 },
  /** Step 95: how closely the kerb is looked at (m), how far round a corner the lines go, the shortest worth painting, how far it may stray to save corners. */
  kerbLine: { step: 1, reach: 7, least: 2.5, stray: 0.024 },
  /** Its lane (m); step 226: the bicycle on it: its size to a real one's, how far it is stretched along the road, how wide a stroke; the white line at the lane's `edge`. */
  cycle: { width: 1.5, sign: 0.88, stretch: 2.1, stroke: 0.07, edge: 0.07 },
  /** Step 226: "BUS" on the road (m): the piece of road it has, how far it is stretched along it, a letter's width, how far apart they are and how wide a stroke. */
  busWord: { wide: 1.6, long: 4.4, stretch: 2.6, letter: 0.33, apart: 0.52, stroke: 0.11 },
  /** Station lanterns stand at mapped entrances this close to these points. */
  stationReach: 100,
  stationPlaces: STAGE.stationPlaces as readonly string[],
  /** Keep-left bollards on little painted islands: at signals within this of a box junction. */
  islandReach: 150,
  island: { length: 4.2, width: 1.3, height: 0.12, minRoad: 7, fromBox: 9 },
  fingerPosts: STAGE.fingerPosts as readonly string[],
  newsstandSpacing: 190,
  plate: { width: 2.3, height: 0.58, y: 4.35 },
  /** Painted box junctions: where, heading of the box (radians) and half size. `diagonal`: a diagonal crossing instead (Oxford Circus). */
  boxes: [
    { x: -463, z: -138, heading: 1.42, half: [11, 9], diagonal: true },
    { x: 340, z: -257, heading: 1.45, half: [9, 8], diagonal: false },
    { x: 452, z: 99, heading: 0.6, half: [8, 8], diagonal: false },
  ],
  /** FB-1211-17: the diagonal crossing's bands (m): width between the stud lines, studs and gaps, how far out the straight ones sit and how far past the box they run. */
  diagonal: { band: 4, dash: 0.5, gap: 0.5, width: 0.16, out: 0.6, reach: 6 },
  boxSpacing: 2.1,
  busWordSpacing: 70,
  stopLine: 0.35,
  aboardSpacing: 34,
  railing: { panel: 2.4, height: 1.25, minArea: 700, gate: 2.2 },
  centrePoint: { name: 'Centre Point Tower', podium: 9, crown: 5.5, core: 0.72 },
} as const;

/** Sky dome. */
/** Invented shops on baked shopfronts. World coordinates (x, z); the bake snaps each to a nearby front. */
export const VENUES = {
  minFront: 3.2,
  maxFront: 12,
  doorStep: 1.5,
  spacing: 16,
  poiReach: 45,
  authoredReach: 90,
  arcadeReach: 150,
  arcadeLength: { min: 14, max: 75 },
  /** How many sweet / vape shops may be placed from mapped shops; the rest are authored. */
  fromMap: { candy: 7, vape: 1 },
  arcades: [
    { name: 'THE LINEN HALL', x: -160, z: -60 },
    { name: 'CLOCK ARCADE', x: 220, z: 40 },
    { name: 'DRAPERS ROW', x: -60, z: 120 },
    { name: 'THE CUT', x: 400, z: -40 },
    { name: 'LANTERN ARCADE', x: -300, z: -80 },
    { name: 'CROWN PASSAGE', x: -20, z: -90 },
    { name: 'MARKET ROW', x: 120, z: 110 },
    { name: 'THE SNICKET', x: 330, z: -60 },
  ],
  authored: [
    { kind: 'vape', x: -380, z: -125 }, { kind: 'vape', x: 120, z: -200 }, { kind: 'vape', x: 270, z: 60 }, { kind: 'vape', x: -120, z: 90 }, { kind: 'vape', x: 380, z: 180 },
    { kind: 'candy', x: -200, z: -150 }, { kind: 'candy', x: 230, z: -225 }, { kind: 'candy', x: -300, z: 120 }, { kind: 'candy', x: 400, z: -120 },
    { kind: 'chippy', x: 150, z: 20 }, { kind: 'chippy', x: -330, z: 40 },
    { kind: 'kebab', x: 80, z: -40 }, { kind: 'kebab', x: 330, z: 110 },
    { kind: 'cafe', x: -420, z: -100 }, { kind: 'cafe', x: -60, z: -170 }, { kind: 'cafe', x: 260, z: -100 }, { kind: 'cafe', x: -120, z: 220 }, { kind: 'cafe', x: 180, z: 180 }, { kind: 'cafe', x: 420, z: 60 },
    { kind: 'repair', x: 0, z: 40 }, { kind: 'repair', x: 350, z: -190 },
    { kind: 'bikes', x: -240, z: 20 }, { kind: 'bikes', x: 120, z: 160 },
    { kind: 'bikes', x: -370, z: -150 }, { kind: 'bikes', x: 190, z: -215 },
    { kind: 'wash', x: 60, z: 200 }, { kind: 'wash', x: -380, z: 180 },
    // GP-FOOD / GP-CLOTHES: two steakhouses on main streets; the clothes shop on Oxford Street and on Carnaby Street. `street` keeps them there.
    { kind: 'steak', x: 260, z: 230, street: 'Shaftesbury Avenue' }, { kind: 'steak', x: 410, z: -60, street: 'Charing Cross Road' },
    { kind: 'fashion', x: -60, z: -235, street: 'Oxford Street' }, { kind: 'fashion', x: -270, z: 40, street: 'Carnaby Street' },
    // D-034: Seven Dials and Covent Garden, as thick on the ground as Soho.
    { kind: 'vape', x: 620, z: 60 }, { kind: 'vape', x: 780, z: 200 }, { kind: 'vape', x: 560, z: -170 },
    { kind: 'candy', x: 560, z: 130 }, { kind: 'candy', x: 700, z: -60 }, { kind: 'candy', x: 860, z: 120 }, { kind: 'candy', x: 640, z: 260 },
    { kind: 'kebab', x: 600, z: -140 }, { kind: 'kebab', x: 760, z: 130 },
    { kind: 'cafe', x: 560, z: -30 }, { kind: 'cafe', x: 700, z: 180 }, { kind: 'cafe', x: 900, z: 60 }, { kind: 'cafe', x: 780, z: -120 },
    { kind: 'repair', x: 660, z: 60 }, { kind: 'repair', x: 830, z: 290 },
    { kind: 'bikes', x: 600, z: 190 }, { kind: 'bikes', x: 800, z: -40 },
    { kind: 'wash', x: 720, z: -160 }, { kind: 'wash', x: 880, z: 180 },
    { kind: 'steak', x: 790, z: 90, street: 'Long Acre' }, { kind: 'fashion', x: 640, z: -60, street: 'Neal Street' },
  ] as { kind: 'vape' | 'candy' | 'chippy' | 'kebab' | 'cafe' | 'repair' | 'bikes' | 'wash' | 'steak' | 'fashion'; x: number; z: number; street?: string }[],
  /**
   * FB-1211-10: after the authored ones, more kitchens and ride shops wherever a shopfront is farther than `reach` metres
   * from the nearest of the `counts` kinds (at most `most`; kinds taken in turn). Only chippies are added: a café's back
   * door is also a stash, and the stash count is a balance figure of its own.
   */
  cover: [
    { kinds: ['chippy'], counts: ['cafe', 'chippy', 'steak'], reach: 150, most: 24 },
    { kinds: ['bikes'], counts: ['bikes'], reach: 210, most: 16 },
  ] as { kinds: readonly ('chippy' | 'bikes')[]; counts: readonly string[]; reach: number; most: number }[],
} as const;

export const SKY = {
  radius: 1500,
  cloudSize: 256,
  /**
   * GFX-MAP, step 224: `heaps`: how many to the picture each way, and how much each size counts; `open`: above 1, more clear sky; `scale`: pictures to a unit of
   * the dome; `bend`: how far they are pulled about. Cloud starts `from` so thick and is whole at `full`. It is lit by how much thinner it is `reach` nearer the
   * sun (`relief`), and grey underneath where it is thick (`belly`); `under`, `top`: how bright each is; `lining`: the bright edge near the sun.
   */
  clouds: { heaps: [[5, 1], [11, 0.5], [23, 0.27], [47, 0.14]] as readonly (readonly [number, number])[], open: 1.3, scale: 0.15, bend: 1.2, from: 0.55, full: 0.64, reach: 0.2, relief: 3.4, belly: 0.7, under: 0.74, top: 1.12, lining: 0.9 },
  /** Cloud drift, texture widths per second. */
  drift: { x: 0.0016, y: 0.0007 },
  /** Where they are when the game starts: with the sun out. */
  start: [0.6096, 0.2667] as readonly [number, number],
  /** GFX-MAP, step 225: the sun's `size` (as the moon's) and how `bright`; the share of its light a cloud in front takes (`shade`), and how gradually (`soft`, in the cloud's thickness; `ease`, in seconds). */
  sun: { size: 0.026, bright: 9, shade: 0.5, soft: 0.05, ease: 7 },
  /**
   * GFX-MAP, step 44: the night sky. `stars`: a grid of cells across the dome, the `share` of them that hold a star (few:
   * a city sky), a star's `size` within its cell and how `bright`. `moon`: which way it hangs (unit; +x east, +y up, +z
   * south; in the south-west, where `GFX.nightKey` lights the streets from), its `size` and its halo's (as the distance between two unit directions), its colour and how bright. Cloud
   * passes in front of both.
   */
  // (Moon and stars, above; aeroplanes, step 479, `src/render/planes.ts`: `gone`: so far out, in heights of theirs, they are lost in the haze; `size`: one's length, `wide`: how far from overhead they pass, all told, both so; `speed`: heights a second; `trail`: how long, how it `spread`s, how `white`; `first`: where the first of them is as the game starts.)
  planes: {
    gone: 4,
    high: { count: 2, speed: 0.028, wide: 2.2, size: 0.011, trail: 2.6, spread: 0.02, white: 0.8, first: 0.42 },
    low: { count: 1, speed: 0.075, wide: 1.3, size: 0.085, first: 0.3 },
  },
  stars: { grid: 46, share: 0.07, size: 0.07, bright: 0.9 },
  moon: { dir: [-0.6718, 0.48, 0.5643] as readonly [number, number, number], size: 0.03, halo: 0.15, color: 0xdfe8f6, bright: 0.95, glow: 0.15,
    // Step 504: its face (`src/render/moon.ts`). `seas`: across, up, how wide (1 = half the disc), how dark; `limb`: how much dimmer its edge; `phase`: 1 is full, 0 a half; `ragged`: its seas' shores; `rise`: how far on the night is as it comes out.
    limb: 0.35, phase: 0.86, ragged: 0.4, rise: [0.45, 0.95],
    seas: [[-0.42, 0.3, 0.36, 0.42], [-0.52, -0.08, 0.32, 0.36], [-0.12, 0.56, 0.2, 0.4], [0.2, 0.36, 0.24, 0.46], [0.38, 0.12, 0.24, 0.44], [0.62, 0.26, 0.13, 0.46], [0.56, -0.12, 0.17, 0.36], [-0.18, -0.36, 0.22, 0.32], [-0.46, -0.44, 0.13, 0.32]] as readonly (readonly [number, number, number, number])[] },
} as const;

/** Things seen beyond the haze. Far landmarks are cards at their real bearing. */
export const LANDMARKS = {
  farPlane: 2200,
  ringRadius: 1300,
  ringHeight: 105,
  /**
   * GFX-MAP, step 243: the roofs all round (`src/render/skyline.ts`), m. Rows from the back to the front, each with its
   * brightness against the haze and how much higher it stands; `clear`: out of the haze from this height up; between things
   * that stand out `apart` at least and at most; `lights`: how bright its windows are when the lamps are lit.
   */
  skyline: { rows: [{ shade: 0.91, lift: 22 }, { shade: 0.84, lift: 10 }, { shade: 0.75, lift: -4 }], low: 30, high: 68, tall: 124, clear: 30, apart: [170, 620], lights: 0.5 },
  /** Brightness of what stands at its true bearing. */
  cardShade: 0.7,
  /** Poster licence on the angular size of far landmarks. */
  exaggerate: 1.9,
  btTower: { lat: 51.52153, lon: -0.13889 },
  far: [
    { shape: 'dome', lat: 51.51385, lon: -0.09835, width: 120, height: 111 },
    { shape: 'towers', lat: 51.5202, lon: -0.0953, width: 150, height: 130 },
    { shape: 'towers', lat: 51.4995, lon: -0.116, width: 120, height: 100 },
  ],
} as const;

/** Time of day. Colours are sRGB; the sky's horizon is the fog colour, so haze and sky always meet. */
export const DAYNIGHT = {
  startHour: 15,
  /** Real seconds per game hour while cycling. */
  secondsPerHour: 45,
  presets: { day: 13, dusk: 19.4, night: 23 },
  keys: [
    { hour: 0, fogFar: 300, fog: 0x1b2130, zenith: 0x0a0e18, cloud: 0x2a2a33, ambient: 0x7080a8, ambientIntensity: 1.15, sun: 0x8a9ac4, sunIntensity: 0.3, glow: 1.25, lamps: 1, lit: 0.2, wet: 1 },
    { hour: 5, fogFar: 300, fog: 0x222838, zenith: 0x101522, cloud: 0x2d2e38, ambient: 0x7482a6, ambientIntensity: 1.15, sun: 0x8a9ac4, sunIntensity: 0.3, glow: 1.25, lamps: 1, lit: 0.1, wet: 1 },
    { hour: 7, fogFar: 360, fog: 0xa99f98, zenith: 0x767f8c, cloud: 0xb7aca4, ambient: 0xd2cec8, ambientIntensity: 1.75, sun: 0xffd0a6, sunIntensity: 0.6, glow: 0.4, lamps: 0.3, lit: 0.3, wet: 0.85 },
    { hour: 9, fogFar: 400, fog: 0xbab8b0, zenith: 0xa5a8a7, cloud: 0xcfcdc6, ambient: 0xe8e5de, ambientIntensity: 2.3, sun: 0xf6f1e6, sunIntensity: 0.5, glow: 0, lamps: 0, lit: 0.3, wet: 0.8 },
    { hour: 16.5, fogFar: 400, fog: 0xbab8b0, zenith: 0xa5a8a7, cloud: 0xcfcdc6, ambient: 0xe8e5de, ambientIntensity: 2.3, sun: 0xf6f1e6, sunIntensity: 0.5, glow: 0, lamps: 0, lit: 0.3, wet: 0.8 },
    { hour: 18.3, fogFar: 400, fog: 0xb39d8b, zenith: 0x70707f, cloud: 0xc79a7c, ambient: 0xd9c6b8, ambientIntensity: 1.8, sun: 0xffb27a, sunIntensity: 0.95, glow: 0.45, lamps: 0.3, lit: 0.42, wet: 0.85 },
    { hour: 19.4, fogFar: 360, fog: 0x77686f, zenith: 0x3c4156, cloud: 0x94696a, ambient: 0xa69cb0, ambientIntensity: 1.45, sun: 0xff9a66, sunIntensity: 0.55, glow: 0.95, lamps: 0.85, lit: 0.46, wet: 0.95 },
    { hour: 21, fogFar: 310, fog: 0x212939, zenith: 0x0f1420, cloud: 0x33303a, ambient: 0x7886ac, ambientIntensity: 1.2, sun: 0x8a9ac4, sunIntensity: 0.32, glow: 1.25, lamps: 1, lit: 0.42, wet: 1 },
  ],
  /**
   * The rider's own lamp. Step 165: aimed nearly level (`aim`: how high it is 14 m on), its edge all softness, so that the road is
   * lit some way ahead and the paint under the front wheel is not burnt white.
   */
  headlight: { color: 0xfff0cc, intensity: 70, distance: 40, angle: 0.42, penumbra: 1, decay: 1, height: 1, ahead: 1.15, aim: 0.8, dip: [0.7, 1.7, 0.3] as readonly [from: number, to: number, left: number], upright: 0.4, /** Step 494: what lies face up counts as road below the one (m), not over the other. */ low: [0.25, 0.6] as readonly [number, number], /** Step 256: within this (m) what stands up gets no brighter the nearer it is. */ close: 9 },
} as const;

/** Fixed cameras for `npm run shots` (scripts/shots.ts). Headings are compass radians, pitch is up-positive. */
export const SHOTS = {
  width: 1280,
  height: 720,
  times: ['day', 'dusk', 'night'],
  /** Sideways step for the stability check: first a hair, then the 10 cm dolly from docs/archive/ART_DIRECTION_PS2.md. */
  dolly: [0.01, 0.1],
  cameras: {
    'oxford-circus': { x: -468, y: 2.2, z: -145.5, heading: 1.44, pitch: 0.07 },
    'soho-square': { x: 226, y: 2.3, z: -101, heading: -0.35, pitch: 0.07 },
    'regent-street': { x: -466, y: 2.4, z: -78, heading: 2.6, pitch: 0.12 },
    'soho-terrace': { x: 244, y: 2.2, z: 8, heading: 3.03, pitch: 0.1 },
    'oxford-shops': { x: -250, y: 2.0, z: -170, heading: 0.7, pitch: 0.06 },
    'regent-shops': { x: -441, y: 2.0, z: -50, heading: -0.8, pitch: 0.06 },
    'carnaby-shops': { x: -233, y: 1.9, z: 115, heading: -0.45, pitch: 0.05 },
    'kingly-shops': { x: -320, y: 1.9, z: 101, heading: 2.3, pitch: 0.05 },
    'gerrard-shops': { x: 262, y: 1.9, z: 261, heading: 1.2, pitch: 0.05 },
    'centre-point': { x: 214, y: 2.2, z: -254, heading: 1.52, pitch: 0.16 },
  },
} as const;

/** FB-1210-1: rebuilt street fronts and the baked ones they replace dissolve into each other instead of swapping in one frame. */
export const DISSOLVE = {
  /** Seconds for a cell of the town to dissolve in (or out) over the bake. */
  town: 1.1,
  /** Step 74: what stands in the street is gone this near the lens (m), and whole from there on. */
  lens: { gone: 1, whole: 2.4 },
} as const;

/**
 * FB-1210-2: upstairs windows read as glass, not as a hole into an empty room. By day the panes are mostly reflection over a
 * dim room (as a real window is from the street); at night they clear so lit rooms show. `glass` is opacity, the rest the
 * brightness of the room behind (unlit rooms, lit ones), day to night. `drape` (GFX-MAP, step 149): what hangs right behind the
 * glass, a curtain, a blind or a net, has the daylight on it: over 1, since the glass takes most of it.
 */
export const WINDOWS = {
  glass: { day: 0.72, night: 0.38, color: 0x1c252b },
  /** Step 416: what a pane throws back, looked at straight; the brightest it can be (a low sun in it); how many times what the street gives it, by day and by night; `sun`: how much of a lamp's or the sun's own spot (as before). */
  shine: { least: 0.05, most: 1.2, sun: 0.26, day: 4.5, night: 1.3, /** Step 585: what it throws back is left alone up to `from`, and never passes that by more than `room`. */ glare: { from: 0.1, room: 0.1 } },
  room: { day: 0.19, night: 0.055 },
  roomLit: { day: 0.2, night: 0.85 },
  /** Step 200: an office with its lights on, and the strips on its ceiling: seen by day through glass that is mostly sky. */
  workLit: { day: 1.1, night: 0.85 },
  strip: { day: 5, night: 1.5 },
  drape: { day: 1.2, night: 0.07 },
  drapeLit: { day: 1.2, night: 1.15 },
  /** Step 509: a slatted blind (`src/slice/slats.ts`): from slat to slat (m); how light one is at its `head` and its `foot`, how much of it is the `gap` and how `dark` that is; how many in a hundred are let right down, and else how far (shares of the window). */
  slats: { each: 0.055, head: 1.12, foot: 0.72, gap: 0.2, dark: 0.22, down: 0.45, drop: [0.35, 0.85] as readonly [number, number] },
  net: { day: 1.2, night: 0.16 },
  /** Step 292: rooms upstairs (`people`: step 294: how many of the lamplit ones have somebody in, if nothing hangs before them): how many have a light on; of those, up to `warm` a lamp (one of these colours), up to `white` a tube, the rest a television; how strong by the lamp. */
  home: { lit: 0.35, warm: 0.76, white: 0.92, lamps: [0xffc684, 0xffd4a0, 0xffba6c, 0xffdeb4], tube: 0xe6efff, screen: 0x98b6ff, power: 1.5, people: 0.7 },
} as const;

/** GP-HEALTH: rider condition. Damage per cause, slow rest healing, the word for each band, and the fine for being downed. */
export const HEALTH = {
  max: 100,
  /** Traffic: `traffic` plus `trafficPerMs` per m/s over `CARRY.knockSpeed`, capped at `trafficMax`. */
  damage: { traffic: 20, trafficMax: 35, trafficPerMs: 2, hero: 15, patrol: 30, dog: 25, wall: 8 },
  /** Resting heals `rate` per second after `after` seconds still, never past `cap`. */
  rest: { cap: 50, rate: 1, after: 3, maxSpeed: 2.6 },
  /** Lower bounds of Fine, Bruised, Battered; below the last is Critical. */
  words: [75, 50, 25],
  low: { below: 25, speedScale: 0.85 },
  respawn: 60,
  fine: { share: 0.1, max: 150 },
  /** A heavy hit on these hurts the rider without knocking them off. */
  hurtSurfaces: ['wall', 'bollard'] as readonly SurfaceKind[],
} as const;

/** GP-FOOD: a meal heals for cash. Served below `maxStars` only; the HUD suggests one below `suggestBelow`. */
export const FOOD = {
  chippy: { price: 8, heal: 35, hold: 1.5 },
  cafe: { price: 5, heal: 20, hold: 1 },
  steak: { price: 40, heal: 100, hold: 3 },
  /** How close to the door, in metres. */
  radius: 4,
  maxStars: 2,
  suggestBelow: 50,
} as const;

/** FB-1211-7: first-ride lessons (`src/ui/lessons.ts`). Seconds on air before the first; phones in the bag before banking; seconds a chase lesson stays up. */
export const LESSONS = { after: 3, bankAt: 3, urgentTime: 6, stuntAfter: 12 } as const;

/**
 * TUTORIAL (D-038): `src/sim/tutorial.ts`. Metres ridden and seconds of boost that will do; seconds of "Done" before the world stops for the next part;
 * seconds without a star before the Patrol is asked (again), and how much longer they look, at least, while there is an Anadroid to throw; seconds on one part before it is said how to leave it out;
 * seconds an instruction stays up, whatever is pressed; seconds the street goes on before one, at least, and at most when there is nobody to show yet.
 * `shot` (`src/render/lessonShot.ts`): how near people (m), a pair's two (m) and an officer (m) have to be to be shown; how much of the chase camera's distance it is from, and tilted down by how much (rad), so that the words are under it; seconds the camera takes to come round, and how far to each side;
 * where it comes round from and to, about the rider's own heading; the rider's demonstration: seconds, speeds (m/s), and how high a hop.
 */
export const TUTORIAL = {
  hour: 14.5,
  ride: 40,
  boost: 0.6,
  rest: 1.4,
  again: 3,
  look: 1,
  nudge: 45,
  hold: 0.6,
  wait: [0.5, 10],
  shot: {
    reach: 32,
    pair: 4,
    officer: 95,
    near: { ride: 0.9, boost: 0.95, snatch: 0.62, double: 0.62, stash: 1.35, hop: 0.8, wheelie: 0.8, item: 0.5, throw: 0.65, escape: 1.3 } as Record<string, number>,
    tilt: 0.17,
    time: 3.2,
    sweep: 0.3,
    rider: { ride: [2.6, 0.35], boost: [1.5, 0.6], hop: [1.9, 1.35], wheelie: [1.9, 1.35] } as Partial<Record<string, readonly [number, number]>>,
    demo: { time: 2.2, slow: 3, steady: 5, fast: 11, high: 0.9 },
  },
} as const;

/** FB-1225-4: the pictures of the street items on screen. `from`: a picture starts this far up (m). */
export const ITEM_SHOTS = { width: 220, height: 220, turn: 0.42, fov: 26, fill: 0.29, rise: 0.38, ambient: 2.2, sun: 3, from: { queue: 0.78 } as Partial<Record<string, number>>, /** Stands further off from what is taller than it is wide: the pictures in How to play are wide. */ off: { vest: 1.55 } as Partial<Record<string, number>> } as const;

/** FB-1211-9: the shop window's pictures of the rides (`src/render/productShots.ts`): size in pixels, three-quarter turn, framing. `fine`: the light on the models of the street, which take the rest from the sky they reflect. */
export const SHOP_SHOTS = { width: 540, height: 360, turn: -2.1, fov: 30, fill: 0.3, rise: 0.3, ambient: 1.6, sun: 2.2, fine: { ambient: 1.1, sun: 2.4 } } as const;

/** A kind of tree (`GFX.tree.kinds`). */
export interface TreeKind {
  share: number;
  seed: number;
  clumps: number;
  clump: readonly [number, number];
  leaf: number;
  bark: number;
  wide: number;
  /** How much bigger than the near one's a far mass is drawn: leaves stand further out of a small mass, for its size. */
  swell: number;
  /** Step 229: how big the masses the leaves grow on are, to the clump: any bigger and they stand out through them. */
  core: number;
}

/**
 * GFX-CIRCUS (D-024): the cinematic picture, piloted at Oxford Circus only. Everything it does is scaled by a weight that is
 * 1 inside `circus.inner` metres of the junction and 0 beyond `circus.outer` (`src/gfx/weight.ts`). F10 or `?gfx=0` compares.
 */
export const GFX = {
  on: true,
  /** GFX-MAP (Leo, 18 Dec): the new picture is the whole map's. False confines it to `circus` again, as the pilot was. */
  everywhere: true,
  circus: { x: -460, z: -133, inner: 70, outer: 130 },
  /**
   * The hour: late afternoon after rain, the sun low in the south-west through broken cloud. Blended over the time of day's
   * own key by the weight, and not at all once the lamps are lit (`hourMix`). `sunDir` points at the sun (+X east, -Z north):
   * west-south-west and 20 degrees up, so it rakes down Oxford Street instead of leaving the whole street in shadow.
   */
  hour: {
    sunDir: [-0.91, 0.34, 0.24] as readonly [number, number, number],
    sun: 0xffc48c,
    sunIntensity: 3.0,
    ambient: 0x93a9cc,
    ambientIntensity: 1.25,
    fog: 0xc7b6a2,
    fogFar: 380,
    zenith: 0x6f8db6,
    cloud: 0xf3cda4,
    wet: 1,
    exposure: 0.95,
  },
  /** The sun's shadow over the Circus: map size, half width of the box (m), its depth, and how dark (0 to 1). */
  /** `sill` (step 444): how much nearer the sun (m) than they stand the baked walls cast from, so that a window set back in a wall in the shade has no sun on its sill. */
  shadow: { size: 4096, /** Drawn anew once in so many frames. */ every: 1, radius: 78, far: 320, back: 160, bias: -0.0005, normalBias: 0.06, softness: 3, town: 40, sill: 0.15, /** Step 517: how many times the map is looked at along a shadow's soft edge (`src/render/penumbra.ts`). */ looks: 16 },
  /** Contact shading, from the frame's own depth (no second drawing of the scene). */
  /**
   * Share of the screen's pixels, each way, the new picture is drawn at before it is put up at full size (0.75: 56% of the
   * pixels). The HUD is not part of it. Tried at 0.75 on 18 Dec: 0 to 3 ms saved and visibly softer, so it stays at 1;
   * `?gfxscale=0.75` to see it.
   */
  scale: 1,
  /** Anti-aliasing samples of the scene pass (D-026: 2, down from 4, for speed). */
  aa: 2,
  /** Step 511: the finished picture's edges (`src/gfx/edges.ts`): the least step of light that is one, and its least share of the brighter side; how far each look along it goes (pixels); how much a single stray pixel is let into its neighbours. */
  edges: { least: 0.035, share: 0.125, steps: [1, 1, 1, 1.5, 2, 2, 4, 8] as readonly number[], fine: 0.6 },
  /** Contact shading. `part`: worked out at one in so many pixels each way (step 198; it was 2). */
  ao: { radius: 0.55, strength: 0.95, samples: 12, part: 3, /** Step 515: shade that does not go on this far (its own pixels) to two sides is a bead, and goes. */ bead: 1.6 },
  /** Air: how thick, how fast it thins with height (per m), and the glow round the sun. */
  haze: { density: 0.0036, falloff: 0.035, glow: 0.9, glowPower: 6, sky: 0.35 },
  /**
   * GFX-MAP, step 487: sunbeams (`src/gfx/shafts.ts`). Looked for at one in `part` pixels each way, `taps` along the way to the sun; `edge`: how far from the picture's
   * middle the sun is when they start to go and are gone (0.5: its side); `shade`: what is left of the air's glow behind a house; `bright`, `power`, `thick`: the beams' own
   * light, how narrow about the sun, and how soon (per m) the air is deep enough to show them.
   */
  shafts: { part: 4, taps: 20, edge: [0.55, 1.15] as readonly [number, number], shade: 0.2, bright: 0.95, power: 7, thick: 0.03 },
  bloom: { threshold: 1.15, knee: 0.6, strength: 0.42, levels: 5 },
  /** The grade, after a filmic curve: a little contrast, cool shadows, warm highlights, a soft vignette. */
  grade: { contrast: 1.06, saturation: 1.08, lift: [0.96, 0.99, 1.05] as readonly number[], gain: [1.04, 1.0, 0.95] as readonly number[], vignette: 0.22, exposure: 0.9 },
  /**
   * The four curved corners: the junction's middle, how near a tall face must be to count as a corner face (m), the radius the
   * face is curved to, and how many bays it is cut into. The curve only ever goes back from the baked face, never out.
   */
  quadrant: { x: -467, z: -141.5, reach: 28.5, minHeight: 20, radius: 14, bays: 5, /** Step 512: how far (m) the block at the top of either end pier stands out. */ block: 0.56, /** Step 648: the window at either end is `near` m deep at the joint and `slope` deeper a metre along; `give`: how far (m) the back wall of the shop next to it comes in to leave that. */ end: { near: 0.3, slope: 0.42, give: 1.2 } },
  /** How far off Old Compton Street's hand-built stretch is still drawn (m): past the haze by day (`DAYNIGHT` fogFar 400). */
  sliceReach: 520,
  /** How far off a piece that stands by itself is drawn (`showPieces`), where it has no reach of its own (m). */
  pieceReach: 180,
  /**
   * GFX-MAP: materials that differ only in pictures and numbers are drawn as one (`src/slice/merge.ts`). `size` px a layer,
   * each way; a picture with more than `finer` times a layer's pixels keeps its own material (the paving and the tarmac).
   * `pictures`: materials that are one picture and no more, given a layer each (every block of shops has them).
   */
  merge: {
    on: true, size: 1024, finer: 2, anisotropy: 16, pictures: ['mosaic', 'open'] as readonly string[],
    /** Step 203: surfaces only ever drawn from the stack: their own canvases are let go of once it is made. Nothing may be built of these without the plan. */
    walls: ['brickStock', 'brickRed', 'brickSoot', 'terracotta', 'rubbed', 'portland', 'stuccoWhite', 'stuccoBlue', 'stuccoCream', 'concrete', 'glazedWhite', 'glazed', 'terracottaPot'] as readonly string[],
    /** The lettered fascias share array textures of `layers` signs, each `w` by `h` (`src/slice/signBook.ts`); `signGlows`: how much they glow at night. */
    signs: { w: 1280, h: 128, layers: 32, /** Steps 638, 642: the first book holds all the map has (220 now; no graphics card has to take more than 256). */ first: 244 },
    signGlows: 0.5,
  },
  /**
   * GFX-MAP: somebody sculpted is one draw, not one a part, from detail level `wholeFrom` out (0: within `near` m, 1: within
   * `mid`, 2: beyond; `src/people/People.ts`). `keep`: how far past a line (m) the level they have is kept. Joining somebody
   * makes a geometry, so mid-ride it is `perFrame` people a frame and only the far level; people placed while loading (the
   * standing people of Old Compton Street) are joined from `wholeStill` out.
   */
  people: { on: true, near: 7, mid: 20, keep: 1.5, wholeFrom: 2, wholeStill: 1, perFrame: 1 },
  /**
   * PEOPLE-REAL (D-030): everybody modelled and moved from life (`src/people/cast.ts`); `?cast=0` leaves them out.
   * `levels`: how far off (m) each level of detail is drawn to (the last has no end), kept `keep` m past the line; shadows
   * from those up to `shadowTo`, fingers that move on those before `fingersTo`. `every`: beyond these distances somebody is posed every second,
   * then every third frame. `ease`: how fast one thing gives way to the next (1/s). `stand`, `run`: speeds (m/s) between which
   * standing becomes walking, and walking running. `scale`: the size they are drawn at, and `vary` how much of the outfit's own height goes in.
   * `undyed`: the share who keep the clothes as they were photographed, `muted`: how far a dye is taken towards grey. `phone`: where one sits in the hand (m).
   */
  cast: {
    on: true, most: 224, yield: 0.8, threads: 12, /** Their pictures, of the size they are kept at. */ picture: 1, levels: [5, 13, 32] as readonly number[], keep: 1, shadowTo: 2, fingersTo: 2, every: [18, 45] as const,
    ease: 9, stand: [0.08, 0.55] as const, run: [1.9, 2.8] as const, scale: { m: 0.97, f: 0.96 }, vary: 0.8, undyed: 0.4, muted: 0.4, hatted: 0.35, indoors: 0.34, seat: { elbow: 0.3, lap: [0.11, 0.13, 0.24] as const, wrist: 0.235, ankle: 0.335, palm: [0.085, 0.034] as const, drive: 0.24, floor: 0.32, shin: 0.4, 
      /** At the wheel: the lean of the back (rad); and under a low roof (the lowest thing over the driver's head, m, `tests/drivers.test.ts`) the hips `sink` as far as `lowest`, the back reclines, and a head stops `spare` short. `standIn`: from the hips to the top of the head of a figure built in code; `hat`: how much a cap or a beanie adds. */
      standIn: 0.88, hat: 0.06, back: -0.12, recline: -0.3, sink: 0.05, lowest: 0.4, spare: 0.035, roofs: { car: 1.365, saloon: 1.29, suv: 1.305, estate: 1.25, patrol: 1.25 } as Partial<Record<string, number>>,
      unhatted: ['hardhat', 'cyclehelmet', 'helmet', 'sunhat'] as string[], reach: 0.94, stoop: 0.6, droop: 0.5, curl: [[0.85, 1.25, 0.8], [0.1, 0.45, 0.5]] as const },
    hat: { near: 6, helmet: 0.88, wide: 0.152, deep: 0.208, top: 0.243, middle: 0.004, over: 0.004, brim: 0.085 }, bag: { deep: 0.25, middle: 0, up: 0, slim: 0.9 },
    /** Uniforms, overalls and the balaclava, linear; `skin` is a gain on the face in the eye holes, to the tone the player has always had. */
    paint: {
      lime: [0.36, 0.62, 0.03], teal: [0.008, 0.075, 0.085], orange: [0.85, 0.16, 0.012], tape: [0.55, 0.58, 0.58], badge: [0.75, 0.68, 0.3],
      overall: [0.62, 0.6, 0.5], dyeRed: [0.3, 0.02, 0.012], dyeThrown: [0.5, 0.012, 0.016], dyeGreen: [0.03, 0.16, 0.05], knit: [0.0085, 0.009, 0.011], glove: [0.012, 0.012, 0.014], skin: [3.0, 4.3, 3.9],
    } satisfies Record<string, readonly [number, number, number]>,
    /** A cup or a glass in the right hand: how far down the forearm, and out of the palm (m). */
    cup: [0.36, 0.035] as const,
    /** How much lower than the game's own these raise the arm to drink (rad). */
    sip: 0.42,
    /** Shop people: hip height sitting, how much of a turn the back and the head take, how raised and bent an arm must be to count as busy, how near (m) they are drawn behind the camera. */
    shop: { sitHip: 0.56, twist: 0.4, look: 0.6, elbow: 0.5, arm: 0.3, behind: 6 },
    /** How light a wardrobe skin (0 to 255) is for each of the cast's tones. */
    tones: [165, 100] as const,
    rough: { cloth: 0.88, skin: 0.56, hair: 0.62 }, phone: { along: 0.0, thumb: 0.0, palm: 0.036 },
  },
  /**
   * Where the light comes from once the sun's own turn is over (the hand-built street's sun, and the night's cool key);
   * the moon hangs on this side (`SKY.moon.dir`, step 52).
   */
  nightKey: [-0.5, 0.95, 0.42] as readonly [number, number, number],
  /** How far off the stretch's standing people are drawn (m): 29 of them at 61,000 triangles each. They cannot dissolve, so each comes and goes small, by its own distance. */
  slicePeople: 60,
  /** Step 51: their finer shapes are asked for from this many times that distance, to be made by the time they show. */
  slicePeopleAhead: 2,
  /** ... and how near one must be to throw a shadow (m). */
  slicePeopleShadow: 22,
  /**
   * GFX-MAP, step 89: who is in the town's shops (`src/slice/keepers.ts`): `most` people for the whole map, in the places
   * nearest the camera within `reach` m; one already taken counts as `keep` m nearer, so nobody comes and goes on the line;
   * gone over again every `step` m; sculpted finer within `near` m; `fade` s for one to come or go; those beyond `slow` m move every third frame. Step 112: one at a table outside counts as `out` m nearer. `fill`: the shop's own light on them (`sliceFill`: on those of the hand-built street, as passed).
   */
  keepers: { most: 30, /** Step 457: the most who eat in one room, and the shares of its tables full and with one at them. */ room: 7, table: { full: 0.34, one: 0.22 }, /** Step 463: the share of those tables taken at an hour. */ busy: [[0, 0.4], [2, 0.12], [8, 0.12], [11, 0.45], [12.5, 1], [14, 1], [15.5, 0.75], [17.5, 0.75], [19, 1], [21.5, 1], [24, 0.4]] as readonly (readonly [number, number])[],
    /** Step 467: and the share of those who drink in a pub or bar, sit in a café, or are in a shop to buy something. */
    trade: {
      drink: [[0, 0.75], [2.5, 0.1], [4, 0], [10, 0], [12, 0.35], [13.5, 0.6], [15.5, 0.35], [17, 0.65], [18.5, 1], [23, 1], [24, 0.75]],
      cafe: [[0, 0], [5.5, 0], [6.5, 0.1], [8.5, 1], [10, 0.7], [11.5, 1], [14.5, 1], [17, 0.6], [20, 0.3], [22.5, 0], [24, 0]],
      shop: [[0, 0], [7.5, 0], [9.5, 0.5], [11.5, 1], [18.5, 1], [20.5, 0.5], [22.5, 0], [24, 0]],
    } as Readonly<Record<'drink' | 'cafe' | 'shop', readonly (readonly [number, number])[]>>, reach: 34, keep: 3, step: 1, near: 9, fade: 0.5, slow: 14, out: 6, fill: 0.65, sliceFill: 0.34,
    /** Step 113: when a phone goes or somebody is hit, those outside within `out` m and behind glass within `glass` m look, `lag` s after it, for `last` s (least and most), taking `turn` s to turn; at whoever is `ahead` m before the camera. */
    heed: { out: 18, glass: 9, lag: [0.15, 0.8], last: [2, 3.6], turn: 0.35, ahead: 5 } },
  /** Step 289: the tall stone terraces (`src/slice/grand.ts`): from how high (m), the colours of their metal (step 656: one a building) and of their rainwater pipes; how far (m) over a window and under the next one step 662's carving keeps, the least it needs, and its colour. */
  grand: { tall: 17, metals: [0x46544d, 0x5c4a36, 0x3d4c5c] as readonly number[], pipe: 0x8d8576, carved: { head: 0.46, sill: 0.16, least: 0.3, stone: 0xb3aa98 } },
  /** Step 646: department stores with a clock over the pavement: one every so many metres of a street, how tall and wide (m) at least, how far over the shop its middle is (m). */
  storeClock: { every: 42, tall: 12, wide: 4.4, up: 1.1 },
  /**
   * Step 655: curtains of lamps over the west of Oxford Street (as `OVER_STREET`, m): their strands `strand` apart with a lamp every `drop`, the longest `long`; a crown of gold ones in the
   * middle, `crown` to its edge; how big a lamp is, white and gold.
   */
  curtain: {
    streets: ['Oxford Street'] as readonly string[], west: -200, every: 34, clear: 8, edge: 10, up: 11.4, tall: 12.6, span: [9, 40] as readonly [number, number], sag: 0.025, see: 420,
    strand: 0.32, drop: 0.28, long: 4.1, crown: 2.5, small: 0.042, big: 0.085, white: 0xfff1d6, gold: 0xffb63a,
  },
  /** Step 654: what hangs over Carnaby Street: a wire every so many metres, its height, the walls it needs (m), how much it sags, how wide the street may be, how far from the street's ends, and from how far off it is drawn. */
  overhead: { every: 13, up: 9.2, tall: 10.5, sag: 0.03, span: [6, 16] as readonly [number, number], from: 22, to: 8, see: 260 },
  /** Step 653: department stores with a canopy over the door: one every so many metres, on fronts so tall and so long (m) at least; how wide and how far out it goes, how much its edge rises, and how far over the shop it hangs (m). */
  marquee: { every: 34, tall: 12, least: 4.6, wide: 4.2, out: 1.65, rise: 0.22, up: 0.55 },
  /** Step 637: rounds over which the reflected street gives way to the next picture of it (a round is five frames). */
  reflectFade: 12,
  /**
   * GFX-FRONTS: a rebuilt street front has a lighter form for further off. The town's cells are cut into blocks `block` m
   * square; a block is in full while any of it is within `full` m of the camera and goes lite once all of it is beyond
   * `lite` (the gap stops it flickering between the two); the two hand over by dissolving (`DISSOLVE.town`). The lite form
   * leaves out parts whose longest side is under `size` m or whose second longest is under `span` m, and parts under
   * `denseUnder` m with more than `dense` triangles a metre; it squares bevels and gives tubes `sides` sides. The old
   * picture (F10, `?gfx=0`) keeps every front in full, as it was. `workers` (GFX-MAP): how many threads build fronts beside
   * the main one (`frontJob.ts`), at the least and at the most, by the machine (`hands`, step 397); a most of 0 builds them all on the main thread. `patience`: a worker that has not
   * answered a block in this many seconds (one takes a small part of one) is given up on, and all are built here.
   */
  fronts: { block: 24, full: 44, lite: 50, /** How near (m) a cell of the town is rebuilt, how far off it is let go of again, and how near one still missing is hurried. */ near: 105, far: 150, gap: 62, size: 0.3, span: 0.06, sides: 5, dense: 40, denseUnder: 1, workers: [2, 4] as readonly [number, number], patience: 8,
    /** Step 747: what new fronts may send to the graphics card in a frame (MB). To 8 no frame is longer for it; from 16 the page stands still. */
    freight: 8,
    /** Step 152: more than one shop on a front (`src/slice/parade.ts`): none under `least` m, and none cut out of these. */
    // Step 260: `names`: a shop on more than one front has its name about once in so many metres.
    parade: { least: 2.8, names: 18, whole: ['department', 'theatre'] as readonly string[] } },
  /**
   * GFX-MAP: walls that face no street but are seen from one (yards, squares, gaps between buildings) are rebuilt too,
   * without a shop (`src/slice/sides.ts`): at least `min` m long, the ground clear of buildings from `near` to `open` m
   * in front, and a street's middle within `reach` m.
   */
  sides: { on: true, /** Step 275: with another building this close before all its foot, it has no shop from round the corner (m). */ shut: 0.5, /** Step 552: and nothing but wall from the ground to so far under the roof of that one (m). */ sunk: 1.2, /** Step 495: with one this close before any of it, no railings nor tubs (m). */ close: 0.7, /** Step 209: with this much open ground before it, it is a front (m). */ square: 12, min: 3, near: 1.5, open: 4, reach: 25, /** A wall with a shop within this of it is a shop's (m). */ shop: 2, /** Step 137: and of a passage one can ride down, as far in as is seen from the street. */ passage: { near: 1.1, open: 2.4, reach: 14 }, /** Step 307: and on a lane or a footpath, this near its middle, however far the streets. */ lane: { near: 1.1, open: 2.4, reach: 14 }, /** Step 334: and what is left bare of a wall by all of these (`lone.ts`): shorter, and seen from further. */ rest: { min: 2.4, near: 1.1, open: 2.4, reach: 32 }, /** Step 750: and then those on a gap between two houses, too narrow for all of these, by a street. Step 751: any the bike goes down, further in, and so far past the barriers (`past`, m). */ gap: { min: 1.4, near: 0.5, open: 0.85, reach: 45, past: 8 } },
  /**
   * Step 136: the short walls at a corner (`src/slice/splay.ts`): from `least` to `most` m, a slice of a front of the same
   * building within `reach` m; a window a floor from `window` m, a shop's window at the foot from `shop` m; how far its
   * cornice laps the next one's round the bend, and a modern block's parapet (`office.ts`).
   */
  /**
   * Step 261: the walls of a building over a passage (`src/slice/over.ts`): `least` m long, of parts whose own foot is `from`
   * to `to` m up; the wall begins `foot` m over the pavement, meets a front that ends within `meet` m (`touch` at a bend; else it is a slice of the nearest within `reach` m), and is built in pieces of some `each` m.
   */
  /**
   * Step 296: the lamps on the ceilings of passages (`src/map/passageLights.ts`): one `every` so many m where a way is covered for at `least` so far,
   * none nearer than `apart` to another; `step`: how finely the way is looked at (m). `reach` and `level`: its light on the ground, to a street lamp's 1; `ceiling`: how high one may be (m).
   */
  passage: { every: 7, least: 2.5, apart: 4, step: 0.5, reach: 8, level: 0.75, ceiling: [2.6, 5.2] as readonly [number, number] },
  /**
   * Step 319: lamps along garden paths (`src/map/gardenLights.ts`), m: how finely a path is looked along, how far off its middle one stands with so much grass behind it (`verge`); clear of
   * each other, of a street lamp and of what else is there; `tall`: to its globe; its light, as a passage lamp's.
   */
  gardenLamp: { step: 1.5, off: 1.75, verge: 0.8, apart: 13, street: 9, clear: 1.3, tall: 3.1, reach: 11, level: 2 },
  /**
   * Step 361: lamps on the walls of lanes and courts that nothing lights (`src/map/wallLights.ts`), m: how finely a way is looked along; dark is `dark` from any lamp or `shop` from a shop's window in sight; on a wall
   * at least `tall` high within `beside` of the way, `up` on it, `off` a corner; its light, `out` from the wall, as a passage lamp's.
   */
  wallLamp: { step: 2, /** A road no wider than this is a lane. */ narrow: 4.2, /** And this near a wider one's edge is its pavement, if a lamp stands within `along` in sight. */ street: 5, along: 24, dark: 8.5, /** From one in a passage, which is weaker and shut in: */ passage: 5.5, shop: 6, beside: 11, apart: 14, tall: 3.7, up: 3.3, off: 0.8, out: 1.1, reach: 10, level: 1.3 },
  /** Step 308: the walls inside a passage (`src/slice/lining.ts`): `thick` m proud, glazed to `dado` m, a pier every `pier` m or so, a beam every `beam` m where it is no wider than `most`; a wall no more than `above` m higher than the house over the passage is lined, not built; shown within `see` m. */
  lining: { /** Step 518: its walls' years (`src/slice/grime.ts`): how much soot takes off under the ceiling, dust at the foot, water where it ran (in this share of the pieces, so wide, m), and chance everywhere. */ grime: { soot: 0.5, dust: 0.4, run: 0.42, runs: 0.2, uneven: 0.42 }, /** Step 534: bars' posters between two piers: in this share of the bays, the sheets' sizes (m), how many have come down, how often the next is the same. */ bills: { share: 0.34, sheets: [[0.68, 0.94], [0.6, 0.84], [0.42, 0.6]] as [number, number][], gone: 0.14, again: 0.6 }, piece: 0.3, thick: 0.05, dado: 1.5, pier: 3.6, beam: 2.6, most: 7, above: 3.5, see: 180, /** Step 336: the ceiling between the beams: brick vaults in this share of the houses, joists and boards in the rest, every so many m. */ vaults: 0.5, joist: 0.42, /** Step 350: two beams this much out of line (the sine) have a timber between them, where the passage turns. */ turn: 0.25 },
  /** Step 508: how much of the joints in a brick arch is lime, against the brick's own colour. */
  archLime: 0.22,
  /** Step 531: a board on the pavement is the shop's that is within `shop` m of it (`src/map/chalkBoards.ts`). */
  chalk: { shop: 6.5 },
  /** Step 505: a house with less than `under` over its ground floor has no windows there (`src/slice/squat.ts`; m): its panels' foot, piers and rails, how far those stand out, and the least height for any; one panel to so many `each`. */
  squat: { under: 2.9, foot: 0.3, pier: 0.4, rail: 0.14, out: 0.05, least: 0.45, cornice: 0.75, each: 2.6 },
  /** Step 510: striped cloth (`src/slice/stripes.ts`): stripes to a pixel from where they begin to run together, and from where they have; what the next one's colour is taken down by. */
  stripes: { from: 0.3, gone: 0.8, shade: 0.93 },
  /** Step 538: pillars under broad pieces that stand out over open ground (`src/map/pillars.ts`), m: no smaller than `area` (m²), no narrower than `least`, no higher than `high`; one every `most` or so, no nearer than `apart`; `inset` from its edge, clear of walls, kerbs, where people walk, cut-throughs, street things and doors; `radius` as solid as it is drawn. */
  pillars: { area: 90, least: 5, high: 6, most: 7, apart: 3.2, inset: 0.7, wall: 2.2, kerb: 0.8, walk: 1.1, cut: 2, prop: 1.1, door: 3, radius: 0.32 },
  /** Step 502: an arcade of stone round posts under storeys that stand out (`src/slice/loggia.ts`; m): its piers, the wall over its arches, the least headroom in the middle; how many stones to an arch; posts nearer than `apart` are one, further than `most` have no arch between; so much open ground before and behind it. */
  loggia: { pier: 0.84, thick: 0.6, room: 3.2, stones: 11, apart: 1.6, most: 7.5, clear: 0.9, see: 180 },
  /** Step 499: the opera house's portico (`src/slice/opera.ts`; m from the pavement): the roof it stands on, its terrace, the tops of its columns, its eaves and its ridge; a column's radius, how high the plinth under it, how far its middle is back from the front; from how far it is seen. */
  opera: { on: 4.4, foot: 6, beam: 17.1, eave: 19.2, ridge: 23.2, r: 0.62, plinth: 1.15, back: 1.12, see: 420 },
  /** Step 343: the church tower in the Wardour Street gardens (`src/slice/steeple.ts`): the north side of the part it stands on, that part's depth, how far proud of its walls it stands, to the foot of its belfry and to the top of it (m). */
  steeple: { from: [199.86, 180.97] as readonly [number, number], to: [206.2, 177.26] as readonly [number, number], deep: 6.4, proud: 0.3, shaft: 13, belfry: 18.6, see: 900 },
  /** Step 342: the underside of storeys that stand out over the pavement (`src/slice/soffit.ts`), m: `from` this high to that; no narrower than `least` (below `canopy`, `low`: a theatre's old canopy is 2 m); hung `drop` under the old sheet; a beam `every` so many, a `band` round the edge, a lamp each `lamp`; no tree under one lower than `tree`; shown within `see`. */
  soffit: { from: [2.6, 16] as readonly [number, number], least: 1.3, canopy: 4.6, low: 2.05, drop: 0.03, beam: 0.24, every: 2.4, band: 0.36, lamp: 4.8, tree: 8, see: 180 },
  /** Step 470: a wall over the roof of a lower house right before it (`src/slice/behind.ts`): `least` m long, `rise` m over a roof no higher than `most`, seen from a street within `far` m; made in pieces of some `each` m. */
  behind: { least: 1, rise: 2.4, most: 9, far: 45, each: 3.2, /** Step 501: a post under storeys that stand out covers less than this (m2). */ post: 1.5 },
  over: { least: 1, from: 2.5, to: 7, foot: 3.36, meet: 1.2, touch: 0.4, reach: 7, each: 3.2 },
  splay: { least: 1.15, /** Step 324: a piece of a round corner may be this short. */ piece: 0.3, most: 3, tall: 4.6, blind: 0.7, /** Step 323: a road this way of straight on (radians), within so many m, and it is a corner somebody sees. */ sees: [[0, 0.5, -0.5, 1, -1], 15] as readonly [readonly number[], number], reach: 7, window: 1.15, /** Step 610: a window under `slim` m wide has a column of panes fewer. */ slim: 0.9, shop: 1.5, lap: 0.12, parapet: 0.75, /** Step 255: the shop's door on one from `door` m wide, at this `share` of the corners that could have one. */ door: 1.78, share: 0.6 },
  /**
   * GFX-MAP: a shop's room (`src/slice/rooms.ts`): `depth` m front to back, less where the building is thinner: `back` m
   * clear of the wall behind, or `share` m short of the middle when a shop on the far face has the other half; never
   * under `min` (the door stands 0.7 m back). Round a corner, the stretch one shop gives up to the shop that has the corner
   * is built as that shop's own front (`ShopSpec.wing`) when it is `wing` m or more and leaves the other `own` m or more;
   * it carries the name again from `named` m, has a lamp every `lamp` m, and as many lights of glass as its shop would
   * have over `usual` m of front.
   */
  // Step 109: light from a lit shop on the pavement (`src/slice/spill.ts`): how far out, how it widens, how soft its sides (m); `up`: its height over the paving; `night`: how many times brighter the paving is under the glass; `lamp`: its colour, with `wall` of the walls' in it; `people` (step 129): the same on whoever is at the window: a light `every` so many m, that far out, its reach and how strong it is to a street lamp.
  spill: { out: 3.6, spread: 0.6, soft: 0.5, up: 0.03, night: 7, lamp: 0xffb870, wall: 0.3, people: { every: 2.5, out: 0.9, reach: 5, level: 0.45 } },
  // Step 116: light up the great fronts at night (`src/slice/flood.ts`): `tall`: how high a plain stone front has to be (m), and how many of those have it; a beam's width at its lamp and how it widens; how far up it is half as bright (m); `power`: of `spill.night`.
  flood: { tall: 14, share: 0.5, beam: 0.34, spread: 0.17, half: 4.5, power: 0.6, color: 0xffd3a0, /** How far before the wall its sheet stands (m). */ out: 0.36 },
  // Step 119: the lamp by a house's front door (`halo` in `src/slice/flood.ts`): how far its light reaches (m), and how strong, of `spill.night`.
  porch: { reach: 2.3, power: 0.5, /** Step 584: paler than the lamp itself: it multiplies a wall the street lamps have made warm already. */ color: 0xffd9ae, /** Step 521: the hot spot on the wall right by it: how much more, how wide (m), and where its sheet is cut (shares of the reach). */ core: { power: 1.1, wide: 0.42, cuts: [0, 0.09, 0.2, 0.38, 0.65] as readonly number[] }, /** Step 381: the share of it that a window takes, and its sill: that far out on either side and down (m). */ pane: 0.2, sill: { side: 0.12, deep: 0.2 } },
  /** Step 493: cut flowers out of doors let light through: so much brighter than what is painted. */
  bunches: { out: 1.35 },
  // Step 110: how many of the shops with a picture for their trade hang a sign out (`src/slice/hung.ts`); a pub always does; `leaves`: leaves and flowers in a hanging basket.
  // Step 114: `swing`: a sign on its hooks turns `most` rad at the most, `rate` rad/s, stronger and weaker at `gust` rad/s; `cloth` (step 128): the edge of an awning the same way, in a wave along the shop; `pole`: turns a second of a barber's pole.
  hung: { /** Step 421: what goes round (a drum, a fan), rad a second. */ turn: { slow: 2.6, fast: 7.5 }, share: 0.6, leaves: 110, /** Step 271: the share of what stands up in a basket that is a flower. */ blooms: 0.3, swing: { most: 0.06, rate: 1.9, gust: 0.43 }, cloth: { most: 0.45, rate: 3.4, wave: 6 }, pole: 0.22 },
  // Step 106: `corner`: at a corner no shallower than `min`, and where it is not square no deeper than `skew` of the front round it; `meet`: the share of a room that is in another's before it counts.
  /**
   * Step 166: an arcade's mouth (`src/slice/arcade.ts`): its `mouth` no wider than this (m), with a window either side where there is
   * `flank` m for one; `bays` of shops, all drawn smaller to the back by `taper` and its floor up by `rise` m; the vault
   * springs at this share of its height, in `arc` pieces; the tiles of its floor.
   */
  arcade: { mouth: 4.2, flank: 0.9, bays: 5, taper: 0.42, spring: 0.76, rise: 0.3, arc: 10, tiles: { across: 8, along: 12 }, front: 0.2, goods: 2 },
  // Step 235: `left`: the share of its width a room keeps at the back, where the building narrows behind it.
  // GFX-MAP, step 321: a shop's floor and the foot of its walls (`src/slice/shell.ts`), in metres: how far what is laid stands over the bare floor, the joint;
  // a board, a small tile and how dark every other one is, a slab, how unlike one another; the carpet's plain edge, its border, its figure; the
  // skirting, the picture rail, how high the tiles and the panelling go up the wall and a course of tiles; pictures: clear of the window and the back, one to so much wall, where and how big.
  /** (Step 355, `lobby`: the tiles before a timber door, sixteen to so many metres; the white ones' tint.) */
  /** Step 362: shelves on a shop's side walls (`src/slice/sideShelves.ts`), m: `deep`, or `thin` in a room under `shallow`; begun `from` in (`front` there), ended `back` short of the back wall, if `least` long; a case is some `wide`; its shelves' heights, and what is `over` the top one. */
  shelving: { deep: 0.26, thin: 0.15, shallow: 1.7, from: 0.72, front: 0.16, back: 0.06, least: 0.45, wide: 1.05, shelf: [0.42, 0.86, 1.3, 1.74], over: 0.4 },
  /** (`lining`, step 363: the panelling at the window's ends, how far into the room, how high, where its middle rail is, m.) */
  shell: { lining: { wide: 0.66, high: 2.55, rail: 0.95, least: 0.14 }, lobby: { sizes: [1.05, 1.6], tones: [0xffffff, 0xd9b08c, 0xa9c0c4, 0xe6d6a8] }, over: 0.004, gap: 0.008, board: { wide: 0.18, long: 2.3, vary: 0.34 }, tile: 0.42, chequer: 0.5, slab: 0.9, vary: 0.12, carpet: { edge: 0.12, band: 0.07, figure: 0.55 }, wall: { skirt: 0.16, rail: 2.45, tiled: 1.08, course: 0.27, panel: 0.98 }, picture: { from: 0.75, back: 0.7, every: 1.15, foot: 1.35, high: 0.85, wide: 0.64 }, /** Step 583: the back of a corner shop's back wall: how far it is clear of it, how far floor and ceiling go on (m); its two pictures, from the corner. */ behind: { clear: 0.03, on: 0.6, foot: 1.35, high: 0.85, wide: 0.64, from: 1.35, every: 1.15 } },
  room: { thin: 0.36, /** Step 351: past an end by more than this (m) is no corner of one shop. */ past: 1.8, window: 1.8, corner: { own: 2.6, min: 1.4, skew: 0.4, meet: 0.08 }, depth: 4.2, back: 0.3, share: 0.1, min: 0.8, left: 0.5, wing: 1.6, own: 2.6, named: 3, lamp: 3, usual: 7 },
  /**
   * GFX-MAP, step 204: Covent Garden's market hall (`src/slice/market.ts`): how high its shops go and how deep they are (m); its corner lodges' windows
   * (foot, where the round begins, width, the string course over it, how far the glass is set back, and the store behind); an iron column `every` so many m.
   */
  market: { seed: 204, /** Step 723: how far from its middle (m) it is asked for, how far let go of again, and how far drawn; from and to how far from the lens it melts away; how many points of it the graphics card is given a frame. */ late: { ask: 420, drop: 560, see: 260, reach: [165, 200] as readonly [number, number], points: 150000 }, /** Step 330: how far a pediment stands back in its cornices; the balustrade along the top. */ back: 0.45, balustrade: { tall: 0.9, every: 0.27 }, /** Step 331: its lamps' height, and their light, as a passage lamp's. */ lamps: { hall: { y: 5.35, reach: 9, level: 1.7 }, walk: { y: 3.72, reach: 6, level: 1.5 } }, shop: 3.9, deep: 4.2, every: 4.8, barrow: { w: 2.6, d: 1.3, high: 2.55, table: 0.85, taken: 0.85 }, lodge: { sill: 1, spring: 5.5, wide: 2.6, over: 7.2, reveal: 0.3, /** Step 527: its lamp, from the middle of a face (m). */ lamp: 2.65, store: { wide: 3.8, deep: 2.55 } } },
  /**
   * GFX-MAP: the tree near the camera (`src/slice/tree.ts`): height to the fork, width and height of the crown, how many
   * limbs and clumps of leaf, a clump's radius, how high the lowest leaf hangs (m), the leaf's colour. `far`: the far tree's
   * crown (step 47): how many of the clumps it keeps (step 50), how much bigger each is than the near one (step 58), sides to a clump, its radius at foot and cap against its middle, how far up the cap is, its tone; `dapple` (step 72): the size (m) of the light and dark in its leaves and how strong it is.
   * `sprays`: the leaves on each clump: how many, how long (m), how far out of its middle, how they hang, how light and how unlike; `behind` (step 79): how dark the mass behind them is.
   */
  // Step 92: `kinds`: a plane, a lime (narrow, widest low down), and an open one with sky between its boughs. Each: how
  // often it comes (shares of 1), its stream, how many masses of leaf and how big, its green, its bark's tint, and how
  // wide it is for the size of tree. The first is the tree there was.
  tree: { /** Step 529: how much of a leaf's colour is lost by lamplight. */ night: 0.38, /** Step 287: what it stands in: a grille `half` m from its middle to its edge, or earth. */ foot: { half: 0.65, iron: 0x33363a, under: 0x1c1815, /** Step 325: its tones, near grey: a brown is orange under a warm lamp. */ earth: [0x453c32, 0x3a332b, 0x4d4439, 0x40382f] as readonly number[], far: 0x3a332b, /** Step 364: the grass over its edge, and leaves come down. */ blades: [0x3f5a22, 0x4d6a2a, 0x5c7032, 0x37501e] as readonly number[], litter: [0x8a6a2a, 0x6e4a22, 0x9a8436] as readonly number[] }, kinds: [
    { share: 0.45, seed: 41, clumps: 45, clump: [0.62, 1.15], leaf: 0x5d7a3a, bark: 0xe6e0d2, wide: 1, swell: 1.26, core: 0.8 },
    { share: 0.3, seed: 52, clumps: 42, clump: [0.6, 0.95], leaf: 0x748a36, bark: 0xb2aca0, wide: 0.74, swell: 1.41, core: 0.8 },
    { share: 0.25, seed: 67, clumps: 36, clump: [0.5, 0.82], leaf: 0x94863a, bark: 0x9c968c, wide: 1, swell: 1.38, core: 0.97 },
  ] as readonly TreeKind[],
  /** Step 277: a tree by a house (walls over `over` m high, looked for within `look`): its leaves end `gap` m short of it, but the crown is never under `least` m across; with less than `want` to the wall it stands up to `move` m further out, `kerb` from a road and `other` from what else is there. */
  room: { over: 4, look: 4.5, gap: 0.2, least: 2.8, want: 1.6, move: 1.4, step: 0.1, kerb: 0.35, other: 0.8 },
  /**
   * Step 230: light through a leaf (`src/render/leafLight.ts`): the share that comes through whichever way one looks, how much more looking
   * `behind` it into the light and how `tight` about that, what colour it is to the leaf, the share that comes
   * through the `thick` of a mass, and how far (m) towards the sun is `clear` of the tree itself; `far`: of a far tree's crown, how much is leaf lit so (step 233).
   */
  through: { always: 0.12, behind: 0.8, tight: 3, thick: 0.25, clear: 7, far: 0.6, tint: [2.6, 2.4, 0.7] as readonly [number, number, number] },
  // Step 253: a blade of leaf is a sprig: how much longer than the blade it stands for and how wide to its length; its small leaves: `pairs` up the stalk, how `long` and
  // how `wide` (half) to the sprig, the `lean` out from the stalk; `veins`: how much lighter down the middle, `each`: how unlike one another; `gloom`: the thick of a mass, between its leaves (m across).
  sprig: { grow: 1.2, across: 0.36, pairs: 5, long: 0.31, wide: 0.088, lean: 0.8, /** Step 368: how far each leaf turns from that, how much shorter some are, and how many are gone. */ turn: 0.9, short: 0.45, gone: 0.1, vein: 0.3, each: 0.55, gloom: { size: 0.075, dark: 0.3 } },
  // Step 93: a light wind: how far (m) the top of a crown leans, how far a leaf trembles, how fast each (radians a second), and which way it blows.
  wind: { lean: 0.06, tremble: 0.012, slow: 0.8, quick: 4.2, way: 0.9 }, seed: 41, trunk: 3.8, crown: 6.5,
  /** Step 311: the heads of leaf of a plane, one to a bough: which way it goes (0 to 1 of a turn), how far out and how high (shares of the crown), how big; how thick a bough is at the trunk and at its end, to the 0.075 m it was. */
  heads: [
    [0.02, 0.66, 0.2, 1], [0.27, 0.6, 0.3, 0.9], [0.5, 0.68, 0.17, 0.95], [0.76, 0.62, 0.27, 1],
    [0.14, 0.56, 0.52, 0.95], [0.42, 0.5, 0.58, 1], [0.7, 0.5, 0.55, 0.85], [0.9, 0.34, 0.76, 0.9], [0.35, 0.16, 0.84, 0.85],
  ] as readonly (readonly [number, number, number, number])[],
  /** Step 348: and of a lime, whose boughs go up. */
  limeHeads: [
    [0.05, 0.55, 0.06, 1], [0.38, 0.62, 0.1, 0.95], [0.68, 0.5, 0.02, 0.9], [0.22, 0.6, 0.3, 1], [0.55, 0.55, 0.36, 0.95],
    [0.86, 0.62, 0.27, 0.95], [0.4, 0.36, 0.6, 0.9], [0.02, 0.42, 0.55, 0.9], [0.72, 0.4, 0.68, 0.8], [0.2, 0.16, 0.86, 0.85],
  ] as readonly (readonly [number, number, number, number])[], bough: [1.5, 0.45] as readonly [number, number],
  limbs: 9, clumps: 45, detail: 2, clump: [0.62, 1.15] as readonly [number, number], clear: 2.9, leaf: 0x5d7a3a, far: { clumps: 30, /** Step 368: so much bigger, for the shoots of the near one. */ big: 1.035, sides: 5, foot: 0.45, top: 0.95, cap: 0.4, tone: 0.83, dapple: { size: 0.36, depth: 0.75 }, /** Step 153: how far in from its outline (1: the middle) a clump is bitten into leaves, and how big the bites are (m). */ bite: { deep: 0.95, size: 0.3 } }, sprays: { seed: 43, per: 200, size: [0.18, 0.33] as readonly [number, number], out: [0.86, 1.14] as readonly [number, number], /** Step 368: shoots and hollows: how far the skin stands out or in, how fine they are; and how far a leaf's face is turned from the mass's. */ shoots: 0.19, fine: 3.4, askew: 0.75, droop: 0.45, light: 1.2, mix: 0.7, behind: 0.7 } },
  /**
   * GFX-MAP: props with a near model (`src/slice/props.ts`): the near model is there within `reach` m of the camera, looked
   * at again every `step` m; it dissolves into the far model between the two `fade` distances (`fineBand`). `size`: how far
   * the biggest prop (a tree's crown) reaches from its foot.
   */
  props: { reach: 55, step: 1.5, fade: [39, 47] as readonly [number, number], size: 6 },
  /**
   * GFX-MAP, step 332: bicycles locked to the street's racks (`src/map/lockedBikes.ts`, `src/slice/locked.ts`). `full`: how many racks have one,
   * before those with no room; `share`: of each kind; `half`: what one covers, with its rack (half, m); `clear`: from anything else that stands there; `apart`: from the next.
   */
  locked: { salt: 332, full: 0.76, share: [0.3, 0.2, 0.22, 0.18, 0.1] as readonly number[], half: [0.88, 0.22] as readonly [number, number], clear: 0.12, apart: 0.3 },
  /** GFX-MAP, step 53: how many threads paint the street's surfaces while the rest loads (one fewer than the machine has, at most). */
  paint: { workers: 6, /** Of the size they are painted at, each way. */ share: 1 },
  /** GFX-MAP, step 54: ... and make people's shapes: the crowd's, then the rider's and the bags. */
  shape: { crowd: 3, rider: 4 },
  /**
   * GFX-MAP, step 49: grass close to (`lawn` in `src/slice/textures.ts`, drawn by the city shader as paving and tarmac
   * are). Pixels across and metres covered, blades to a hundred pixels, a blade's length (m), the mean colour (that of
   * the baked `gnd_grass` tile, so a lawn keeps its green), and the size (m) and depth of the patches the shader adds
   * so that the repeat does not show. `wear` (step 78): where it is dried yellow and where trodden to the earth: the size of
   * the patches (m), from where to where on the noise (0 to 1) each comes in, and its colour (dry: what the green is
   * multiplied by; earth: linear); and the leaves lying on it: one to `every` m square at most, how many of those squares
   * have one, half a leaf's length and width (m).
   */
  lawn: {
    wear: {
      dry: { size: 3.1, fine: 0.9, from: 0.46, to: 0.78, tint: [1.42, 1.1, 0.8] as readonly [number, number, number] },
      bare: { size: 4.3, fine: 1.1, from: 0.68, to: 0.8, earth: [0.118, 0.084, 0.05] as readonly [number, number, number] },
      leaves: { every: 0.6, share: 0.3, long: 0.05, wide: 0.027 },
    },
     seed: 211, size: 1024, metres: 2.6, blades: 9, blade: [0.02, 0.055] as readonly [number, number], tone: [84, 103, 59] as readonly [number, number, number], patch: 7, patchDepth: 0.14 },
  /**
   * Step 172, blades of grass (`src/render/Grass.ts`): laid by squares of `cell` m, `slots` of them at most, `most` tufts in one, `perFrame`
   * new ones a frame. `tufts` to a square metre, `edge` more to a metre of a lawn's edge; `blades` in one; how tall (m), and along an edge.
   * All of them are there to `near` m from the camera, none beyond `reach`. `wide`: half a blade's width at the foot (m), so much more for
   * each metre off (`widen`); `stir` in the wind (share of its height); `shade`: its colour at the foot and the tip against the lawn's.
   */
  grass: { cell: 5, slots: 64, most: 1700, perFrame: 2, tufts: 42, edge: 34, blades: 5, tall: [0.03, 0.065] as readonly [number, number], edgeTall: [0.05, 0.11] as readonly [number, number], near: 7, reach: 18, wide: 0.0035, widen: 0.14, stir: 0.12, /** Half the way between the wheels (m). */ wheels: 0.55, shade: [0.72, 1.3] as readonly [number, number] },
  /**
   * Water off the wheels (step 133, `src/render/Spray.ts`): drops at once at `most`; from what speed, and at its fullest (m/s);
   * `rate`: drops a second from a wheel in standing water, `damp` of that on wet ground; how fast up and to the sides (m/s); how
   * long one lasts (s), its size (m); how much sky and lamp light is in it, and by night of the tail lamp above it, how thick; not beyond `reach` m; `heavy`: so many times as much off a car's wheel.
   */
  spray: { most: 900, from: 2.5, full: 11, rate: 420, damp: 0.22, up: 2.4, side: 1.3, life: [0.28, 0.6] as readonly [number, number], size: [0.03, 0.13] as readonly [number, number], sky: 0.85, lamp: 0.05, tail: 0.45, alpha: 0.42, pixels: 90, reach: 45, heavy: 2.4 },
  /**
   * Wet ground: mirror size against the frame, how far it is drawn (m), puddle cover, and the sun's glint. Step 134
   * (`src/render/water.ts`): how much a breeze stirs standing water, how far that bends the picture in it (of the frame) and tilts it to or from the eye, and the
   * rings the rider leaves: how many at once, one `every` so long (step 135: `others`, everybody else's between them, one `everyOther` each, within `reach` m, a `foot`'s so much weaker), how long it lasts (s), from what speed, how fast it spreads (m/s), how wide and how fine.
   */
  /**
   * GFX-MAP, step 141: wheel tracks on the tar (`src/render/tracks.ts`). Each `half` m from its lane's middle, about `wide` m to
   * each side of that; the oiled strip between, `oil`. A lane is `usual` m or so; a two-way street under `two` m has one for both
   * ways. None within `clear` m of a crossing street, in full `fade` m on. `pale`: what is added to the tar's colour where it is worn and `grain` how much brighter its own stones are, `dark`: the share the oil takes;
   * Step 240: `ghost`: the `share` of two-way streets where a line was moved and burnt off: `at` m from the middle (nearer than 0.9 the picture is too coarse to draw it straight), `wide` m, in dashes; how much darker the tar is there and how much of the paint is `left`.
   * Step 239: through a junction they go straight on, and turn, `turn` as much.
   * Step 222: over `wander[0]` m they drift `wander[1]` m from side to side; `quiet`: how much of them there is on a street without regular traffic.
   * `dry`: how much of the damp they lose, `thin`: and of standing water. The picture: a point every `metres`, holding up to `far` m from the middle and `lane` m of lane.
   */
  tracks: { ghost: { share: 0.4, at: 1.1, wide: 0.15, dash: 2.6, gap: 5.4, dark: 0.45, left: 0.5 }, turn: 0.6, half: 0.78, wide: 0.27, wander: [7, 0.5] as readonly [number, number], quiet: 0.5, oil: 0.4, usual: 3.4, two: 5, clear: 1, fade: 5, pale: [0.034, 0.032, 0.03] as readonly number[], grain: 2.6, dark: 0.32, dry: 0.7, thin: 0.45, metres: 0.6, far: 16, lane: 8 },
  /**
   * GFX-MAP, step 143: the paving's slabs (`src/render/slabs.ts`): the picture is `metres` wide with `rows` of them. In the
   * street each is lighter or darker by up to `shade`; the shares that are `newer` ones and that are `cracked`; `stain`: how dark a spill is.
   */
  /** What `ashlar` is given for stone and for concrete slabs: its colour, stream, courses, blocks, joint (px of 1024), cloudiness; how light the joint is against the stone, and how deep. */
  stone: {
    portland: [[206, 200, 184], 43, 5, 3, 4, 0.09, 0.8, 1.5] as [[number, number, number], number, number, number, number, number, number, number],
    concrete: [[196, 194, 186], 131, 2, 1, 6, 0.09, 0.68, 2] as [[number, number, number], number, number, number, number, number, number, number],
  },
  /**
   * GFX-MAP, step 549: red brick: what `T.brick` is given (its bricks, joint, stream, how far each goes from its colour); `arch`: the brick over a window; `sooty`: and in a blackened wall; `terra`: burnt clay's.
   */
  redBrick: {
    wall: [[[148, 85, 65], [136, 76, 58], [160, 95, 73], [126, 69, 54]], [168, 158, 142], 23, 0.14] as [[number, number, number][], [number, number, number], number, number],
    arch: 0xa05c45, sooty: 0x855040, /** Step 550: over that picture, for the two churches. */ church: 0xb4a89c, chapel: 0xbaaca4,
    terra: [[[170, 98, 72], [162, 90, 66], [180, 109, 82]], [150, 98, 76], 37, 0.12] as [[number, number, number][], [number, number, number], number, number],
  },
  /**
   * GFX-MAP, step 252: the colour of a house's wall close to (linear, the mean of its picture in `materials`, slice.ts), which the bake
   * gives the same wall from far off; `tint`: what the bake's own shade of each house comes to on the whole.
   */
  farWall: {
    tint: 0.9,
    near: {
      stock: [0.341, 0.233, 0.124], red: [0.273, 0.117, 0.079], warehouse: [0.273, 0.117, 0.079], sooty: [0.098, 0.073, 0.049],
      stucco: [0.798, 0.767, 0.679], painted: [0.798, 0.767, 0.679],
      portland: [0.618, 0.578, 0.479], circus: [0.618, 0.578, 0.479], palace: [0.618, 0.578, 0.479], concrete: [0.543, 0.53, 0.482],
    } as Record<string, readonly [number, number, number]>,
  },
  slabs: { /** Step 366: half a joint (px of 2048), and its colour. */ joint: { half: 2.5, tone: [98, 94, 87] as [number, number, number] }, metres: 3.6, rows: 6, seed: 89, shade: 0.09, newer: 0.07, cracked: 0.09, stain: 0.2 },
  /**
   * GFX-MAP, step 144: slabs are laid along the nearest street within `reach` m of its kerb (`src/render/laying.ts`), to the nearest
   * `step` degrees, so that lengths of one street that hardly turn go on in one piece. The picture has a point every `metres`; `walk`: how wide a street for walking is taken to be; a bend is taken in lengths within `bend` m of it.
   */
  laying: {
    /** Step 367: a way on foot `clear` m from any kerb and `long` m or more has its court laid along it. */
    court: { clear: 5, long: 7 },
    metres: 2, reach: 28, step: 2, walk: 4, bend: 0.8,
    /** Step 317: pieces of a walking street that turn less than `same` degrees are one street; the shares of those laid in `setts` and in slabs with `bands` of them. */
    same: 30, setts: 0.33, bands: 0.37,
    /** Step 369: between setts and slabs a granite edge so wide (m), of this colour (linear). */
    edge: { wide: 0.3, colour: [0.33, 0.322, 0.305] as const, /** Step 385: its stones, m long, cut across to the nearest so many degrees. */ long: 0.9, turn: 15, /** Step 514: no joint where the two kerbs draw apart slower than `slow` (of going straight across); `past`: what (m) a length loses beyond its own end. */ slow: 0.004, past: 0.2 },
  },
  /** Step 317: a sett (m, along the street and across), its joint; their colour (linear) and how far each goes from it; a band is so many courses wide, one every `every` m. */
  setts: { deep: 0.125, wide: 0.2, joint: 0.008, colour: [0.2, 0.197, 0.19] as const, vary: 0.34, courses: 4, every: 4.5 },
  /**
   * GFX-MAP, step 147: what rain and the street do to a wall (`src/slice/wear.ts`): the width (m) of the marks that run down it,
   * coarse and fine; how dark those are, how much its colour wanders, and how dark its foot is up to `foot` m. `walls`: which
   * surfaces are walls, and how much of it each takes (what is glazed washes clean).
   */
  wallWear: {
    run: [0.34, 0.09], streak: 0.26, blotch: 0.13, splash: 0.2, foot: 1.1,
    walls: { brickStock: 0.8, brickRed: 0.8, brickSoot: 0.6, terracotta: 0.7, rubbed: 0.8, portland: 1, stuccoWhite: 1, stuccoBlue: 1, stuccoCream: 1, concrete: 1, glazedWhite: 0.45 } as Readonly<Record<string, number>>,
  },
  /**
   * GFX-MAP, step 142: paint on the road wears off in chips (`paintGone` in `src/render/look.ts`): from where the noise is over
   * `from`, `worn` lower on a wheel track, over a range of `edge`; the noise's sizes (m) and shares: how worn it is about there, then the stones it wears down to (step 221); `crack`: how wide, in the noise, the cracks in worn paint are; `grime`: how much darker in places.
   */
  paintWear: { from: 0.655, worn: 0.17, edge: 0.07, sizes: [[0.8, 0.32], [0.13, 0.08], [0.026, 0.34], [0.012, 0.26]] as readonly (readonly [number, number])[], crack: 0.022, grime: 0.3 },
  wet: { every: 2, /** Step 634: what is seen in it is taken to be this far (m) from the ground that shows it, so that it stays where it is while the picture is a frame old. */ carry: 18, /** Step 337: a camera that has moved so far (m) or turned so far (radians) since the mirror was aimed has jumped. */ jump: [5, 0.6], scale: 0.5, reach: 260, clipY: 0.16, puddles: 0.42, puddleSize: 7.5, damp: 0.38, rough: 2.6, glint: 1.4, dark: 0.3, breeze: 0.5, bend: 0.0045, tilt: 0.06, ring: { most: 8, others: 12, every: 0.11, everyOther: 0.45, reach: 24, foot: 0.4, life: 1.3, from: 1, speed: 1.1, wide: 0.2, fine: 18, strong: 5.5 } },
  /**
   * GFX-MAP, step 327: the portico of the church on the piazza (`src/slice/portico.ts`; m): its columns' radius; the
   * timbers its eaves stand on and how far apart; its ceiling's joists; how far back its gable stands; wood and boards.
   */
  portico: { column: 0.62, bracket: { w: 0.4, h: 0.62, every: 1.18 }, joist: { w: 0.16, h: 0.26, every: 0.85 }, gable: 0.95, /** Its lanterns: how high, and their light, as a passage lamp's. */ lantern: { y: 6.9, reach: 7.5, level: 2.2 }, wood: 0xb9a888, board: 0x8f8068 },
  /** Step 724: the steps round the church's portico and up to its door (`src/map/steps.ts`): how many, how high each is and how deep (m); how far the top one is out from the front and the sides, or how deep and wide it is. */
  steps: { portico: { n: 3, rise: 0.13, tread: 0.38, out: 0.45, side: 0.3 }, door: { n: 3, rise: 0.15, tread: 0.38, deep: 1.25, wide: 4.2 } },
  /** GFX-MAP, step 305: low buildings with no shop (`src/slice/outhouse.ts`): up to `most` m high, with a road within `road` m before them. */
  sheds: { most: 3.6, road: 15 },
  /** Step 535: between their doors and windows: bills or a meter, in these shares of the gaps; the sheets' sizes (m). */
  outhouse: { bills: 0.42, meters: 0.24, sheets: [[0.6, 0.84], [0.42, 0.6]] as [number, number][] },
  /** GFX-MAP, step 304: the side of a house that stands forward of the next (`src/slice/ends.ts`): dressed from so far (m); with blind windows from so far, so wide. */
  bare: { least: 0.35, blind: 1.9, wide: 0.9 },
  /** GFX-MAP, step 303: ground under a house (`src/render/shelter.ts`): the picture's cells (m), how far in from a mouth the rain blows (m), and how much of the wet is gone past that (wheels bring some in). */
  shelter: { cell: 0.5, blown: 3, dry: 0.92 },
  /**
   * GFX-MAP, step 164: what stands on a building site (`src/slice/site.ts`), m. `storey`: floor to floor; `floors`: poured so far;
   * `crane.from`: the least plot (m2) that has one; `turn`: how far it swings each way (rad) and how long there and back takes (s);
   * `see`: how far off it is still drawn.
   */
  site: {
    /** Step 541: lamps on arms over the top of the hoarding: how far out each hangs, how far its light reaches (m) and how strong it is. */
    lamps: { out: 0.45, reach: 5.5, level: 0.9 },
    storey: 3.5, floors: 3, bay: 5, hoarding: 0x23344c,
    /** Step 536: bars' posters on it, two rows of them on this share of the free sheets of ply: a sheet's size and the lowest one's foot (m), how many have come down. */
    bills: { share: 0.85, /** Step 542: the shortest block (sheets). */ least: 2, sheet: [0.56, 0.78] as readonly [number, number], foot: 0.18, gone: 0.08 },
    /** Step 455: what is under way there (`src/slice/siteWork.ts`), m: the share of bays walled or hung on each floor; `stacks` a floor; the share of the next columns with `shutters` round them; the throne stands on so many `pallets`. */
    work: { done: [0.85, 0.6, 0.25] as readonly number[], thick: 0.22, stacks: 5, shutters: 0.35, pallets: 6, /** Step 461: builders along each long side of the top floor. */ hands: 2, lamps: { in: 1.1, drop: 0.35, each: 4 } },
    crane: { from: 500, high: 34, jib: 27, back: 9, turn: 0.9, takes: 150, see: 460 },
    notices: ['A PALACE IS COMING', 'READY IN DUE REIGN', 'HARD HATS, SOFT VOICES', 'LUXURY FLATS, EVENTUALLY', 'NO PHONES PAST THIS POINT', 'NOTHING TO SEE. DO LOOK'],
  },
  /** GFX-MAP, step 163: the timbered hut in Soho Square (`src/slice/hut.ts`), m above the pavement. `board`: what is over its door. */
  hut: { foot: 0.45, floor: 3, eaves: 5.4, peak: 8.7, jetty: 0.38, over: 0.4, courses: 16, vane: 0.7, board: 'OFFICE OF THE LAWN' },
  /**
   * GFX-MAP, step 162: flower beds (`src/slice/beds.ts`), m. `bands`: what is planted from the edge in, a set for each bed by turns;
   * `band`: how deep one is; `apart`: between plants; `tall`: at the edge and in the middle; `hedge.leaves`: to the metre.
   */
  beds: {
    seed: 162, earth: 0x3a2a1e, green: 0x6d8c46, apart: 0.3, band: 0.5, tall: [0.2, 0.42] as readonly [number, number], leaves: 5, heads: 2, petal: 0.095,
    /** Step 269: how much it gives to the wind, times the square of its height (m): a head at 0.4 m goes 7 cm at the most. */
    wind: 1,
    hedge: { wide: 0.3, high: 0.3, leaf: 0x587539, leaves: 210, /** Step 257: its sprigs (m). */ size: [0.07, 0.115] as readonly [number, number] },
    bands: [[0xf2ede0, 0xb3243c, 0xe8b03a, 0xb3243c], [0xe8b03a, 0xd9662c, 0x8f1f33, 0xd9662c], [0xb46fd0, 0xf2ede0, 0xd9577a, 0xf2ede0]],
  },
  /**
   * Step 270: the boxes at the windows (`src/slice/windowBox.ts`), m: the trough `high` and `deep`; `heart`: how high the dark
   * of the plants stands in it, and how `dark`; `leaves` and `blooms` a metre, their sizes; `drop`: how far the hanging ones hang.
   */
  /**
   * GFX-MAP, step 320: what grows at the front of a house with no shop (`src/slice/greenery.ts`): the shares of those with tubs by the door (none with railings) and with a creeper;
   * `beside`: how far a tub is from the door's middle (m); a bay's green and how many leaves it has; a creeper's leaf (m), how many there are to a square metre of it, its colours: ivy, and what autumn makes of others; `low`: the share that stay on the ground floor.
   */
  greenery: {
    // Step 400: a palm in a pot: how many fronds, how far and how high they go (m), pairs of blades to each and how long.
    palm: { fronds: 10, reach: 0.5, crest: 1.95, blades: 12, blade: 0.2 },
    tubbed: 0.4, crept: 0.13, beside: 0.86, bay: 0x3f6234, /** Step 674: its young leaves. */ tips: 0x6f9046, leaves: 170, tubs: [0x3a3f42, 0x1d1f21, 0xd8d2c2, 0x5a6a5c] as readonly number[],
    leaf: 0.135, thick: 115, low: 0.4, creepers: [0x3f5f30, 0x4c6c34, 0x9a2f22, 0xb0522a, 0x7a2430] as readonly number[],
  },
  /** GFX-MAP, step 748: the floor below the street (`src/slice/cellar.ts`): the share of houses it shows at, and of railings with flowers hung on them; its windows' width and sill, and how far apart the bars of a window and of a grating are (m); the troughs: how much railing each has, how long and how high up. */
  cellar: { share: 0.7, hung: 0.45, /** What a rendered ground floor is painted; cream most of all. */ painted: [0xefe8d8, 0xefe8d8, 0xefe8d8, 0xe9e6de, 0xb9c8cc, 0xd9b8ae, 0xb4c0a4, 0xe2cd98, 0x646c74] as readonly number[], wide: 0.92, sill: 0.07, bars: 0.13, grate: 0.07, trough: { each: 1.25, long: 0.8, foot: 0.72 } },
  windowBox: {
    trough: 0x2b2f2c, high: 0.2, deep: 0.2, heart: 0.08, dark: 0.42, leaves: 100, blooms: 18, leaf: [0.07, 0.115] as readonly [number, number], petal: 0.047, drop: 0.2,
    /** Step 276: from across the street, one square this wide (m) for every so many flowers. */
    far: { of: 3, size: 0.12 },
    plantings: [
      { leaf: 0x4f7a38, flowers: [0xc8203a, 0xd83a4e], hang: 0.22 },
      { leaf: 0x5a8040, flowers: [0xe86a96, 0xf2efe6], hang: 0.35 },
      { leaf: 0x4a7440, flowers: [0xf2efe6, 0xf0ead0], hang: 0.4 },
      { leaf: 0x567c3e, flowers: [0x7a4ac0, 0xe2b0e0], hang: 0.4 },
      { leaf: 0x5f8238, flowers: [0xe8842e, 0xe8bc3a], hang: 0.18 },
      { leaf: 0x44703a, flowers: [0xc8203a, 0xf2efe6, 0x5a5ac8], hang: 0.3 },
    ],
  },
  /** GFX-MAP, step 159: ponds: the water's own colour (linear), the stones round it (m; `over`: how far they lean over it), and reeds by a grass bank. */
  pond: {
    water: [0.03, 0.042, 0.03] as readonly [number, number, number],
    stone: { long: [0.24, 0.52] as readonly [number, number], deep: [0.22, 0.34] as readonly [number, number], high: [0.06, 0.13] as readonly [number, number], over: 0.07, gap: 0.015, tones: [0x8c8678, 0x9a927f, 0x7d7a70, 0xa39a88] },
    reed: { share: 0.22, blades: 11, tall: [0.4, 0.95] as readonly [number, number], tones: [0x4d6a2c, 0x5f7a34, 0x7a7c3e] },
  },
  /**
   * GFX-MAP, step 14: the fine planter and finger post (`src/slice/furniture.ts`), m. The planter is no bigger on the
   * ground than the old one, which the bike's slot down a closed street is measured from; `clumps`: x, z, radius and
   * tone of each bush; `farTone`: the far model's hedge against the leaf colour (step 39). The finger post: the top board's height, the drop to the next, and a board's size.
   */
  furniture: {
    planter: {
      length: 1.7, depth: 0.56, height: 0.58, flowers: 14, farTone: 1.0, petals: [0xf2ede0, 0xd9577a, 0xf0c23c, 0xb46fd0],
      /** Step 23: how each is planted. `mirror`: the hedge end for end; `size`, `leaf`: its clumps' size and shade; `petals`: which of the colours flower. */
      plantings: [
        { mirror: 1, size: 1, leaf: 1, petals: [0, 1, 2, 3] },
        { mirror: -1, size: 0.86, leaf: 0.84, petals: [0, 0, 3] },
        { mirror: 1, size: 1.1, leaf: 1.1, petals: [2, 1, 2] },
        { mirror: -1, size: 0.98, leaf: 0.94, petals: [0] },
      ],
      /** Step 76: the hedge's leaves: how many to a clump, their length (m), how far out of its middle they start (of its radius), how unlike in shade, how light against the mass behind. */
      sprigs: { seed: 67, per: 200, size: [0.045, 0.067] as readonly [number, number], out: [0.9, 1.04] as readonly [number, number], mix: 0.5, light: 1.12, behind: 0.8, /** Its flowers: how much bigger than the far ones, and how far up out of the leaves (m). */ bloom: 1.6, lift: 0.07 },
      clumps: [[-0.54, 0.02, 0.26, 0.95], [-0.2, -0.02, 0.24, 1.1], [0.14, 0.03, 0.27, 0.9], [0.5, -0.01, 0.25, 1.05], [-0.02, 0.01, 0.2, 1.2]],
    },
    finger: { top: 3.22, step: 0.25, length: 1.08, height: 0.2 },
    /** Step 60: how bright the zebra beacon's globe and the light inside a phone box are at night (an eighth of it by day). */
    lights: { beacon: 1.5, kiosk: 0.42 },
  },
  /**
   * GFX-MAP, step 18: how a ride outside a ride shop stands. Leant `lean` radians onto a side stand, the front wheel turned
   * `steer` towards it. `stand`: for the kinds with no stand of their own, where it leaves the frame (height, how far back, m)
   * and how far out its foot is.
   */
  /** Brake lamps (GFX-MAP, step 22): how much brighter the lens is than at rest, and the glow round it at night. */
  /** Step 61: how bright the detailed vehicles' lamps, and the light in a bus, are at night (an eighth of it by day). */
  vehicleLights: { front: 3.4, tail: 1.6, bus: 0.16, /** The strips on a bus's ceilings, day and night. */ cabin: 1.6 },
  /** Step 148: the amber lens while it is lit (over 1: it blooms), and the glow round it at night, of a tail lamp's. */
  signal: { lens: [5.5, 2.0, 0.15] as readonly [number, number, number], glow: 1.2, color: 0xff9a20 },
  brake: { lens: [4.5, 1.6, 1.6] as readonly [number, number, number], glow: 1.7 },
  /** A free model's tail lens keeps its own light and dark: the darkest it goes, and how much of its own is added. */
  tailLens: { least: 0.35, own: 1.4 },
  parked: { lean: 0.13, steer: 0.5, stand: { scooter: { y: 0.13, z: 0.12, out: 0.14 }, motorbike: { y: 0.3, z: 0.12, out: 0.22 } } as Partial<Record<VehicleId, { y: number; z: number; out: number }>> },
  /** GFX-MAP, step 15: how far from the middle of Old Compton Street's hand-built stretch its lamps are still fully lit, and where they are out (m): `src/slice/lit.ts`. */
  /** The baked city's tiles, of their own size each way. */
  tiles: 1,
  /** The picture of the street that glass and stone reflect: px, each of six. */
  mirrorCube: 512,
  sliceLamps: { full: 120, off: 170 },
  /** GFX-MAP, step 13: frames drawn behind the loading screen with everything shown, so every shader is made by then (`src/gfx/warm.ts`); the shaders are all made in the first two. An even number, so the mirror's two halves end together. `?nowarm` leaves it out. */
  /** `most` (step 57): the longest to wait for shaders asked for ahead (ms); the frames then make what is missing. */
  /** `patience` (step 68): a loading thread that has not answered for this long (ms) never will; its work is done on the main one. */
  /** MOBILE (D-055), a phone only (`src/render/rations.ts`): how much of the street may go up to the card in one frame (bytes), and how near (m) it goes up unseen; and pictures (`spent.ts`). */
  rations: { most: 8 * 2 ** 20, near: 30, pictures: 8 * 2 ** 20 },
  /**
   * MOBILE (D-057), a phone only (`src/render/larder.ts`): what is far off is not on the card. Unpacked `ahead` m before it is drawn, let go
   * of `keep` m beyond that; so many `streams` at once, `most` bytes up a frame; nothing under `least` bytes. `casters`: how far off a house may still throw a shadow here (m); `street`: half the length of the hand-built one.
   */
  larder: { ahead: 45, keep: 45, streams: 4, most: 4 * 2 ** 20, least: 32 * 1024, casters: 250, street: 80 },
  warm: { frames: 4, most: 8000, patience: 12000, /** D-055, on a phone: the longest the title waits for its own shaders, and how long the others may take of a frame (ms). */ title: 5000, slice: 3 },
  /** Step 245: a shop under a modern block (`src/slice/plateGlass.ts`), m: about how wide a sheet of glass is, how high it starts, and the dashes on it (long, from one to the next). `hood`: how many have a shelf over the name. */
  /**
   * GFX-MAP, step 247: how names are painted (`signPaint.ts`) and put up (`signSheet.ts`). `most`, `tall`: how much of the board's width
   * and height the letters may take; `deep`: the shade behind them, by their size; `halo`: the light round lit ones; `rule`: the lines
   * along a board (px of 128) and what is left between; `margin`: kept beside the letters on a narrow shop, `end`: the plain end drawn
   * out along a wide one (shares of the picture's width).
   */
  signs: { /** Step 519: a board's lamps (`src/slice/boardLight.ts`): how high the board is, how far over it and out from it they hang (m), what it has with none near, their strength and their colour. */ under: { high: 0.56, over: 0.18, out: 0.34, least: 0.06, power: 0.18, warm: [1, 0.86, 0.64] as readonly number[] }, most: 0.9, tall: 0.82, deep: 0.055, halo: 0.32, rule: { in: 9, thick: 3, room: 0.84 }, margin: 0.05, end: 0.01, /** The far board: how much closer its letters stand than the near one's (tile units a pixel), and the most of the tile's 128 they take. */ far: { across: 0.1035, most: 116 }, /** Less board than this (m) in sight, on a front half behind the next house, has no name (step 265). */ least: 1.4 },
  plate: { pane: 1.7, foot: 0.18, dash: [0.09, 0.2] as readonly [number, number], hood: 0.45, clad: [0x2b2e31, 0x8d9092, 0xc9c6bf, 0x4a3f36, 0x3a4a52, 0xb3a893] as readonly number[] },
  /**
   * GFX-MAP, step 99: the fronts of modern blocks (`src/slice/office.ts`), m. `bay`: from pier to pier, or between the metal bars of a
   * glass one; `storey`: the least a floor takes, `most` of them at most; of a concrete one: `pier` its width, `sill` and `head` the wall
   * under and over a window; `band`: the coloured glass at each floor of a glass one; `lit`: the share of rooms with the lights on.
   */
  office: {
    bay: { frame: 2.9, curtain: 1.55 },
    storey: 3.35,
    most: 14,
    pier: 0.36,
    sill: 0.75,
    head: 0.3,
    band: 0.85,
    /** Step 293: a lit room's walls by the ceiling and by the floor, of their own colour. */
    walls: [1.12, 0.42] as readonly [number, number],
    /** How much of its colour a blind has with the light on behind it: at the head of the window, at the sill. */
    blind: [0.72, 0.3] as readonly [number, number],
    /** Step 200: its way in: a slab of the stone inside, one leaf of the lift (w, h), and the spots in a bay of ceiling. */
    lobby: { /** Step 322: the slabs of a hall's side walls: how wide (m), how many up the wall, their tones, the joint, how far off the wall. */ side: { slab: 0.95, courses: 3, tones: [0.62, 0.5, 0.7, 0.56] as readonly number[], joint: 0.009, clear: 0.012 },
      /** Step 309: a hall behind all the glass, at most so deep (m); in a building with no more than `shallow` m for it, a bay behind each window. */ deep: 4.6, shallow: 1.8, /** One over so many metres is the landmark tower, whose own glass foot stands behind: no deeper than this. */ tower: [100, 2.5] as readonly [number, number], slab: [0.95, 0.78] as readonly [number, number], lift: [0.5, 2.15] as readonly [number, number], spots: 2 },
    lit: 0.55,
    /** Step 310: who and what is in its rooms: how many lit ones have somebody at the window, how many desks a screen that is on; how many have a painted wall, its paints; the notes on the board, the files on the shelves. */
    people: {
      share: 0.45, power: 1.9, screens: 0.6, painted: 0.45,
      walls: [0x5f8f86, 0xb98a62, 0x7f94b8, 0xa86a60, 0xb5a474, 0x6f7f5a] as readonly number[],
      notes: [0xffe066, 0xff9ab0, 0x8fd3ff, 0xb6e88a] as readonly number[],
      files: [0x2f4a66, 0x8a2f33, 0xe4e0d4, 0x3f5b46, 0xc9a24a, 0x22262a] as readonly number[],
    },
    /**
     * GFX-MAP, step 749: outside its way in (`src/slice/entrance.ts`), m: the paints of the door's frame; the highest street number, how high its figures are and the top of the canopy they stand on;
     * the frosted dots on the glass: how high their rows are, how far apart and how big; the lamps on the piers; the share with troughs of flowers, what those are painted and their size.
     */
    entrance: {
      frames: [0x22262a, 0x8a5a2c, 0x2f5a52, 0x7a2f2a, 0xb08a3e, 0x2c3f5e, 0xd8d4ca] as readonly number[],
      numbers: 140, figure: 0.36, canopy: 3.09, ink: 0x1b1d20, dots: { rows: [1.02, 1.5] as readonly number[], each: 0.13, size: 0.05, color: 0x7c8484 },
      lamp: { beside: 0.2, y: 2.15, high: 0.28 }, planted: 0.5, troughs: [0x33373a, 0x8f8b84, 0x6a4a34, 0xc9c4b8] as readonly number[], trough: { long: 1.7, high: 0.42, deep: 0.3, out: 0.22 },
    },
    /** How far a pane may hang out of true, end to end (rad). */
    tilt: 0.03,
    tints: [0xffffff, 0xefe6d6, 0xdfe2e4, 0xd8cfc0, 0xf6f2ea] as readonly number[],
    metals: [0x22262a, 0x3a2f26, 0x55595c, 0x1d2a30] as readonly number[],
    panels: { frame: [0x4d5a5e, 0x6b7a72, 0x3e4a5a, 0x8a7a62, 0xb9b6ac, 0x7a4a38], curtain: [0x2c3f46, 0x37474a, 0x26303e, 0x4a4238, 0x3d5550] } as Record<'frame' | 'curtain', readonly number[]>,
  },
  /**
   * Step 137: the ground floor of a side wall (`src/slice/blind.ts`): how clear of its ends (m); a bricked-up window's size and
   * how many of the places for one have it; meter and cable boxes, their sizes and paint; what its foot is painted; and old
   * advertisements: the share of walls with one, how long at most and how high to its length, its paint and its words.
   */
  side: {
    /** Step 421: the kitchen's fan: the share of walls with one, its box (m), how high its foot is. */
    fan: { share: 0.4, size: 0.66, foot: [2.35, 2.75] as readonly [number, number] },
    inset: 0.3, window: [0.95, 1.75] as readonly [number, number], blocked: 0.6,
    /** Step 750: the share of walls with a lamp over the way, how high (m); and with a creeper. */
    lamp: { share: 0.35, y: 2.95 }, crept: 0.16,
    boxes: [[0.32, 0.46], [0.22, 0.3], [0.5, 0.62], [0.42, 0.24]] as readonly (readonly [number, number])[], metal: [0x8d9296, 0x5c6468, 0xb9b6ac, 0x3c4a44] as readonly number[],
    foot: [0x17181a, 0x1d2420, 0x2a1d1b, 0x20242c] as readonly number[],
    oldShare: 0.45, sign: [6.4, 0.1] as readonly [number, number], board: 0x232a28, ink: 0x8f8468,
    old: ['HANDSETS RELIEVED, BY APPOINTMENT', 'OWNERS NEED NOT APPLY', 'EST. 1837, SAME TELEPHONE', 'THE ROYAL SOCIETY OF BORROWERS', 'FINDERS, KEEPERS & SONS', 'POCKETS LIGHTENED WHILE YOU WAIT', 'BEWARE OF THE PUBLIC'] as readonly string[],
  },
  /**
   * GFX-MAP, step 37: bills posted on side walls (`flyPosters` in src/slice/front.ts): on walls of `least` m or more, a
   * `share` of them; up to `most` sheets in a run, `inset` m in from the ends, between the heights `band` (below the high
   * windows); `sheets`: the sizes (w, h, m); `askew`: how far one of a row is out of line; `again`: how often the next is the same one (step 486).
   */
  bills: {
    least: 4.5, share: 0.4, most: 6, inset: 0.6, gap: 0.03, band: [0.8, 1.8] as [number, number],
    askew: 0.025, sheets: [[0.68, 0.94], [0.6, 0.84], [0.68, 0.94], [0.42, 0.6]] as [number, number][],
    again: 0.6,
  },
} as const;

/** Any of the numbers of `T`, whatever they are there. */
type Some<T> = T extends number ? number : T extends boolean ? boolean : T extends string ? string : T extends readonly unknown[] ? readonly Some<T[number]>[] : { readonly [K in keyof T]?: Some<T[K]> };
/**
 * MOBILE (D-054): the same picture on a phone, as HOMBOUND does it: the same street, people and light, with these numbers in
 * place of a computer's (`src/core/device.ts` puts them in before anything reads them). Pictures half the size each way, a
 * smaller shadow, and the lighter form of every front (`fronts.lite` below 0: the full one is never made), built less far off.
 */
export const PHONE_GFX: Some<typeof GFX> = {
  aa: 0,
  shadow: { size: 1536, every: 2, radius: 46, looks: 6 },
  tiles: 0.5,
  ao: { samples: 8 },
  mirrorCube: 128,
  wet: { every: 4, scale: 0.35, reach: 90 },
  merge: { size: 256, finer: 8, anisotropy: 4, signs: { w: 384, h: 48 } },
  fronts: { full: -1, lite: -1, size: 0.2, span: 0.04, near: 58, far: 80, gap: 40, workers: [1, 2] },
  paint: { workers: 3, share: 0.5 },
  cast: { threads: 4, picture: 0.5, levels: [2, 6, 16], shadowTo: 1 },
  /** A slow line or a slow phone is not a thread that has died: with a picture missing everybody was the plainer sort. */
  warm: { patience: 60000 },
  props: { reach: 36, fade: [20, 28] },
  keepers: { most: 12 },
  sliceLamps: { full: 0, off: 0 },
};

/** MOBILE: on top of those, for a phone that went down with them (`core/device.ts`): the same street, with less of it built near and its pictures smaller. */
export const PHONE_LESS: Some<typeof GFX> = {
  sliceReach: 300,
  pieceReach: 100,
  shadow: { size: 1024, radius: 34 },
  tiles: 0.25,
  mirrorCube: 64,
  wet: { reach: 45 },
  /** `finer`: the same pictures share a draw as at twice the size. */ merge: { size: 128, finer: 32, signs: { w: 256, h: 32 } },
  fronts: { size: 0.14, near: 42, far: 60, gap: 28, workers: [1, 1] },
  cast: { picture: 0.25, levels: [1.5, 4, 10] },
  props: { reach: 26, fade: [13, 18] },
  keepers: { most: 6 },
  larder: { ahead: 30, keep: 25, casters: 120, street: 40 },
};

/**
 * GFX-MAP, step 170: places to play (`src/map/play.ts`, `src/slice/play.ts`), m. `things`: the room each takes (`r`, from its middle) and
 * what of it is solid (along, out, wide, deep; `high`). `playground`: what one gets, in order; `apart`, `walk`, `prop`: clear of each
 * other, of a path's middle and of what stands about; `step`: how finely a place is looked for.
 */
export const PLAY = {
  things: {
    swings: { r: 2.1, high: 2.2, solid: [[-1.8, 0, 0.16, 1.4], [1.8, 0, 0.16, 1.4]] },
    slide: { r: 2.1, high: 2.2, solid: [[0, 0.15, 1.1, 3.3]] },
    dome: { r: 1.7, high: 1.5, solid: [[0, 0, 3, 1.5], [0, 0, 1.5, 3]] },
    roundabout: { r: 1.2, high: 0.9, solid: [[0, 0, 2.1, 1.1], [0, 0, 1.1, 2.1]] },
    pigeon: { r: 0.75, high: 1, solid: [[0, 0, 0.4, 1]] },
    corgi: { r: 0.75, high: 1, solid: [[0, 0, 0.4, 1]] },
    hoop: { r: 1.1, high: 3, solid: [[0, -0.5, 0.2, 0.2]] },
    table: { r: 1.6, high: 0.9, solid: [[0, 0, 1.6, 2.8]] },
  } as Record<'swings' | 'slide' | 'dome' | 'roundabout' | 'pigeon' | 'corgi' | 'hoop' | 'table', { r: number; high: number; solid: readonly (readonly [number, number, number, number])[] }>,
  playground: ['swings', 'slide', 'dome', 'roundabout', 'pigeon', 'corgi'] as const,
  apart: 0.7,
  walk: 1.3,
  prop: 0.6,
  step: 0.5,
  ground: { up: 0.02, soft: 0x76886e, court: 0x5e8498, rounds: [0xa85a3c, 0xc09a4a, 0x4d7488] as readonly number[] },
  /** On the swings. */
  words: 'TAKE TURNS. PHONES INCLUDED.',
} as const;

/**
 * GFX-MAP, step 171: the king in Golden Square (`src/slice/statue.ts`): where he stands (x, z; in the middle bed), which way he looks
 * (compass, rad), how wide his step is and so what stops a bike (m), how much over life size he is, and what is cut under him.
 */
export const STATUE = {
  at: [-134.35, 259.45] as readonly [number, number],
  h: 2.55,
  solid: 1.7,
  scale: 1.32,
  words: ['A KING, PROBABLY A GEORGE', 'HE HAD IT A MOMENT AGO'] as readonly string[],
} as const;

/** GFX-MAP, step 173: how bright a battery's charge lights are. */
export const PICKUP_LOOK = { charge: 2.2 } as const;

/**
 * GFX-MAP, step 175: a cloud of vapour (`src/render/PuffView.ts`): wisps at once at `most`, `each` to a breath, breaths `apart` s; how long one
 * lasts (s), its size at first and at last (m), how fast it goes to the sides and up (m/s), how thick it is at its thickest.
 */
export const PUFFS = { most: 60, each: 3, apart: 0.07, life: [1.4, 2.6] as readonly [number, number], size: [0.1, 0.62] as readonly [number, number], spread: 0.9, rise: 0.42, soon: 0.22, thick: 0.42, color: 0xf2f5f4 } as const;

/**
 * GFX-MAP, step 372: steam from manholes on a cold day (`src/map/steam.ts`, `src/render/Steam.ts`): the share of them that may, how far `apart` at least (m), from how near the camera
 * (`reach`, thinning out over the last `fade` m); `rate`: wisps a second from one at its fullest, which it is by turns (`breath`: rad/s, how much it falls off). `drift`: the wind (m/s).
 */
export const STEAM = {
  share: 0.45, apart: 55, reach: 75, fade: 20, rate: 8, breath: [0.45, 0.6] as readonly [number, number],
  puff: { most: 260, each: 1, apart: 0, life: [2.6, 5.4] as readonly [number, number], size: [0.14, 1.3] as readonly [number, number], spread: 0.35, rise: 2.1, soon: 0.35, thick: 0.23, color: 0xdfe3e5, drift: [0.5, 0.4] as readonly [number, number] },
  /** Step 439: out of a kitchen's fan (`puff.jet`: m/s, wisps a second), nearer the camera than `reach`. */
  fan: {
    reach: 45, fade: 12,
    puff: { most: 240, each: 1, apart: 0, life: [1.1, 2.3] as readonly [number, number], size: [0.12, 0.75] as readonly [number, number], spread: 0.28, rise: 0.55, soon: 0.18, thick: 0.36, color: 0xdfe3e5, jet: [1.5, 10] as readonly [number, number], drift: [0.5, 0.4] as readonly [number, number] },
  },
} as const;

/** GFX-MAP, step 179: Ned's dye, in the air: the same wisps, red, blown (`jet`: m/s, wisps a second; `spread`: share of that to the sides). */
export const DYE = { most: 110, each: 1, apart: 0, life: [0.35, 0.8] as readonly [number, number], size: [0.05, 0.8] as readonly [number, number], spread: 0.3, rise: -0.4, soon: 0.025, thick: 0.8, color: 0xc4201a, jet: [8.5, 190] as readonly [number, number] } as const;

/**
 * GFX-MAP, step 180: the light the Patrol's flashing lights throw (`src/gfx/beacons.ts`): as many as `most` at once, of units within `from` m;
 * each reaches `reach` m; how strong it is, by day as a share of that, and when the unit is out of sight (round a corner: nothing here stops light);
 * `wet`: how strong its streak on level ground is; `glow`: the size of the halo at the lamp.
 */
export const BEACONS = { most: 6, from: 90, reach: 24, level: 5, byDay: 0.1, hidden: 0.25, wet: 1.1, glow: 1.5 } as const;

/**
 * GFX-MAP, step 185: what a sliding wheel leaves (`src/render/Skids.ts`): `most` pieces of `step` m, `wide` m across, `up` m off the ground; how long
 * they last (s), going over the last `fade` of it; how dark on stone; on tar (ground lower than `low`), how strong and of what colour, for black does not show on black. `car`: how wide under a car (step 212). `slip`: from how fast sideways (m/s) and at its fullest; `front`: the front wheel's share.
 */
export const SKID = { most: 1800, step: 0.14, wide: 0.075, car: 0.19, up: 0.018, life: 40, fade: 0.4, dark: 0.85, tar: 0.34, scrub: 0x8d8c88, low: 0.07, slip: [0.6, 3.5] as readonly [number, number], front: 0.45, jump: 1.2 } as const;
/**
 * GFX-MAP, step 215: a foot down at a stop (`src/render/stand.ts`): stopped below `from` m/s, off again above `to`; `rate`: how quickly (per second);
 * `hip`: how high it is then, `forward`: how far off a high saddle (m); `bank`: how far the bike leans on that leg (rad); `sit`: how much of the riding stoop is left.
 */
export const RIDER_STOP = { from: 0.5, to: 1.3, rate: 5, hip: 0.8, forward: 0.24, bank: 0.07, sit: 0.35 } as const;
/** GFX-MAP, step 185: the mist and rubber smoke that hang where a wheel slides: `PUFFS`' wisps, low and thin; `rate`: wisps a second. */
export const SKID_SMOKE = { most: 120, each: 1, apart: 0, life: [0.5, 1.3] as readonly [number, number], size: [0.07, 0.6] as readonly [number, number], spread: 0.5, rise: 0.22, soon: 0.14, thick: 0.13, color: 0xd9dcdd, jet: [1.6, 80] as readonly [number, number] } as const;

/**
 * GFX-MAP, step 186: what flies off when the bike hits something (`src/render/Flung.ts`): `most` pieces at once. `by`: for each surface how many sparks, how
 * many chips, of what colours, and how many wisps of dust; `light`: the share of all that a light knock gives. `scrape`: chips and wisps a second along a wall. `flash`: the light of the sparks on what is round them, and how long (s).
 */
export const FLUNG = {
  most: 220, light: 0.4, bounce: 0.36, drag: 0.4,
  spark: { life: [0.18, 0.6] as readonly [number, number], speed: [2.5, 8] as readonly [number, number], size: 0.012, trail: 0.022, color: [1, 0.55, 0.18] as readonly [number, number, number], bright: 5 },
  chip: { life: [1.6, 3.2] as readonly [number, number], speed: [1.2, 4.8] as readonly [number, number], size: [0.025, 0.085] as readonly [number, number] },
  flash: { level: 1.6, time: 0.16 },
  scrape: { chips: 14, dust: 9 },
  /** Step 196: what the back wheel throws up off a lawn and out of a flower bed: pieces a second for each m/s past `from`, `slide` times that in a full slide; the mark it leaves (`Skids`), of 1; the share of the bike's speed a piece goes `after` it with, and m/s `out` and `up`. */
  turf: {
    from: 1.5, rate: 6.5, slide: 3, mark: 0.45, after: [0.3, 0.85] as readonly [number, number], out: 0.9, up: [1, 2.9] as readonly [number, number], life: [0.8, 1.5] as readonly [number, number], size: [0.05, 0.13] as readonly [number, number],
    lawn: [0x5a7530, 0x6c883a, 0x4a3524, 0x5b4229, 0x33241a], bed: [0x4a3524, 0x33241a, 0xf2ede0, 0xb3243c, 0xe8b03a, 0xd9577a, 0x3e5524],
  },
  by: {
    car: [22, 16, [0xdfe6ea, 0xb9c4c9, 0x22262a], 0], bus: [22, 16, [0xdfe6ea, 0xb3261e, 0x22262a], 0], police: [22, 16, [0xdfe6ea, 0xeceff1, 0xc9d23a], 0],
    lamp: [20, 5, [0x1d1f22, 0x2b2f33], 0], phonebox: [16, 9, [0xa81f1a, 0xdfe6ea], 0], barrier: [12, 9, [0xe8e6e0, 0xb3261e], 0], bollard: [14, 4, [0x1d1f22], 0], rack: [16, 3, [0x8b9094], 0],
    wall: [0, 14, [0xb8ad98, 0x9a8f7c, 0x7d6a55], 3], default: [0, 9, [0xb8ad98, 0x8f8a80], 2], kerb: [3, 6, [0xb0aca2, 0x8c8880], 1],
    /** D-058: two riders. */ rider: [34, 20, [0xdfe6ea, 0x22262a, 0x3a3d42, 0xc9d23a], 1],
    glass: [0, 26, [0xe6f0f2, 0xc4d6da, 0xf4fafb], 0], bin: [3, 13, [0xe9e4d6, 0xc9b98f, 0x8fae6a, 0xd9d9d9], 1], stall: [0, 14, [0x8a6a42, 0xe9e4d6, 0xc7a36c], 1], board: [0, 10, [0x1f2422, 0x8a6a42], 0], tree: [0, 18, [0x5d7a3a, 0x7a8c3f, 0x5b4632], 1],
    ped: [0, 0, [0xffffff], 0],
  } as Readonly<Record<string, readonly [sparks: number, chips: number, colors: readonly number[], dust: number]>>,
} as const;

/**
 * GFX-MAP, step 414: the great screens at Tottenham Court Road (`src/slice/greatScreen.ts`). Each advertisement is on for `each`
 * s and goes over to the next in `change` s; `front` m wide each of the three fronts, lamps `led` m apart; `power`: how bright.
 * Its light on the paving goes `out` m, `night` strong.
 */
export const SCREEN = {
  each: 9, change: 0.9, front: 8.3, led: 0.05, power: 0.95, face: "'Gill Sans', 'Gill Sans MT', Futura, sans-serif",
  /** What of the picture a set in a shop shows (x0, y0, x1, y1), and in how many of the places with one up in the corner. */ set: [-4.4, 1.9, 4.4, 7.9], sets: { pub: 0.5, barber: 0.6, fryer: 0.7, wash: 1 } as Readonly<Record<string, number>>,
  spill: { out: 13, up: 0.03, night: 5 }, coats: [0x2b3444, 0x5a2f2c, 0x3f4a3a, 0x7a6a52, 0x23242a],
} as const;

/**
 * GFX-MAP, step 188: leaves and scraps of paper on the ground (`src/render/Litter.ts`). `most` pieces in a square `across` m wide that goes with the rider, in
 * drifts of `group`, `spread` m wide, against a kerb if one is within `gutter` m (and how far out from it they lie); gone small between `fade` m. `paper`: the share that is paper; `stuck`: the share the wet holds down. `stir`: slowest thing (m/s)
 * that lifts them, how much of its speed they take along, out and up, how high (m) it reaches, how wide a bicycle and a car do. `fall`: the fastest they come down (m/s), `pull`: how soon they do; `drag`: how soon the air stops them, and the ground.
 * `gust`: s between two, how far and high (m/s), and which way (rad), as the trees'.
 */
export const LITTER = {
  most: 1300, across: 56, group: 13, spread: 1.9, gutter: [4, 0.3] as readonly [number, number], fade: [20, 27] as readonly [number, number], paper: 0.13, stuck: 0.4, up: 0.012,
  stir: { from: 3, along: 0.42, out: 0.16, up: 0.5, high: 1.1, wide: [1.3, 2.3] as readonly [number, number] }, fall: 1.1, pull: 4, drag: [1.7, 9] as readonly [number, number], spin: 7,
  /** Step 193: `reach` of a tree (m), from how far it has the drifts for its own (`draw`) and how wide they lie there (`spread`), the share not yet in the gutter (`unswept`), how many leaves lie `under` one and `far` from any (of all there could be), s between two that fall, from how high, and the wind (m/s). */
  tree: { reach: 6, draw: 17, spread: 2.6, unswept: 0.75, under: 2.6, far: 0.38, every: 0.8, from: [3.6, 6.5] as readonly [number, number], wind: 0.35 },
  gust: { every: 0.45, along: 1.5, up: 1.8, way: 0.9 },
  leaf: { long: [0.06, 0.115] as readonly [number, number], colors: [0x8e6534, 0xa98540, 0x74502c, 0x8f8a48, 0xb8984a, 0x7e5630] },
  sheet: { long: [0.075, 0.125] as readonly [number, number], colors: [0xd8d4c8, 0xc9cdd0, 0xd6c9a0, 0xc4a9a2] },
} as const;

/**
 * GFX-MAP, step 191: how what goes by is drawn out (`src/gfx/motion.ts`, the last pass in `src/gfx/shaders.ts`): `shutter`: s it is open; `most`: the furthest, in
 * shares of the screen; `taps`; `rider`: m round the rider and how high, kept sharp; `jump`: m/s past which the camera has been put somewhere else, not ridden there.
 * `passing` (step 211): vehicles that go by of themselves: how many, within `reach` m, from `from` m/s, `pad` m round them, from `foot` to `top` m up.
 */
export const MOTION_BLUR = { shutter: 1 / 95, most: 0.022, taps: 7, rider: [1.15, 2.3] as readonly [number, number], jump: 60, passing: { most: 6, reach: 45, from: 0.5, pad: 0.12, foot: 0.17, top: 4.5 } } as const;
