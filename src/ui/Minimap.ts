import type { EdgePanel } from '../map/edge';
import type { Streets } from '../map/streets';
import { MINIMAP, STASH_FLOW } from '../config';
import { CUT_LIST } from '../map/cuts';
import { RADAR_PLAN, drawnWidth, isMainRoad } from '../map/radarPlan';
import type { ReachGrid } from '../map/reach';
import type { NavData, XZ } from '../map/types';
import { type StashRadar, isOpen, isSwept } from '../sim/stashState';

export interface MinimapDot {
  x: number;
  z: number;
}

/** What the player needs to read an escape. */
export interface EvadeInfo {
  /** Where they last had you, and how far round it they are looking (0: not searching). */
  lastSeen: MinimapDot | null;
  search: number;
  /** Cooling off: 0..1, or null when not hidden. */
  cooling: number | null;
  /** Units having a break. */
  cups: readonly MinimapDot[];
  ned: MinimapDot | null;
  tube: readonly MinimapDot[];
  /** The line of the cut-through worth heading for, from its near end. */
  wayOut: readonly XZ[] | null;
  /** The nearest ride shop; `rideReady` once the next ride can be afforded. */
  ride: MinimapDot | null;
  rideReady: boolean;
  /** The nearest kitchen, when the rider should eat. */
  food: MinimapDot | null;
  /** The fence paying well today. */
  buyer: MinimapDot | null;
}

/**
 * Where a world offset lands on the radar, in rim radii: +x right, -y ahead. Past `limit` it is either
 * pulled back to the rim (`clamp`) or reported as outside.
 */
export function radarPoint(dx: number, dz: number, heading: number, range: number, limit: number, clamp: boolean): { x: number; y: number; inside: boolean } {
  const sin = Math.sin(heading);
  const cos = Math.cos(heading);
  const x = (dx * cos + dz * sin) / range;
  const y = -(dx * sin - dz * cos) / range;
  const d = Math.hypot(x, y);
  if (d <= limit) return { x, y, inside: true };
  if (!clamp) return { x, y, inside: false };
  return { x: (x / d) * limit, y: (y / d) * limit, inside: false };
}

/**
 * Round radar: the road network is drawn once into an offscreen canvas, and each frame the part around the
 * player is turned so that ahead is up, with the player, police and drop-off on top.
 */
export class Minimap {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly roads: HTMLCanvasElement;
  private readonly originX: number;
  private readonly originZ: number;
  readonly plan = RADAR_PLAN;
  private blink = 0;

  constructor(canvas: HTMLCanvasElement, nav: NavData, readonly reach: ReachGrid) {
    canvas.width = canvas.height = MINIMAP.size;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D canvas is not available for the radar');
    this.ctx = ctx;

    const s = MINIMAP.scale;
    const ext = nav.extent;
    this.originX = ext.minX;
    this.originZ = ext.minZ;
    this.roads = document.createElement('canvas');
    this.roads.width = Math.ceil((ext.maxX - ext.minX) * s);
    this.roads.height = Math.ceil((ext.maxZ - ext.minZ) * s);
    const r = this.roads.getContext('2d');
    if (!r) return;
    r.lineCap = 'round';
    r.lineJoin = 'round';
    const line = (pts: readonly (readonly [number, number])[]): void => {
      r.beginPath();
      pts.forEach((p, i) => {
        const x = (p[0] - this.originX) * s;
        const y = (p[1] - this.originZ) * s;
        if (i === 0) r.moveTo(x, y);
        else r.lineTo(x, y);
      });
      r.stroke();
    };
    // Dark casing under everything, then minor roads, then the main ones on top.
    for (const pass of ['edge', 'minor', 'main'] as const) {
      for (const e of nav.roads.edges) {
        const isMain = isMainRoad(e);
        if (pass !== 'edge' && isMain !== (pass === 'main')) continue;
        const width = drawnWidth(e) * s;
        r.strokeStyle = pass === 'edge' ? MINIMAP.roadEdge : isMain ? MINIMAP.mainRoad : MINIMAP.road;
        r.lineWidth = pass === 'edge' ? width + 5 : width;
        line(e.points);
      }
    }
    // Roads that lead nowhere sink back, whatever they look like from the corner.
    r.lineCap = 'butt';
    r.strokeStyle = MINIMAP.shutRoad;
    for (const p of RADAR_PLAN.shut) {
      r.lineWidth = p.width * s + 1;
      line(p.points);
    }
    // Only where the bike can go: the same walls that stop it trim the picture.
    const mask = document.createElement('canvas');
    mask.width = reach.w;
    mask.height = reach.h;
    const m = mask.getContext('2d');
    if (!m) return;
    const img = m.createImageData(reach.w, reach.h);
    const floor = reach.floor();
    for (let i = 0; i < floor.length; i++) img.data[i * 4 + 3] = floor[i] ? 255 : 0;
    m.putImageData(img, 0, 0);
    r.globalCompositeOperation = 'destination-in';
    r.drawImage(mask, (reach.minX - this.originX) * s, (reach.minZ - this.originZ) * s, reach.w * reach.cell * s, reach.h * reach.cell * s);
    r.globalCompositeOperation = 'source-over';
    // Beyond the roadworks: shut.
    const b = { x0: (reach.minX - this.originX) * s, z0: (reach.minZ - this.originZ) * s, x1: (reach.maxX - this.originX) * s, z1: (reach.maxZ - this.originZ) * s };
    r.fillStyle = MINIMAP.beyond;
    r.fillRect(0, 0, this.roads.width, b.z0);
    r.fillRect(0, b.z1, this.roads.width, this.roads.height - b.z1);
    r.fillRect(0, b.z0, b.x0, b.z1 - b.z0);
    r.fillRect(b.x1, b.z0, this.roads.width - b.x1, b.z1 - b.z0);
    r.strokeStyle = MINIMAP.closed;
    r.lineWidth = 6;
    r.setLineDash([12, 8]);
    r.strokeRect(b.x0, b.z0, b.x1 - b.x0, b.z1 - b.z0);
    r.setLineDash([]);
    // Ways through that cars do not have: alleys, park paths, arcades. Faint dashes, to be learned.
    r.strokeStyle = MINIMAP.shortcut;
    r.lineWidth = 3;
    r.setLineDash([5, 6]);
    for (const c of CUT_LIST) if (c.kind !== 'arcade') line(c.path);
    const parks = nav.places.filter((p) => MINIMAP.parkKinds.includes(p.kind));
    for (const e of nav.pavements.edges) if (e.kind === 'footway' && e.points.every((q) => reach.at(q[0], q[1]) >= 0) && e.points.every((q) => parks.some((p) => Math.hypot(p.x - q[0], p.z - q[1]) < MINIMAP.parkReach))) line(e.points);
    for (const v of nav.venues) {
      const to = v.link !== undefined && v.id < v.link ? nav.venues.find((q) => q.id === v.link) : undefined;
      if (to) line([[v.x, v.z], [to.x, to.z]]);
    }
    // A bar across each road where it stops: striped at the barriers, plain at a wall.
    r.setLineDash([]);
    for (const q of RADAR_PLAN.bars) {
      // All of it on this side of the line.
      const back = q.kind === 'edge' ? MINIMAP.barWidth * 0.6 : 0;
      const at = (d: number): XZ => [q.x - q.tx * back - q.tz * d, q.z - q.tz * back + q.tx * d];
      const ends: XZ[] = [at(-q.half), at(q.half)];
      r.strokeStyle = MINIMAP.roadEdge;
      r.lineWidth = MINIMAP.barWidth * s + 5;
      line(ends);
      r.strokeStyle = MINIMAP.bar;
      r.lineWidth = MINIMAP.barWidth * s;
      line(ends);
      if (q.kind === 'end') continue;
      r.strokeStyle = MINIMAP.barBand;
      r.setLineDash([5, 5]);
      line(ends);
      r.setLineDash([]);
    }
  }

  /** VERSUS: the streets the match is ridden in (null: the whole map); the rest is dark, with a bar at each closure. */
  round(area: Streets | null, panels: readonly EdgePanel[] = []): void {
    this.area = area;
    this.shade = this.bars = null;
    if (!area) return;
    const far = MINIMAP.radius * 4;
    const { minX, maxX, minZ, maxZ } = area.rect;
    this.shade = new Path2D();
    this.shade.rect(minX - far, minZ - far, maxX - minX + far * 2, maxZ - minZ + far * 2);
    for (const line of area.outline()) {
      line.forEach(([x, z], i) => (i === 0 ? this.shade!.moveTo(x, z) : this.shade!.lineTo(x, z)));
      this.shade.closePath();
    }
    this.bars = new Path2D();
    for (const p of panels) {
      const [dx, dz] = [(Math.cos(p.h) * p.w) / 2, (Math.sin(p.h) * p.w) / 2];
      this.bars.moveTo(p.x - dx, p.z - dz);
      this.bars.lineTo(p.x + dx, p.z + dz);
    }
  }
  private area: Streets | null = null;
  private shade: Path2D | null = null;
  private bars: Path2D | null = null;

  /** Drawn on the map as it lies, turned with it. */
  private outside(px: number, pz: number, toMap: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.scale(MINIMAP.scale, MINIMAP.scale);
    ctx.translate(-px, -pz);
    ctx.fillStyle = MINIMAP.beyond;
    ctx.fill(this.shade!, 'evenodd');
    ctx.strokeStyle = MINIMAP.bar;
    ctx.lineWidth = 5 / toMap;
    ctx.stroke(this.bars!);
    ctx.restore();
  }

  update(frameDt: number, px: number, pz: number, heading: number, police: readonly MinimapDot[], dropOff: MinimapDot | null, pickups: readonly (MinimapDot & { wait: number })[] = [], stashes: readonly MinimapDot[] = [], shops: readonly (MinimapDot & { kind: string })[] = [], evade: EvadeInfo | null = null, stashRadar: StashRadar | null = null, items: readonly (MinimapDot & { wait: number })[] = [], rivals: readonly (MinimapDot & { color: string })[] = []): void {
    const { ctx } = this;
    const c = MINIMAP.size / 2;
    const rim = c * (1 - MINIMAP.bezel * 2);
    const toMap = rim / MINIMAP.radius;
    this.blink += frameDt;

    ctx.clearRect(0, 0, MINIMAP.size, MINIMAP.size);
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, rim, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = MINIMAP.background;
    ctx.fillRect(0, 0, MINIMAP.size, MINIMAP.size);
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(-heading);
    ctx.scale(toMap / MINIMAP.scale, toMap / MINIMAP.scale);
    ctx.drawImage(this.roads, -(px - this.originX) * MINIMAP.scale, -(pz - this.originZ) * MINIMAP.scale);
    if (this.area) this.outside(px, pz, toMap);
    ctx.restore();
    ctx.strokeStyle = MINIMAP.ring;
    ctx.lineWidth = 3;
    for (const k of MINIMAP.rings) {
      ctx.beginPath();
      ctx.arc(c, c, rim * k, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    // Bezel: a dark band, a thin cream line, and a north tick that swings round it.
    ctx.lineWidth = c * MINIMAP.bezel * 2;
    ctx.strokeStyle = MINIMAP.bezelOuter;
    ctx.beginPath();
    ctx.arc(c, c, rim + ctx.lineWidth / 2 - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = c * MINIMAP.bezel * 0.6;
    ctx.strokeStyle = MINIMAP.bezelInner;
    ctx.beginPath();
    ctx.arc(c, c, rim + c * MINIMAP.bezel * 0.9, 0, Math.PI * 2);
    ctx.stroke();
    const n = radarPoint(0, -MINIMAP.radius * 10, heading, MINIMAP.radius, 1, true);
    this.diamond(c + n.x * (rim + c * MINIMAP.bezel), c + n.y * (rim + c * MINIMAP.bezel), 15, MINIMAP.tick);

    const { area } = this;
    const shut = (u: MinimapDot): boolean => area !== null && area.depth(u.x, u.z) < 0;
    for (const u of pickups) {
      if (u.wait > 0 || shut(u)) continue;
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
      if (!p.inside) continue;
      ctx.fillStyle = MINIMAP.pickup;
      ctx.fillRect(c + p.x * rim - 4, c + p.y * rim - 4, 8, 8);
    }
    for (const u of items) {
      if (u.wait > 0 || shut(u)) continue;
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
      if (p.inside) this.dot(c + p.x * rim, c + p.y * rim, 5, MINIMAP.item);
    }
    for (const u of shops) {
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
      if (!p.inside) continue;
      const color = MINIMAP.shops[u.kind] ?? MINIMAP.bezelInner;
      if (MINIMAP.foodKinds.includes(u.kind)) this.dot(c + p.x * rim, c + p.y * rim, 6, color);
      else this.diamond(c + p.x * rim, c + p.y * rim, 7, color);
    }
    for (let i = 0; i < stashes.length; i++) {
      const u = stashes[i]!;
      const nearest = stashRadar !== null && i === stashRadar.nearest;
      // Within the radar's range they are shown, pulled to the rim past the dial; the nearest open one always is.
      if (!nearest && (u.x - px) ** 2 + (u.z - pz) ** 2 > STASH_FLOW.radarRange ** 2) continue;
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, true);
      const shut = stashRadar !== null && !isOpen(stashRadar.flow, i, stashRadar.now);
      this.diamond(c + p.x * rim, c + p.y * rim, 9, shut ? MINIMAP.stashShut : MINIMAP.dropOff);
      if (stashRadar !== null && stashRadar.stars > 0 && isSwept(stashRadar.flow, i, stashRadar.now)) {
        ctx.fillStyle = MINIMAP.stashWatch;
        ctx.fillRect(c + p.x * rim + 5, c + p.y * rim - 12, 5, 5);
      }
    }
    if (evade) {
      for (const u of evade.tube) {
        const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
        if (p.inside) {
          this.diamond(c + p.x * rim, c + p.y * rim, 11, MINIMAP.tube);
          ctx.fillStyle = MINIMAP.bezelOuter;
          ctx.fillRect(c + p.x * rim - 2, c + p.y * rim - 6, 4, 12);
        }
      }
      if (evade.ride && Math.hypot(evade.ride.x - px, evade.ride.z - pz) > 16) {
        const p = radarPoint(evade.ride.x - px, evade.ride.z - pz, heading, MINIMAP.radius, 0.9, true);
        this.wheel(c + p.x * rim, c + p.y * rim, evade.rideReady ? 15 + 3 * Math.sin(this.blink * 5) : MINIMAP.rideRim);
      }
      if (evade.food && Math.hypot(evade.food.x - px, evade.food.z - pz) > 16) {
        const p = radarPoint(evade.food.x - px, evade.food.z - pz, heading, MINIMAP.radius, 0.9, true);
        this.dot(c + p.x * rim, c + p.y * rim, 10 + 2 * Math.sin(this.blink * 5), MINIMAP.shops.cafe!);
      }
      if (evade.buyer) {
        const p = radarPoint(evade.buyer.x - px, evade.buyer.z - pz, heading, MINIMAP.radius, 0.9, true);
        this.letter(c + p.x * rim, c + p.y * rim, '£', MINIMAP.buyer);
      }
      if (evade.wayOut) this.pointOut(evade.wayOut, px, pz, heading, c, rim);
      if (evade.lastSeen && evade.search > 0) this.searchArea(evade.lastSeen, evade.search, px, pz, heading, c, rim);
    }
    const alt = Math.floor(this.blink * 5) % 2 === 0;
    for (const u of police) {
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
      if (p.inside) this.blip(c + p.x * rim, c + p.y * rim, 11, alt ? MINIMAP.police : MINIMAP.policeAlt);
    }
    if (evade) {
      for (const u of evade.cups) {
        const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.95, false);
        if (p.inside) this.cup(c + p.x * rim, c + p.y * rim);
      }
      if (evade.ned) {
        const p = radarPoint(evade.ned.x - px, evade.ned.z - pz, heading, MINIMAP.radius, 0.93, true);
        this.letter(c + p.x * rim, c + p.y * rim, 'N', MINIMAP.ned);
      }
    }
    // VERSUS: the others, in their colours, on the rim when they are further off.
    for (const u of rivals) {
      const p = radarPoint(u.x - px, u.z - pz, heading, MINIMAP.radius, 0.93, true);
      this.dot(c + p.x * rim, c + p.y * rim, p.inside ? 13 : 9, u.color);
    }
    if (dropOff) {
      const p = radarPoint(dropOff.x - px, dropOff.z - pz, heading, MINIMAP.radius, 0.93, true);
      this.diamond(c + p.x * rim, c + p.y * rim, p.inside ? 19 : 15, MINIMAP.dropOff);
    }

    // Cooling off: a ring round the player that fills as they forget you.
    if (evade && evade.cooling !== null) {
      ctx.lineCap = 'round';
      ctx.lineWidth = 11;
      ctx.strokeStyle = MINIMAP.bezelOuter;
      ctx.beginPath();
      ctx.arc(c, c, 40, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 7;
      ctx.strokeStyle = MINIMAP.cooling;
      ctx.beginPath();
      ctx.arc(c, c, 40, -Math.PI / 2, -Math.PI / 2 + Math.max(0.02, evade.cooling) * Math.PI * 2);
      ctx.stroke();
    }

    // Player: always in the middle, always pointing up.
    ctx.fillStyle = MINIMAP.player;
    ctx.strokeStyle = MINIMAP.bezelOuter;
    ctx.lineWidth = 7;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(c, c - 21);
    ctx.lineTo(c + 15, c + 17);
    ctx.lineTo(c, c + 8);
    ctx.lineTo(c - 15, c + 17);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
  }

  /** The way out: its line lit up and running inwards, and an arrow at its mouth (or on the rim towards it). */
  private pointOut(path: readonly XZ[], px: number, pz: number, heading: number, c: number, rim: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, rim, 0, Math.PI * 2);
    ctx.clip();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    path.forEach((q, i) => {
      const p = radarPoint(q[0] - px, q[1] - pz, heading, MINIMAP.radius, 4, true);
      if (i === 0) ctx.moveTo(c + p.x * rim, c + p.y * rim);
      else ctx.lineTo(c + p.x * rim, c + p.y * rim);
    });
    ctx.strokeStyle = MINIMAP.bezelOuter;
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.strokeStyle = MINIMAP.wayOut;
    ctx.lineWidth = 8;
    ctx.setLineDash([14, 12]);
    ctx.lineDashOffset = -this.blink * 40;
    ctx.stroke();
    ctx.restore();
    const m = path[0]!;
    const p = radarPoint(m[0] - px, m[1] - pz, heading, MINIMAP.radius, 0.86, true);
    // At the mouth the arrow points in; on the rim it points the way to ride.
    const n = path[1]!;
    const q = radarPoint(n[0] - m[0], n[1] - m[1], heading, 1, 1, true);
    const a = p.inside ? Math.atan2(q.y, q.x) : Math.atan2(p.y, p.x);
    ctx.save();
    ctx.translate(c + p.x * rim, c + p.y * rim);
    ctx.rotate(a);
    const k = 1 + 0.16 * Math.sin(this.blink * 7);
    ctx.scale(k, k);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(21, 0);
    ctx.lineTo(-13, -18);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-13, 18);
    ctx.closePath();
    ctx.strokeStyle = MINIMAP.bezelOuter;
    ctx.lineWidth = 9;
    ctx.stroke();
    ctx.fillStyle = MINIMAP.wayOut;
    ctx.fill();
    ctx.restore();
  }

  /** The pin where they last saw you, and the area they are searching, with a sweep going round it. */
  private searchArea(at: MinimapDot, radius: number, px: number, pz: number, heading: number, c: number, rim: number): void {
    const { ctx } = this;
    const p = radarPoint(at.x - px, at.z - pz, heading, MINIMAP.radius, 3, true);
    const x = c + p.x * rim;
    const y = c + p.y * rim;
    const r = (radius / MINIMAP.radius) * rim;
    ctx.save();
    ctx.beginPath();
    ctx.arc(c, c, rim, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = MINIMAP.search;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    const a = this.blink * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, a, a + 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = MINIMAP.searchEdge;
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    const q = radarPoint(at.x - px, at.z - pz, heading, MINIMAP.radius, 0.93, true);
    const [qx, qy] = [c + q.x * rim, c + q.y * rim];
    for (const [w, color] of [[13, MINIMAP.bezelOuter], [7, MINIMAP.lastSeen]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(qx - 10, qy - 10);
      ctx.lineTo(qx + 10, qy + 10);
      ctx.moveTo(qx + 10, qy - 10);
      ctx.lineTo(qx - 10, qy + 10);
      ctx.stroke();
    }
  }

  /** Somewhere to eat: a round mark with a dark ring. */
  private dot(x: number, y: number, r: number, color: string): void {
    const { ctx } = this;
    ctx.fillStyle = MINIMAP.bezelOuter;
    ctx.beginPath();
    ctx.arc(x, y, r + 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  /** Somewhere to buy a ride. */
  private wheel(x: number, y: number, r: number): void {
    const { ctx } = this;
    for (const [w, color] of [[11, MINIMAP.bezelOuter], [6, MINIMAP.shops.bikes!]] as const) {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.moveTo(x - Math.cos(a) * r, y - Math.sin(a) * r);
        ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      }
      ctx.stroke();
    }
  }

  /** A unit on its break. */
  private cup(x: number, y: number): void {
    const { ctx } = this;
    ctx.fillStyle = MINIMAP.bezelOuter;
    ctx.fillRect(x - 13, y - 11, 30, 24);
    ctx.fillStyle = MINIMAP.cup;
    ctx.fillRect(x - 9, y - 7, 15, 16);
    ctx.strokeStyle = MINIMAP.cup;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(x + 8, y + 1, 5, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
  }

  private letter(x: number, y: number, text: string, color: string): void {
    const { ctx } = this;
    ctx.fillStyle = MINIMAP.bezelOuter;
    ctx.beginPath();
    ctx.arc(x, y, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = MINIMAP.bezelOuter;
    ctx.font = 'bold 21px "Gill Sans", "Gill Sans MT", Arial, Pretendard, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + 1);
  }

  private blip(x: number, y: number, r: number, color: string): void {
    const { ctx } = this;
    ctx.fillStyle = MINIMAP.bezelOuter;
    ctx.fillRect(x - r - 4, y - r - 4, r * 2 + 8, r * 2 + 8);
    ctx.fillStyle = color;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  private diamond(x: number, y: number, r: number, color: string): void {
    const { ctx } = this;
    for (const [k, fill] of [[r + 6, MINIMAP.bezelOuter], [r, color]] as const) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.moveTo(x, y - k);
      ctx.lineTo(x + k, y);
      ctx.lineTo(x, y + k);
      ctx.lineTo(x - k, y);
      ctx.closePath();
      ctx.fill();
    }
  }
}
