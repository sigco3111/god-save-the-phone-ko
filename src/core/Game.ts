import './atRest';
import { MatchBoard } from '../ui/matchBoard';
import { RivalsView, knocked } from '../render/RivalsView';
import { type Entrant, Versus } from '../sim/versus';
import type { ItemsShown } from '../render/ItemView';
import type { PoliceUnit } from '../sim/Police';
import type { Cast } from '../people/cast';
import { Grass, lawnTriangles } from '../render/Grass';
import { CUT_LIST } from '../map/cuts';
import { gfxState, gfxWeight } from '../gfx/weight';
import type { MergePlan } from '../slice/merge';
import type { Gfx } from '../gfx/gfx';
import { closedAt } from '../sim/closed';
import { glassRoofs } from '../map/marketPlan';
import { STAGE } from '../map/stage';
import { EDGE_PLAN, edgeSide } from '../map/edge';
import { Barriers } from '../render/Barriers';
import { ironMesh } from '../render/iron';
import { pondRim, pondShores } from '../render/pond';
import { laySlabs } from '../render/laying';
import { layShelter } from '../render/shelter';
import { layTracks } from '../render/tracks';
import { lookWords } from '../render/lookWords';
import { tactileMesh } from '../render/tactile';
import { lookSpots } from '../map/lookSpots';
import { Broadcast, INTEREST, type Scene } from '../ui/broadcast';
import { ReachGrid } from '../map/reach';
import * as THREE from 'three';
import { AudioSystem } from '../audio/AudioSystem';
import { FLUNG, ITEMS, ITEM_SHOTS, LITTER, SKID, SKID_SMOKE, TOUCH_PAD, TUTORIAL, VERSUS } from '../config';
import { BLOW, LOOK, STUNTS, CITY_DETAIL, GFX, LOADING, CUTS, BIKE, BOOST, CARRY, CHASE_CAM, CREATORS, EDGE, SOLIDS, VEHICLE_RULES, DAYNIGHT, EFFECTS, FLY_CAM, MISSION, PED_MODEL, POLICE, RENDER, SIM, STASH, STUCK, LESSONS, SNATCH_MOMENT, HUD, VEHICLES, TRAFFIC_MODEL } from '../config';
import { PressLatch } from './PressLatch';
import { DebugOverlay } from '../debug/DebugOverlay';
import { MapDebug } from '../debug/MapDebug';
import { CityMap, RAILS_FROM } from '../map/CityMap';
import { localToLonLat } from '../map/projection';
import { PhysicsWorld } from '../physics/PhysicsWorld';
import { BikeView } from '../render/BikeView';
import { ChaseCamera, type ChaseTarget } from '../render/ChaseCamera';
import { FlyCamera } from '../render/FlyCamera';
import { letGoOfCanvases, sendCanvases, stopCounting } from '../render/spent';
import { rations, sendShapes } from '../render/rations';
import { Larder, larderFor } from '../render/larder';
import { adjustFog, cycleResolution, describeSettings, lookUniforms, puddleAt, renderSettings } from '../render/look';
import { Renderer } from '../render/Renderer';
import { Bike, type BikeSnapshot } from '../sim/Bike';
import type { GameEvent, RamKind } from '../sim/events';
import { Gameplay } from '../sim/Gameplay';
import { outfitColour } from '../sim/outfits';
import { type Profile, newProfile } from '../sim/profile';
import { type SurfaceKind, type ImpactProbe, Impacts, intensityOf, vehicleSurface } from '../sim/impacts';
import { voiceClip } from '../audio/files';
import { SPEAKER } from '../sim/barks';
import { coolProgress, rulesForStars } from '../sim/wanted';
import { PED_STATES } from '../sim/Pedestrians';
import { Hud } from '../ui/Hud';
import { bustedDetail, caughtHow, missWords, ramWords, rammedWords, robbedWords, sentence, titled, turnWords } from '../ui/words';
import { newRunStats, recordRun } from '../sim/runStats';
import { momentScale } from './moment';
import type { Foyer } from '../ui/Foyer';
import type { Menus, MenuScreen } from '../ui/Menus';
import { MenuKeys } from '../ui/menuKeys';
import { POOR, shopStart, type ShopContext, shopScreen } from '../ui/shops';
import { type MenuActions, pauseScreen, resultScreen, titleScreen, matchScreen } from '../ui/screens';
import { type Settings, recordBest, saveProfile, saveSettings } from '../ui/settings';
import { type MissionId, missionDef } from '../sim/missions';
import { MarkerView } from '../render/MarkerView';
import { Atmosphere } from '../render/Atmosphere';
import { type Dressing, dressing } from '../render/Dressing';
import { lampPicture, setLampPicture } from '../render/lampMap';
import { Flung } from '../render/Flung';
import { Litter } from '../render/Litter';
import { beacons } from '../gfx/beacons';
import { motion } from '../gfx/motion';
import { Skids } from '../render/Skids';
import { Spray } from '../render/Spray';
import { Wakes } from '../render/water';
import { FINE_NEAR } from '../slice/fineList';
import { isShut } from '../slice/shutter';
import { Landmarks } from '../render/Landmarks';
import { Sky } from '../render/Sky';
import { TIME_LABEL, TIME_MODES, clockText, createClock, setTimeMode, tickClock } from '../sim/clock';
import { Fleet } from '../render/Fleet';
import { SignalView } from '../render/SignalView';
import { FORK_Z, REAR_Z } from '../render/scooter';
import { TrafficView } from '../render/TrafficView';
import { type EvadeInfo, Minimap, type MinimapDot } from '../ui/Minimap';
import { Beams, MovingCoronas, Shadows, Trails, advanceBlink } from '../render/Effects';
import { Figures, type Outfit, type Pose } from '../render/Figures';
import { PedView } from '../render/PedView';
import { AREAS } from '../map/areas';
import { spawnOf, startOn } from '../map/starts';
import { Lessons } from '../ui/lessons';
import { briefCard, partCard } from '../ui/tutorialWords';
import { begin, partOf } from '../sim/tutorial';
import { type Shot, demonstrate, shotOf, shotYaw, showable } from '../render/lessonShot';
import { ITEM_KINDS } from '../sim/items';
import { MATCH_KINDS } from '../sim/matchItems';
import { stuntHit } from '../sim/stunts';
import { foundText, ITEM_IDLE, ITEM_WORDS, SLIPPED } from '../ui/itemWords';
import { itemShot, rideShot } from '../render/productShots';
import { CreatorView, MATE_COLORS } from '../render/CreatorView';
import { HeliView } from '../render/HeliView';
import { ItemView } from '../render/ItemView';
import { LooseView } from '../render/LooseView';
import { ThrowView } from '../render/ThrowView';
import { PuffView } from '../render/PuffView';
import { SteamView } from '../render/Steam';
import { steamVents } from '../map/steam';
import { takeShade } from '../render/inShade';
import { onePass } from '../render/onePass';
import { PickupView } from '../render/PickupView';
import { PoliceView } from '../render/PoliceView';
import { RAPIER } from '../physics/PhysicsWorld';
import { type BikeInput, NEUTRAL_INPUT, forwardSpeed, lateralSpeed } from '../sim/bikeModel';
import { riderBrakes } from '../sim/brakes';
import { type Device, LIGHT, TOUCH } from './device';
import { lean } from '../render/lean';
import { TouchPad } from '../ui/touch';
import { PAD, readBikeInput, readThrow, readUse, readVape } from '../sim/controls';
import { inParts } from './breathe';
import { shown } from './shown';
import { FixedStep } from './FixedStep';
import type { Input } from './Input';

type CameraMode = 'chase' | 'fly';
/** title / paused / result show a menu and freeze the sim; playing runs it. */
type Mode = 'title' | 'playing' | 'paused' | 'result';
const MPS_TO_MPH = 2.23694;

const SHOP_STREETS = new Set<string>(CITY_DETAIL.shoppingStreets);

/** Where the wheels of each vehicle are, so far on from its middle and so far to its right (m), the front ones first: for the marks they leave. */
const FOUR_WHEELS = Object.fromEntries(Object.entries(TRAFFIC_MODEL.kinds).map(([kind, m]) => [kind, [0, 1, 2, 3].map((w) => [m.length * (0.5 - m.wheel.at[w >> 1]!), m.width * (w & 1 ? 0.42 : -0.42)] as const)])) as unknown as Record<keyof typeof TRAFFIC_MODEL.kinds, (readonly [number, number])[]>;
const TWO_WHEELS = [[-FORK_Z, 0], [-REAR_Z, 0]] as const;

/**
 * Top-level game: fixed 60 Hz sim step + variable-rate render step.
 * Sim: the bike (handling model + Rapier character controller) and the physics world.
 * View: bike model, chase camera (or the F4 fly camera), debug gizmos.
 */
export class Game {
  private readonly stepper = new FixedStep(SIM.hz, SIM.maxFrameDt, SIM.maxStepsPerFrame);
  private readonly input: Input;
  private view!: Renderer;
  private debug!: DebugOverlay;
  private mapDebug!: MapDebug;
  private flyCam!: FlyCamera;
  private chaseCam!: ChaseCamera;
  private bike!: Bike;
  private readonly bikeView = new BikeView();
  private gameplay!: Gameplay;
  private pedView!: PedView;
  private figures!: Figures;
  private shadows!: Shadows;
  private coronas!: MovingCoronas;
  /** The player's tail lamp and headlamp. */
  private readonly spray = new Spray();
  private readonly wakes = new Wakes();
  private readonly skids = new Skids();
  private steam!: SteamView;
  /** How many flower beds there are: the first of the outlines the grass leaves out. */
  private beds = 0;
  private readonly flung = new Flung();
  private readonly ground = (x: number, z: number, near: number): number | null => this.bike.groundAt(x, z, near);
  private readonly litter = new Litter(this.ground);
  /** Sparks lighting what is round them: where, and how long yet (s). */
  private readonly sparkle = { x: 0, y: 0, z: 0, left: 0 };
  private readonly skidSmoke = new PuffView(SKID_SMOKE);
  private readonly trails = new Trails([EFFECTS.colors.tail, EFFECTS.colors.head]);
  private readonly trailHeads = [{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }];
  private readonly hud = new Hud();
  private readonly frameEvents: GameEvent[] = [];
  private readonly pedCounts: number[] = [];
  private readonly snatchPress = new PressLatch();
  private useHeld = false;
  private readonly profile: Profile;
  /** FB-1211-7: teaching by doing in the first rides. */
  private readonly lessons: Lessons;
  private lessonClock = 0;
  private policeView!: PoliceView;
  private heliView!: HeliView;
  private pickupView!: PickupView;
  private creatorView!: CreatorView;
  private readonly puffs = new PuffView();
  private readonly throwView = new ThrowView();
  private looseView!: LooseView;
  private itemView!: ItemView;
  /** The rides as the street has them, for the pictures in the shop. */
  /** MOBILE: a little of what is left to get ready, each frame until it is done. */
  private behind: (() => void) | null = null;
  /** MOBILE (D-057): what is far off, put away. */
  private larder: Larder | null = null;
  private rideParts: ReturnType<typeof import('../slice/playerRides').playerRides>['parts'] | null = null;
  /** What Many Hands has just taken, together (£). */
  private handful = 0;
  private readonly throwPress = new PressLatch();
  private edgeWarn = 0;
  private edgeSaid = 0;
  private edgeLine = 0;
  private nudge = 0;
  private readonly vapePress = new PressLatch();
  private readonly losRay = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
  /** Seconds left on the busted screen; the sim is frozen meanwhile. */
  private bustedTimer = 0;
  private readonly bustedEl = document.getElementById('busted');
  private readonly bustedDetail = document.getElementById('busted-detail');
  private readonly bustedHead = document.getElementById('busted-head');

  private cameraMode: CameraMode = 'chase';
  private mode: Mode = 'title';
  private readonly settings: Settings;
  private audio!: AudioSystem;
  private readonly menus: Menus;
  private readonly menuKeys = new MenuKeys();
  private readonly marker = new MarkerView(STASH.radius, PED_MODEL.phoneColor);
  /** The shop that sells the next ride, once it can be paid for. */
  private readonly shopMarker = new MarkerView(VEHICLE_RULES.rideShopRadius * 0.7, 0xffc62e);
  private actions!: MenuActions;
  /** Countdown from a mission ending to its result screen. */
  private resultTimer = 0;
  private titleOrbit = 0;
  private fleet!: Fleet;
  private trafficView!: TrafficView;
  private signalView!: SignalView;
  private dressing!: Dressing;
  private readonly sky = new Sky();
  private readonly landmarks = new Landmarks();
  private atmosphere!: Atmosphere;
  private readonly headlight = new THREE.SpotLight(DAYNIGHT.headlight.color, 0, DAYNIGHT.headlight.distance, DAYNIGHT.headlight.angle, DAYNIGHT.headlight.penumbra, DAYNIGHT.headlight.decay);
  private readonly clock = createClock();
  /** Seconds of picture drawn: for those who only look about them. */
  private lookedFor = 0;
  private minimap!: Minimap;
  private readonly policeDots: { x: number; z: number }[] = [];
  private readonly cups: MinimapDot[] = [];
  /** Seconds spent on the throttle going nowhere. */
  /** This chase has been told about the green arrow. */
  private toldCuts = false;
  private stuckTime = 0;
  /** The outfit colour last handed to the view (`undefined`: none yet). */
  private shownOutfit: number | null | undefined = undefined;
  private readonly scratchDir = new THREE.Vector3();
  private bikeInput: BikeInput = NEUTRAL_INPUT;
  private readonly sampled: BikeSnapshot = { x: 0, y: 0, z: 0, heading: 0, lean: 0, steer: 0, odometer: 0 };
  private readonly chaseTarget: ChaseTarget = { x: 0, y: 0, z: 0, heading: 0, steer: 0, vx: 0, vz: 0, speed: 0 };
  private snapView = true;
  private lastImpact = 0;
  private rider: THREE.Group | null = null;
  /** PEOPLE-REAL: the player and the shops' people, drawn by the cast. */
  private life: { draw: (dt: number) => void }[] = [];
  private folk: Cast | null = null;
  slice: { update: (hours: number, night: number) => void; boost: number; town?: { notice(x: number, z: number): void } | null } | null = null;
  /** GFX-CIRCUS: the cinematic picture at Oxford Circus (src/gfx). */
  gfx: Gfx | null = null;
  private impacts!: Impacts;
  private grass: Grass | null = null;
  /** VERSUS: the match, the others in it, and everybody's Patrol. */
  private match!: Versus;
  private readonly rivalsView = new RivalsView((ax, az, bx, bz) => this.lineOfSight(ax, az, bx, bz));
  private readonly board = new MatchBoard();
  private patrol: readonly PoliceUnit[] = [];
  private rivalCount: number = VERSUS.rivals;
  /** Which streets the next match is ridden in: a different lot each time. */
  private areaNext = Math.floor(Math.random() * AREAS.length);
  /** The player is out, and this is who is on camera instead. */
  private watched: Entrant | null = null;
  private readonly impactProbe: ImpactProbe = { x: 0, y: 0, z: 0, speed: 0, lost: 0, edge: 0, shops: false };
  private readonly barriers = new Barriers();
  private simTicks = 0;
  private stepsLastFrame = 0;
  /** Seconds since the last snatch landed (FB-1211-12). */
  /** How fast the world runs this frame (`momentScale`). */
  private pace = 1;
  private momentAge = 99;
  private moment: { slow: number; hold: number; ease: number } = SNATCH_MOMENT;
  /** D-058: how many times whoever is on camera had been knocked off when last looked at. */
  private struck = { of: null as Gameplay | null, count: 0 };
  private readonly popAt = new THREE.Vector3();
  private popLeft = 0;
  private lastTime = 0;
  private running = false;

  private constructor(
    private readonly physics: PhysicsWorld,
    private readonly city: CityMap,
    /** LOAD: the title, and whatever the player has done there already. */
    private readonly foyer: Foyer,
  ) {
    this.input = foyer.input;
    this.menus = foyer.menus;
    this.settings = foyer.settings;
    this.profile = foyer.profile;
    this.lessons = new Lessons(new Set(this.profile.lessons), TOUCH ? 'touch' : 'keys');
  }

  /** LOAD: in parts, as the title is up meanwhile. */
  private *raise(canvas: HTMLCanvasElement, debugEl: HTMLElement): Generator<void, void> {
    const { physics, city } = this;
    this.view = new Renderer(canvas);
    this.debug = new DebugOverlay(debugEl);

    this.view.scene.add(city.root);
    yield;
    city.addColliders(physics);
    yield;
    const ponds = pondRim(pondShores(city.root.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && o.name.startsWith('gnd_'))), city.nav.kerbHeight);
    yield;
    city.joinGround();

    const spawn = spawnOf(city.nav, STAGE.spawns[0]);
    if (!spawn) throw new Error('nav.json has no spawn points. Run "npm run bake-map".');
    this.bike = new Bike(physics, city.collision.bounds, spawn);
    this.view.scene.add(this.bikeView.root);
    yield;
    this.gameplay = new Gameplay(city.nav, this.bike, this.lineOfSight, this.profile);
    this.patrol = this.gameplay.police.units;
    yield;
    // VERSUS: each rider has a Patrol after them.
    const patrols = this.gameplay.police.units.length * (1 + VERSUS.rivals);
    this.figures = new Figures(this.gameplay.peds.peds.length + patrols * 2 + 2 + VERSUS.rivals + TRAFFIC_MODEL.riders.most * 6);
    const movers = this.gameplay.peds.peds.length + patrols + this.gameplay.traffic.cars.length + 1 + VERSUS.rivals;
    this.shadows = new Shadows(movers + 8);
    this.coronas = new MovingCoronas(movers * 4 + 32 + this.gameplay.items.spots.length + this.gameplay.lights.heads.length, new Beams((patrols + this.gameplay.traffic.cars.length) * 2 + 1));
    this.steam = new SteamView(steamVents(city.nav.iron ?? []));
    this.view.scene.add(this.figures.root, this.shadows.mesh, this.coronas.points, this.coronas.beams!.mesh, this.trails.mesh, this.spray.points, this.skids.mesh, this.skidSmoke.mesh, this.flung.mesh, this.litter.mesh, this.steam.mesh, this.steam.kitchens.mesh);
    this.litter.trees = city.nav.props.filter((p) => p.type === 'tree');
    yield;
    this.fleet = new Fleet(this.gameplay.traffic.cars.length + patrols);
    this.view.scene.add(this.fleet.root);
    this.policeView = new PoliceView(patrols, this.figures, this.shadows, this.coronas, this.fleet);
    this.heliView = new HeliView(this.coronas);
    this.pickupView = new PickupView(this.gameplay.pickups.length, this.coronas);
    this.looseView = new LooseView(this.coronas);
    this.itemView = new ItemView(this.gameplay.items.spots.length, this.coronas);
    this.creatorView = new CreatorView(this.figures, this.shadows);
    this.view.scene.add(this.policeView.root, this.heliView.root, this.pickupView.root, this.creatorView.root, this.puffs.mesh, this.throwView.root, this.looseView.root, this.itemView.root);

    this.view.scene.add(this.marker.root, this.shopMarker.root);
    yield;
    // The props with fine models are kept apart, so those can stand in for them near the camera (`?plain` has none).
    this.dressing = yield* dressing(city.nav, this.gameplay.stashes.filter((s) => s.kind === 'bush'), LIGHT ? new Set() : FINE_NEAR, LIGHT || TOUCH);
    yield;
    layTracks(city.nav.roads, city.nav.bounds);
    yield;
    layShelter(city.collision.walls, city.nav.bounds, glassRoofs(city.nav));
    yield;
    laySlabs(city.nav);
    yield;
    this.view.scene.add(lookWords(lookSpots(city.nav)), tactileMesh(city.nav.tactile ?? [], city.nav.kerbHeight), ironMesh(city.nav.iron ?? [], city.nav.kerbHeight), ponds, this.barriers.root, this.dressing.root, this.sky.mesh, this.landmarks.root, this.headlight, this.headlight.target);
    yield;
    this.atmosphere = new Atmosphere(this.view, this.sky, this.landmarks, this.dressing);
    this.trafficView = new TrafficView(this.fleet, this.shadows, this.coronas);
    this.signalView = new SignalView(this.gameplay.lights.heads, city.nav.kerbHeight);
    this.view.scene.add(this.signalView.mesh);
    yield;
    this.impacts = new Impacts(city.nav, city.solids, city.stairs);
    yield;
    this.minimap = new Minimap(document.getElementById('minimap') as HTMLCanvasElement, city.nav, new ReachGrid(city.nav, city.met));
    yield;
    this.pedView = new PedView(this.gameplay.peds.peds.length, this.figures, this.shadows);
    this.view.scene.add(this.pedView.root, this.rivalsView.root);
    yield;
    this.match = new Versus(city.nav, this.gameplay, this.bike, () => new Bike(physics, city.collision.bounds, spawn), this.lineOfSight, (a) => city.fence(physics, a?.panels ?? null));
    this.match.onEvent = (e, ev) => this.heardOf(e, ev);

    yield;
    this.mapDebug = new MapDebug(this.view.scene, physics, city.nav);
    this.flyCam = new FlyCamera(this.view.camera, this.input, canvas);
    this.chaseCam = new ChaseCamera(this.view.camera, this.input, physics, this.bike.body);

    yield;
    this.audio = new AudioSystem(this.settings, LIGHT || TOUCH);
    yield;
    this.actions = {
      settings: this.settings,
      startMission: (id) => this.startMission(id),
      startMatch: (rivals) => {
        this.rivalCount = rivals;
        this.startMission('versus');
      },
      resume: () => this.resume(),
      restart: () => this.startMission(this.gameplay.mission.id),
      toTitle: () => this.showTitle(),
      show: (screen) => this.menus.show(screen),
      settingsChanged: () => this.applySettings(),
      startOver: () => {
        Object.assign(this.profile, newProfile());
        saveProfile(this.profile);
        this.gameplay.applyVehicle();
      },
      newcomer: () => this.profile.lessons.length === 0,
      device: () => this.device,
      itemPictures: () => this.hud.itemPictures,
      movePart: () => {
        this.gameplay.skipPart();
        this.resume();
      },
    };
    this.applySettings();
    if (TOUCH) {
      this.touch = new TouchPad(this.input);
      this.input.byHand = true;
    }
    this.input.onGamepadLost = () => this.pause();
    window.addEventListener('pointerdown', () => (this.clicked = true));
    // Losing focus mid-ride pauses rather than leaving the bike running blind.
    window.addEventListener('blur', () => {
      if (this.mode === 'playing' && this.bustedTimer <= 0) this.pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.mode === 'playing' && this.bustedTimer <= 0) this.pause();
    });
    // Esc while the pointer is locked only releases the lock (the key press never arrives), so treat that as pause.
    document.addEventListener('pointerlockchange', () => {
      if (!document.pointerLockElement && this.mode === 'playing' && this.bustedTimer <= 0 && this.cameraMode === 'chase') this.pause();
    });
    this.atTitle();
  }

  /** Eye-level line of sight between two ground points: only buildings (fixed colliders) block it. */
  private readonly lineOfSight = (ax: number, az: number, bx: number, bz: number): boolean => {
    const dx = bx - ax;
    const dz = bz - az;
    const d = Math.hypot(dx, dz);
    if (d < 0.5) return true;
    const ray = this.losRay;
    ray.origin.x = ax;
    ray.origin.y = POLICE.eyeHeight;
    ray.origin.z = az;
    ray.dir.x = dx / d;
    ray.dir.y = 0;
    ray.dir.z = dz / d;
    const flags = RAPIER.QueryFilterFlags.EXCLUDE_KINEMATIC | RAPIER.QueryFilterFlags.EXCLUDE_DYNAMIC | RAPIER.QueryFilterFlags.EXCLUDE_SENSORS;
    return this.physics.world.castRay(ray, d - 0.3, true, flags, (0xffff << 16) | (0xffff & ~SOLIDS.group)) === null;
  };

  /** `progress` hears how far loading has got (0..1) and is given a frame to show it (FB-1211-21). */
  static async create(foyer: Foyer, canvas: HTMLCanvasElement, debugEl: HTMLElement, progress: (done: number) => void = () => {}): Promise<Game> {
    let drawn: THREE.WebGLRenderer | null = null;
    const step = async (done: number): Promise<void> => {
      if (TOUCH && drawn) await sendCanvases(drawn, GFX.rations.pictures, () => shown(LOADING.wait));
      // Where the wait goes, for whoever asks the browser (`performance.getEntriesByType('mark')`).
      performance.mark(`load ${done}`);
      progress(done);
      await shown(LOADING.wait);
      // ... and when the frame it waited for had been shown: from here to the next mark is work, not waiting.
      performance.mark(`shown ${done}`);
    };
    // GFX-MAP, step 53: the street's surfaces are painted on other threads from now, while the map loads.
    const plain = LIGHT;
    if (TOUCH) letGoOfCanvases();
    const paintedStreet = plain ? null : import('../slice/slice').then((m) => m.prepaintStreet()).catch(() => undefined);
    // Step 54: ... and people's shapes: the crowd's (the shops' people are made of them), and the rider's and the bags.
    // PEOPLE-REAL: with everybody drawn from life, only what they wear and carry is sculpted.
    const real = !plain && GFX.cast.on && new URLSearchParams(location.search).get('gfx') !== '0' && new URLSearchParams(location.search).get('cast') !== '0';
    // Asked for now: fetching and unpacking go on beside the rest.
    const alive = real ? import('../people/cast').then((m) => m.loadCast()).catch((err) => (console.warn('cast:', err), null)) : null;
    const vehicles = plain ? null : import('../slice/sculpted').then((m) => m.loadSculpted()).catch((err) => (console.warn('vehicles:', err), null));
    const ahead = async (): Promise<{ crowd: Promise<void>; rider: Promise<void> }> => {
      if (real) {
        const [{ shapes }, { bagShapes }, { makeWorn }, { patrolDogShapes }, { threadsFor }] = await Promise.all([import('../people/People'), import('../people/bags'), import('../people/worn'), import('../people/patrolDog'), import('./share')]);
        return { crowd: makeWorn(), rider: shapes.prepare([...bagShapes(), ...patrolDogShapes()], threadsFor(1)) };
      }
      const [{ crowdShapes, shapes }, { riderShapes }, { bagShapes }, { patrolDogShapes }, { threadsFor }] = await Promise.all([import('../people/People'), import('../people/rider'), import('../people/bags'), import('../people/patrolDog'), import('./share')]);
      return { crowd: shapes.prepare(crowdShapes(), threadsFor(GFX.shape.crowd)), rider: shapes.prepare([...riderShapes(), ...bagShapes(), ...patrolDogShapes()], threadsFor(GFX.shape.rider)) };
    };
    const sculpted = plain ? null : ahead().catch(() => null);
    // Step 56: ... and the hand-built street is put together.
    const stood = plain ? null : import('../slice/stretch').then((m) => m.stretchAhead()).catch(() => null);
    // Step 746: and the code of what comes later is asked for, while there is nothing to do but wait for the map: each piece
    // used to be fetched when its turn came, with everything standing still for it. (Whoever uses it hears if it cannot be had.)
    if (!plain) {
      const later = [import('../gfx/gfx'), import('../slice/town'), import('../slice/railings'), import('../slice/props'), import('../slice/pack'), import('../slice/heli'), import('../slice/fleet'), import('../slice/keepers'), import('../slice/playerRides'), import('../slice/parked'), import('../gfx/warm'), import('../people/life')];
      void Promise.allSettled(later);
    }
    await step(0.05);
    const [physics, city] = await Promise.all([PhysicsWorld.create(1 / SIM.hz), CityMap.load()]);
    await step(0.4);
    const game = new Game(physics, city, foyer);
    await inParts(game.raise(canvas, debugEl));
    drawn = game.view.renderer;
    const larder = (game.larder = TOUCH && Larder.able() ? larderFor(game.view.renderer) : null);
    /** MOBILE: these are built, and only drawn from here: in little room, the far ones put away (`stow`), the rest up to the card, and gone from here (`lean`, `Larder`, `sendShapes`). */
    const sent = async (names: readonly string[], stow?: (o: THREE.Object3D, larder: Larder) => Promise<void>): Promise<void> => {
      if (!TOUCH) return;
      for (const o of [...game.view.scene.children]) {
        if (!names.includes(o.name)) continue;
        lean(o, o.name === 'gfx_mirror_city' || o.name === 'gfx_casters');
        if (stow && larder) await stow(o, larder);
        await sendShapes(game.view.renderer, o, GFX.rations.most, () => shown(LOADING.wait));
      }
    };
    const stowDressing = (o: THREE.Object3D, l: Larder): Promise<void> => l.put(o.children, () => renderSettings.fogFar + LOOK.cullHide);
    await step(0.5);
    // LDN-SLICE: the detailed stretch of Old Compton Street. `?plain` leaves it out, to compare.
    if (new URLSearchParams(location.search).get('gfx') === '0') gfxState.on = false;
    const share = Number(new URLSearchParams(location.search).get('gfxscale'));
    if (share > 0) gfxState.scale = share;
    let streetMaterials: ReadonlyMap<string, THREE.Material> | null = null;
    let streetPlan: MergePlan | undefined;
    let warmGlass: (() => void) | null = null;
    let warmLamps: ((held: 0 | 1 | null) => void) | null = null;
    let aheadGlass: { wait: (on: boolean) => void; compile: () => void } | null = null;
    if (!LIGHT) {
      // GFX-CIRCUS: the baked buildings as shadow casters, copied before anything hides baked triangles.
      const { Gfx, shadowProxies } = await import('../gfx/gfx');
      performance.mark('load casters');
      const casters = shadowProxies(city.root);
      performance.mark('load slice');
      const { Slice } = await import('../slice/slice');
      await paintedStreet;
      performance.mark('load painted');
      const made = await sculpted;
      await made?.crowd;
      performance.mark('load sculpted');
      const stretch = await stood;
      performance.mark('load stood');
      // PEOPLE-REAL: everybody from life. If they cannot be had, everybody is drawn as before.
      const cast = (await alive)?.(game.view.camera, game.view.renderer) ?? null;
      if (cast) {
        game.figures.cast = cast;
        cast.held = true;
        game.view.scene.add(cast.root);
      }
      performance.mark('load cast');
      const slice = await inParts(Slice.build({ renderer: game.view.renderer, scene: game.view.scene, camera: game.view.camera, sun: game.view.sun, ambient: game.view.ambient, city: city.root, dressing: game.dressing.root, stretch, cast: cast !== null }));
      game.slice = slice;
      streetMaterials = slice.materials;
      streetPlan = slice.plan;
      warmGlass = () => slice.warmGlass();
      warmLamps = (held) => slice.warmLamps(held);
      aheadGlass = { wait: (on) => slice.glassWait(on), compile: () => slice.compileGlass() };
      await sent(['dressing'], stowDressing);
      if (larder) {
        const { full, lite, x, z } = slice.forms;
        const far = (_: THREE.Object3D, at: THREE.Vector3): number => Math.hypot(at.x - x, at.z - z);
        await larder.put(full, () => (gfxState.on && GFX.fronts.full < 0 ? -Infinity : GFX.sliceReach), far);
        await larder.put(lite, () => Math.min(GFX.sliceReach, renderSettings.fogFar + LOOK.cullHide + GFX.larder.street), far);
      }
      await step(0.55);
      const { People, coarseShadows } = await import('../people/People');
      game.figures.people = new People(game.view.camera, cast === null);
      await made?.rider;
      performance.mark('load rider');
      const { fineBags } = await import('../people/bags');
      game.pedView.bags = fineBags(game.pedView.root);
      const { PatrolDog } = await import('../people/patrolDog');
      game.policeView.setDog(new PatrolDog(game.policeView.root));
      if (cast) {
        const { castRider, castStanders } = await import('../people/life');
        const { RIDER_OUTFIT } = await import('../people/rider');
        const eye = game.view.camera.position;
        game.life = [castRider(game.bikeView, cast), ...game.rivalsView.views.map((v) => castRider(v, cast, { ...RIDER_OUTFIT }, () => v.root.position.distanceTo(eye) < VERSUS.fineWithin)), castStanders(slice.standers, cast, game.view.camera)];
        const day = castStanders(slice.dayStanders, cast, game.view.camera);
        game.life.push({ draw: (dt) => void (slice.open && day.draw(dt)) });
        game.folk = cast;
      } else {
        const { fineRider } = await import('../people/rider');
        game.rider = fineRider(game.bikeView);
        game.view.scene.add(game.rider);
      }
      game.view.scene.add(game.figures.people.root);
      const gfx = new Gfx({ renderer: game.view.renderer, scene: game.view.scene, camera: game.view.camera, sun: game.view.sun, city: city.root }, casters);
      gfx.onRelease = () => slice.resetSun();
      gfx.onMirror = (on) => {
        game.dressing.whole(on);
        game.barriers.plain(on);
      };
      game.view.onShadows = (on) => {
        coarseShadows(on);
        gfx.shadows(on);
      };
      game.gfx = gfx;
      game.view.post = () => gfx.render() || slice.render();
      await step(0.6);
      const { Town } = await import('../slice/town');
      const { late } = await import('../slice/statue');
      const town = await inParts(Town.build(city.nav, city.collision, city.root, slice.materials, (x, z, dx, dz) => slice.covers(x, z, dx, dz), slice.plan));
      slice.town = town;
      if (game.folk) {
        town.keepers.cast = game.folk;
        town.crew.cast = game.folk;
        town.cleaners.cast = game.folk;
        town.sweepers.cast = game.folk;
        town.drinkers.cast = game.folk;
        town.browsers.cast = game.folk;
        town.buskers.cast = game.folk;
        game.life.push(town.keepers, town.crew, town.cleaners, town.sweepers, town.drinkers, town.browsers, town.buskers);
      }
      gfx.town = town;
      town.onVents = (all) => (game.steam.fans = all);
      // (Three puts back what it can by itself, and listened first.)
      game.view.renderer.domElement.addEventListener('webglcontextrestored', () => slice.anew());
      game.view.scene.add(town.root);
      const [lamps, shops] = [game.dressing.lights, town.shopLights()];
      setLampPicture(lampPicture([...lamps.at, ...shops.at], [...lamps.reach, ...shops.reach], [...lamps.level, ...shops.level], lamps.reach.length));
      const pieces = new Map(town.pieces.map((p) => [p.group as THREE.Object3D, p]));
      await sent(['town'], (_, l) => l.put([...pieces.keys()], (g) => pieces.get(g)!.see ?? GFX.pieceReach, (g, at) => Math.hypot(pieces.get(g)!.x - at.x, pieces.get(g)!.z - at.z)));
      if (larder) late.put = (figure) => {
        lean(figure);
        void larder.put([figure], () => GFX.pieceReach);
      };
      await step(0.8);
      const { railProps } = await import('../slice/railings');
      const { FineProps, barrierPanel, cutSignProps, edgeSignProps, edgeWorkProps, rideSignProps } = await import('../slice/props');
      const props = new FineProps([...city.nav.props, ...edgeSignProps(EDGE_PLAN.signs), ...edgeWorkProps(EDGE_PLAN.works), ...cutSignProps(CUT_LIST), ...rideSignProps(city.nav.venues), ...railProps(city.root)], city.nav.kerbHeight, slice.materials, game.dressing.hideNear);
      slice.props = props;
      RAILS_FROM.value.set(...GFX.props.fade);
      game.view.scene.add(props.root);
      const { batteryKit } = await import('../slice/pack');
      game.pickupView.dress(...batteryKit(slice.materials));
      const heli = await import('../slice/heli');
      game.heliView.dress(heli.heliModel(slice.materials), heli.ROTOR_AT, heli.TAIL_AT);
      const lawn = lawnTriangles(city.root);
      game.beds = city.nav.beds?.length ?? 0;
      game.grass = new Grass(lawn.tris, [...(city.nav.beds ?? []), ...(city.nav.play ?? []).filter((a) => a.kind !== 'table').map((a) => a.ring)], lawn.y);
      game.view.scene.add(game.grass.root);
      const fineBarrier = barrierPanel(EDGE.panel);
      game.barriers.fine(fineBarrier.geometry, fineBarrier.material);
      await sent(['fineProps']);
      await step(0.86);
      const { FleetFine } = await import('../slice/fleet');
      const { restless } = await import('../slice/keepers');
      // VEHICLES-REAL: the cab, van, double-decker, cars and Patrol car; without the file, the ones built in code.
      const models = await vehicles;
      if (models) game.fleet.use(models.fleet);
      if (models) game.policeView.useBike(models.bike);
      if (models) game.creatorView.useSprayer(models.sprayer);
      const fine = new FleetFine(slice.materials, game.gameplay.traffic.cars.length + game.gameplay.police.units.length * (1 + VERSUS.rivals), models?.fleet);
      if (models) fine.setBike(models.bike, game.gameplay.police.units.length * (1 + VERSUS.rivals));
      game.fleet.fine = fine;
      slice.glow(fine.lights.values());
      // Somebody at every wheel: Patrol officers in the Patrol cars, anybody in the rest.
      const { pedOutfit } = await import('../render/wardrobe');
      const { blankAct, seated } = await import('../people/cast');
      const { Drivers } = await import('../people/driver');
      const drivers = new Drivers(game.figures);
      game.fleet.driver = (id, build, base, hip) => drivers.seat(id, build, base, hip);
      // Step 234: and people on the buses, looking about them.
      const aboard = new Map<string, Outfit>();
      const riding = blankAct();
      const ride: Pose = { ...drivers.pose, lean: -0.06, armL: 0.34, armR: 0.34, elbowL: 0.95, elbowR: 0.95 };
      game.fleet.rider = (id, i, base, hip) => {
        const key = `${id}/${i}`;
        const n = (Number(id.slice(1)) || 0) * 61 + i;
        let o = aboard.get(key);
        if (!o) aboard.set(key, (o = { ...pedOutfit(n * 7919 + 29), pack: null, extra: undefined }));
        ride.hip = hip / o.height;
        ride.twist = 0.5 * (restless(n, 1, game.lookedFor, 4.5, 0.9) - 0.5);
        ride.nod = 0.05 + 0.3 * Math.max(0, restless(n, 2, game.lookedFor, 6, 1) - 0.55);
        game.figures.add(base, o, ride, Object.assign(seated(riding, ride, 0), { gripL: false, gripR: false, restL: 'lap', restR: 'lap' }));
      };
      game.view.scene.add(fine.root);
      await step(0.92);
      const { playerRides } = await import('../slice/playerRides');
      const rides = playerRides(slice.materials);
      slice.glow(rides.lights);
      game.bikeView.fineRides = rides;
      game.rideParts = rides.parts;
      game.rivalsView.fine(rides.others, rides.paint);
      if (game.bikeView.vehicle) game.bikeView.setVehicle(game.bikeView.vehicle, true);
      // What the ride shops have outside, in the same models.
      const { ParkedRides } = await import('../slice/parked');
      const { parkedSpots } = await import('../render/parked');
      const { RIDES } = await import('../render/rides');
      const parked = new ParkedRides(parkedSpots(city.nav.venues), city.nav.kerbHeight, rides.others, RIDES, rides.paint, slice.materials, rides.plain);
      slice.parked = parked;
      game.view.scene.add(parked.root);
      // ... and the creators theirs.
      const { Kit } = await import('../slice/kit');
      const { COURIER } = await import('../config');
      const mateBox = new Kit();
      mateBox.box('plastic', 0, 0.78, 0.5, 0.4, 0.32, 0.4, COURIER.box, 0.02);
      mateBox.box('trim', 0, 1.085, 0.5, 0.41, 0.02, 0.41, 0x1b1c1e, 0.006);
      game.creatorView.fine(rides.others, rides.paint, rides.plainMoped(MATE_COLORS), mateBox.build(slice.materials));
      const pm = models ? null : rides.patrolMoped();
      if (pm) fine.setMoped(pm.frame, pm.fork, pm.wheels[0], FORK_Z, (await import('../config')).BIKE_MODEL.wheelRadius, [FORK_Z - 0.12, REAR_Z], game.gameplay.police.units.length * (1 + VERSUS.rivals));
    }
    // MOBILE: nothing of these is kept twice.
    if (LIGHT) await sent(['dressing'], stowDressing);
    await sent(['gfx_casters'], (o, l) => l.put(o.children, () => GFX.larder.casters));
    await sent(['gfx_mirror_city'], (o, l) => l.put(o.children, () => GFX.wet.reach));
    await sent(['parkedRides', 'fleetFine', 'rivals', 'creators']);
    if (TOUCH) await sendShapes(game.view.renderer, game.view.scene, GFX.rations.most, () => shown(LOADING.wait));
    if (!new URLSearchParams(location.search).has('nowarm')) {
      await step(0.96);
      takeShade(game.view.scene);
      onePass(game.view.scene);
      const { compileAhead, compileSome, sendPictures, shaderQueue, shadersMade, warm, swatches } = await import('../gfx/warm');
      // Street blocks are built as they come near: a piece of each of their materials stands in for them.
      const pieces = streetMaterials ? swatches(streetMaterials, streetPlan) : null;
      if (pieces) game.view.scene.add(pieces);
      // Step 57: the shaders are all asked for first, lamps out and lit, and made side by side by the browser; drawing
      // then finds nearly all of them done, where it used to wait for one after another.
      if (warmLamps && TOUCH) {
        // MOBILE (D-055): what the title shows, and then the rest behind it, a little a frame.
        const lamps = warmLamps;
        const glass = aheadGlass;
        const { renderer, scene, camera } = game.view;
        const some = (list: THREE.Object3D[], budget: number): boolean => {
          lamps(0);
          const more = compileSome(renderer, scene, camera, list, budget);
          lamps(null);
          return more;
        };
        // (An empty sky meanwhile, as below: the first thing the glass sees is drawn once the rest is asked for.)
        glass?.wait(true);
        game.updateView(0);
        const { seen, rest } = shaderQueue(scene, camera);
        some(seen, Infinity);
        performance.mark(`load asked ${renderer.info.programs?.length} of the title's`);
        await shadersMade(renderer, GFX.warm.title);
        game.behind = () => {
          if (rest.length) return void some(rest, GFX.warm.slice);
          glass?.wait(false);
          game.behind = null;
          performance.mark(`load behind ${renderer.info.programs?.length}`);
        };
        performance.mark('load compiled');
      } else if (warmLamps) {
        const lamps = warmLamps;
        const glass = aheadGlass;
        glass?.wait(true);
        await compileAhead(game.view.renderer, game.view.scene, game.view.camera, GFX.sliceLamps.off ? ([0, 1] as const) : ([0] as const), (held) => {
          lamps(held);
          game.updateView(0);
        }, GFX.warm.most, () => glass?.compile()).catch((err) => console.warn('compile:', err));
        glass?.wait(false);
        lamps(null);
        performance.mark('load compiled');
      }
      // (MOBILE: that also puts the whole map on the card at once, which a phone has no room for. There it goes up street by street.)
      if (!TOUCH) try {
        let frame = 0;
        performance.mark('warm');
        await sendPictures(game.view.renderer, game.view.scene);
        performance.mark('load sent');
        await warm(game.view.scene, GFX.warm.frames, () => {
          // The first two frames are where the shaders are made: one with the hand-built street's lamps out, one with them
          // lit (two sets of everything: `src/slice/lit.ts`). What the glass sees is drawn without the sky's light on
          // it, which is another shader of everything again.
          warmLamps?.(frame === 0 ? 0 : 1);
          // Step 31: the sun's shadow is drawn in every one of these, wherever the game starts (away from the hand-built
          // street the pass is otherwise left to the new picture's own turn): what casts a shadow has a shader for each
          // count of lamps too. Measured: those are made only in the third frame with the lamps lit, so all but the first are.
          game.view.renderer.shadowMap.needsUpdate = true;
          game.view.render();
          // (Once, lamps out: lit, it is seen only from that one street at night, and is the whole map drawn six times.)
          if (frame === 0) warmGlass?.();
          warmLamps?.(null);
          frame++;
        }, () => game.updateView(0));
        performance.measure('warm', 'warm');
      } catch (err) {
        // Not worth failing to start over: the shaders are then made as they are needed, as before.
        console.warn('warm:', err);
      } finally {
        // Whatever happened, the lamps go back to their own rule.
        warmLamps?.(null);
      }
      // (MOBILE: both with the warming or without it. On phones these stayed in the street, and had their own pictures sent; and so
      // did one of each hat and bag, wherever it was last worn: seen beside somebody knocked off, D-058.)
      if (game.figures.cast) game.figures.cast.held = false;
      if (pieces) {
        game.view.scene.remove(pieces);
        for (const o of pieces.children) (o as THREE.Mesh).geometry.dispose();
      }
    }
    if (rations) {
      // MOBILE: the title's street goes up behind the loading screen, some of it each frame.
      if (drawn) await sendCanvases(drawn, GFX.rations.pictures, () => shown(LOADING.wait));
      stopCounting();
      for (let n = 0; n < 90; n++) {
        game.updateView(0);
        game.view.render();
        if (!rations.waiting && !larder?.waiting) break;
        await shown(LOADING.wait);
      }
    }
    performance.mark('load warmed');
    // The shops' pictures, behind the loading screen: a ride nobody has ridden yet is built for its own.
    // (MOBILE: when the shop is opened. It is four rides built whole, and three of them are never ridden in most games.)
    for (const id of game.rideParts && !TOUCH ? (Object.keys(VEHICLES) as (keyof typeof VEHICLES)[]) : []) rideShot(game.view.renderer, id, game.rideParts, game.view.scene.environment);
// (MOBILE: taken beforehand, `npm run item-pictures`: eighty shaders that nothing else uses.)
    for (const k of new Set([...ITEM_KINDS, ...MATCH_KINDS])) game.hud.itemPictures[k] = TOUCH ? `${import.meta.env.BASE_URL}assets/items/${k}.png` : itemShot(game.view.renderer, game.itemView.model(k), ITEM_SHOTS.from[k] ?? 0, ITEM_SHOTS.off[k]);
    performance.mark('load 1');
    progress(1);
    return game;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    // LOAD: whatever screen is open goes on as it is, with the game to do what it says now; and what was chosen begins.
    const { foyer } = this;
    this.actions = Object.assign(foyer.actions, this.actions);
    this.menus.onFeedback = () => this.audio.play('click', 1, 0.6);
    const chosen = foyer.close();
    this.applySettings();
    if (foyer.wiped) this.gameplay.applyVehicle();
    if (chosen?.rivals) this.rivalCount = chosen.rivals;
    if (chosen) this.startMission(chosen.id);
    this.lastTime = performance.now();
    requestAnimationFrame(this.frame);
  }

  private readonly frame = (now: number): void => {
    this.behind?.();
    if (!this.running) return;
    // A frame's own time can be earlier than the clock it was started by: never go backwards.
    const frameDt = Math.max(0, Math.min((now - this.lastTime) / 1000, SIM.maxFrameDt));
    this.lastTime = now;

    const playing = this.mode === 'playing';
    if (playing) this.handleKeys();
    else this.handleMenuInput();
    this.handleGlobalKeys();
    this.stageBrief(frameDt);
    // The fly camera borrows WASD, so the bike coasts while it is active.
    const riding = this.mode === 'playing' && this.cameraMode === 'chase' && !this.shot;
    if (this.touch) {
      const offer = this.gameplay.interaction.offer;
      this.input.waits = offer !== null && offer.blocked === undefined;
      this.input.still = Math.abs(this.bike.speed) < TOUCH_PAD.still;
      this.updateTouch(riding);
    }
    this.bikeInput = riding ? readBikeInput(this.input) : NEUTRAL_INPUT;
    this.useHeld = riding && readUse(this.input);
    this.throwPress.read(riding && readThrow(this.input), riding);
    this.vapePress.read(riding && readVape(this.input), riding);
    this.snatchPress.read(riding && (this.input.wasPressed('KeyE') || this.input.padPressed(PAD.rb)), riding);

    if (this.mode === 'paused' || this.mode === 'result' || this.shot) {
      this.stepsLastFrame = 0;
    } else if (this.bustedTimer > 0) {
      // Busted screen: the world holds still, then the player is put back at the spawn.
      this.stepsLastFrame = 0;
      this.bustedTimer -= frameDt;
      if (this.bustedTimer <= 0) this.respawnAfterBust();
    } else {
      // FB-1211-12: a snatch holds the world back for a breath.
      this.momentAge += frameDt;
      this.pace = momentScale(this.momentAge, this.moment);
      this.stepsLastFrame = this.stepper.advance(frameDt * this.pace);
      for (let i = 0; i < this.stepsLastFrame && this.bustedTimer <= 0; i++) this.simStep();
    }

    this.updateView(frameDt);
    this.handleEvents();
    this.updateHud(frameDt);
    this.updateAudio(frameDt);
    if (this.resultTimer > 0 && this.mode === 'playing') {
      this.resultTimer -= frameDt;
      if (this.resultTimer <= 0 && this.bustedTimer <= 0) this.showResult();
    }
    if (TOUCH && riding) this.view.keepUp(frameDt);
    this.view.render();
    this.debug.update(frameDt, this.debugLines);
    this.input.endFrame();
    this.clicked = false;
    requestAnimationFrame(this.frame);
  };

  /** What draws it, for the page to look after (`main.ts`). */
  get renderer(): THREE.WebGLRenderer {
    return this.view.renderer;
  }

  /** MOBILE: the thumbs, on a touch screen. */
  private touch: TouchPad | null = null;
  /** What the instructions name: a gamepad's buttons if there is one, else what is there. */
  private get device(): Device {
    return this.input.activeGamepad !== null ? 'pad' : TOUCH ? 'touch' : 'keys';
  }

  private updateTouch(riding: boolean): void {
    const { gameplay: g, bike } = this;
    const m = bike.motion;
    this.touch!.update({
      riding: riding && this.bustedTimer <= 0,
      charge: m.charge / bike.tuning.boostTank,
      boosting: m.boosting,
      boostReady: m.charge >= BOOST.minStart,
      inReach: g.target >= 0,
      stuck: this.stuckFor > STUCK.hintAfter,
      canThrow: !g.match && g.items.held.length === 0 && g.score.bag.some((p) => p.tier === 'battered'),
      vapes: g.match ? 0 : this.profile.vapes,
      watching: this.watched !== null && this.watched !== undefined,
    });
  }

  /** TUTORIAL: the street is stopped, and this is being shown. */
  private shot: Shot | null = null;
  private shotAge = 0;
  /** The mouse went down since the last frame. */
  private clicked = false;
  /** How far the rider can go in a demonstration before there is something in the way (m). */
  private shotRoom = 0;

  /** TUTORIAL: each part is shown and explained with everything stopped, until the player says so. */
  private stageBrief(frameDt: number): void {
    const { input } = this;
    const g = this.gameplay;
    const r = g.mission.tutorial;
    const part = r && partOf(r);
    // Not in mid-air, nor under a roof; and something to be shown is waited for, a while.
    const on = r !== null && part !== null && r.brief && r.rest <= 0 && this.bustedTimer <= 0 && this.mode !== 'result'
      && (this.shot?.part === part || (this.mode === 'playing' && this.cameraMode === 'chase' && !g.passage && !this.bike.curr.air && r.waited > TUTORIAL.wait[0] && (showable(part!, g, this.bike.curr) || r.waited > TUTORIAL.wait[1])));
    if (!on) {
      if (this.shot) this.endBrief();
      return;
    }
    if (this.shot?.part !== part) {
      this.shot = shotOf(part!, g, this.bike.curr);
      this.chaseCam.near = TUTORIAL.shot.near[part!]!;
      this.turnToRoom(this.shot);
      this.shotAge = 0;
      this.shotRoom = this.roomAhead(TUTORIAL.shot.demo.fast * TUTORIAL.shot.demo.time);
      this.snapView = true;
    }
    if (this.mode !== 'playing') return;
    this.shotAge += frameDt;
    const { device } = this;
    this.hud.brief(briefCard(r, device), device === 'pad' ? 'A' : device === 'touch' ? 'Tap' : 'Enter');
    const go = input.wasPressed('Enter') || input.wasPressed('Space') || input.padPressed(PAD.a) || this.clicked;
    if (!go || this.shotAge < TUTORIAL.hold) return;
    begin(r);
    this.endBrief();
  }

  /** From another side, if a wall is in the way of this one. */
  private turnToRoom(shot: Shot): void {
    const room = (turn: number): number => Math.min(this.chaseCam.space(shot.x, 0, shot.z, shot.from + turn), this.chaseCam.space(shot.x, 0, shot.z, shot.to + turn));
    let best = 0;
    // The rider from the other side before anything else: a wheel in the air is seen from there.
    for (const turn of [...(shot.rider ? [Math.PI] : []), 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, Math.PI]) if (room(best) < 0.9 && room(turn) > room(best)) best = turn;
    shot.from += best;
    shot.to += best;
  }

  private endBrief(): void {
    this.shot = null;
    this.chaseCam.near = 1;
    this.hud.brief(null, '');
    this.snapView = true;
    this.holdStunts();
    this.stepper.reset();
  }

  /** The button that closed something is not a hop. */
  private holdStunts(): void {
    this.bike.motion.stunt.was = true;
    this.bike.motion.stunt.armed = false;
  }

  /** How far it is clear straight ahead of the rider, `most` at the most. */
  private roomAhead(most: number): number {
    const c = this.bike.curr;
    const [fx, fz] = [Math.sin(c.heading), -Math.cos(c.heading)];
    let room = most;
    while (room > 0 && !this.lineOfSight(c.x, c.z, c.x + fx * room, c.z + fz * room)) room = Math.max(0, room - 2);
    for (const list of [this.gameplay.peds.peds, this.gameplay.traffic.cars, this.gameplay.police.units]) for (const o of list) {
      if (!o.active) continue;
      const along = (o.x - c.x) * fx + (o.z - c.z) * fz;
      const aside = Math.abs((o.z - c.z) * fx - (o.x - c.x) * fz);
      if (along > 0 && aside < 1.6) room = Math.min(room, Math.max(0, along - 3));
    }
    return room;
  }

  /** Debug toggles that work in every mode. */
  private handleGlobalKeys(): void {
    const { input } = this;
    if (input.wasPressed('F3') || input.wasPressed('Backquote')) this.debug.toggle();
    if (input.wasPressed('F8')) {
      cycleResolution();
      this.settings.resolution = renderSettings.resolution;
      this.applySettings();
    }
    if (input.wasPressed('F9')) {
      this.settings.grain = !this.settings.grain;
      this.applySettings();
    }
    // GFX-CIRCUS: old picture against new, on the spot.
    if (input.wasPressed('F10')) {
      gfxState.on = !gfxState.on;
      this.hud.flash(gfxState.on ? '화면: 새것.' : '화면: 이전과 같음.');
    }
  }

  /** Menus: arrows / WASD / d-pad / stick to move, Enter / Space / A to pick, Esc / B to go back. */
  private handleMenuInput(): void {
    this.menuKeys.read(this.input, this.menus, this.mode === 'paused');
  }

  private handleKeys(): void {
    const { input } = this;
    if (input.wasPressed('Escape') || input.wasPressed('KeyP') || input.padPressed(PAD.start)) {
      if (this.bustedTimer <= 0) this.pause();
      return;
    }
    if (this.shot) return;
    if (input.wasPressed('KeyN')) {
      this.settings.timeMode = TIME_MODES[(TIME_MODES.indexOf(this.settings.timeMode) + 1) % TIME_MODES.length]!;
      this.applySettings();
      this.hud.flash(`시간대: ${TIME_LABEL[this.settings.timeMode] ?? this.settings.timeMode}`);
    }
    if (input.wasPressed('F4')) this.toggleFlyCam();
    if (input.wasPressed('F6')) this.mapDebug.toggleColliders();
    if (input.wasPressed('F7')) this.mapDebug.toggleNav();
    // LOOK pass: toggle and live tuning.
    if (input.wasPressed('F9')) cycleResolution();
    if (input.wasPressed('BracketLeft')) adjustFog(-1);
    if (input.wasPressed('BracketRight')) adjustFog(1);
    if (this.watched && (input.wasPressed('Enter') || input.padPressed(PAD.a))) this.match.stop();
    if (input.wasPressed('KeyR') || input.padPressed(PAD.back)) {
      if (!this.match.on) {
        this.toSpawn();
        this.snapView = true;
      } else if (!this.watched) {
        // No going back to the start in a match: only to the road, if stuck.
        const me = this.match.entrants[0]!;
        if (this.match.rescue(me, this.stuckFor > VERSUS.rescue.stuck)) this.snapView = true;
        else this.hud.flash('먼저, 패트롤과 다른 사람들에게서 떨어진 곳에 서세요', 'info', 1.6);
      }
    }
    if (this.cameraMode === 'fly' && input.wasPressed('KeyO')) this.flyCam.overview();
    if (input.wasPressed('KeyH')) {
      this.pedView.highlight = !this.pedView.highlight;
      this.policeView.showLos = this.pedView.highlight;
    }

    const spawns = this.city.nav.spawns;
    for (let i = 0; i < spawns.length && i < 9; i++) {
      if (!input.wasPressed(`Digit${i + 1}`)) continue;
      const s = spawns[i]!;
      if (this.cameraMode === 'fly') {
        this.flyCam.setPose(s.x, FLY_CAM.spawnEyeHeight, s.z, s.heading, 0);
      } else if (this.gameplay.mission.id === 'free') {
        // Ride from there, and come back there on reset.
        this.bike.setSpawn(s);
        this.toSpawn();
        this.snapView = true;
      }
    }
  }

  private toggleFlyCam(): void {
    const cam = this.view.camera;
    if (this.cameraMode === 'chase') {
      // Start the fly camera exactly where the chase camera was.
      const dir = cam.getWorldDirection(new THREE.Vector3());
      cam.fov = RENDER.fovDeg;
      cam.updateProjectionMatrix();
      this.flyCam.setPose(cam.position.x, cam.position.y, cam.position.z, Math.atan2(dir.x, -dir.z), Math.asin(dir.y));
      this.cameraMode = 'fly';
    } else {
      this.cameraMode = 'chase';
      this.snapView = true;
    }
  }

  /** One fixed sim tick. No rendering, no wall-clock time in here. */
  private simStep(): void {
    const { match, gameplay } = this;
    if (match.on) {
      if (gameplay.out === null) this.bike.step(this.bikeInput, this.stepper.stepDt);
      if (this.bike.teleported) this.snapView = true;
      match.step(this.stepper.stepDt, { snatch: this.snatchPress.take(), use: this.useHeld, vape: this.vapePress.take(), throw: this.throwPress.take() });
      this.stuckFor = Math.abs(this.bike.speed) < STUCK.speed && this.bikeInput.throttle > 0.5 ? this.stuckFor + this.stepper.stepDt : Math.max(0, this.stuckFor - this.stepper.stepDt);
    } else {
      this.bike.step(this.bikeInput, this.stepper.stepDt);
      if (this.bike.teleported) this.snapView = true;
      gameplay.step(this.stepper.stepDt, this.snatchPress.take(), this.useHeld, this.vapePress.take(), this.throwPress.take());
    }
    if (this.bike.edgeHit > 0) this.barriers.hit(this.bike.curr.x, this.bike.curr.z, this.bike.edgeHit);
    if (this.bike.lastImpact > BIKE.impactSpeed) this.lastImpact = this.bike.lastImpact;
    if (gameplay.out === null) this.hear(this.stepper.stepDt);
    this.physics.step();
    tickClock(this.clock, this.stepper.stepDt);
    this.simTicks++;
  }

  /** When the player last knocked somebody off (ms). */
  private ramSaid = -1e9;

  /** How long the player has been going nowhere in a match (s). */
  private stuckFor = 0;

  /** What was just ridden into. */
  private hear(dt: number): void {
    const { bike, impacts } = this;
    const p = this.impactProbe;
    p.x = bike.curr.x;
    p.y = bike.curr.y;
    p.z = bike.curr.z;
    p.speed = Math.hypot(bike.motion.vx, bike.motion.vz);
    p.lost = bike.lastImpact;
    p.edge = bike.edgeHit;
    p.air = bike.motion.stunt.air;
    const e = this.gameplay.ground.edge;
    p.shops = e >= 0 && SHOP_STREETS.has(this.city.nav.roads.edges[e]!.name);
    impacts.shut = isShut(this.clock.hours);
    impacts.step(dt, p);
    if (impacts.keep < 1) {
      bike.motion.vx *= impacts.keep;
      bike.motion.vz *= impacts.keep;
    }
    this.sendImpacts();
  }

  private sendImpacts(): void {
    for (const i of this.impacts.out) this.gameplay.emit({ type: 'impact', ...i, x: this.bike.curr.x, z: this.bike.curr.z });
    this.impacts.out.length = 0;
    if (this.impacts.flourish) this.gameplay.emit({ type: 'flourish', crashes: this.impacts.flourish });
    this.impacts.flourish = null;
  }

  private updateView(frameDt: number): void {
    if (this.watched) this.watch();
    const s = this.followed.bike.sample(this.stepper.alpha, this.sampled);
    const { shot } = this;
    if (shot?.rider) demonstrate(shot.part, this.shotAge, s, this.shotRoom);
    // Stopped is stopped: nobody walks on the spot.
    const stirs = shot ? 0 : frameDt;
    this.bikeView.setVehicle(this.gameplay.vehicleId);
    const outfit = this.followed.rules.items.vest > 0 ? VERSUS.items.vest.color : outfitColour(this.profile);
    if (outfit !== this.shownOutfit) {
      this.shownOutfit = outfit;
      this.bikeView.setOutfit(outfit);
    }
    this.bikeView.setTint(this.gameplay.mark > 0 ? CREATORS.mark.tint : 0xffffff, this.gameplay.mark > 0 ? CREATORS.mark.tint : this.gameplay.disguise > 0 ? this.gameplay.disguiseTint : 0xffffff);
    const { rules } = this.followed;
    if (this.struck.of === rules && this.struck.count !== rules.struck.count) knocked(this.bikeView, rules.struck, s, this.lineOfSight);
    this.struck.of = rules;
    this.struck.count = rules.struck.count;
    this.bikeView.update(s, frameDt * this.pace, this.snapView);

    if (this.rider) this.rider.visible = this.bikeView.root.visible;
    if (this.cameraMode === 'chase') {
      const t = this.chaseTarget;
      const m = this.followed.bike.motion;
      t.x = s.x;
      t.y = this.bikeView.cameraY + (s.air ?? 0) * STUNTS.look.camera;
      t.z = s.z;
      t.heading = s.heading;
      t.steer = s.steer;
      t.vx = m.vx;
      t.vz = m.vz;
      t.speed = this.followed.bike.speed;
      if (this.mode === 'title') {
        // Slow turntable behind the menu.
        this.titleOrbit += frameDt * 0.12;
        t.heading = s.heading + this.titleOrbit;
        t.steer = 0;
      }
      if (shot) {
        if (!shot.rider) {
          t.x = shot.x;
          t.y = 0;
          t.z = shot.z;
        }
        t.heading = shotYaw(shot, this.shotAge);
        t.steer = t.vx = t.vz = t.speed = 0;
        this.chaseCam.yaw = t.heading;
      }
      if (this.snapView) this.chaseCam.snap(t);
      else this.chaseCam.update(t, frameDt);
      if (shot) this.view.camera.rotateX(-TUTORIAL.shot.tilt);
      const eye = this.view.camera.position;
      this.bikeView.root.visible = shot && !shot.rider ? Math.hypot(eye.x - s.x, eye.z - s.z) > CHASE_CAM.hideBikeDistance : this.chaseCam.distance >= CHASE_CAM.hideBikeDistance && this.gameplay.out === null;
    } else {
      this.flyCam.update(frameDt);
      this.bikeView.root.visible = this.gameplay.out === null;
    }
    this.updateAtmosphere(s, frameDt);
    this.mapDebug.update();
    this.lookedFor += frameDt;
    this.figures.begin();
    this.fleet.begin(this.view.camera, frameDt);
    this.shadows.begin();
    this.coronas.begin();
    if (this.bikeView.root.visible) this.shadows.add(s.x, this.bikeView.y, s.z, s.heading, EFFECTS.shadow.moped * 0.62, EFFECTS.shadow.moped * 1.5);
    this.pedView.update(this.gameplay.peds.peds, this.stepper.alpha, s.x, this.bikeView.y, s.z, this.view.camera, this.gameplay.target, stirs);
    this.policeView.update(this.patrol, this.stepper.alpha, stirs, s.x, this.bikeView.y, s.z);
    this.rivalsView.update(this.match.entrants, this.stepper.alpha, stirs * this.pace, this.shadows, this.view.camera.position);
    this.creatorView.update(this.gameplay.creators, this.stepper.alpha, stirs, s.x, s.z, this.gameplay.courier);
    // Traffic before the figures close: drivers are figures too.
    this.trafficView.update(this.gameplay.traffic.cars, this.stepper.alpha);
    if (this.figures.cast?.on) for (const l of this.life) l.draw(frameDt);
    this.signalView.update(this.coronas, this.view.camera.position.x, this.view.camera.position.z);
    this.figures.end();
    this.puffs.update(frameDt);
    this.steam.update(this.view.camera.position.x, this.view.camera.position.z, frameDt);
    if (this.throwView.update(frameDt)) this.audio.play('smash');
    this.pickupView.update(this.gameplay.pickups, frameDt, s.x, s.z);
    const ground = (x: number, z: number): number => this.bike.groundAt(x, z, this.bikeView.y) ?? this.bikeView.y;
    this.looseView.update(this.gameplay.loose, frameDt, ground);
    this.itemView.update(this.allItems(), frameDt, s.x, this.bikeView.y, s.z, s.heading, ground);
    this.heliView.update(this.gameplay.heli, this.stepper.alpha, frameDt, this.atmosphere.night);
    this.barriers.update(frameDt);
    this.fleet.end();
    const fx = Math.sin(s.heading);
    const fz = -Math.cos(s.heading);
    this.bikeView.lamps(s, this.trailHeads[0]!, this.trailHeads[1]!);
    const braking = riderBrakes(this.bikeInput, forwardSpeed(this.bike.motion));
    this.bikeView.setBrake(braking);
    if (this.bikeView.root.visible) {
      const [tail, head] = this.trailHeads as [{ x: number; y: number; z: number }, { x: number; y: number; z: number }];
      this.coronas.tail(tail.x, tail.y, tail.z, -fx, -fz, braking, this.bikeView.lampGlow);
      this.coronas.rider(head, this.bikeView.y, s.heading, this.bikeView.lampGlow);
    }
    this.splash(s, frameDt);
    this.skid(s, frameDt);
    this.scatter(s, frameDt);
    motion.tell(frameDt, s.x, s.y, s.z);
    const k = this.stepper.alpha;
    for (const c of this.gameplay.traffic.cars) if (c.active) motion.passes(c.px + (c.x - c.px) * k, c.pz + (c.z - c.pz) * k, c.heading, c.speed, TRAFFIC_MODEL.kinds[c.kind].length, TRAFFIC_MODEL.kinds[c.kind].width);
    for (const u of this.patrol) if (u.active && (u.kind === 'car' || u.kind === 'moped')) motion.passes(u.px + (u.x - u.px) * k, u.pz + (u.z - u.pz) * k, u.heading, u.speed, u.kind === 'car' ? TRAFFIC_MODEL.kinds.car.length : 1.9, u.kind === 'car' ? TRAFFIC_MODEL.kinds.car.width : 0.9);
    this.trails.update(frameDt, this.trailHeads, this.atmosphere.night);
    this.shadows.end();
    this.coronas.end();
    this.snapView = false;
  }

  /** What everybody riding has put about. */
  private allItems(): ItemsShown {
    const { items, riders } = this.gameplay;
    const k = this.stepper.alpha;
    const at = (o: { x: number; z: number; px: number; pz: number }): { x: number; z: number; heading: number } => ({ x: o.px + (o.x - o.px) * k, z: o.pz + (o.z - o.pz) * k, heading: Math.atan2(o.x - o.px, -(o.z - o.pz)) });
    return { balls: riders.flatMap((r) => r.items.balls.map(at)), birds: riders.flatMap((r) => (r.items.bird ? [{ ...at(r.items.bird), full: r.items.bird.phones.length > 0 }] : [])), vests: riders.filter((r) => r.items.vest > 0 && r.out === null).map((r) => r.ride.curr), spots: items.spots, skins: riders.flatMap((r) => r.items.skins), line: riders.find((r) => r.items.line)?.items.line ?? null, flock: riders.find((r) => r.items.flock)?.items.flock ?? null };
  }

  /** Step 185: what the rider's wheels leave when they slide, and what hangs over it: less on standing water, which takes no mark. */
  private skid(s: BikeSnapshot, frameDt: number): void {
    const m = this.bike.motion;
    this.skids.begin(frameDt);
    this.flung.begin(frameDt);
    const speed = Math.hypot(m.vx, m.vz);
    const slides = m.sliding && speed > SKID.slip[0];
    if (this.bike.grounded && !s.air && this.bikeView.root.visible && speed > FLUNG.turf.from) {
      const [from, full] = SKID.slip;
      const [fx, fz] = [Math.sin(s.heading), -Math.cos(s.heading)];
      const much = slides ? Math.min(1, Math.max(0.25, (Math.abs(lateralSpeed(m)) - from) / (full - from))) : 0;
      for (const [key, along, share] of [[0, -0.55, 1], [1, 0.6, SKID.front]] as const) {
        const [x, z] = [s.x + fx * along, s.z + fz * along];
        // Step 196: on a lawn or in a flower bed it presses a track, and the back wheel throws some of it up.
        const soft = this.grass?.lawns.under(x, z) ?? null;
        if (soft === null && !slides) continue;
        const y = this.bike.groundAt(x, z, s.y) ?? s.y;
        if (soft !== null) {
          this.skids.wheel(key, x, y, z, Math.max(FLUNG.turf.mark, much * share));
          if (key === 0) this.flung.turf(x, y, z, m.vx / speed, m.vz / speed, speed, much, frameDt, soft > 0 && soft <= this.beds ? FLUNG.turf.bed : FLUNG.turf.lawn);
          continue;
        }
        const dry = 1 - 0.8 * lookUniforms.uMirrorOn.value * puddleAt(x, z, 1);
        this.skids.wheel(key, x, y, z, much * share * dry);
        if (key === 0) this.skidSmoke.jet(x, y + 0.08, z, -m.vx / speed, -m.vz / speed, frameDt * much);
      }
    }
    // Step 212: a car standing on its brakes: all four wheels, smoke off the back ones.
    const k = this.stepper.alpha;
    /** Wheels at these places on a vehicle, so far on and so far to its right, all sliding; the last `smoky` of them smoke. */
    const slide = (key: number, u: { px: number; pz: number; x: number; z: number; heading: number }, wheels: readonly (readonly [number, number])[], wide: number, smoky: number): void => {
      const [fx, fz] = [Math.sin(u.heading), -Math.cos(u.heading)];
      const [cx, cz] = [u.px + (u.x - u.px) * k, u.pz + (u.z - u.pz) * k];
      wheels.forEach(([along, across], w) => {
        const [x, z] = [cx + fx * along - fz * across, cz + fz * along + fx * across];
        this.skids.wheel(key + w, x, 0, z, 1 - 0.8 * lookUniforms.uMirrorOn.value * puddleAt(x, z, 1), wide);
        if (w >= wheels.length - smoky) this.skidSmoke.jet(x, 0.1, z, -fx, -fz, frameDt * 0.7);
      });
    };
    this.gameplay.traffic.cars.forEach((c, i) => {
      if (c.active && c.slides) slide(10 + i * 4, c, FOUR_WHEELS[c.kind], SKID.car, 2);
    });
    // Step 232: and the Patrol, round its corners.
    this.patrol.forEach((u, i) => {
      if (u.active && u.slides) slide(1000 + i * 4, u, u.kind === 'car' ? FOUR_WHEELS.car : TWO_WHEELS, u.kind === 'car' ? SKID.car : SKID.wide, u.kind === 'car' ? 2 : 1);
    });
    this.skids.end();
    if (this.impacts.scraping) {
      const [fx, fz] = [Math.sin(s.heading), -Math.cos(s.heading)];
      const at = [s.x + fx * 0.7, s.y + 0.7, s.z + fz * 0.7] as const;
      this.flung.scrape(...at, fx, fz, s.y, frameDt);
      this.skidSmoke.jet(...at, -fx, -fz, (frameDt * FLUNG.scrape.dust) / SKID_SMOKE.jet[1]);
    }
    this.flung.end();
    this.skidSmoke.update(frameDt);
    const f = this.sparkle;
    if (f.left > 0) {
      f.left -= frameDt;
      const k = Math.max(0, f.left / FLUNG.flash.time) * FLUNG.flash.level * (0.25 + 0.75 * this.atmosphere.night);
      beacons.add(f.x, f.y, f.z, ...FLUNG.spark.color, k);
    }
  }

  /** Step 188: leaves and paper on the ground, lifted by the rider, the traffic and the Patrol. */
  private scatter(s: BikeSnapshot, frameDt: number): void {
    const { litter } = this;
    const { motion } = this.bike;
    const W = LITTER.stir.wide;
    litter.begin(frameDt, s.x, s.z);
    if (this.bikeView.root.visible) litter.stir(s.x, s.z, motion.vx, motion.vz, W[0]);
    for (const c of this.gameplay.traffic.cars) {
      if (c.active) litter.stir(c.x, c.z, Math.sin(c.heading) * c.speed, -Math.cos(c.heading) * c.speed, W[1]);
    }
    for (const u of this.patrol) {
      if (u.active) litter.stir(u.x, u.z, Math.sin(u.heading) * u.speed, -Math.cos(u.heading) * u.speed, u.kind === 'car' ? W[1] : W[0]);
    }
    litter.end();
  }

  /** Step 186: pieces of what the bike has just run into, from its front wheel. */
  private fling(surface: SurfaceKind, heavy: boolean): void {
    const J = CHASE_CAM.jolt;
    this.chaseCam.jolt.hit(surface === 'kerb' ? J.kerb : heavy ? J.hard : J.light);
    const c = this.bike.curr;
    const [fx, fz] = [Math.sin(c.heading), -Math.cos(c.heading)];
    const [x, y, z] = [c.x + fx * 0.95, c.y + 0.65, c.z + fz * 0.95];
    const { dust, sparks } = this.flung.hit(surface, heavy, x, y, z, fx, fz, c.y);
    if (dust) this.puffs.burst(x, y, z, dust);
    if (sparks) Object.assign(this.sparkle, { x, y: y + 0.4, z, left: FLUNG.flash.time });
  }

  /** D-058: this rider and somebody at `at` have hit each other: everything stops for an instant, and it is seen, heard and felt between them. */
  private blow(how: RamKind, at: { x: number; z: number }): void {
    const I = BLOW[how];
    this.moment = I;
    this.momentAge = 0;
    this.chaseCam.blow(I.shock, I.kick);
    const c = this.bike.curr;
    const [dx, dz] = [at.x - c.x, at.z - c.z];
    const d = Math.hypot(dx, dz);
    const [fx, fz] = d > 0.05 ? [dx / d, dz / d] : [Math.sin(c.heading), -Math.cos(c.heading)];
    const [x, y, z] = [c.x + dx / 2, c.y + 0.75 + (c.air ?? 0) * 0.5, c.z + dz / 2];
    const { dust } = this.flung.hit('rider', how !== 'side', x, y, z, fx, fz, c.y);
    this.puffs.burst(x, c.y + 0.35, z, dust + 1);
    Object.assign(this.sparkle, { x, y, z, left: FLUNG.flash.time });
    // Metal, somebody, and something low under both.
    this.audio.impact({ surface: 'police', intensity: 'heavy', speed: 9 }, I.level);
    this.audio.vary('hit_person', I.level);
    if (how !== 'side') this.audio.play('hit', 0.55, I.level);
    // (Not on an iPhone: Safari has no such thing.)
    if (TOUCH && 'vibrate' in navigator) navigator.vibrate(Math.round((I.hold + I.ease) * 400));
  }

  /** Water off every wheel near by: the rider's, the traffic's, the Patrol's. */
  private splash(s: BikeSnapshot, frameDt: number): void {
    const { spray } = this;
    const cam = this.view.camera.position;
    spray.begin(frameDt, lookUniforms.uMirrorOn.value, cam.x, cam.z);
    const pair = (x: number, y: number, z: number, heading: number, speed: number, back: number, half: number, heavy = 1): void => {
      const [fx, fz] = [Math.sin(heading), -Math.cos(heading)];
      for (const side of half ? [-half, half] : [0]) spray.wheel(x - fx * back - fz * side, y, z - fz * back + fx * side, heading, speed, 1, heavy);
    };
    if (this.bikeView.root.visible && !s.air && (this.grass?.lawns.under(s.x, s.z) ?? null) === null) pair(s.x, this.bikeView.y, s.z, s.heading, Math.abs(forwardSpeed(this.bike.motion)), 0.55, 0);
    const { wakes } = this;
    const wet = lookUniforms.uMirrorOn.value;
    const near = GFX.wet.ring.reach ** 2;
    wakes.begin(frameDt);
    if (!s.air) wakes.rider(s.x, s.z, Math.abs(forwardSpeed(this.bike.motion)), wet * puddleAt(s.x, s.z, 1));
    /** `road`: 1 for wheels; feet count only where water stands on a pavement too. */
    const wake = (key: number, x: number, z: number, speed: number, road: number, strong: number): void => {
      if ((x - s.x) ** 2 + (z - s.z) ** 2 < near) wakes.other(key, x, z, speed, wet * puddleAt(x, z, road), strong);
    };
    const k = this.stepper.alpha;
    let key = 0;
    for (const p of this.gameplay.peds.peds) {
      key++;
      if (p.active && p.down === 0) wake(key, p.x, p.z, p.speed, 0, GFX.wet.ring.foot);
    }
    for (const c of this.gameplay.traffic.cars) {
      key++;
      if (!c.active) continue;
      const size = TRAFFIC_MODEL.kinds[c.kind];
      wake(key, c.x - Math.sin(c.heading) * size.length * 0.4, c.z + Math.cos(c.heading) * size.length * 0.4, c.speed, 1, 1);
      pair(c.px + (c.x - c.px) * k, 0, c.pz + (c.z - c.pz) * k, c.heading, c.speed, size.length * 0.44, size.width * 0.42, GFX.spray.heavy);
    }
    for (const u of this.patrol) {
      key++;
      if (!u.active || (u.kind !== 'car' && u.kind !== 'moped')) continue;
      wake(key, u.x, u.z, u.speed, 1, 1);
      pair(u.px + (u.x - u.px) * k, u.y, u.pz + (u.z - u.pz) * k, u.heading, u.speed, u.kind === 'car' ? 1.9 : 0.6, u.kind === 'car' ? 0.75 : 0, u.kind === 'car' ? GFX.spray.heavy : 1);
    }
    spray.end();
    wakes.end();
  }

  /** Sky, light, landmarks and chunk culling, all from the camera and the clock. */
  private updateAtmosphere(s: BikeSnapshot, frameDt: number): void {
    const cam = this.view.camera.position;
    // GFX-CIRCUS: the new picture applies by distance from Oxford Circus.
    const weight = this.gfx ? gfxWeight(cam.x, cam.z) : 0;
    advanceBlink(frameDt);
    this.atmosphere.update(this.clock.hours, weight);
    if (this.slice) this.slice.boost = 1 - this.atmosphere.hour.mix;
    this.slice?.update(this.clock.hours, this.atmosphere.night);
    this.gfx?.update(weight, this.atmosphere.hour);
    this.sky.update(cam, frameDt);
    if (this.grass) {
      const [wx, wz, half] = [Math.sin(s.heading), -Math.cos(s.heading), GFX.grass.wheels];
      this.grass.update(cam, performance.now() / 1000, s.air ? null : [s.x - wx * half, s.z - wz * half, s.x + wx * half, s.z + wz * half], weight > 0);
    }
    this.landmarks.update(cam);
    this.view.cullChunks(this.city.root);
    this.view.cullChunks(this.dressing.root);
    this.view.cullChunks(this.barriers.root);
    this.larder?.tick(cam);
    const H = DAYNIGHT.headlight;
    const fx = Math.sin(s.heading);
    const fz = -Math.cos(s.heading);
    this.headlight.intensity = H.intensity * this.atmosphere.night;
    this.headlight.position.set(s.x + fx * H.ahead, this.bikeView.y + H.height, s.z + fz * H.ahead);
    this.headlight.target.position.set(s.x + fx * 14, this.bikeView.y + H.aim, s.z + fz * 14);
  }

  private respawnAfterBust(): void {
    this.bustedTimer = 0;
    if (this.bustedEl) this.bustedEl.hidden = true;
    this.stepper.reset();
    if (this.gameplay.mission.status !== 'active') {
      this.showResult();
      return;
    }
    if (this.match.on) {
      this.watch();
      return;
    }
    this.toSpawn();
    this.snapView = true;
  }

  /** Back to the start, and whoever is about there with it. */
  private toSpawn(): void {
    const { x, z } = this.bike.curr;
    this.bike.reset();
    this.gameplay.arrive(Math.hypot(this.bike.curr.x - x, this.bike.curr.z - z));
  }

  // --- game flow -------------------------------------------------------------------------------

  private showTitle(): void {
    this.atTitle();
    this.menus.show(titleScreen(this.actions));
  }

  private atTitle(): void {
    this.audio.cut('m_title');
    this.saveBest();
    this.mode = 'title';
    this.resultTimer = 0;
    this.bustedTimer = 0;
    if (this.bustedEl) this.bustedEl.hidden = true;
    this.cameraMode = 'chase';
    this.endMatch();
    this.gameplay.beginMission('free');
    this.placeAtSpawn(0);
    this.hud.setVisible(false);
    document.exitPointerLock?.();
  }

  private startMission(id: MissionId): void {
    this.audio.cut('m_cruise');
    this.saveBest();
    this.endMatch();
    this.gameplay.beginMission(id);
    // FB-1211-14: the programme starts at the time the running order gave it.
    if (this.clock.mode === 'cycle') this.clock.hours = missionDef(id).hour;
    this.placeAtSpawn(missionDef(id).spawn, id);
    if (id === 'versus') {
      const area = AREAS[this.areaNext++ % AREAS.length]!;
      this.match.start(this.rivalCount, area);
      this.barriers.round(area);
      this.minimap.round(this.match.streets, area.panels);
      this.patrol = this.match.entrants.flatMap((e) => e.rules.police.units);
    }
    this.mode = 'playing';
    this.resultTimer = 0;
    this.bustedTimer = 0;
    if (this.bustedEl) this.bustedEl.hidden = true;
    this.cameraMode = 'chase';
    this.stepper.reset();
    this.menus.hide();
    this.hud.setVisible(true);
    // The street they are on now, not the one the last programme ended in.
    this.streetWait = 0;
    this.broadcast.open(this.scene());
    if (id !== 'tutorial') this.hud.opening('국가적 휴대폰 징발 사건', `${missionDef(id).title}, ${this.match.area?.name ?? STAGE.short}에서 생중계`);
    this.lessons.reset();
    this.lessonClock = 0;
    this.runStats = newRunStats();
  }
  private endMatch(): void {
    this.match.end();
    this.barriers.round(null);
    this.minimap.round(null);
    this.watched = null;
    this.patrol = this.gameplay.police.units;
  }

  /** Whoever is on camera: the player, or in a match they are out of, one of the others. */
  private get followed(): { bike: Bike; rules: Gameplay } {
    return this.watched ?? { bike: this.bike, rules: this.gameplay };
  }

  /** VERSUS: the player is out. Whoever leads among those still riding is shown, and the next one if that one goes too. */
  private watch(): void {
    const riding = this.match.riding.filter((e) => e.rules !== this.gameplay);
    if (this.watched && riding.includes(this.watched)) return;
    this.watched = riding.sort((a, b) => b.rules.score.phonesHeld - a.rules.score.phonesHeld)[0] ?? null;
    this.snapView = true;
  }

  /** VERSUS: what one of the others has just done. */
  private heardOf(e: Entrant, ev: GameEvent): void {
    if (ev.type === 'snatch' && !ev.also) this.rivalsView.of(e)?.grab(ev.x, ev.z, PED_MODEL.tierColors[ev.tier]);
    else if (ev.type === 'busted') {
      this.hud.flash(`${e.name} 탈락, 휴대폰 ${ev.lostPhones}대 소지`, 'good', 2);
      this.audio.play('wanted', 0.8, 0.6);
    } else if (ev.type === 'item_used' && ev.kind === 'horn') this.blast(ev, Math.max(0, 1 - Math.hypot(ev.x - this.bike.curr.x, ev.z - this.bike.curr.z) / 60));
    else if (ev.type === 'item_used' && ev.kind === 'bird' && e.rules.items.bird?.to === 0) this.hud.flash(`${e.name}가 비둘기를 보내 가방을 노립니다`, 'bad', 2);
  }

  /** VERSUS (D-045): the air horn, seen as well as heard. */
  private blast(at: { x: number; z: number }, volume: number): void {
    this.itemView.blast(at.x, at.z);
    if (volume > 0) for (const rate of [1, 1.26]) this.audio.play('air_horn', rate, volume);
  }

  /** What this ride has amounted to so far (FB-1211-11). */
  private runStats = newRunStats();

  private placeAtSpawn(index: number, mission: MissionId = 'free'): void {
    const named = mission === 'versus' ? undefined : STAGE.starts[mission];
    const spawn = (named && startOn(this.city.nav, named)) ?? spawnOf(this.city.nav, STAGE.spawns[index] ?? STAGE.spawns[0])!;
    this.bike.setSpawn(spawn);
    this.bike.placeAt(spawn);
    this.snapView = true;
  }

  private pause(): void {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.audio.sting('stg_pause');
    document.exitPointerLock?.();
    this.menus.show(pauseScreen(this.actions, missionDef(this.gameplay.mission.id), this.gameplay.mission));
  }

  /** A counter: the world stops while the menu is up. */
  private openShop(id: number): void {
    const venue = this.city.nav.venues.find((v) => v.id === id);
    if (!venue || this.mode !== 'playing') return;
    let rideBefore = this.profile.vehicle;
    let ownedBefore = this.profile.owned.length;
    const ctx: ShopContext = {
      venue,
      profile: this.profile,
      game: this.gameplay,
      leave: () => this.resume(),
      picture: (rid) => rideShot(this.view.renderer, rid, this.rideParts, this.view.scene.environment),
      changed: (screen, note) => {
        saveProfile(this.profile);
        if (this.profile.vehicle !== rideBefore) {
          rideBefore = this.profile.vehicle;
          if (this.profile.owned.length > ownedBefore) {
            this.broadcast.remark('bought', this.scene());
            this.audio.sting(`stg_ride_${this.profile.vehicle}`);
          }
          ownedBefore = this.profile.owned.length;
          if (this.gameplay.wanted.stars > 0) this.gameplay.newDescription('bike');
        }
        this.gameplay.applyVehicle();
        if (note.startsWith(POOR)) this.audio.sting('stg_poor');
        else this.audio.play('bank', 0.8, 0.6);
        this.menus.show(screen(note), this.menus.index);
      },
    };
    const screen = shopScreen(ctx);
    if (!screen) return;
    this.mode = 'paused';
    document.exitPointerLock?.();
    this.audio.sting('stg_shop', 0.8);
    this.menus.show(screen, shopStart(ctx));
  }

  private resume(): void {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    this.holdStunts();
    this.stepper.reset();
    this.lastTime = performance.now();
    this.menus.hide();
  }

  private showResult(): void {
    const { mission, score } = this.gameplay;
    if (this.match.result) {
      this.mode = 'result';
      this.resultTimer = 0;
      document.exitPointerLock?.();
      this.hud.setVisible(false);
      saveProfile(this.profile);
      this.menus.show(matchScreen(this.actions, this.match.result));
      return;
    }
    // Only a win counts towards a mission's record.
    const newBest = mission.status === 'won' && !mission.tutorial && recordBest(mission.id, score.score, mission.time);
    this.mode = 'result';
    this.resultTimer = 0;
    document.exitPointerLock?.();
    this.hud.setVisible(false);
    this.menus.show(resultScreen(this.actions, missionDef(mission.id), mission, score.score, newBest, this.runStats) as MenuScreen);
  }

  /** Free roam has no end, so its high score is saved whenever the session is left. */
  private saveBest(): void {
    const { mission, score } = this.gameplay;
    if (mission.id === 'free' && score.score > 0) recordBest('free', score.score);
  }

  private applySettings(): void {
    renderSettings.resolution = this.settings.resolution;
    renderSettings.grain = this.settings.grain;
    motion.on = this.settings.motionBlur;
    if (this.clock.mode !== this.settings.timeMode) setTimeMode(this.clock, this.settings.timeMode);
    this.chaseCam.sensitivity = this.settings.mouseSensitivity;
    document.body.classList.toggle('acts-right', this.settings.actsRight);
    this.audio.applySettings();
    saveSettings(this.settings);
  }

  private updateHud(frameDt: number): void {
    if (this.popLeft > 0) {
      this.popLeft = Math.max(0, this.popLeft - frameDt);
      const k = 1 - this.popLeft / SNATCH_MOMENT.pop.time;
      const p = this.scratchDir.copy(this.popAt).setY(this.popAt.y + SNATCH_MOMENT.pop.rise * k).project(this.view.camera);
      this.hud.placeSnatch(p.z < 1 ? (p.x + 1) / 2 : -1, (1 - p.y) / 2, k);
    }
    const g = this.gameplay;
    const riding = this.mode === 'playing';
    const { match } = this;
    this.updateMatch(riding);
    this.hud.update(g.score, g.profile.cash, riding && g.canSnatchNow && (!g.interaction.offer || g.canSnatchAgain), frameDt, riding && g.canSnatchAgain, g.targetTier);
    if (riding) {
      const s = this.scene();
      this.hud.programme({ brief: g.mission.id !== 'free' || g.mission.showDropOff, phones: g.score.phonesHeld, taken: this.broadcast.phones, stars: g.wanted.stars, combo: g.score.combo, charge: this.bike.motion.charge / this.bike.tuning.boostTank, boosting: this.bike.motion.boosting, canBuy: g.nextRide()?.afford === true, hungry: g.hungryFor() !== null, tutorial: g.mission.tutorial !== null }, frameDt);
      this.broadcast.step(frameDt, s, this.hud.busy);
      this.lessonClock += frameDt;
      // The tutorial says it all itself.
      const lesson = g.mission.tutorial || match.on ? null : this.lessons.next({ airTime: this.lessonClock, inReach: g.target >= 0, phones: g.score.phonesHeld, stars: g.wanted.stars, canThrow: g.score.bag.some((p) => p.tier === 'battered'), items: g.items.held.length });
      if (lesson?.urgent) this.hud.flash(lesson.text, 'info', LESSONS.urgentTime);
      else if (lesson) this.hud.tip(lesson.text);
      this.hud.updateBroadcast(this.broadcast, s.street, frameDt);
    }
    this.hud.updatePips(riding ? g.pips().map(sentence) : []);
    this.hud.updateVapes(this.profile.vapes);
    this.hud.updateItems(g.items.held, riding ? g.itemReady() : -1);
    this.hud.updateUse(riding ? g.interaction : null);
    this.hud.updateClock(this.clock.hours);
    this.hud.updateCondition(g.condition.value);
    this.hud.updateWanted(g.wanted, riding ? g.police.bustMeter : 0);
    this.hud.updateSpeed(Math.abs(this.followed.bike.speed) * MPS_TO_MPH, this.bike.motion.charge / this.bike.tuning.boostTank, this.bike.motion.charge >= BOOST.minStart, this.bike.motion.boosting);
    // Drop-off pointer: bearing to the marker relative to where the camera is looking.
    let dist = 0;
    let angle = 0;
    // In a match there is nothing to bank, buy or eat.
    const stash = match.on ? null : g.nearestStash();
    const ride = match.on ? null : g.nextRide();
    const buy = ride?.afford ? ride : null;
    const card = g.mission.tutorial && partCard(g.mission.tutorial, this.device, g.items.held.length);
    const aim = card?.goal === 'Item' ? g.nearestItem() : (stash ?? null);
    if (aim) {
      const dx = aim.x - this.bike.curr.x;
      const dz = aim.z - this.bike.curr.z;
      dist = Math.hypot(dx, dz);
      const dir = this.view.camera.getWorldDirection(this.scratchDir);
      angle = Math.atan2(dx, -dz) - Math.atan2(dir.x, -dir.z);
    }
    this.hud.updateMission(missionDef(g.mission.id), this.watched ? { ...g.mission, objective: `Watching ${this.watched.name}.${this.device === 'touch' ? '' : ` ${this.device === 'pad' ? 'A' : 'Enter'}: see the result`}` } : g.mission, aim !== null, dist, angle, card);
    this.pointToShop(ride, buy, riding);
    if (riding) this.guide(frameDt, buy);
    const ring = this.shot?.part === 'stash' ? this.shot : stash;
    if (ring) this.marker.put(ring.x, ring.z, this.ground);
    this.marker.update(frameDt, ring !== null && (g.mission.showDropOff || ring === this.shot));
    if (buy) this.shopMarker.put(buy.shop.x, buy.shop.z, this.ground);
    this.shopMarker.update(frameDt, buy !== null);

    this.policeDots.length = 0;
    const { bike: seen, rules: theirs } = this.followed;
    for (const u of theirs.police.units) if (u.active && u.state !== 'despawn' && u.state !== 'post' && u.state !== 'tea') this.policeDots.push(u);
    this.cups.length = 0;
    for (const u of theirs.police.units) if (u.active && u.state === 'tea') this.cups.push(u);
    const pip = (q: { active: boolean; x: number; z: number }): MinimapDot | null => (q.active && Math.hypot(q.x - this.bike.curr.x, q.z - this.bike.curr.z) < CREATORS.ned.pip ? q : null);
    const evade: EvadeInfo = {
      lastSeen: { x: theirs.police.lastKnownX, z: theirs.police.lastKnownZ },
      search: theirs.heli.sees ? 0 : theirs.police.searchRadius(theirs.wanted.stars),
      cooling: coolProgress(theirs.wanted, rulesForStars(theirs.wanted.stars)),
      cups: this.cups,
      ned: pip(g.creators.ned),
      tube: match.on ? [] : g.tube,
      wayOut: g.wayOut?.path ?? null,
      ride: ride?.shop ?? null,
      rideReady: buy !== null,
      food: riding && !match.on ? g.hungryFor() : null,
      buyer: match.on ? null : g.favouredVenue(),
    };
    if (g.heli.active) this.policeDots.push(g.heli);
    if (riding) this.minimap.update(frameDt, seen.curr.x, seen.curr.z, seen.motion.heading, this.policeDots, g.mission.showDropOff ? stash : null, g.pickups, g.score.phonesHeld > 0 && !match.on ? g.stashes : [], match.on ? [] : this.radarShops(g.mark > 0), evade, g.stashRadar, g.items.spots, this.rivalDots);

    // Wedged somewhere with the throttle open: remind the player there is a way out.
    if (riding && this.bikeInput.throttle > 0.5 && Math.abs(this.bike.speed) < STUCK.speed) {
      this.stuckTime += frameDt;
      if (this.stuckTime > STUCK.hintAfter) {
        this.hud.flash(this.device === 'touch' ? '막혔나요? 손가락을 뒤로 당기거나 빠져나오기를 누르세요' : '막혔나요? R을 누르세요 (패드: Back)', 'info', 2);
        this.stuckTime = 0;
      }
    } else {
      this.stuckTime = 0;
    }
  }

  private readonly rivalDots: { x: number; z: number; color: string }[] = [];

  /** VERSUS: the order, and who is who. */
  private updateMatch(riding: boolean): void {
    const { match, rivalDots } = this;
    rivalDots.length = 0;
    this.board.update(match.on && riding ? match.standing() : null);
    if (!match.on || !riding) return;
    const names: Parameters<MatchBoard['name']>[0][number][] = [];
    const how = this.gameplay.out === null ? stuntHit(this.bike.motion.stunt) : null;
    const takes = how ? VERSUS.ram.takes[how] : 0;
    const eye = this.view.camera.position;
    for (const e of match.entrants.slice(1)) {
      if (e.rules.out !== null) continue;
      if (e !== this.watched) rivalDots.push({ x: e.bike.curr.x, z: e.bike.curr.z, color: e.color });
      const v = this.rivalsView.of(e);
      if (!v) continue;
      const at = v.root.position;
      if (at.distanceTo(eye) > VERSUS.names || !this.lineOfSight(eye.x, eye.z, at.x, at.z)) continue;
      const q = this.scratchDir.copy(at).setY(at.y + 2.1).project(this.view.camera);
      if (q.z < 1 && Math.abs(q.x) < 1 && Math.abs(q.y) < 1) names.push({ name: e.name, color: e.color, x: (q.x + 1) / 2, y: (1 - q.y) / 2, takes, safe: !e.rules.exposed || e.rules.items.vest > 0 });
    }
    this.board.name(names);
  }

  /** Shops and kitchens for the radar, and car washes while the ride is marked. */
  private radarShops(marked: boolean): readonly (MinimapDot & { kind: string })[] {
    const g = this.gameplay;
    if (this.shopList?.g !== g || this.shopList.marked !== marked) this.shopList = { g, marked, list: [...g.shops, ...g.food, ...(marked ? g.washes : [])] };
    return this.shopList.list;
  }
  private shopList: { g: Gameplay; marked: boolean; list: readonly (MinimapDot & { kind: string })[] } | null = null;

  /** What the gallery can see. */
  private scene(): Scene {
    const g = this.gameplay;
    const s = this.gallery;
    // FB-1211-14: the nearest named road within reach, else the nearest place; never a street left behind.
    this.streetWait -= 1;
    if (this.streetWait <= 0) {
      this.streetWait = HUD.streetEvery;
      const c = this.bike.curr;
      const e = g.surface.named(c.x, c.z, HUD.streetReach);
      if (e >= 0) s.street = this.city.nav.roads.edges[e]!.name!;
      else {
        let near = STAGE.short;
        let best = Infinity;
        for (const p of this.city.nav.places) {
          const d = Math.hypot(p.x - c.x, p.z - c.z);
          if (d < best) {
            best = d;
            near = p.name;
          }
        }
        s.street = near;
      }
    }
    s.hours = this.clock.hours;
    s.stars = g.wanted.stars;
    s.taken = this.broadcast.phones;
    s.bag = g.score.phonesHeld;
    s.buyer = g.favouredVenue()?.name;
    // FB-1211-20: the commentator names the ride under the player.
    s.ride = g.vehicle.name.toLowerCase();
    return s;
  }
  /** Frames until the street name is looked up again. */
  private streetWait = 0;
  private readonly gallery: Scene = { street: STAGE.short, hours: 13, stars: 0, taken: 0, bag: 0 };
  private readonly broadcast = new Broadcast();

  /** The savings line under the money, with an arrow to the shop when it is time. */
  private pointToShop(ride: ReturnType<Gameplay['nextRide']>, buy: ReturnType<Gameplay['nextRide']>, riding: boolean): void {
    let dist = 0;
    let angle = 0;
    const eatAt = riding && !this.match.on ? this.gameplay.hungryFor() : null;
    const target = eatAt ?? buy?.shop;
    if (target) {
      const dx = target.x - this.bike.curr.x;
      const dz = target.z - this.bike.curr.z;
      dist = Math.hypot(dx, dz);
      const dir = this.view.camera.getWorldDirection(this.scratchDir);
      angle = Math.atan2(dx, -dz) - Math.atan2(dir.x, -dir.z);
    }
    this.hud.updateGoal(riding ? ride : null, this.profile.cash, dist, angle, eatAt?.name ?? null);
    const now = buy?.name ?? '';
    if (riding && now !== this.canBuy) {
      this.canBuy = now;
      // News mid-ride; at the start of one it is only advice, and can wait.
      if (buy && this.broadcast.phones > 0) this.hud.flash(`${buy.name}, 이제 살 수 있습니다`, 'good', 2.6);
    }
  }
  private canBuy = '';
  private toldTiers = false;

  /** How far away whoever is talking is (the radio is in the rider's ear). */
  private speakerDistance(who: string): number {
    const c = who === 'WASH THIS' ? this.gameplay.creators.ned : null;
    return c?.active ? Math.hypot(c.x - this.bike.curr.x, c.z - this.bike.curr.z) : 0;
  }

  /** Things a new player would not know: where the map stops, and that there is a shop. */
  private guide(dt: number, buy: { name: string; shop: { name: string; street: string } } | null): void {
    const b = this.city.nav.bounds;
    const c = this.bike.curr;
    this.edgeWarn = Math.max(0, this.edgeWarn - dt);
    this.edgeSaid = Math.max(0, this.edgeSaid - dt);
    if (this.edgeWarn === 0 && this.headingOut()) {
      this.edgeWarn = EDGE.every;
      this.hud.flash('도로 통제', 'info', 1.6);
      // A remark to go with it, unless the Patrol has something to say.
      if (this.edgeSaid === 0 && this.gameplay.wanted.stars === 0 && !this.match.on) {
        this.edgeSaid = EDGE.remark;
        const lines = closedAt(edgeSide(b, c.x, c.z), c.x);
        this.broadcast.remark('closed', this.scene());
        this.hud.say('시 공사', lines[this.edgeLine++ % lines.length]!);
      }
    }
    if (this.gameplay.wayOut && !this.toldCuts && this.profile.cuts.length < CUTS.teach) {
      this.toldCuts = true;
      this.hud.say('안내', `레이더의 초록 화살표: ${this.gameplay.wayOut.cut.name}. 어떤 차량도 따라올 수 없습니다.`);
    }
    if (this.gameplay.wanted.stars === 0) this.toldCuts = false;
    this.nudge = Math.max(0, this.nudge - dt);
    if (buy && this.nudge === 0) {
      this.nudge = VEHICLE_RULES.nudgeEvery;
      this.hud.tip(`${buy.name}, 이제 살 수 있습니다. 금색 화살표를 따라가 빛 안에 서서 ${this.device === 'touch' ? '버튼' : 'F'}을 길게 누르세요.`);
    }
  }

  /** Riding at the edge of the map, and nearly there. */
  private headingOut(): boolean {
    const b = this.city.nav.bounds;
    const { x, z } = this.bike.curr;
    const { vx, vz } = this.bike.motion;
    // A match's barriers: those in the way they are going.
    for (const p of this.match.area?.panels ?? []) {
      const [nx, nz] = [Math.sin(p.h), -Math.cos(p.h)];
      const d = (x - p.x) * nx + (z - p.z) * nz;
      const v = -(vx * nx + vz * nz);
      if (d < 0 || v <= 1 || d > Math.max(EDGE.warn, v * EDGE.notice)) continue;
      if (Math.abs((x + (vx * d) / v - p.x) * nz - (z + (vz * d) / v - p.z) * nx) < p.w / 2 + 0.5) return true;
    }
    return ([[x - b.minX, -vx], [b.maxX - x, vx], [z - b.minZ, -vz], [b.maxZ - z, vz]] as const).some(([d, v]) => v > 1 && d < Math.max(EDGE.warn, v * EDGE.notice));
  }

  private updateAudio(frameDt: number): void {
    let nearest = Infinity;
    for (const u of this.gameplay.police.units) {
      if (!u.active || u.state === 'despawn' || u.state === 'tea' || u.kind === 'foot' || u.kind === 'dog') continue;
      nearest = Math.min(nearest, Math.hypot(u.x - this.bike.curr.x, u.z - this.bike.curr.z));
    }
    this.audio.update(frameDt, {
      playing: this.mode === 'playing' && this.bustedTimer <= 0 && !this.shot,
      paused: this.mode === 'paused' || this.shot !== null,
      inside: this.gameplay.passage !== null || this.gameplay.ground.alley,
      scraping: this.impacts.scraping,
      title: this.mode === 'title',
      speed: this.bike.speed,
      throttle: this.bikeInput.throttle,
      engine: this.gameplay.vehicle.engine,
      vehicle: this.gameplay.vehicleId,
      night: this.atmosphere.night,
      park: this.gameplay.offRoad && !this.gameplay.onPavement && !this.gameplay.ground.alley,
      stars: this.gameplay.wanted.stars,
      nearestPolice: nearest,
      heli: this.gameplay.heli.active ? Math.hypot(this.gameplay.heli.x - this.bike.curr.x, this.gameplay.heli.z - this.bike.curr.z) : Infinity,
    });
  }

  /** React to what the sim did since the last frame (HUD messages now; audio later). */
  private handleEvents(): void {
    for (const e of this.gameplay.drainEvents(this.frameEvents)) {
      if (this.mode === 'playing') this.broadcast.event(e, this.scene());
      recordRun(this.runStats, e);
      const learnt = this.lessons.learn(e);
      if (learnt.length > 0) {
        this.profile.lessons.push(...learnt);
        saveProfile(this.profile);
      }
      // GFX-MAP, step 113: those at the tables and in the shops look round.
      if (e.type === 'snatch' || e.type === 'ped_hit' || e.type === 'crash') this.slice?.town?.notice(e.x, e.z);
      switch (e.type) {
        case 'snatch':
          if (e.also) break;
          // FB-1211-12: the name and value rise from where the phone was, the world slows for a breath, the ringtone plays.
          if (this.handful > 0) this.hud.popSnatch(`Several phones, £${this.handful}`, e.tier);
          else this.hud.popSnatch(`${e.double ? 'Both. ' : ''}${titled(CARRY.tiers[e.tier].label)}, £${e.gain}${e.combo > 1 && this.gameplay.score.frenzy > 1 ? ` ×${this.gameplay.score.frenzy.toFixed(1)}` : ''}${e.flying && e.tier !== 'battered' ? ', at a canter' : ''}`, e.tier);
          this.handful = 0;
          this.popAt.set(e.x, this.bikeView.y + SNATCH_MOMENT.pop.above, e.z);
          this.popLeft = SNATCH_MOMENT.pop.time;
          // (A blow is not cut short by a phone.)
          if (this.momentAge > this.moment.hold + this.moment.ease) {
            this.moment = SNATCH_MOMENT;
            this.momentAge = 0;
          }
          this.audio.snippet(e.tier === 'battered' ? 'stg_ring_cheap' : 'stg_ring', SNATCH_MOMENT.ring, SNATCH_MOMENT.fade, SNATCH_MOMENT.ringVolume);
          if (e.tier === 'battered' && !this.toldTiers) {
            this.toldTiers = true;
            this.hud.tip(`초록 화면: 아나드로이드, £5. 파랑: 오키드, £100. 금색: 오키드 프로, £220.${this.gameplay.items.held.length > 0 ? '' : this.device === 'touch' ? ' 아나드로이드를 버리려면 던지기를 누르세요.' : ' X를 눌러 아나드로이드를 버리세요.'}`);
          }
          this.bikeView.grab(e.x, e.z, PED_MODEL.tierColors[e.tier]);
          this.audio.play('snatch');
          if (e.combo > 1) this.audio.play('combo', 1 + (e.combo - 2) * 0.08);
          this.audio.play('shout', 0.9 + (e.combo % 3) * 0.12, 0.8);
          break;
        case 'snatch_miss':
          this.audio.play('click', 0.6, 0.7);
          break;
        case 'ped_hit':
          this.hud.flash('사람 조심', 'bad', 0.9);
          this.audio.impact({ surface: 'ped', intensity: intensityOf(e.speed) ?? 'light', speed: e.speed }, 0.9);
          break;
        case 'impact':
          this.audio.impact(e);
          this.fling(e.surface, e.intensity === 'heavy');
          break;
        case 'flourish':
          this.audio.sting(e.crashes === 5 ? 'stg_combo5' : 'stg_combo3');
          break;
        case 'crash':
          this.hud.flash('자동차', 'bad', 0.9);
          this.audio.impact({ surface: vehicleSurface(e.kind), intensity: intensityOf(e.speed) ?? 'light', speed: e.speed });
          this.fling(vehicleSurface(e.kind), intensityOf(e.speed) === 'heavy');
          break;
        case 'ram':
          this.audio.impact({ surface: 'police', intensity: 'heavy', speed: 8 }, 0.9);
          this.fling('police', true);
          break;
        case 'banked':
          this.hud.flash(`${e.phones}대 맡김, £${e.cash}${e.bonus > 0 ? `, 대량 보너스 ${Math.round(e.bonus * 100)}%` : ''}`, 'good', 1.6);
          saveProfile(this.profile);
          this.audio.play('bank');
          this.audio.sting('stg_stash', 0.9);
          break;
        case 'bag_heavy':
          this.hud.flash(this.match.on ? '가방이 무겁습니다: 더 느려집니다' : '가방이 무겁습니다. 맡기거나 계속 가세요', 'info', 1.8);
          break;
        case 'shout': {
          const h = this.bike.motion.heading;
          const dx = e.x - this.bike.curr.x;
          const dz = e.z - this.bike.curr.z;
          this.hud.say(SPEAKER[e.pool] ?? '거리', e.text);
          this.audio.shout(voiceClip(e.pool, e.line), Math.hypot(dx, dz), (dx * Math.cos(h) + dz * Math.sin(h)) / Math.max(4, Math.hypot(dx, dz)));
          break;
        }
        case 'gave_up':
          this.audio.play('kettle', 1, Math.max(0.15, 1 - Math.hypot(e.x - this.bike.curr.x, e.z - this.bike.curr.z) / 70) * 0.7);
          break;
        case 'packed_up':
          this.hud.flash('패트롤이 철수했습니다', 'good', 1.6);
          this.audio.sting('stg_packed', 0.9);
          break;
        case 'disguise':
          this.hud.flash(e.how === 'hood' ? '다른 모자' : e.how === 'bike' ? '다른 자전거, 다른 사람' : e.how === 'outfit' ? '다른 코트, 같은 사람' : '이제 국수 배달 중', 'good', 1.5);
          this.audio.play('snatch', 0.7, 0.8);
          break;
        case 'reference':
          this.hud.flash(`범죄 접수 번호 ${e.number}`, 'info', 1.5);
          break;
        case 'escalated':
          this.hud.flash('상향 처리되었습니다', 'bad', 2);
          this.audio.play('wanted');
          break;
        case 'reclaimed':
          this.hud.flash(`되찾아감, £${e.value}`, 'bad', 1.4);
          this.audio.play('fumble');
          break;
        case 'hero_missed':
          this.hud.flash('빗나갔습니다', 'info', 0.9);
          break;
        case 'thrown':
          this.throwView.launch(this.bike.curr.x, this.bikeView.y, this.bike.curr.z, e.x, e.z, this.bike.groundAt(e.x, e.z, this.bikeView.y) ?? this.bikeView.y);
          this.hud.flash('아나드로이드를 놓았습니다', 'good', 1);
          this.audio.play('fumble', 1.6, 0.6);
          break;
        case 'puff':
          this.puffs.burst(this.bike.curr.x, this.bikeView.y + 1.55, this.bike.curr.z, 9);
          this.hud.flash('폐: 안개 상태', 'info', 1.1);
          this.audio.play('puff');
          saveProfile(this.profile);
          break;
        case 'cough':
          this.puffs.burst(this.bike.curr.x, this.bikeView.y + 1.5, this.bike.curr.z, 3);
          this.audio.play('cough', 0.9 + (this.simTicks % 5) * 0.06);
          break;
        case 'creator':
          this.hud.say('WASH THIS', '네드 웰러가 탱크를 채우고 있습니다.');
          break;
        case 'creator_down':
          this.hud.flash('여섯 시까지 올라갑니다', 'bad', 1.2);
          this.audio.vary('hit_person', 1);
          break;
        case 'sprayed':
          this.creatorView.puff();
          this.hud.flash(e.hit ? '빨갛게 표시됨. 씻을 곳을 찾으세요' : '네드가 빗나갔습니다', e.hit ? 'bad' : 'good', 1.4);
          this.audio.play('spray');
          break;
        case 'washed':
          this.hud.flash('대체로 깨끗합니다', 'good', 1.4);
          this.audio.play('wash');
          break;
        case 'open_shop':
          this.openShop(e.venue);
          break;
        case 'too_wide':
          this.hud.flash(e.where === 'mews' ? '골목에 너무 넓습니다' : '문에 너무 넓습니다', 'bad', 1.2);
          this.audio.play('fumble', 0.8, 0.6);
          break;
        case 'knocked_off':
          this.hud.flash(e.phones > 0 ? `라이더가 넘어졌습니다. 휴대폰 ${e.phones}대 ${this.match.on ? '도로에' : '잃음'}` : '라이더가 넘어졌습니다', 'bad', 1.8);
          if (e.cause === 'THE DOG') this.audio.play('dog');
          if (e.cause === 'A HAVE-A-GO HERO') this.audio.vary('hit_person', 1);
          this.audio.play('fumble');
          break;
        case 'hop':
          this.audio.play('click', 0.6, 0.7);
          break;
        case 'wheelie':
          this.hud.flash(`한 바퀴, ${e.seconds.toFixed(1)}초`, 'good', 1.4);
          break;
        case 'landed':
          this.hud.flash(turnWords(e.trick, e.turns), 'good', 1.6);
          this.audio.play('can', 1.25);
          this.audio.impact({ surface: 'kerb', intensity: 'heavy', speed: 6 }, 0.8);
          this.chaseCam.jolt.hit(CHASE_CAM.jolt.kerb);
          break;
        case 'fell':
          this.hud.flash(e.phones > 0 ? `라이더가 넘어졌습니다. 휴대폰 ${e.phones}대가 도로에` : '라이더가 넘어졌습니다', 'bad', 1.8);
          this.audio.play('fumble');
          this.audio.impact({ surface: 'kerb', intensity: 'heavy', speed: 9 });
          this.chaseCam.jolt.hit(CHASE_CAM.jolt.hard);
          break;
        case 'rammed':
          this.hud.flash(rammedWords(e), 'bad', 2);
          this.audio.play('fumble');
          this.chaseCam.jolt.hit(CHASE_CAM.jolt.hard);
          this.blow(e.how, this.match.entrants.find((q) => q.name === e.by)?.bike.curr ?? this.bike.curr);
          break;
        case 'ram_landed': {
          this.ramSaid = performance.now();
          this.hud.flash(ramWords(e), 'good', 2);
          const them = this.match.entrants.find((q) => q.name === e.who)!.bike;
          if (e.taken > 0) {
            const at = them.curr;
            this.popAt.set(at.x, this.bikeView.y + SNATCH_MOMENT.pop.above, at.z);
            this.popLeft = SNATCH_MOMENT.pop.time;
            this.hud.popSnatch(`+${e.taken}`, 'flagship', true);
          }
          // (What a ball or a skin does is done over there.)
          if (e.what && e.what !== 'vest') this.audio.impact({ surface: 'police', intensity: 'heavy', speed: 8 }, 0.9);
          else this.blow(e.how, them.curr);
          break;
        }
        case 'ram_missed':
          this.hud.flash(missWords(e), 'info', 1.6);
          this.audio.play('click', 0.6, 0.7);
          break;
        case 'robbed':
          this.hud.flash(robbedWords(e), 'bad', 2);
          this.audio.play('fumble');
          break;
        case 'bird_home':
          this.ramSaid = performance.now();
          this.hud.flash(e.phones > 0 ? `비둘기가 돌아왔습니다. ${e.who}에게서 +${e.phones}대` : '비둘기가 돌아왔습니다. 아무것도 없이', e.phones > 0 ? 'good' : 'info', 2);
          this.audio.play(e.phones > 0 ? 'snatch' : 'click');
          break;
        case 'gathered':
          // Knocking somebody off is the news, not the phones that come with it.
          if (performance.now() - this.ramSaid > 1500) this.hud.flash(`${e.phones}대 ${this.match.on ? '획득' : '회수'}`, 'good', 0.9);
          this.audio.play('snatch', 0.9, 0.8);
          break;
        case 'loose_gone':
          this.hud.flash(`휴대폰 ${e.phones}대가 새 주인을 찾았습니다`, 'info', 1.4);
          break;
        case 'item_found':
          this.hud.flash(foundText(e.kind, this.device), 'good', 1.8);
          this.audio.play('bank', 1.3, 0.6);
          break;
        case 'items_full':
          this.hud.flash('두 개가 한계입니다', 'info', 1);
          this.audio.play('click', 0.6, 0.7);
          break;
        case 'item_idle':
          this.hud.flash(ITEM_IDLE[e.kind] ?? '여기서는 안 됩니다', 'info', 1.2);
          this.audio.play('click', 0.6, 0.7);
          break;
        case 'item_used':
          this.hud.flash(ITEM_WORDS[e.kind].used(e.at?.length ?? 0), 'good', 1.6);
          if (e.at) {
            this.itemView.arms(e.at);
            if (e.at.length > 1) this.handful = this.frameEvents.reduce((sum, q) => sum + (q.type === 'snatch' ? q.gain : 0), 0);
          }
          if (e.kind === 'stand') this.audio.anthem(ITEMS.stand.lasts - ITEMS.stand.fade, ITEMS.stand.fade);
          else if (e.kind === 'queue') this.audio.play('can', 0.8, 0.8);
          else if (e.kind === 'feed' || e.kind === 'bird') this.audio.play('puff', 0.7);
          else if (e.kind === 'horn') this.blast(e, 1);
          else if (e.kind === 'vest') this.audio.play('bank', 0.8, 0.6);
          else this.audio.play('fumble', 1.6, 0.6);
          break;
        case 'item_over':
          if (ITEM_WORDS[e.kind].over) this.hud.flash(ITEM_WORDS[e.kind].over!, 'info', 1.4);
          break;
        case 'slipped':
          this.hud.flash(SLIPPED[e.kind], 'good', 1.6);
          if (e.kind === 'dog') this.audio.play('dog');
          else this.audio.vary('hit_person', e.kind === 'foot' ? 1 : 0.6);
          if (e.kind === 'car' || e.kind === 'moped') this.audio.play('can', 0.9);
          break;
        case 'mission_won':
          this.hud.flash(this.gameplay.mission.tutorial ? '튜토리얼 완료' : this.match.on ? '시간 종료. 승리' : '임무 완료', 'good', MISSION.resultDelay);
          this.audio.play('win');
          this.resultTimer = MISSION.resultDelay;
          break;
        case 'mission_failed':
          // A bust already has its own screen; anything else (the clock) gets a banner first.
          if (e.reason !== 'BUSTED' || this.watched) {
            this.hud.flash(this.match.on ? `시간 종료. ${this.match.result!.order[0]!.name} 승리` : sentence(e.reason), 'bad', MISSION.resultDelay);
            this.audio.play('busted');
            this.resultTimer = MISSION.resultDelay;
          }
          break;
        case 'wanted_changed':
          if (e.stars > e.previous) {
            this.hud.flash(`패트롤 관심도: ${INTEREST[e.stars]}`, 'bad', 1.4);
            this.audio.play('wanted');
            this.audio.sting(`stg_star${Math.min(5, e.stars)}`);
          }
          break;
        case 'escaped':
          this.hud.flash('라이더를 놓쳤습니다', 'good', 1.6);
          this.audio.play('escaped');
          break;
        case 'radio':
          this.hud.say(e.who, e.text);
          this.audio.speak(voiceClip(e.pool, e.line), SPEAKER[e.pool] === undefined, this.speakerDistance(e.who));
          break;
        case 'pickup':
          this.hud.flash('부스트 충전 완료', 'good', 0.9);
          this.audio.play('can');
          break;
        case 'pavement_ride':
          this.hud.flash('보도입니다', 'bad', 0.9);
          this.audio.play('shout', 1.2, 0.5);
          break;
        case 'passage':
          this.hud.passage(e.name);
          this.audio.play('click', 0.5, 0.8);
          break;
        case 'passage_exit':
          this.hud.passage(null);
          this.snapView = true;
          break;
        case 'cut_found':
          this.hud.flash(`${e.name}, £${e.cash}`, 'good', 1.8);
          this.hud.say('시 공사', `${e.kind === 'mews' ? '삐침에 대한 권리' : '통행권'} 인정: ${e.found}/${e.total}. ${e.found === 1 ? '패트롤 차량은 따라올 수 없습니다. 정관에 있습니다. 부스트 충전 완료.' : '부스트 충전 완료.'}`);
          this.audio.play('can', 1.2);
          saveProfile(this.profile);
          break;
        case 'heli_inbound':
          this.hud.flash('헬기', 'bad', 1.4);
          break;
        case 'officer_hit':
          this.hud.flash('경찰관이 앉아 있습니다', 'bad', 1.2);
          this.audio.vary('hit_person', 1);
          break;
        case 'hurt':
          this.hud.hurt(e.value);
          break;
        case 'busted':
          this.bustedTimer = POLICE.bustedScreenTime;
          this.audio.play('busted');
          this.saveBest();
          if (this.bustedEl) this.bustedEl.hidden = false;
          if (this.bustedDetail) this.bustedDetail.textContent = `${caughtHow(e)}. ${bustedDetail(e, this.profile.cash)}`;
          if (this.bustedHead) this.bustedHead.textContent = e.how === 'hospital' ? '라이더를 살핍니다' : '돌려드립니다';
          if (e.how === 'hospital') saveProfile(this.profile);
          if (this.match.on) {
            if (this.bustedHead) this.bustedHead.textContent = '탈락입니다';
            if (this.bustedDetail) this.bustedDetail.textContent = `${caughtHow(e)}. 휴대폰 ${e.lostPhones}대는 인정되지만 돈은 없습니다.`;
          }
          break;
        case 'ate':
          this.hud.flash(`${e.where}, 컨디션 +${e.healed}`, 'good', 1.6);
          saveProfile(this.profile);
          break;
        default:
          break;
      }
    }
  }

  private readonly debugLines = (): string[] => {
    const { bike } = this;
    const m = bike.motion;
    const c = bike.curr;
    const ll = localToLonLat(c.x, c.z);
    const bearing = ((((m.heading * 180) / Math.PI) % 360) + 360) % 360;
    const speed = bike.speed;
    const gear = m.boosting ? 'BOOST' : speed < -0.1 ? 'R' : Math.abs(speed) < 0.1 ? 'N' : 'D';
    const boost = `${m.charge.toFixed(1)}s${m.boosting ? ' on' : ''}`;
    const cam =
      this.cameraMode === 'fly' ? 'fly (F4)' : `chase${this.chaseCam.lookingBack ? ' look-back' : ''}${this.chaseCam.blocked ? ' pulled-in' : ''}`;
    const i = this.bikeInput;
    return [
      `speed ${speed.toFixed(1)} m/s  ${(Math.abs(speed) * MPS_TO_MPH).toFixed(0)} mph  / max ${BIKE.maxSpeed}  slip ${lateralSpeed(m).toFixed(1)}`,
      `gear ${gear}  throttle ${i.throttle.toFixed(2)}  brake ${i.brake.toFixed(2)}  steer ${m.steer.toFixed(2)}  boost ${boost}`,
      `grounded ${bike.grounded ? 'yes' : 'NO'}  ${m.sliding ? 'SLIDING' : 'grip'}${i.handbrake ? '  handbrake' : ''}  last hit ${this.lastImpact.toFixed(1)} m/s  resets ${bike.resets}`,
      `peds ${this.gameplay.peds.activeCount}/${this.gameplay.peds.peds.length}  ${this.gameplay.peds
        .countByState(this.pedCounts)
        .map((n, k) => `${PED_STATES[k]} ${n}`)
        .join('  ')}`,
      `score ${this.gameplay.score.score}  combo x${this.gameplay.score.combo} (${this.gameplay.score.comboTimer.toFixed(1)}s)  phones ${this.gameplay.score.phonesHeld}  target ${this.gameplay.target}  cooldown ${this.gameplay.cooldown.toFixed(2)}  H highlight ${this.pedView.highlight ? 'on' : 'off'}`,
      `wanted ${'★'.repeat(this.gameplay.wanted.stars) || '-'}  heat ${this.gameplay.wanted.heat.toFixed(0)}  ${this.gameplay.wanted.seen ? 'SEEN' : this.gameplay.wanted.hidden ? 'hidden' : 'unseen'} ${this.gameplay.wanted.unseenTime.toFixed(1)}s  bust ${this.gameplay.police.bustMeter.toFixed(2)}  busts ${this.gameplay.busts}`,
      `police ${this.gameplay.police.activeCount}: ${this.gameplay.police.units
        .filter((u) => u.active)
        .map((u) => `${u.kind[0]}:${u.state}${u.mode === 'direct' ? '!' : ''}${u.sees ? '*' : ''}`)
        .join(' ')}`,
      `mode ${this.mode}  mission ${this.gameplay.mission.id} ${this.gameplay.mission.status} stage ${this.gameplay.mission.stage}  t ${this.gameplay.mission.time.toFixed(0)}s`,
      `traffic ${this.gameplay.traffic.activeCount}/${this.gameplay.traffic.cars.length}`,
      `time ${clockText(this.clock.hours)}  ${this.clock.mode} (N)`,
      `camera ${cam}  pad ${this.input.activeGamepad ?? 'none'}`,
      `bike x ${c.x.toFixed(1)} y ${c.y.toFixed(2)} z ${c.z.toFixed(1)}  bearing ${bearing.toFixed(0)}°`,
      `    ${ll.lat.toFixed(5)} N  ${Math.abs(ll.lon).toFixed(5)} W`,
      `sim ${SIM.hz} Hz  tick ${this.simTicks}  steps/frame ${this.stepsLastFrame}  rapier ${this.physics.lastStepMs.toFixed(2)} ms`,
      `colliders ${this.physics.colliderCount}  walls ${this.city.collision.walls.length}  kerb tris ${this.city.kerbTriangleCount}`,
      `draw calls ${this.view.drawCalls}  tris ${this.view.triangles} / ${this.city.triangleCount}  (frame ${this.view.frameCalls} calls, ${this.view.frameTriangles} tris; shadow ${this.view.shadowCalls})`,
      `${describeSettings(this.view.renderWidth, this.view.renderHeight)}`,
      `F8 resolution  F9 grain  T trails  [ ] haze`,
      `F4 fly ${this.cameraMode === 'fly' ? 'on' : 'off'}  F6 colliders ${this.mapDebug.collidersVisible ? 'on' : 'off'}  F7 nav ${this.mapDebug.navVisible ? 'on' : 'off'}`,
    ];
  };
}
