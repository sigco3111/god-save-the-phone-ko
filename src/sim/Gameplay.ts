import type { Streets } from '../map/streets';
import { Drops } from '../map/drops';
import { closedRoads } from '../map/edge';
import { ACTS, BLOW, EDGE, CUTS, BLEND, DISGUISE, OUTFITS, SHOUT, SAID, TUBE, CITY_DETAIL, THROW, VERSUS, CREATORS, COURIER, BUYERS, type VehicleId, VEHICLES, VEHICLE_RULES, ARCADE, BOOST, CARRY, FOOD, HEALTH, INTERACT, ITEMS, PATROL, PAVEMENT, PEDS, POLICE, REACT, SIM, SNATCH, STASH, TRAFFIC, WANTED, TUTORIAL } from '../config';
import { Rng } from '../core/rng';
import { stepsAt } from '../map/steps';
import type { Cut } from '../map/cuts';
import type { NavData, NavVenue, RoadEdge } from '../map/types';
import { stairBlocks, thingBlocks, withoutStairs } from './stairs';
import { type TubeDoor, tubeDoors } from './tube';
import { CutThroughs, type Mouth } from './CutThroughs';
import { type Passage, arcadeEntry, passageTime } from './arcades';
import { type Pickup, placePickups, stepPickups } from './Pickups';
import type { Bike } from './Bike';
import type { GameEvent, RamKind } from './events';
import { type FoodKind, eat } from './food';
import { type MissionId, type MissionRun, missionDef, startMission, tickMission } from './missions';
import { partOf, skipPart, wantsPatrol } from './tutorial';
import { GraphPaths, PavementPaths } from './PavementPaths';
import { BARKS, type BarkPool, BarkBox, SPEAKER } from './barks';
import { onScreen } from './said';
import { Creators } from './Creators';
import { Heli } from './Heli';
import { type LosTest, type PatrolPost, Police } from './Police';
import { shutToTraffic, strollable } from '../map/peopleStreet';
import { Surface, blankSurface } from './surface';
import { Lights } from './lights';
import { Traffic } from './Traffic';
import { addHeat, clearWanted, climbShare, createWanted, endGolden, rulesForStars, shareWanted, snatchHeat, tickWanted, type WantedState } from './wanted';
import { Pedestrians, type PlayerProbe, busyPavements, type Ped } from './Pedestrians';
import { type ScoreState, alsoTake, bankBag, breakCombo, createScore, dropHalf, loseBag, losePhone, putBack, registerSnatch, takeOut, tickScore } from './score';
import { type ItemKind, Items, placeItems, planLine } from './items';
import { bowl } from './matchItems';
import { type Loose, gather, scatter } from './loose';
import { stuntBonus, upsideDown } from './stunts';
import { type Phone, type PhoneTier, bagSpeed, haulBonus, isHeavy, profileScale } from './carry';
import { Interaction, type Offer } from './interact';
import { isFence, pickBuyer, sellPrice } from './shop';
import { Courier } from './courier';
import { canPuff, createVape, puff, tickVape, vapeScales } from './vape';
import { type Profile, newProfile } from './profile';
import { type ConditionState, type HurtCause, conditionSpeedScale, createCondition, damageFor, fineFor, hurt, rest } from './condition';
import { vehicleTuning } from './shop';
import { type StashPoint, placeStashes } from './stash';
import { type StashFlow, type StashRadar, compass, createFlow, isOpen, isSwept, nearestOpen, resetFlow, useStashAt } from './stashState';
import { findSnatchTarget, isFlying, reachAt } from './snatch';

/** What the rules need from the bike (the tests stand in for it). */
export type GameBike = Pick<Bike, 'curr' | 'motion' | 'speed' | 'placeAt' | 'tuning' | 'shove'>;

/**
 * The game rules layer of the sim: pedestrians, the snatch, score and combo, wanted level and police.
 * It emits GameEvents; it does not know about rendering, HUD or audio.
 */
/** GFX-LIFE: who speaks first when several lines are due. */
const SPOKEN_ORDER = ['victim', 'chaser', 'hero', 'filmer'] as const;

export class Gameplay {
  readonly rng = new Rng(SIM.seed);
  readonly peds: Pedestrians;
  readonly score: ScoreState = createScore();
  readonly wanted: WantedState = createWanted();
  readonly police: Police;
  readonly traffic: Traffic;
  readonly lights: Lights;
  readonly heli = new Heli();
  readonly creators: Creators;
  /** Seconds of red dye left on the rider. */
  mark = 0;
  private readonly fountain: { x: number; z: number } | null;
  readonly barks: BarkBox;
  /** What the player is riding on. */
  readonly surface: Surface;
  readonly ground = blankSurface();
  /** Off the carriageway, where patrol vehicles will not go. */
  offRoad = false;
  /** On a pavement beside a road (as opposed to a park or an alley). */
  onPavement = false;
  readonly pickups: readonly Pickup[];
  readonly arcadeDoors: readonly NavVenue[];
  /** Going through an arcade right now. */
  passage: Passage | null = null;
  private passageWait = 0;
  private pavementTimer = 0;
  readonly stashes: readonly StashPoint[];
  /** Which stashes are shut for stocktake or watched, and the clock they run on (seconds of play). */
  readonly flow: StashFlow;
  stashClock = 0;
  /** Index of the nearest open stash (-1: none, or nothing in the bag to stash); kept up to date each tick. */
  nearestOpenStash = -1;
  /** The same, for the radar. */
  readonly stashRadar: StashRadar;
  /** The courier mate, a stash that rides round a loop. */
  readonly courier: Courier;
  private courierAt = -1;
  /** The fence paying well just now (a venue id, -1 if there is none), and the seconds until the next one. */
  favoured = -1;
  private buyerLeft: number = BUYERS.every;
  private buyerRng = new Rng(SIM.seed + 5);
  private readonly fences: readonly number[];
  readonly shops: readonly NavVenue[];
  readonly washes: readonly NavVenue[];
  /** Places that serve a meal. */
  readonly food: readonly NavVenue[];
  readonly interaction = new Interaction();
  readonly cuts = new CutThroughs();
  /** The signposted way in to point the player at, when they could do with one. */
  wayOut: Mouth | null = null;
  private tailed = 0;
  readonly tube: readonly TubeDoor[];
  tubeWait = 0;
  /** Blending into a crowd right now. */
  blending = false;
  /** Seconds the description on the radio is out of date, and the colour of the disguise. */
  disguise = 0;
  disguiseTint = 0xffffff;
  private shoutWait = 0;
  /** GFX-LIFE: lines whose moment has come, waiting for quiet (`spoken`). */
  private victimDue = 0;
  private lines: { index: number; pool: 'victim' | 'chaser' | 'hero' | 'filmer'; age: number }[] = [];
  /** A bystander about to take up the cry. */
  private echo = { left: 0, index: -1, x: 0, z: 0 };
  private blendTime = 0;
  private jacket = false;
  /** Seconds before a stash will lend another hood. */
  private outfitWait = 0;
  /** Golden hour: snatches so far and seconds since the first (-1: not begun). */
  goldenSnatches = 0;
  goldenTime = -1;
  /** The golden hour is over and no star has come yet: the next one is announced as the escalation. */
  private escalatePending = false;
  /** Forms filled in so far; every reference number is a digit longer than the last. */
  private forms = 0;
  /** When the last few counted knockdowns happened (a ring sized from config, oldest first at `knockAt`), on a clock that only counts here. */
  // Sized from config at construction: the cap can be lowered at runtime but not raised.
  private readonly knockTimes = new Float64Array(WANTED.knockdownsPerSecond).fill(-Infinity);
  private knockAt = 0;
  private knockClock = 0;
  private scrapeTimer = 0;
  private wideWait = 0;
  readonly vape = createVape();
  private useHeld = false;
  /** Seconds before the rider can be knocked off again. */
  private knockGrace = 0;
  /** STUNTS: phones on the road after a fall, and the chance (a stream of its own) of where each one goes. */
  readonly loose: Loose[];
  /** The roads the Patrol keeps to, cut short of the edge of the map. */
  roads: GraphPaths<RoadEdge>;
  private readonly allRoads: GraphPaths<RoadEdge>;
  /** VERSUS: the streets the match is ridden in (null: the whole map), and how wanted everybody in it is. */
  area: Streets | null = null;
  shared = 0;
  /** VERSUS: what the others call this rider. */
  name = 'You';
  /** VERSUS: everybody in the match, this rider too (only this one, out of a match); and out of it: caught, or carried off. */
  riders: readonly Gameplay[] = [this];
  out: 'patrol' | 'hospital' | null = null;
  /** Whose clock what lies about goes by: one rider's, however many come by. */
  keeps = true;
  private readonly spillRng: Rng;
  /** ITEMS: what lies in the road, what is held, and what is going on because of it; its own stream of chance. */
  readonly items: Items;
  /** VERSUS (D-045): what is ridden instead of the profile's own, for as long as a match lasts. */
  lent: VehicleId | null = null;
  /** VERSUS: which things lie about in a match. */
  private readonly layRng: Rng;
  private readonly los: LosTest;
  /** Times busted this session. */
  busts = 0;
  /** Rider condition: damage from knocks, slow rest healing. */
  readonly condition: ConditionState = createCondition();
  /** Condition reached 0; the hospital takes the rider at the end of the tick. */
  private down = false;
  mission: MissionRun = startMission('free');
  /** Events from this tick only (consumed by other sim systems). */
  readonly events: GameEvent[] = [];
  /** Events since the view last drained them. */
  private readonly pending: GameEvent[] = [];

  /** Index of the walker who can be snatched from right now, or -1. */
  target = -1;
  /** Seconds until the next grab is allowed. */
  cooldown = 0;
  /** Pedestrian a second tap would rob, or -1, and how long that lasts. */
  private second = -1;
  private secondLeft = 0;
  private readonly doorById: Map<number, NavVenue>;
  readonly probe: PlayerProbe = { x: 0, z: 0, vx: 0, vz: 0 };

  private get bike(): GameBike {
    return this.ride;
  }

  constructor(
    nav: NavData,
    readonly ride: GameBike,
    los: LosTest = () => true,
    /** Cash and belongings that outlive the run. */
    readonly profile: Profile = newProfile(),
    /** VERSUS: another rider's rules, on whose street this one rides; and which rider this is (0: the player). */
    private readonly host: Gameplay | null = null,
    readonly who = 0,
  ) {
    this.los = los;
    this.probe.who = who;
    this.spillRng = new Rng(SIM.seed + 9 + who * 20);
    const paths = new PavementPaths(nav.pavements, PEDS.sampleSpacing, PEDS.cellSize);
    // Where people walk: the pavements, and the streets given over to them.
    const walks = new PavementPaths(withoutStairs(strollable(nav), stairBlocks(nav)), PEDS.sampleSpacing, PEDS.cellSize);
    this.peds = host?.peds ?? new Pedestrians(walks, this.rng, nav.kerbHeight, PEDS.count, los, new Rng(SIM.seed + 2), busyPavements({ ...nav, pavements: walks.graph }, CITY_DETAIL.shoppingStreets), nav.bounds, undefined, undefined, ACTS.acts, VERSUS.spare.people);
    this.peds.roads = new Surface(nav.roads.edges);
    this.peds.drops = new Drops(nav.tactile ?? [], nav.kerbHeight);
    this.peds.stairs = stairBlocks(nav);
    this.peds.things = thingBlocks(nav.props);
    const roadPaths = new GraphPaths(closedRoads(nav.roads, nav.bounds, EDGE.patrol), POLICE.roadSampleSpacing, POLICE.roadCellSize);
    this.creators = new Creators(roadPaths, new Rng(SIM.seed + 3), los);
    this.fountain = nav.places.find((p) => p.name === CREATORS.mark.fountain) ?? null;
    this.surface = new Surface(nav.roads.edges);
    // Chatter has its own stream so that a spoken line never changes a chase.
    this.barks = new BarkBox(new Rng(SIM.seed + 1));
    this.police = new Police(roadPaths, host ? new Rng(SIM.seed + 20 + who) : this.rng, los, patrolPosts(nav, paths));
    this.police.floor = stepsAt(nav);
    this.roads = this.allRoads = roadPaths;
    this.loose = host?.loose ?? [];
    this.traffic = host?.traffic ?? new Traffic(nav.roads, new Rng(SIM.seed + 7), undefined, nav.bounds, shutToTraffic(nav.roads));
    this.traffic.people = this.peds.peds;
    this.traffic.lights = this.peds.lights = this.lights = host?.lights ?? new Lights(nav.props);
    this.tube = tubeDoors(nav);
    this.pickups = host?.pickups ?? placePickups(nav, paths);
    this.layRng = new Rng(SIM.seed + 12 + who * 20);
    const itemRng = new Rng(SIM.seed + 10 + who * 20);
    this.items = new Items(host?.items.spots ?? placeItems(roadPaths, nav.bounds, this.pickups, itemRng), itemRng);
    const stashes = placeStashes(nav, paths);
    const mate: StashPoint = { kind: 'courier', name: COURIER.name, x: 0, z: 0 };
    this.courierAt = stashes.length;
    stashes.push(mate);
    this.stashes = stashes;
    this.courier = new Courier(roadPaths, new Rng(SIM.seed + 4), los, mate);
    this.fences = nav.venues.filter((v) => v.kind === 'candy' || v.kind === 'repair').map((v) => v.id);
    this.favoured = pickBuyer(this.buyerRng, this.fences, -1);
    this.flow = createFlow(this.stashes.length);
    this.stashRadar = { flow: this.flow, now: 0, nearest: -1, stars: 0 };
    this.washes = nav.venues.filter((v) => v.kind === 'wash');
    this.shops = nav.venues.filter((v) => SHOP_KINDS.includes(v.kind));
    this.food = nav.venues.filter((v) => v.kind === 'chippy' || v.kind === 'cafe' || v.kind === 'steak');
    this.applyVehicle();
    this.arcadeDoors = nav.venues.filter((v) => v.link !== undefined);
    this.doorById = new Map(nav.venues.map((v) => [v.id, v]));
  }

  /** Start (or restart) a mission from a clean slate. */
  beginMission(id: MissionId): void {
    this.reset();
    this.applyVehicle();
    this.mission = startMission(id);
    this.wanted.golden = missionDef(id).golden;
    this.peds.limit = PEDS.count + (this.match ? VERSUS.spare.people : 0);
  }

  /** VERSUS (D-043): from here on it is ridden in these few streets (null: the whole map again), by `roads` if somebody has them already. */
  enter(area: Streets | null, roads?: GraphPaths<RoadEdge>): void {
    this.area = area;
    this.shared = 0;
    this.roads = area ? (roads ?? new GraphPaths(area.roads, POLICE.roadSampleSpacing, POLICE.roadCellSize)) : this.allRoads;
    this.police.keepTo(area, this.roads, area ? VERSUS.roster : undefined);
    // What lies about there is for the riders (D-045), and the same for all of them.
    this.items.lay(area ? (this.host?.items.spots ?? placeItems(this.roads, area.rect, this.pickups, this.layRng, true)) : null, this.layRng);
    if (this.host) return;
    this.peds.keepTo(area);
    this.traffic.area = area;
  }

  /** In a match (VERSUS): nobody banks, no counter serves, no Ned, no courier. */
  get match(): boolean {
    return this.mission.id === 'versus';
  }

  /**
   * The rider was put down `moved` m from where they were. Further than the next corner the people and cars around them are not
   * these ones: a new lot, close by, as at the start (walkers and cars otherwise turn up a street or two away, out of sight).
   */
  arrive(moved: number): void {
    if (moved < PEDS.sameStreet) return;
    this.traffic.clear();
    this.peds.refill();
  }

  /** Put the session back to a clean slate (restart, new mission). */
  reset(): void {
    this.events.length = 0;
    this.pending.length = 0;
    this.out = null;
    this.keeps = !this.host;
    if (!this.host) this.riders = [this];
    this.police.share.of = 1;
    this.police.share.at = 0;
    this.loose.length = 0;
    this.items.reset();
    this.tellItems();
    Object.assign(this.score, createScore());
    clearWanted(this.wanted);
    this.wanted.streak = 0;
    this.wanted.golden = missionDef(this.mission.id).golden;
    this.goldenSnatches = 0;
    this.goldenTime = -1;
    this.escalatePending = false;
    this.forms = 0;
    this.knockTimes.fill(-Infinity);
    this.knockAt = 0;
    this.tubeWait = 0;
    this.disguise = 0;
    this.shoutWait = 0;
    this.lines.length = 0;
    this.echo.left = 0;
    this.outfitWait = 0;
    resetFlow(this.flow);
    this.courier.start();
    this.favoured = pickBuyer(this.buyerRng, this.fences, -1);
    this.buyerLeft = BUYERS.every;
    this.stashClock = 0;
    this.nearestOpenStash = -1;
    this.stashRadar.nearest = -1;
    this.blendTime = 0;
    this.police.clear();
    this.heli.clear();
    Object.assign(this.vape, createVape());
    this.creators.clear();
    this.mark = 0;
    this.cuts.clear();
    this.wayOut = null;
    this.tailed = 0;
    this.passage = null;
    this.passageWait = 0;
    this.pavementTimer = 0;
    this.knockGrace = 0;
    this.interaction.reset();
    for (const p of this.pickups) p.wait = 0;
    this.barks.reset();
    this.traffic.clear();
    this.peds.refill();
    this.cooldown = 0;
    this.second = -1;
    this.target = -1;
    this.busts = 0;
    this.condition.value = HEALTH.max;
    this.condition.still = 0;
    this.down = false;
  }

  /** True if some police unit currently has eyes on (x, z)-ish, i.e. on the player. */
  get policeWatching(): boolean {
    return this.police.units.some((u) => u.active && u.sees);
  }

  /** Heat drains slower while somebody has the rider on camera. */
  get decayScale(): number {
    return this.peds.filmed(this.who) > 0 ? REACT.filmDecay : 1;
  }

  /** Seconds a press of the button is still good for. */
  private wanting = 0;

  /** The phone within reach, if any. */
  get targetTier(): PhoneTier | null {
    return this.target >= 0 ? this.peds.peds[this.target]!.tier : null;
  }

  /** True when the snatch prompt should be on screen. */
  get canSnatchNow(): boolean {
    return this.target >= 0 && this.cooldown <= 0 && !upsideDown(this.bike.motion.stunt);
  }

  /** Somebody says something, if it is not too soon. */
  say(pool: BarkPool, urgent = false): void {
    const text = this.barks.pick(pool, urgent);
    if (text) this.emit({ type: 'radio', who: SPEAKER[pool] ?? '시티 패트롤', text, pool, line: (BARKS[pool] as readonly string[]).indexOf(text) });
  }

  emit(e: GameEvent): void {
    this.events.push(e);
    this.pending.push(e);
    if (e.type === 'impact' && e.intensity === 'heavy' && HEALTH.hurtSurfaces.includes(e.surface)) this.harm('wall', 0);
  }

  /** Damage the rider; reaching 0 sends them to hospital at the end of the tick. */
  /** What last hurt the rider, for the hospital's account (FB-1211-11). */
  private lastHurt: HurtCause = 'wall';
  private harm(cause: HurtCause, speed: number): void {
    this.lastHurt = cause;
    const amount = damageFor(cause, speed);
    const downed = hurt(this.condition, amount);
    this.emit({ type: 'hurt', cause, amount, value: this.condition.value });
    if (downed) this.down = true;
  }

  /** Hand the view everything that happened since it last asked. */
  drainEvents(out: GameEvent[]): GameEvent[] {
    out.length = 0;
    out.push(...this.pending);
    this.pending.length = 0;
    return out;
  }

  /** One fixed tick. `snatchPressed` is true on the tick the button went down. */
  step(dt: number, snatchPressed: boolean, useHeld = false, vapePressed = false, throwPressed = false): void {
    this.begin(dt, useHeld, vapePressed, throwPressed);
    this.stepStreet(dt);
    this.finish(dt, snatchPressed);
  }

  /** The street moves on, once a tick, however many are riding in it (VERSUS: `riders` are their probes). */
  stepStreet(dt: number, riders?: readonly PlayerProbe[]): void {
    this.peds.step(dt, this.probe, riders);
    this.lights.step(dt);
    this.traffic.step(dt, this.probe, riders);
  }

  /** The first half of a tick: what this rider does before the street answers. */
  begin(dt: number, useHeld = false, vapePressed = false, throwPressed = false): void {
    // Before anything can happen: what a press does is part of this tick too.
    this.events.length = 0;
    const use = throwPressed && this.items.held.length > 0;
    if (throwPressed && !use) this.throwJunk();
    this.useHeld = useHeld;
    if (vapePressed && canPuff(this.vape, this.profile.vapes)) {
      this.profile.vapes--;
      puff(this.vape);
      this.emit({ type: 'puff' });
    }
    if (tickVape(this.vape, dt) === 'cough') this.emit({ type: 'cough' });
    this.knockGrace = Math.max(0, this.knockGrace - dt);
    const { bike, score } = this;
    this.barks.step(dt);
    this.tubeWait = Math.max(0, this.tubeWait - dt);
    this.disguise = Math.max(0, this.disguise - dt);
    this.shoutWait = Math.max(0, this.shoutWait - dt);
    this.outfitWait = Math.max(0, this.outfitWait - dt);
    this.stashClock += dt;
    this.peds.acting = this.who;
    if (!this.match) this.courier.step(dt);
    if (!this.match && this.fences.length > 1 && (this.buyerLeft -= dt) <= 0) {
      this.buyerLeft += BUYERS.every;
      this.favoured = pickBuyer(this.buyerRng, this.fences, this.favoured);
      this.emit({ type: 'buyer_changed', venue: this.favoured });
    }
    this.nearestOpenStash = score.phonesHeld > 0 ? nearestOpen(this.flow, this.stashes, bike.curr.x, bike.curr.z, this.stashClock) : -1;
    this.stashRadar.now = this.stashClock;
    this.stashRadar.stars = this.wanted.stars;
    this.stashRadar.nearest = this.nearestOpenStash;
    if (this.echo.left > 0 && (this.echo.left -= dt) <= 0) {
      // From where they are now; only if still the same person, in shot, and nobody with something of their own to say is waiting.
      const q = this.peds.peds[this.echo.index];
      if (q?.active && this.lines.length === 0 && (q.x - this.echo.x) ** 2 + (q.z - this.echo.z) ** 2 < SHOUT.bystanderRange ** 2 && this.inShot(q.x, q.z)) this.cry('shout', q.x, q.z);
    }
    const hadCombo = score.combo > 0;
    tickScore(score, dt);
    this.cooldown = Math.max(0, this.cooldown - dt);

    const probe = this.probe;
    probe.x = bike.curr.x;
    probe.z = bike.curr.z;
    probe.vx = bike.motion.vx;
    probe.vz = bike.motion.vz;
    probe.boosting = bike.motion.boosting;
    probe.air = bike.motion.stunt.air;
    this.stepStunt(dt, probe);
    this.surface.at(probe.x, probe.z, this.ground);
    this.offRoad = !this.ground.road || bike.curr.y > GROUND_STEP;
    this.stepGround(dt, probe);
    // (The ways through and down lead out of the few streets a match is ridden in.)
    if (!this.match) {
      this.stepPassage(dt);
      this.stepCuts(dt, probe);
    }
    this.stepItems(dt, probe, use);
    this.hadCombo = hadCombo;
  }
  private hadCombo = false;

  /** The second half: what the street did to this rider, and what comes of it. */
  finish(dt: number, snatchPressed: boolean): void {
    const { bike, score, probe, who } = this;
    this.peds.acting = who;
    for (const grab of this.peds.grabs) {
      if ((grab.rider ?? 0) !== who) continue;
      if (grab.react === 'chaser') {
        const p = grab.landed ? losePhone(score) : null;
        if (p) this.emit({ type: 'reclaimed', value: p.value });
      } else if (grab.landed) this.knockOff('A HAVE-A-GO HERO', 'hero');
      else this.emit({ type: 'hero_missed' });
    }

    // FB-1211-19: whoever was knocked down gets up and says something about it.
    if (!this.host) for (const r of this.peds.risen) if (this.shoutWait <= 0 && this.victimDue <= 0 && this.barks.roll() < PEDS.getUp.shout) this.cry('hero', r.x, r.z);
    // GFX-LIFE: some of those who had to jump clear say so, from where they stand.
    if (!this.host) this.spoken(dt);
    if (!this.host) for (const r of this.peds.jumped) if (this.shoutWait <= 0 && this.victimDue <= 0 && this.barks.roll() < PEDS.brush.jump.shout) this.cry('hero', r.x, r.z);

    // Running someone over is never the way to score: it costs speed and the combo.
    for (const hit of this.peds.hits) {
      if ((hit.rider ?? 0) !== who) continue;
      const speed = Math.hypot(bike.motion.vx, bike.motion.vz);
      bike.motion.vx *= PEDS.knockBikeSpeedKeep;
      bike.motion.vz *= PEDS.knockBikeSpeedKeep;
      breakCombo(score);
      this.emit({ type: 'ped_hit', x: hit.x, z: hit.z, speed });
    }

    // Same for cars, only harder.
    for (const crash of this.traffic.crashes) {
      if ((crash.rider ?? 0) !== who) continue;
      const speed = Math.hypot(bike.motion.vx, bike.motion.vz);
      bike.motion.vx *= TRAFFIC.crashSpeedKeep;
      bike.motion.vz *= TRAFFIC.crashSpeedKeep;
      breakCombo(score);
      this.emit({ type: 'crash', x: crash.x, z: crash.z, speed, kind: crash.kind });
      if (speed > CARRY.knockSpeed) this.knockOff('TRAFFIC', 'traffic', speed);
    }

    const contact = this.traffic.contactOf(who);
    if (contact && !this.passage) {
      bike.shove(contact);
      probe.x = bike.curr.x;
      probe.z = bike.curr.z;
    }

    this.target = findSnatchTarget(this.peds.peds, probe.x, probe.z, reachAt(bike.speed));
    this.blendTime = this.isBlending(probe) ? this.blendTime + dt : 0;
    this.blending = this.blendTime >= BLEND.seconds;

    const quick = this.stepSecond(dt, probe);
    // A press a moment early waits for the phone to come within reach.
    if (snatchPressed) this.wanting = SNATCH.buffer;
    if (this.wanting > 0 && !this.passage && bike.motion.stun <= 0 && !upsideDown(bike.motion.stunt)) {
      this.wanting -= dt;
      if (this.target >= 0 && (quick || this.cooldown <= 0)) this.grab(this.target, quick, probe);
      else if (this.wanting <= 0 && this.target < 0) {
        this.cooldown = SNATCH.missCooldown;
        this.emit({ type: 'snatch_miss' });
      }
    }
    if (this.hadCombo && score.combo === 0) this.emit({ type: 'combo_lost' });

    rest(this.condition, dt, Math.abs(bike.speed) < HEALTH.rest.maxSpeed && this.wanted.stars === 0);
    this.stepWanted(dt, probe);
    if (this.down) this.bust('hospital');
    this.interaction.step(dt, this.findOffer(probe), this.useHeld);
    this.stepMission(dt, probe);
  }

  /** Held by the Patrol, or carried off by an ambulance: the bag goes, the heat goes, the run goes on. */
  private bust(how: 'patrol' | 'hospital', before: number = this.wanted.stars, by: string = how === 'hospital' ? this.lastHurt : 'foot'): void {
    const { score, wanted, police } = this;
    // In a match the count stands, and that is the end of it for this rider.
    if (this.match) this.out = how;
    const lost = this.match ? { phones: score.phonesHeld, value: 0 } : loseBag(score);
    if (!this.match) this.loose.length = 0;
    this.items.clear();
    this.tellItems();
    breakCombo(score);
    clearWanted(wanted);
    wanted.streak = 0;
    police.clear();
    this.heli.clear();
    // Patrol radio is the Patrol's line; the hospital has its own words.
    if (how === 'patrol') this.say('busted', true);
    police.holdSpawns(POLICE.respawnGrace);
    this.busts++;
    let fine = 0;
    if (how === 'hospital' && !this.match) {
      fine = fineFor(this.profile.cash);
      this.profile.cash -= fine;
      this.condition.value = HEALTH.respawn;
      this.condition.still = 0;
    } else if (this.down) {
      // Collapsed and caught in the same tick: the Patrol got there first, so no second bust.
      this.condition.value = HEALTH.respawn;
      this.condition.still = 0;
    }
    this.down = false;
    this.emit({ type: 'busted', lostPhones: lost.phones, lostValue: lost.value, how, fine, by });
    if (before > 0) this.emit({ type: 'wanted_changed', stars: 0, previous: before });
  }

  /** The phone a quick second tap would take: its owner has not looked up yet. */
  private stepSecond(dt: number, probe: PlayerProbe): boolean {
    if (this.second < 0) return false;
    this.secondLeft -= dt;
    const p = this.peds.peds[this.second]!;
    const near = (p.x - probe.x) ** 2 + (p.z - probe.z) ** 2 < SNATCH.second.reach ** 2;
    if (this.secondLeft > 0 && near && p.active && p.state === 'using_phone') {
      this.target = this.second;
      return this.cooldown <= 0;
    }
    // Too late: now they have seen.
    if (p.active && p.state === 'using_phone' && this.secondLeft <= 0) this.peds.spook(this.second, probe.x, probe.z);
    this.second = -1;
    return false;
  }

  /** Whoever is next along with a phone out, for a second tap. */
  private nextAlong(first: number, probe: PlayerProbe): number {
    const list = this.peds.peds;
    let best = -1;
    let bestD = SNATCH.second.reach ** 2;
    for (let i = 0; i < list.length; i++) {
      const p = list[i]!;
      if (i === first || !p.active || p.state !== 'using_phone') continue;
      // Where the bike will be in a moment.
      const d = (p.x - probe.x - probe.vx * SNATCH.second.lead) ** 2 + (p.z - probe.z - probe.vz * SNATCH.second.lead) ** 2;
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    }
    return best;
  }

  private grab(i: number, quick: boolean, probe: PlayerProbe): void {
    const { bike, score } = this;
    const ped = this.peds.peds[i]!;
    this.cooldown = SNATCH.cooldown;
    this.second = -1;
    this.target = -1;
    this.wanting = 0;
    // Two at a time is the limit of two hands.
    const next = quick ? -1 : this.nextAlong(i, probe);
    const x = ped.x;
    const z = ped.z;
    this.peds.takePhone(i, probe.x, probe.z);
    const seen = this.peds.alarm(x, z, this.witnessRadius(), i, next);
    // Nobody looks round during the anthem.
    const witnesses = this.items.still > 0 ? 0 : seen;
    const stirred = this.peds.stir(x, z, SNATCH.witnessRadius, i, this.mark > 0 ? CREATORS.markFilmers : 0, next);
    if (next >= 0) {
      this.second = next;
      this.secondLeft = SNATCH.second.window;
      this.cooldown = SNATCH.second.cooldown;
    }
    // GFX-LIFE: what they say comes at its moment in what they do (`spoken`), not here.
    void stirred;
    this.peds.gawk(x, z, i, next);
    this.victimDue = SAID.robbed.point + SAID.victimFirst;
    const tier = ped.tier;
    const flying = isFlying(bike.speed);
    const gain = registerSnatch(score, x, z, tier, this.wanted.golden ? 0 : this.wanted.stars, undefined, (flying ? SNATCH.flying.bonus : 0) + stuntBonus(bike.motion.stunt));
    bike.motion.stunt.style = 0;
    this.emit({ type: 'snatch', x, z, gain, combo: score.combo, witnesses, tier, ...(quick ? { double: true } : {}), ...(flying ? { flying: true } : {}) });
    if (score.phonesHeld === CARRY.heavy) this.emit({ type: 'bag_heavy' });
  }

  /** How far off a snatch is noticed. */
  private witnessRadius(): number {
    return SNATCH.witnessRadius * profileScale(this.score.phonesHeld) * (this.mark > 0 ? CREATORS.mark.witness : 1) * (this.disguise > 0 ? DISGUISE.witness : 1);
  }

  /** ITEMS (D-036): what is picked up, what is used, and what comes of it. */
  private stepItems(dt: number, probe: PlayerProbe, use: boolean): void {
    const { items, bike } = this;
    const able = !this.passage && bike.motion.stun <= 0;
    for (const kind of items.tick(dt, this.wanted.stars)) this.emit({ type: 'item_over', kind });
    const got = items.find(this.keeps ? dt : 0, probe.x, probe.z, able && bike.motion.stunt.air === 0);
    if (got === 'full') this.emit({ type: 'items_full' });
    else if (got) this.emit({ type: 'item_found', kind: got });
    if (use && able) this.useItem(probe);
    this.tellItems();
  }

  /** Which of the things held X would use now (-1: none of them would do anything here). */
  itemReady(at: { x: number; z: number } = this.bike.curr, reach?: readonly number[]): number {
    return this.items.held.findIndex((k) => {
      if (k === 'hands') return (reach ?? this.withinArms(at)).length > 0 || this.bagsInReach().length > 0;
      if (k === 'ball') return this.ahead() >= 0;
      if (k === 'horn') return this.others(VERSUS.items.horn.reach).length > 0;
      if (k === 'bird') return this.items.bird === null && this.fullest() >= 0;
      return true;
    });
  }

  /** VERSUS: the other riders no further off than this, and in sight. */
  others(far: number): Gameplay[] {
    const { x, z } = this.bike.curr;
    return this.riders.filter((r) => r !== this && r.out === null && Math.hypot(r.bike.curr.x - x, r.bike.curr.z - z) < far && this.los(x, z, r.bike.curr.x, r.bike.curr.z));
  }

  /** Whose bags an arm would reach into. */
  private bagsInReach(): Gameplay[] {
    return this.match ? this.others(ITEMS.hands.reach).filter((r) => r.score.phonesHeld > 0 && r.items.vest <= 0) : [];
  }

  /** Which rider a ball would go to: the one most nearly ahead (-1: nobody is). */
  ahead(): number {
    const B = VERSUS.items.ball;
    const { x, z } = this.bike.curr;
    const h = this.bike.motion.heading;
    let best = -1;
    let bestS: number = B.aim;
    for (const r of this.others(B.range)) {
      const [dx, dz] = [r.bike.curr.x - x, r.bike.curr.z - z];
      const s = (dx * Math.sin(h) - dz * Math.cos(h)) / (Math.hypot(dx, dz) || 1);
      if (s <= bestS) continue;
      bestS = s;
      best = this.riders.indexOf(r);
    }
    return best;
  }

  /** Whose bag has the most in it, but this one (-1: there is nothing in any). */
  fullest(): number {
    let best = -1;
    this.riders.forEach((r, i) => {
      if (r !== this && r.out === null && r.score.phonesHeld > (best < 0 ? 0 : this.riders[best]!.score.phonesHeld)) best = i;
    });
    return best;
  }

  /** The oldest thing that would do something here. */
  private useItem(probe: PlayerProbe): void {
    const { held } = this.items;
    const reach = held.includes('hands') ? this.withinArms(probe) : [];
    const i = this.itemReady(probe, reach);
    if (i < 0) {
      // Nothing here for it to do: the key does what it otherwise would.
      if (!this.throwJunk()) this.emit({ type: 'item_idle', kind: held[0]! });
      return;
    }
    const kind = held[i]!;
    held.splice(i, 1);
    const h = this.bike.motion.heading;
    const behind = (m: number): { x: number; z: number } => {
      const at = { x: probe.x - Math.sin(h) * m, z: probe.z + Math.cos(h) * m };
      return this.los(probe.x, probe.z, at.x, at.z) ? at : { x: probe.x, z: probe.z };
    };
    let at = { x: probe.x, z: probe.z };
    if (kind === 'hands') {
      const bags = this.bagsInReach();
      const spots = [...reach.map((k) => this.peds.peds[k]!), ...bags.map((r) => r.bike.curr)].map(({ x, z }) => ({ x, z }));
      this.emit({ type: 'item_used', kind, ...at, at: spots });
      if (reach.length > 0) this.manyHands(reach, probe);
      for (const r of bags) {
        const got = takeOut(r.score, VERSUS.items.hands.takes);
        putBack(this.score, got);
        r.emit({ type: 'robbed', by: this.name, what: 'hands', phones: got.length });
      }
      return;
    }
    if (kind === 'banana') {
      at = behind(ITEMS.banana.behind);
      this.items.drop(at.x, at.z);
    } else if (kind === 'queue') {
      at = behind(ITEMS.queue.behind);
      const line = planLine(at.x, at.z, h, this.los);
      this.items.queue(line);
      this.peds.join(line);
    } else if (kind === 'stand') this.items.stand();
    else if (kind === 'vest') this.items.vest = VERSUS.items.vest.lasts;
    else if (kind === 'ball') {
      const i = this.ahead();
      const { bike } = this.riders[i]!;
      this.items.balls.push(bowl(probe, { x: bike.curr.x, z: bike.curr.z, vx: bike.motion.vx, vz: bike.motion.vz }, i));
    } else if (kind === 'bird') this.items.bird = { ...at, px: at.x, pz: at.z, to: this.fullest(), back: false, phones: [] };
    else if (kind === 'horn') {
      // (Off the ground there is nothing to fall off.)
      for (const r of this.others(VERSUS.items.horn.reach)) if (r.exposed && r.items.vest <= 0) {
        r.rammed(this.name, 'side', kind);
        this.emit({ type: 'ram_landed', who: r.name, how: 'side', taken: 0, what: kind });
      }
    } else {
      at = behind(ITEMS.feed.behind);
      this.items.feed(at.x, at.z);
    }
    this.emit({ type: 'item_used', kind, ...at });
  }

  /** Everybody with a phone out whom an arm would reach, the nearest first. */
  private withinArms(probe: { x: number; z: number }): number[] {
    const H = ITEMS.hands;
    const far = (i: number): number => (this.peds.peds[i]!.x - probe.x) ** 2 + (this.peds.peds[i]!.z - probe.z) ** 2;
    const out: number[] = [];
    this.peds.peds.forEach((p, i) => {
      if (p.active && p.state === 'using_phone' && far(i) < H.reach ** 2 && this.los(probe.x, probe.z, p.x, p.z)) out.push(i);
    });
    return out.sort((a, b) => far(a) - far(b)).slice(0, H.most);
  }

  /** Many Hands: all of them at once. One link of the combo, one crime, and a little more heat for each after the first. */
  private manyHands(list: readonly number[], probe: PlayerProbe): void {
    const { score, peds } = this;
    const before = score.phonesHeld;
    this.cooldown = SNATCH.cooldown;
    this.second = this.target = -1;
    this.wanting = 0;
    const took = list.map((i) => ({ x: peds.peds[i]!.x, z: peds.peds[i]!.z, tier: peds.peds[i]!.tier }));
    for (const i of list) peds.takePhone(i, probe.x, probe.z);
    const seen = peds.alarm(probe.x, probe.z, this.witnessRadius());
    peds.stir(probe.x, probe.z, SNATCH.witnessRadius, list[0]!, this.mark > 0 ? CREATORS.markFilmers : 0);
    peds.gawk(probe.x, probe.z, list[0]!);
    this.victimDue = SAID.robbed.point + SAID.victimFirst;
    took.forEach(({ x, z, tier }, n) => {
      const gain = n === 0 ? registerSnatch(score, x, z, tier, this.wanted.golden ? 0 : this.wanted.stars) : alsoTake(score, tier);
      this.emit({ type: 'snatch', x, z, gain, combo: score.combo, witnesses: this.items.still > 0 ? 0 : seen, tier, ...(n > 0 ? { also: true } : {}) });
    });
    if (before < CARRY.heavy && score.phonesHeld >= CARRY.heavy) this.emit({ type: 'bag_heavy' });
  }

  /** Everybody whom it concerns is told what is going on. */
  private tellItems(): void {
    const { items, police } = this;
    const line = this.riders.find((r) => r.items.line)?.items.line ?? null;
    if (!line) this.peds.leave();
    this.peds.still = this.traffic.still = this.creators.still = this.courier.still = this.riders.some((r) => r.items.still > 0);
    this.traffic.line = line;
    police.still = items.patrolStill > 0;
    police.line = items.patrolLine > 0 ? items.line : null;
    police.flock = items.flock;
  }

  /** Whoever of the Patrol has come to a skin. */
  private stepSkins(): void {
    for (const s of this.items.skins)
      this.police.units.forEach((u) => {
        if (!u.active || u.stun > 0 || (u.state !== 'chase' && u.state !== 'search') || s.had.includes(u.who)) return;
        if ((u.x - s.x) ** 2 + (u.z - s.z) ** 2 > ITEMS.banana.reach[u.kind] ** 2) return;
        s.had.push(u.who);
        this.police.slip(u);
        this.emit({ type: 'slipped', kind: u.kind, x: u.x, z: u.z });
      });
  }

  /** A quick second tap would take another phone. */
  get canSnatchAgain(): boolean {
    return this.second >= 0;
  }

  /** Short status flags for the HUD. */
  pips(): string[] {
    const out: string[] = [];
    if (this.wanted.golden && this.goldenTime >= 0 && !this.mission.tutorial) out.push(`GOLDEN HOUR: ${this.goldenSnatches} ${this.goldenSnatches === 1 ? 'INCIDENT' : 'INCIDENTS'}, 0 FORMS READ`);
    if (this.items.still > 0) out.push(`THE STREET IS STANDING ${Math.ceil(this.items.still)}s`);
    if (this.items.line) out.push(`QUEUEING ${Math.ceil(this.items.line.left)}s`);
    if (this.items.flock) out.push(`PIGEONS ${Math.ceil(this.items.flock.left)}s`);
    if (this.items.vest > 0) out.push(`HI-VIS ${Math.ceil(this.items.vest)}s`);
    if (this.disguise > 0) out.push(`NEW LOOK ${Math.ceil(this.disguise)}s`);
    if (this.blending && this.wanted.stars > 0) out.push('BLENDING IN');
    const held = this.score.phonesHeld;
    if (isHeavy(held)) out.push('HEAVY BAG: SLOWER, AND WANTED ON CAMERA');
    else if (held >= CARRY.noticed) out.push('BULGING BAG: EASIER TO NOTICE');
    if (this.vape.phase === 'buff') out.push(`FOGGED ${Math.ceil(this.vape.left)}s`);
    if (this.vape.phase === 'cough') out.push('COUGHING');
    if (this.mark > 0) out.push(`MARKED ${Math.ceil(this.mark)}s`);
    if (this.peds.filmed(this.who) > 0 && this.wanted.stars > 0) out.push("YOU'RE ON SOMEONE'S STORIES");
    return out;
  }

  get vehicle(): (typeof VEHICLES)[VehicleId] {
    return VEHICLES[this.vehicleId];
  }

  /** Which ride it is: the profile's, or the one lent for a match. */
  get vehicleId(): VehicleId {
    return this.lent ?? this.profile.vehicle;
  }

  /** Ride whatever the profile says is being ridden (start of a run, after a purchase). */
  applyVehicle(): void {
    this.bike.tuning = this.lent ? { ...vehicleTuning({ vehicle: this.lent, battery: false, tyres: false }), ...VERSUS.fit } : vehicleTuning(this.profile);
    this.bike.motion.charge = Math.min(this.bike.motion.charge, this.bike.tuning.boostTank);
  }

  /** The golden hour ends once enough phones have gone AND enough time has passed. */
  private stepGolden(dt: number): void {
    const { wanted } = this;
    // The tutorial says itself when the Patrol is to come.
    if (!wanted.golden || this.goldenTime < 0 || this.mission.tutorial) return;
    this.goldenTime += dt;
    if (this.goldenSnatches < WANTED.goldenSnatches || this.goldenTime < WANTED.goldenSeconds) return;
    // Counting starts now, from nothing (D-023). The first star after this is the escalation.
    endGolden(wanted);
    this.escalatePending = true;
    this.emit({ type: 'golden_over' });
  }

  /** Whether a knockdown now still fits in this rolling second; if it does, it is written down. */
  private knockCounts(): boolean {
    const n = Math.min(this.knockTimes.length, WANTED.knockdownsPerSecond);
    if (n <= 0 || this.knockClock - this.knockTimes[this.knockAt]! < WANTED.knockWindow) return false;
    this.knockTimes[this.knockAt] = this.knockClock;
    this.knockAt = (this.knockAt + 1) % n;
    return true;
  }

  /** A phone or a person gone down counts towards the golden hour. Nobody is coming; for a phone, there is a form. */
  private goldenCount(x: number, z: number, kind: 'snatch' | 'knockdown'): void {
    this.goldenSnatches++;
    if (this.goldenTime < 0) this.goldenTime = 0;
    if (kind === 'knockdown') return;
    const officer = this.police.units.some((u) => u.active && u.state === 'post' && Math.hypot(u.x - x, u.z - z) < WANTED.goldenOfficer);
    if (officer || this.goldenSnatches % 2 === 0) {
      this.forms++;
      // Deterministic, invented, and always a digit longer.
      let n = '';
      for (let i = 0; i < 4 + this.forms; i++) n += String((i * 7 + this.forms * 3 + this.goldenSnatches) % 10);
      this.emit({ type: 'reference', number: n });
    }
    this.say(officer ? 'officer' : 'online', officer);
  }

  /** Ned throws dye. Ned is not the law. */
  private stepCreators(dt: number, probe: PlayerProbe): void {
    const { wanted, creators } = this;
    this.mark = Math.max(0, this.mark - dt);
    if (this.match) return;
    const t = creators.step(dt, { x: probe.x, z: probe.z, vx: probe.vx, vz: probe.vz, boosting: probe.boosting === true, covered: this.passage !== null, air: probe.air ?? 0 }, wanted.stars, isHeavy(this.score.phonesHeld));
    if (t.arrived) this.emit({ type: 'creator' });
    if (t.sprayed) {
      if (t.sprayed === 'hit') {
        // A second coat refreshes the first; it does not stack.
        this.mark = CREATORS.mark.time;
        this.say('ned', true);
      }
      this.emit({ type: 'sprayed', hit: t.sprayed === 'hit' });
    }
    if (t.knocked && wanted.stars > 0) addHeat(wanted, CREATORS.hitHeat);
    if (t.knocked) this.emit({ type: 'creator_down' });
  }

  wash(where: string): void {
    this.mark = 0;
    this.emit({ type: 'washed', where });
  }

  private washOffer(probe: PlayerProbe): Offer | null {
    if (this.mark <= 0) return null;
    const M = CREATORS.mark;
    const v = this.washes.find((q) => Math.hypot(q.x - probe.x, q.z - probe.z) < VEHICLE_RULES.shopRadius);
    if (v) return { id: `wash:${v.id}`, label: `빨간 염색 씻기: ${v.name}`, hold: M.washHold, run: () => this.wash(v.name) };
    const f = this.fountain;
    if (f && Math.hypot(f.x - probe.x, f.z - probe.z) < M.fountainRadius) return { id: 'wash:fountain', label: '정원 분수에서 씻기', hold: M.fountainHold, run: () => this.wash('FOUNTAIN') };
    return null;
  }

  /** Put the bag away: it becomes cash nobody can take back. */
  bank(where: string): void {
    const { phones, cash, bonus } = bankBag(this.score);
    if (phones === 0) return;
    this.profile.cash += cash;
    this.emit({ type: 'banked', phones, cash, bonus, where });
  }

  /** Sell the bag over a counter. Nobody serves a rider who is dripping red. */
  sell(kind: string, where: string, venue = -1): 'ok' | 'empty' | 'marked' | 'no' {
    if (!isFence(kind)) return 'no';
    if (this.mark > 0) return 'marked';
    if (this.score.phonesHeld === 0) return 'empty';
    const { phones, cash, bonus } = bankBag(this.score, (p) => sellPrice(kind, p, venue >= 0 && venue === this.favoured ? BUYERS.bonus : 1));
    this.profile.cash += cash;
    this.emit({ type: 'banked', phones, cash, bonus, where });
    return 'ok';
  }

  /** Chuck the least valuable Anadroid in the bag. It smashes a way ahead, and anyone looking for you goes to see. */
  throwJunk(): boolean {
    const { bike, score } = this;
    const i = score.bag.findIndex((p) => p.tier === 'battered');
    if (i < 0 || this.passage || bike.motion.stun > 0) return false;
    score.bag.splice(i, 1);
    score.phonesHeld = score.bag.length;
    const h = bike.motion.heading;
    const x = bike.curr.x + Math.sin(h) * THROW.distance;
    const z = bike.curr.z - Math.cos(h) * THROW.distance;
    this.emit({ type: 'thrown', x, z });
    // Only a decoy if they have lost sight of you; nobody falls for it while watching you throw it.
    if (this.wanted.stars >= THROW.minStars && !this.wanted.seen && this.wanted.stars < 5) {
      this.police.track(x, z);
      this.say('decoy', true);
    }
    return true;
  }

  fillBoost(): void {
    this.bike.motion.charge = this.bike.tuning.boostTank;
  }

  /** Thrown off the bike: everything carried goes everywhere. */
  knockOff(cause: string, hurtBy?: HurtCause, speed = 0): void {
    if (this.knockGrace > 0 || this.passage) return;
    this.knockGrace = CARRY.knockTime + CARRY.knockGrace;
    this.bike.motion.stun = CARRY.knockTime;
    breakCombo(this.score);
    // In a match every fall costs the same, and it is on the road for anybody.
    const spilt = this.match ? this.spill(this.bike.curr) : null;
    const lost = spilt ? { phones: spilt.length, value: spilt.reduce((n, p) => n + p.value, 0) } : loseBag(this.score);
    this.emit({ type: 'knocked_off', cause, phones: lost.phones, value: lost.value });
    if (hurtBy) this.harm(hurtBy, speed);
  }

  /** STUNTS (D-036): what the bike did in the air or on one wheel, and phones lying about. */
  private stepStunt(dt: number, probe: PlayerProbe): void {
    const note = this.bike.motion.stunt.note;
    if (note?.what === 'hop') this.emit({ type: 'hop' });
    else if (note?.what === 'wheelie') this.emit({ type: 'wheelie', seconds: note.seconds });
    else if (note?.what === 'landed') this.emit({ type: 'landed', trick: note.trick, turns: note.turns });
    else if (note?.what === 'fell') this.fallOff(probe);
    if (this.loose.length === 0) return;
    // Wheels on the ground, and somebody on the bike to reach down.
    const { got, gone } = gather(this.loose, this.keeps ? dt : 0, probe.x, probe.z, this.bike.motion.stun <= 0 && !this.passage && this.bike.motion.stunt.air === 0, this.who);
    if (got.length > 0) {
      putBack(this.score, got);
      this.emit({ type: 'gathered', phones: got.length });
    }
    if (gone > 0) this.emit({ type: 'loose_gone', phones: gone });
  }

  /** Off a stunt, by one's own doing: half the bag is on the road, to be had back. */
  private fallOff(probe: PlayerProbe): void {
    // Indoors by now: nobody saw, and the phones would lie at the wrong door.
    if (this.passage) return;
    this.bike.motion.stun = CARRY.knockTime;
    this.knockGrace = Math.max(this.knockGrace, CARRY.knockTime + CARRY.knockGrace);
    breakCombo(this.score);
    const lost = this.spill(probe);
    this.emit({ type: 'fell', phones: lost.length, value: lost.reduce((sum, p) => sum + p.value, 0) });
  }

  /** Half the bag, on the road; in a match far less (`VERSUS.ram.drops`), as there people come off all the time. */
  private spill(at: { x: number; z: number }): Phone[] {
    const lost = this.match ? takeOut(this.score, Math.max(VERSUS.ram.drops.least, Math.round(this.score.phonesHeld * VERSUS.ram.drops.share))) : dropHalf(this.score);
    this.loose.push(...scatter(lost, at.x, at.z, this.spillRng, this.los, this.who));
    return lost;
  }

  /** VERSUS: whether a rival could knock this rider off now. */
  get exposed(): boolean {
    return this.knockGrace <= 0 && !this.passage && this.out === null && this.bike.motion.stunt.air === 0;
  }

  /** D-058: the last time they were (`count` says there has been another), how, and which way they went. */
  struck: { count: number; how: RamKind; x: number; z: number } = { count: 0, how: 'side', x: 0, z: 0 };

  /** VERSUS: another rider has knocked this one off, or their skin has. What the other has out of the bag for it (`VERSUS.ram.takes`). */
  rammed(by: string, how: RamKind = 'side', what?: ItemKind, way?: { x: number; z: number }): Phone[] {
    const { motion } = this.bike;
    motion.stun = CARRY.knockTime;
    if (way) {
      // D-058: sent off the way they were hit, and off the ground.
      const { push, up } = BLOW[how];
      motion.vx += way.x * push;
      motion.vz += way.z * push;
      motion.stunt.air = Math.max(motion.stunt.air, 1e-3);
      motion.stunt.vy = up;
    }
    this.struck = { count: this.struck.count + 1, how, x: way?.x ?? Math.sin(motion.heading), z: way?.z ?? -Math.cos(motion.heading) };
    this.knockGrace = CARRY.knockTime + CARRY.knockGrace;
    breakCombo(this.score);
    const taken = takeOut(this.score, VERSUS.ram.takes[how]);
    const { length } = this.spill(this.bike.curr);
    this.emit({ type: 'rammed', by, how, taken: taken.length, phones: length, ...(what ? { what } : {}) });
    return taken;
  }

  /** The fence paying well just now. */
  favouredVenue(): NavVenue | null {
    return this.doorById.get(this.favoured) ?? null;
  }

  /** The nearest stash that is open (null with nothing to stash, or with every one shut). */
  nearestStash(): StashPoint | null {
    return this.nearestOpenStash >= 0 ? this.stashes[this.nearestOpenStash]! : null;
  }

  /** What to save up for: the next ride up from the best one owned, and the nearest place that sells it. */
  nextRide(): { id: VehicleId; name: string; price: number; afford: boolean; shop: NavVenue } | null {
    const have = Math.max(...this.profile.owned.map((v) => VEHICLES[v].price));
    const id = (Object.keys(VEHICLES) as VehicleId[]).find((v) => VEHICLES[v].price > have);
    if (!id) return null;
    let best: NavVenue | null = null;
    let bestD = Infinity;
    for (const s of this.shops) {
      const d = Math.hypot(s.x - this.bike.curr.x, s.z - this.bike.curr.z);
      if (s.kind === 'bikes' && d < bestD) {
        bestD = d;
        best = s;
      }
    }
    const { name, price } = VEHICLES[id];
    return best ? { id, name, price, afford: this.profile.cash >= price, shop: best } : null;
  }

  /** A hungry rider's goal: the nearest place that serves a meal the bank covers, or null when nobody would sell one just now. */
  hungryFor(): NavVenue | null {
    if (this.condition.value >= FOOD.suggestBelow || this.wanted.stars > FOOD.maxStars) return null;
    let best: NavVenue | null = null;
    let bestD = Infinity;
    for (const f of this.food) {
      if (this.profile.cash < FOOD[f.kind as FoodKind].price) continue;
      const d = Math.hypot(f.x - this.bike.curr.x, f.z - this.bike.curr.z);
      if (d < bestD) { bestD = d; best = f; }
    }
    return best;
  }

  /** The same, once the bank will cover it. */
  nextPurchase(): { name: string; shop: NavVenue } | null {
    const r = this.nextRide();
    return r?.afford ? r : null;
  }

  /** A stash is also a place to change your hood, if you are being looked for. */
  private useStash(i: number): void {
    this.bank(this.stashes[i]!.name);
    // The courier is never shut for stocktake and nobody watches it.
    const { heat } = i === this.courierAt ? { heat: 0 } : useStashAt(this.flow, i, this.stashClock, this.wanted.stars);
    if (heat > 0 && this.wanted.stars > 0) addHeat(this.wanted, heat);
    if (this.wanted.stars > 0 && this.outfitWait <= 0) {
      this.outfitWait = DISGUISE.outfitCooldown;
      this.newDescription('hood');
    }
  }

  /**
   * An outfit change at the clothes shop. It is a disguise only when somebody is looking for the rider and the last change
   * (stash hood or outfit, one shared wait) is old enough; otherwise it is only clothes.
   */
  changeOutfit(): 'disguised' | 'waiting' | 'plain' {
    if (this.wanted.stars <= 0) return 'plain';
    if (this.outfitWait > 0) return 'waiting';
    this.outfitWait = DISGUISE.outfitCooldown;
    this.newDescription('outfit');
    return 'disguised';
  }

  /** The Patrol is now looking for somebody who no longer looks like this. */
  newDescription(how: 'hood' | 'bike' | 'jacket' | 'outfit'): void {
    // A new jacket or outfit changes the top half, so the Patrol is further off; both look like the jacket to the sight rules.
    this.jacket = how === 'jacket' || how === 'outfit';
    this.disguise = how === 'outfit' ? OUTFITS.wearDisguise : how === 'jacket' ? DISGUISE.jacket : how === 'bike' ? DISGUISE.swap : DISGUISE.stash;
    // An outfit shows on the rider's torso (BikeView.setOutfit), so it does not also tint the whole rider.
    this.disguiseTint = how === 'jacket' ? DISGUISE.jacketTint : how === 'hood' ? DISGUISE.stashTint : 0xffffff;
    if (this.wanted.stars > 0 && !this.wanted.seen) this.wanted.heat *= DISGUISE.heatKeep;
    this.emit({ type: 'disguise', how });
  }

  /** Walking pace, enough people, and no officer close enough to know better. */
  private isBlending(probe: PlayerProbe): boolean {
    if (Math.abs(this.bike.speed) > BLEND.maxSpeed || this.passage || this.heli.sees) return false;
    for (const u of this.police.units) if (u.active && u.state !== 'post' && u.sees && Math.hypot(u.x - probe.x, u.z - probe.z) < BLEND.tooClose) return false;
    let n = 0;
    for (const p of this.peds.peds) if (p.active && p.state !== 'alarmed' && p.state !== 'knocked' && (p.x - probe.x) ** 2 + (p.z - probe.z) ** 2 < BLEND.radius ** 2) n++;
    return n >= BLEND.people;
  }

  /** The victim says so, always; somebody close by may take it up. */
  private inShot(x: number, z: number): boolean {
    return onScreen(this.bike.curr.x, this.bike.curr.z, this.bike.motion.heading, x, z);
  }

  /** Whether walker `p` is still doing what a line of `pool` goes with (a pooled walker may be somebody else by now). */
  private stillAt(p: Ped, pool: 'victim' | 'chaser' | 'hero' | 'filmer'): boolean {
    if (!p.active || p.state === 'knocked') return false;
    if (pool === 'victim') return p.robbed >= 0 && p.speed < SAID.standing;
    if (pool === 'filmer') return p.state === 'film';
    return p.state === 'chase' && (p.react === 'hero') === (pool === 'hero');
  }

  /**
   * GFX-LIFE: lines are said at their moment in what the speaker is doing, by somebody in shot, one voice at a time:
   * the victim first, then a chaser, a hero, a filmer. A line that has missed its moment is not said.
   */
  private spoken(dt: number): void {
    const { peds } = this.peds;
    // One line for each kind of thing being done, however many are doing it.
    for (const beat of this.peds.beats) if (!this.lines.some((l) => l.pool === beat.pool)) this.lines.push({ index: beat.index, pool: beat.pool, age: 0 });
    this.victimDue = Math.max(0, this.victimDue - dt);
    for (let k = this.lines.length - 1; k >= 0; k--) {
      const l = this.lines[k]!;
      if ((l.age += dt) > SAID.stale || (l.pool === 'victim' && !this.stillAt(peds[l.index]!, 'victim'))) this.lines.splice(k, 1);
    }
    if (this.shoutWait > 0 || this.lines.length === 0) return;
    let k = -1;
    for (const pool of SPOKEN_ORDER) if ((k = this.lines.findIndex((l) => l.pool === pool)) >= 0) break;
    // Nobody talks over a victim who is about to speak.
    if (this.lines[k]!.pool !== 'victim' && this.victimDue > 0) return;
    const line = this.lines.splice(k, 1)[0]!;
    const p = peds[line.index]!;
    if (this.stillAt(p, line.pool) && this.inShot(p.x, p.z)) {
      this.cry(line.pool === 'victim' && p.tier === 'battered' ? 'brik' : line.pool, p.x, p.z);
      if (line.pool !== 'victim' || this.echo.left > 0) return;
      // Somebody close by, and in shot, may take it up.
      const near = peds.findIndex((q, i) => q.active && i !== line.index && q.state !== 'knocked' && (q.x - p.x) ** 2 + (q.z - p.z) ** 2 < SHOUT.bystanderRange ** 2 && this.inShot(q.x, q.z));
      if (near >= 0 && this.barks.roll() < SHOUT.bystander) {
        this.echo.left = SHOUT.delay;
        this.echo.index = near;
        this.echo.x = peds[near]!.x;
        this.echo.z = peds[near]!.z;
      }
      return;
    }
    // Out of shot, or no longer at it: the nearest in shot doing the same says it; for a victim, somebody who saw. Otherwise nobody does.
    let best = -1;
    let bd = SHOUT.bystanderRange ** 2;
    for (let i = 0; i < peds.length; i++) {
      const q = peds[i]!;
      if (!q.active || i === line.index || q.state === 'knocked') continue;
      if (line.pool === 'victim' ? !(q.state === 'alarmed' || q.alarmIn > 0 || q.act > 0) : !this.stillAt(q, line.pool)) continue;
      const d2 = (q.x - p.x) ** 2 + (q.z - p.z) ** 2;
      if (d2 < bd && this.inShot(q.x, q.z)) {
        best = i;
        bd = d2;
      }
    }
    if (best >= 0) this.cry(line.pool === 'victim' ? 'shout' : line.pool, peds[best]!.x, peds[best]!.z);
  }

  private cry(pool: BarkPool, x: number, z: number): void {
    const text = this.barks.line(pool);
    if (!text) return;
    this.shoutWait = SHOUT.gap;
    this.emit({ type: 'shout', x, z, text, pool, line: (BARKS[pool] as readonly string[]).indexOf(text) });
  }

  /** Stairs down to the Deep Line. */
  private tubeOffer(probe: PlayerProbe): Offer | null {
    const i = this.tube.findIndex((d) => Math.hypot(d.x - probe.x, d.z - probe.z) < TUBE.radius);
    const d = this.tube[i];
    if (!d) return null;
    const blocked = !this.vehicle.tight ? '계단에 너무 넓습니다' : this.tubeWait > 0 ? '다음 열차를 기다리세요' : undefined;
    return { id: d.id, label: `${d.name}행, 지하로`, ...(blocked ? { blocked } : {}), hold: TUBE.hold, run: () => this.goUnderground(d) };
  }

  private goUnderground(d: TubeDoor): void {
    const to = this.tube[d.other]!;
    this.tubeWait = TUBE.cooldown;
    const door = (t: TubeDoor): NavVenue => ({ id: -1, kind: 'arcade', name: t.name, x: t.x, z: t.z, h: t.h, street: '' });
    this.passage = { from: door(d), to: door(to), left: TUBE.ride, speed: TUBE.exitSpeed };
    // As far as anyone above knows, you were last seen on the stairs.
    this.police.drop(d.x, d.z);
    this.heli.sees = false;
    if (this.wanted.stars > 0) {
      this.wanted.alert = 0;
      this.wanted.seen = false;
      this.wanted.unseenTime = Math.max(this.wanted.unseenTime, rulesForStars(this.wanted.stars).hideDelay);
      this.say('tube', true);
    }
    this.emit({ type: 'passage', name: d.name, time: TUBE.ride });
  }

  /** What the use key would do here. */
  private findOffer(probe: PlayerProbe): Offer | null {
    if (this.passage || this.bike.motion.stun > 0) return null;
    if (this.match) return null;
    // The courier is the one stash that works on the move: alongside, at up to its own speed and a little over.
    const mate = this.courierOffer(probe);
    if (mate && !mate.blocked) return mate;
    if (Math.abs(this.bike.speed) > INTERACT.maxSpeed) return this.passingShop(probe);
    const early = this.tubeOffer(probe) ?? this.washOffer(probe);
    if (early) return early;
    // A stash that will not take the bag does not hide the counter it shares a spot with.
    const stash = this.stashOffer(probe);
    if (stash && !stash.blocked) return stash;
    const food = this.foodOffer(probe);
    // Both refusing (a shut café stash above two stars): say the stash's reason, not the kitchen's.
    if (stash?.blocked && food?.blocked) return stash;
    return food ?? this.shopOffer(probe) ?? stash ?? mate;
  }

  /** Riding past the place that sells the next ride with the money for it. */
  private passingShop(probe: PlayerProbe): Offer | null {
    const r = this.nextPurchase();
    if (!r || this.wanted.stars > 0 || this.target >= 0 || Math.hypot(r.shop.x - probe.x, r.shop.z - probe.z) > VEHICLE_RULES.shopCall) return null;
    return { id: 'passing', label: '', blocked: `PULL UP HERE FOR THE ${r.name}`, hold: 1, run: () => undefined };
  }

  private shopOffer(probe: PlayerProbe): Offer | null {
    const v = this.shops.find((q) => Math.hypot(q.x - probe.x, q.z - probe.z) < (q.kind === 'bikes' ? VEHICLE_RULES.rideShopRadius : VEHICLE_RULES.shopRadius));
    if (!v) return null;
    const next = v.kind === 'bikes' ? this.nextRide() : null;
    const label = v.kind !== 'bikes' ? v.name : next?.afford ? `${next.name} 구입: £${next.price}` : '탈것 살펴보기';
    return { id: `shop:${v.id}`, label, ...(this.wanted.seen ? { blocked: '저 무리 너머로는 안 됩니다' } : {}), hold: VEHICLE_RULES.shopHold, run: () => this.emit({ type: 'open_shop', venue: v.id }) };
  }

  private foodOffer(probe: PlayerProbe): Offer | null {
    const v = this.food.find((q) => Math.hypot(q.x - probe.x, q.z - probe.z) < FOOD.radius);
    if (!v) return null;
    const kind = v.kind as FoodKind;
    const meal = FOOD[kind];
    const blocked = this.wanted.stars > FOOD.maxStars ? '그런 상태로는 주방에서 받지 않습니다'
      : this.condition.value >= HEALTH.max ? '배가 부릅니다'
      : this.profile.cash < meal.price ? '은행 잔고가 부족합니다' : undefined;
    return { id: `food:${v.id}`, kind, label: `${v.name}에서 식사: £${meal.price}`, ...(blocked ? { blocked } : {}), hold: meal.hold, run: () => {
      const before = this.condition.value;
      if (eat(this.profile, this.condition, kind) === 'ok') this.emit({ type: 'ate', kind, healed: this.condition.value - before, where: v.name });
    } };
  }

  private stashOffer(probe: PlayerProbe): Offer | null {
    const n = this.score.phonesHeld;
    if (n === 0) return null;
    // A repair shop's back room is behind its counter. An open stash in reach beats a shut one beside it.
    let i = -1;
    for (let k = 0; k < this.stashes.length; k++) {
      const q = this.stashes[k]!;
      if (q.kind === 'repair' || q.kind === 'courier' || Math.hypot(q.x - probe.x, q.z - probe.z) >= STASH.radius) continue;
      if (i < 0) i = k;
      if (isOpen(this.flow, k, this.stashClock)) { i = k; break; }
    }
    if (i < 0) return null;
    const s = this.stashes[i]!;
    const shut = !isOpen(this.flow, i, this.stashClock);
    const near = shut ? nearestOpen(this.flow, this.stashes, probe.x, probe.z, this.stashClock) : -1;
    const blocked = this.heli.sees ? '조명 아래에서는 안 됩니다' : this.wanted.seen ? '보고 있는 동안에는 안 됩니다' : shut ? this.closedText(near, probe) : undefined;
    const watched = this.wanted.stars > 0 && isSwept(this.flow, i, this.stashClock) ? ' (감시 중)' : '';
    return { id: `stash:${s.x},${s.z}`, label: `휴대폰 ${n}대 맡기기${haulBonus(n) > 0 ? ` (+${Math.round(haulBonus(n) * 100)}%)` : ''}: ${s.name}${watched}`, ...(blocked ? { blocked } : {}), hold: STASH.hold[s.kind], run: () => this.useStash(i) };
  }

  /** The courier alongside, with a bag to hand over. */
  private courierOffer(probe: PlayerProbe): Offer | null {
    const n = this.score.phonesHeld;
    if (n === 0 || !this.courier.near(probe.x, probe.z) || Math.abs(this.bike.speed) > COURIER.speed + COURIER.speedMargin) return null;
    const blocked = this.heli.sees ? '조명 아래에서는 안 됩니다' : this.wanted.seen ? '보고 있는 동안에는 안 됩니다' : undefined;
    const i = this.courierAt;
    return { id: 'stash:courier', label: `휴대폰 ${n}대 맡기기${haulBonus(n) > 0 ? ` (+${Math.round(haulBonus(n) * 100)}%)` : ''}: ${COURIER.name}`, ...(blocked ? { blocked } : {}), hold: COURIER.hold, run: () => this.useStash(i) };
  }

  /** Why a shut stash will not take the bag, and where the next one is. */
  private closedText(near: number, probe: PlayerProbe): string {
    if (near < 0) return '모든 맡기기 지점이 재고 조사 중입니다';
    const o = this.stashes[near]!;
    return `재고 조사 중. 가장 가까운 지점: ${o.name}, ${compass(o.x - probe.x, o.z - probe.z)}`;
  }

  /** Boost pickups, and what riding on the pavement costs. */
  private stepGround(dt: number, probe: PlayerProbe): void {
    const { bike } = this;
    const edge = this.ground.edge >= 0 ? this.surface.width(this.ground.edge) / 2 : 0;
    this.onPavement = bike.curr.y > GROUND_STEP && this.ground.distance < edge + PAVEMENT.reach;
    bike.motion.speedScale = this.onPavement ? PAVEMENT.speedScale : 1;
    bike.motion.accelScale = 1;
    this.wideWait = Math.max(0, this.wideWait - dt);
    if (this.ground.alley && !this.vehicle.tight) {
      // It fits, in the sense that the walls are still standing.
      bike.motion.speedScale = VEHICLE_RULES.mewsSpeedScale;
      this.scrapeTimer += dt;
      if (this.scrapeTimer > VEHICLE_RULES.scrapeInterval && Math.abs(bike.speed) > PAVEMENT.minSpeed) {
        this.scrapeTimer = 0;
        if (this.wanted.stars > 0) addHeat(this.wanted, VEHICLE_RULES.scrapeHeat);
        this.emit({ type: 'too_wide', where: 'mews' });
      }
    } else this.scrapeTimer = 0;
    const fog = vapeScales(this.vape);
    bike.motion.speedScale *= fog.speed * bagSpeed(this.score.phonesHeld) * conditionSpeedScale(this.condition.value);
    bike.motion.accelScale *= fog.accel;
    const got = stepPickups(this.pickups, this.keeps ? dt : 0, probe.x, probe.z);
    if (got > 0) {
      bike.motion.charge = Math.min(bike.tuning.boostTank, bike.motion.charge + BOOST.pickups.charge * got);
      this.emit({ type: 'pickup', x: probe.x, z: probe.z });
    }
    if (!this.onPavement || Math.abs(bike.speed) < PAVEMENT.minSpeed) {
      this.pavementTimer = 0;
      return;
    }
    this.pavementTimer += dt;
    if (this.pavementTimer < PAVEMENT.interval) return;
    this.pavementTimer = 0;
    if (!this.peds.anyNear(probe.x, probe.z, PAVEMENT.witnessRadius)) return;
    // A nuisance, not a crime: on its own it never brings the Patrol out.
    const { wanted } = this;
    const nuisance = PAVEMENT.heat * this.vehicle.pavement;
    if (wanted.stars > 0) addHeat(wanted, nuisance);
    else wanted.heat = Math.max(wanted.heat, Math.min(WANTED.starThresholds[0] - 0.5, wanted.heat + nuisance));
    this.emit({ type: 'pavement_ride' });
  }

  /** Cut-throughs: the first ride down each one pays, and the radar points at one when there is somebody to lose. */
  private stepCuts(dt: number, probe: PlayerProbe): void {
    const here = this.passage ? null : this.cuts.inside(probe.x, probe.z);
    if (here && (this.vehicle.tight || here.kind === 'through')) this.foundCut(here);
    const h = this.bike.motion.heading;
    this.tailed = Math.max(0, this.tailed - dt);
    for (const u of this.police.units) {
      if (!u.active || (u.kind !== 'car' && u.kind !== 'moped') || u.state === 'tea' || u.state === 'post' || u.state === 'despawn') continue;
      const dx = u.x - probe.x;
      const dz = u.z - probe.z;
      if (Math.hypot(dx, dz) < CUTS.tail && dx * Math.sin(h) - dz * Math.cos(h) < 0) this.tailed = 1;
    }
    const wants = (this.wanted.stars > 0 && !this.wanted.hidden) || this.tailed > 0;
    this.wayOut = wants && !here && !this.passage ? this.cuts.nearest(probe.x, probe.z, h, this.vehicle.tight) : null;
  }

  private foundCut(cut: Cut | null): void {
    const { profile, bike } = this;
    if (!cut || profile.cuts.includes(cut.name)) return;
    profile.cuts.push(cut.name);
    profile.cash += CUTS.cash;
    bike.motion.charge = Math.min(bike.tuning.boostTank, bike.motion.charge + CUTS.charge);
    this.emit({ type: 'cut_found', name: cut.name, kind: cut.kind, found: profile.cuts.length, total: this.cuts.list.length, cash: CUTS.cash });
  }

  /** Arcades: in one door, out of the other. */
  private stepPassage(dt: number): void {
    const { bike } = this;
    this.passageWait = Math.max(0, this.passageWait - dt);
    const p = this.passage;
    if (!p) {
      if (this.passageWait > 0) return;
      const door = arcadeEntry(this.arcadeDoors, bike.curr.x, bike.curr.z, bike.motion.heading, bike.speed);
      const to = door && this.doorById.get(door.link ?? -1);
      if (!door || !to) return;
      if (!this.vehicle.tight) {
        if (this.wideWait === 0) this.emit({ type: 'too_wide', where: 'arcade' });
        this.wideWait = ARCADE.cooldown;
        return;
      }
      const left = passageTime(door, to, bike.speed);
      this.passage = { from: door, to, left, speed: bike.speed };
      this.emit({ type: 'passage', name: door.name, time: left });
      this.foundCut(this.cuts.byDoor(door.id));
      return;
    }
    bike.motion.vx = 0;
    bike.motion.vz = 0;
    p.left -= dt;
    if (p.left > 0) return;
    this.passage = null;
    this.passageWait = ARCADE.cooldown;
    const charge = bike.motion.charge;
    bike.placeAt({ x: p.to.x, y: bike.curr.y, z: p.to.z, heading: p.to.h });
    const speed = Math.min(p.speed, ARCADE.exitSpeed);
    bike.motion.charge = charge;
    bike.motion.vx = Math.sin(p.to.h) * speed;
    bike.motion.vz = -Math.cos(p.to.h) * speed;
    this.emit({ type: 'passage_exit' });
  }

  /** The programme's own rules. */
  private stepMission(dt: number, probe: PlayerProbe): void {
    const { score, wanted, mission } = this;
    const before = mission.status;
    const facts = mission.tutorial ? { events: this.events, speed: this.bike.speed, boosting: this.bike.motion.boosting, phones: score.phonesHeld, items: this.items.held.length, ready: this.itemReady() >= 0, stars: wanted.stars } : undefined;
    tickMission(mission, dt, { phonesSnatched: score.phonesSnatched, phonesHeld: score.phonesHeld, stars: wanted.stars, busts: this.busts, ...(facts ? { facts } : {}) });
    if (mission.tutorial) this.stageManage(probe);
    if (before === 'active' && mission.status === 'won') this.emit({ type: 'mission_won', id: mission.id });
    if (before === 'active' && mission.status === 'failed') this.emit({ type: 'mission_failed', id: mission.id, reason: mission.failReason });
  }

  /** TUTORIAL: what the last parts of the tutorial need: the Patrol, at one star, and an Anadroid to throw at it. */
  private stageManage(probe: PlayerProbe): void {
    const { wanted, score } = this;
    const r = this.mission.tutorial!;
    const part = partOf(r);
    const fresh = r.fresh;
    r.fresh = false;
    // They do not lose interest while the rider is still reading about it.
    if (part === 'throw' && wanted.stars > 0) wanted.alert = Math.max(wanted.alert, TUTORIAL.look);
    // And somebody comes, to be shown.
    if (part === 'throw' && r.brief && wanted.stars > 0) {
      this.police.report(probe.x, probe.z);
      this.police.rouse(probe.x, probe.z, TUTORIAL.shot.officer);
    }
    // Nor are they at their tea when there is somebody to be got away from.
    if (part === 'escape' && fresh && wanted.stars > 0) this.police.report(probe.x, probe.z);
    if (part === 'throw' && r.rest <= 0 && !score.bag.some((p) => p.tier === 'battered')) putBack(score, [{ tier: 'battered', value: CARRY.tiers.battered.value }]);
    if (this.passage || wanted.stars > 0 || !wantsPatrol(r)) return;
    if (wanted.golden) endGolden(wanted);
    addHeat(wanted, WANTED.starThresholds[0] - wanted.heat);
    this.police.report(probe.x, probe.z);
    this.emit({ type: 'wanted_changed', stars: wanted.stars, previous: 0 });
  }

  /** Leave out the part of the tutorial that is on. */
  skipPart(): void {
    if (this.mission.tutorial) skipPart(this.mission.tutorial);
  }

  /** Where the tutorial's arrow points when it is a thing in the road that is wanted: the nearest one lying there. */
  nearestItem(): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null;
    let bestD = Infinity;
    for (const s of this.items.spots) {
      const d = (s.x - this.bike.curr.x) ** 2 + (s.z - this.bike.curr.z) ** 2;
      if (s.wait > 0 || d >= bestD) continue;
      bestD = d;
      best = s;
    }
    return best;
  }

  /** Turn this tick's crimes into heat, run the police, and settle the wanted level. */
  private stepWanted(dt: number, probe: PlayerProbe): void {
    const { wanted, police } = this;
    const before = wanted.stars;
    this.knockClock += dt;
    for (let i = 0; i < this.events.length; i++) {
      const e = this.events[i]!;
      // A knockdown is a witnessed snatch as far as the law is concerned (capped per second).
      const snatch = e.type === 'snatch';
      if (this.match) {
        // How wanted everybody is goes by the clock; where to look is another matter.
        if (wanted.stars > 0 && ((snatch && !e.also) || e.type === 'ped_hit')) police.report(e.x, e.z);
        continue;
      }
      if (snatch && e.also) {
        addHeat(wanted, ITEMS.hands.heat * climbShare(wanted.stars) * this.vehicle.threat);
        continue;
      }
      if (snatch || (e.type === 'ped_hit' && this.knockCounts())) {
        if (wanted.golden) this.goldenCount(e.x, e.z, snatch ? 'snatch' : 'knockdown');
        snatchHeat(wanted, snatch ? e.witnesses > 0 : true, this.policeWatching, WANTED, this.vehicle.threat);
        // Witnesses call it in: the Patrol converges on the scene, not on wherever they last saw you.
        if (wanted.stars > 0) police.report(e.x, e.z);
      }
    }

    police.sightScale = wanted.stars <= VEHICLE_RULES.quietStars ? Math.min(1.15, 0.65 + this.vehicle.threat * 0.35) : 1;
    if (this.mark > 0) police.sightScale *= CREATORS.mark.sight;
    if (this.disguise > 0) police.sightScale *= (this.jacket ? DISGUISE.jacketSight : DISGUISE.sight)[Math.min(wanted.stars, 5)]!;
    if (this.blending) police.sightScale *= BLEND.sight[Math.min(wanted.stars, 5)]!;
    probe.offRoad = this.offRoad;
    probe.covered = this.passage !== null;
    this.stepGolden(dt);
    const tick = police.step(dt, probe, wanted.stars);
    if (this.items.skins.length > 0) this.stepSkins();
    for (const note of tick.notes) {
      if (note === 'spotted') {
        if (wanted.stars <= 2) this.say('low');
        else if (wanted.stars < 5) this.say('mid');
        else this.say('high');
      } else if (note === 'dog') this.say('dog', true);
      else if (note === 'packed') {
        this.say('packed', true);
        this.emit({ type: 'packed_up' });
      }
      else if (wanted.stars < 5) this.say(note);
    }
    for (const g of tick.gaveUp) this.emit({ type: 'gave_up', x: g.x, z: g.z });
    if (!this.match && this.heli.step(dt, probe, wanted.stars, police.lastKnownX, police.lastKnownZ, this.ground.alley, this.passage !== null)) {
      this.emit({ type: 'heli_inbound' });
      this.say('heli', true);
    }
    if (this.heli.sees) {
      if (police.sinceSeen > 3) this.say('spotlight');
      police.track(probe.x, probe.z);
    }
    const seen = tick.seen || this.heli.sees;
    this.stepCreators(dt, probe);
    const ramSpeed = Math.hypot(probe.vx, probe.vz);
    for (const ram of tick.rams) {
      this.bike.motion.vx *= POLICE.ramSpeedKeep;
      this.bike.motion.vz *= POLICE.ramSpeedKeep;
      if (ram.kind === 'moped' || ram.kind === 'car') this.emit({ type: 'ram', kind: ram.kind });
      if (ram.kind === 'dog') this.knockOff('THE DOG', 'dog');
      else if (ram.kind !== 'foot' && wanted.stars >= POLICE.ramKnockStars && ramSpeed > POLICE.ramKnockSpeed) this.knockOff('THE PATROL', 'patrol');
      if (ram.kind === 'foot' || ram.kind === 'dog') {
        if (!this.match) addHeat(wanted, WANTED.officerHitHeat);
        this.emit({ type: 'officer_hit', x: ram.x, z: ram.z });
      }
    }

    if (tick.busted) {
      this.bust('patrol', before, tick.caughtBy);
      return;
    }

    if (this.match) shareWanted(wanted, dt, seen, this.shared);
    else if (tickWanted(wanted, dt, seen, rulesForStars(wanted.stars), this.decayScale, this.passage !== null || this.blending || police.tucked) === 'escaped') this.emit({ type: 'escaped' });
    if (wanted.stars !== before) {
      this.emit({ type: 'wanted_changed', stars: wanted.stars, previous: before });
      if (wanted.stars > before && before === 0 && this.escalatePending) {
        // The first star after the golden hour: the form has been read.
        this.escalatePending = false;
        this.emit({ type: 'escalated' });
        this.say('escalated', true);
      } else if (wanted.stars > before) this.say(wanted.stars >= 5 ? 'cancelled' : wanted.stars === 4 ? 'serious' : wanted.stars === 3 ? 'mid' : 'low', wanted.stars >= 4);
    }
  }
}

/** Venues with a counter. */
const SHOP_KINDS: readonly string[] = ['bikes', 'candy', 'vape', 'repair', 'fashion'];

/** Anything the bike stands on higher than this is a pavement or a lawn. */
const GROUND_STEP = 0.07;

/** Where officers would rather be: every cafe and mapped chippy front, and a few street corners. */
export function patrolPosts(nav: NavData, paths: PavementPaths): PatrolPost[] {
  const posts: PatrolPost[] = [];
  const add = (x: number, z: number, heading: number | null, vignette: PatrolPost['vignette'], tea: boolean): void => {
    posts.push({ x, y: nav.kerbHeight, z, heading: heading ?? Math.atan2(x, -z), vignette, tea });
  };
  for (const v of nav.venues) {
    if (v.kind === 'cafe') add(v.x, v.z, v.h, posts.length % 2 ? 'biscuit' : 'tea', true);
    // The chippies the bake added for the rider's sake (FB-1211-10) are not where officers would rather be: more posts
    // near the snatching made the climb faster than D-023 asks.
    else if (v.kind === 'chippy' && !v.filler) add(v.x, v.z, v.h, 'chips', true);
  }
  for (const [name, dx, dz, vignette] of PATROL.placePosts) {
    const p = nav.places.find((q) => q.name === name);
    const s = p && paths.nearestSample(p.x + dx, p.z + dz);
    if (s) add(s.x, s.z, null, vignette, false);
  }
  return posts;
}
