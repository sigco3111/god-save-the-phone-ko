import { TOUCH } from '../core/device';
import { sentence } from './words';
import { BUYERS, CARRY, DISGUISE, OUTFITS, SHOPS, UPGRADES, VEHICLES, type VehicleId } from '../config';
import { bagValue, haulBonus } from '../sim/carry';
import { type Purchase, buyUpgrade, buyVape, buyVehicle, isFence, rideVehicle, sellPrice, vehicleTuning } from '../sim/shop';
import { buyOutfit, wearOutfit } from '../sim/outfits';
import type { Profile } from '../sim/profile';
import type { Gameplay } from '../sim/Gameplay';
import type { NavVenue } from '../map/types';
import type { MenuItem, MenuScreen } from './Menus';

export interface ShopContext {
  venue: NavVenue;
  profile: Profile;
  game: Gameplay;
  leave: () => void;
  /** Redraw after a change; also saves and refits the bike. */
  changed: (screen: (note: string) => MenuScreen, note: string) => void;
  /** A picture of a ride for the shop window (FB-1211-9), if the view can draw one. */
  picture?: (id: VehicleId) => string;
}

const MPH = 2.23694;
const pounds = (n: number): string => `£${n}`;
/** How a shop turns you away. */
export const POOR = '돈을 더 가지고 오세요';
const said: Record<Purchase, string> = { ok: '거래 감사합니다. 영수증은 당연히 없습니다.', owned: '이미 가지고 계시네요.', poor: `${POOR}. 맡긴 돈으로 사야 합니다.` };

/** The four things worth comparing, as shares of the best there is. */
function rideStats(p: Profile, id: VehicleId): { label: string; value: number }[] {
  const fit = (v: VehicleId): ReturnType<typeof vehicleTuning> => vehicleTuning({ vehicle: v, battery: p.battery, tyres: p.tyres });
  const best = fit('motorbike');
  const t = fit(id);
  return [
    { label: `최고 속도 ${Math.round(t.maxSpeed * MPH)} mph`, value: t.maxSpeed / best.maxSpeed },
    { label: '가속', value: t.accel / best.accel },
    { label: `부스트 ${Math.round(t.boostMaxSpeed * MPH)} mph`, value: (t.boostMaxSpeed * t.boostTank) / (best.boostMaxSpeed * best.boostTank) },
    { label: '코너링', value: t.turnRateHigh / fit('scooter').turnRateHigh },
  ];
}

/** "Two Wheels Good" and friends: four rides and two things to bolt on. */
export function bikeShop(c: ShopContext, note = ''): MenuScreen {
  const { profile: p } = c;
  const again = (n: string): MenuScreen => bikeShop(c, n);
  const now = rideStats(p, p.vehicle);
  const price = (cost: number, owned: boolean, riding = false): MenuItem['tag'] =>
    riding ? { text: '타는 중' } : owned ? { text: '내 것' } : p.cash >= cost ? { text: `${pounds(cost)}에 구입`, kind: 'ready' } : { text: `${pounds(cost)}, ${pounds(cost - p.cash)} 부족`, kind: 'short' };
  const items: MenuItem[] = (Object.keys(VEHICLES) as VehicleId[]).map((id) => {
    const v = VEHICLES[id];
    const owned = p.owned.includes(id);
    return {
      label: sentence(v.name),
      tag: price(v.price, owned, p.vehicle === id)!,
      stats: rideStats(p, id).map((s, i) => ({ ...s, now: now[i]!.value })),
      ...(c.picture ? { picture: c.picture(id) } : {}),
      hint: `${v.blurb} ${v.tight ? '골목과 아케이드에 들어갑니다.' : '골목도 아케이드도 안 됩니다.'} 패트롤 관심도: ${v.interest}.`,
      action: () => {
        if (owned) c.changed(again, rideVehicle(p, id) ? `이제 ${v.name}(으)로 나갑니다.` : '');
        else {
          const r = buyVehicle(p, id);
          c.changed(again, r === 'ok' ? `${v.name}, 이제 내 것입니다. 영수증은 당연히 없습니다.` : said[r]);
        }
      },
    };
  });
  for (const id of ['battery', 'tyres'] as const) {
    const u = UPGRADES[id];
    items.push({ label: u.name, tag: p[id] ? { text: '장착됨' } : price(u.price, false)!, hint: u.blurb, action: () => c.changed(again, said[buyUpgrade(p, id)]) });
  }
  items.push({
    label: '배달 조끼',
    tag: price(DISGUISE.jacketPrice, false)!,
    hint: `${DISGUISE.jacket}초 동안 아무개의 일도 아니게 됩니다. 패트롤은 절반 거리까지만 봅니다. 당신 같은 사람이 사백 명입니다.`,
    action: () => {
      if (p.cash < DISGUISE.jacketPrice) return c.changed(again, said.poor);
      p.cash -= DISGUISE.jacketPrice;
      c.game.newDescription('jacket');
      c.changed(again, '누군가 국수를 기다리고 있을 겁니다.');
    },
  });
  items.push({ label: '나가기', action: c.leave });
  return { kind: 'shop', ident: '시장', strap: c.venue.street, title: c.venue.name, subtitle: `맡긴 돈 ${pounds(p.cash)}.${note ? `   ${note}` : c.game.score.phonesHeld > 0 ? '   가방 속 휴대폰은 아직 돈이 아닙니다. 맡기세요.' : ''}`, items, onBack: c.leave };
}

/** Sweets in the window, phones in a drawer. Or a repair shop that does not ask. */
export function fenceShop(c: ShopContext, note = ''): MenuScreen {
  const { game, profile: p, venue } = c;
  const kind = venue.kind;
  const again = (n: string): MenuScreen => fenceShop(c, n);
  const bag = game.score.bag;
  const extra = haulBonus(bag.length);
  const well = game.favoured === venue.id;
  const offer = isFence(kind) ? Math.round(bag.reduce((n, q) => n + sellPrice(kind, q, well ? BUYERS.bonus : 1), 0) * (1 + extra)) : 0;
  const tiers = (['flagship', 'standard', 'battered'] as const).map((t) => `${bag.filter((q) => q.tier === t).length} ${CARRY.tiers[t].label}`).join(', ');
  const lines = { ok: '말하자면 재활용입니다.', empty: '뭔가 들고 있을 때 다시 오세요.', marked: '그런 모습으로는 안 됩니다. 먼저 씻으세요.', no: '그건 안 합니다.' };
  return {
    kind: 'shop',
    ident: '시장',
    strap: venue.street,
    title: venue.name,
    subtitle: `맡긴 돈 ${pounds(p.cash)}.${note ? `   ${note}` : well ? '   오늘은 값을 잘 쳐줍니다.' : ''}`,
    items: [
      {
        label: game.mark > 0 ? '빨간 것을 보고 있습니다' : bag.length ? `휴대폰 ${bag.length}대를 ${pounds(offer)}에 팔기` : '팔 것이 없습니다',
        hint: kind === 'candy' ? `가방: ${tiers} (맡길 때 값 ${pounds(Math.round(bagValue(bag) * (1 + extra)))}${extra > 0 ? `, 대량 +${Math.round(extra * 100)}%` : ''}). 아나드로이드는 아무도 원하지 않습니다.` : `가방: ${tiers} (맡길 때 값 ${pounds(Math.round(bagValue(bag) * (1 + extra)))}${extra > 0 ? `, 대량 +${Math.round(extra * 100)}%` : ''}). 고쳐 드립니다, 묻지 마세요. 특히 오키드 프로.`,
        action: () => c.changed(again, lines[game.sell(kind, venue.name, venue.id)]),
      },
      { label: '나가기', action: c.leave },
    ],
    onBack: c.leave,
  };
}

/** A wall of invented plastic. */
export function vapeShop(c: ShopContext, note = ''): MenuScreen {
  const { profile: p, game } = c;
  const again = (n: string): MenuScreen => vapeShop(c, n);
  const V = SHOPS.vape;
  const items: MenuItem[] = V.flavours.map((name) => ({
    label: `${sentence(name)}, ${pounds(V.price)}`,
    hint: `${TOUCH ? '베이프를 누르세요' : 'V를 누르세요 (패드: 십자 위)'}. ${V.buff.time}초 동안 가벼워지고, 그다음 ${V.cough.time}초 동안 후회합니다. ${V.slots}개 중 ${p.vapes}개 소지. 제정신인 사람에게는 권하지 않습니다.`,
    action: () => {
      const r = buyVape(p);
      c.changed(again, r === 'owned' ? '두 개면 충분합니다. 두 개는 너무 많습니다.' : r === 'poor' ? said.poor : `${name}. 폐가 안부를 전합니다.`);
    },
  }));
  items.push({
    label: `에너지 드링크, ${pounds(SHOPS.can.price)}`,
    hint: '부스트 탱크를 채웁니다. 내용물 불명, 색은 경고적입니다.',
    action: () => {
      if (p.cash < SHOPS.can.price) return c.changed(again, said.poor);
      p.cash -= SHOPS.can.price;
      game.fillBoost();
      c.changed(again, '탄산이 오릅니다.');
    },
  });
  items.push({ label: '나가기', action: c.leave });
  return { kind: 'shop', ident: '시장', strap: c.venue.street, title: c.venue.name, subtitle: `맡긴 돈 ${pounds(p.cash)}.${note ? `   ${note}` : ''}`, items, onBack: c.leave };
}

const outfitNote = (r: 'disguised' | 'waiting' | 'plain'): string =>
  r === 'disguised' ? '인상착의가 최신이 아닙니다. 영수증은 당연히 없습니다.' : r === 'waiting' ? '인상착의가 아직 마지막 변경을 따라오지 못했습니다.' : '입고 나왔습니다. 영수증은 당연히 없습니다.';

/** The clothes shop: what is worn over the balaclava. Changing in here is a new description for the Patrol to find. */
export function fashionShop(c: ShopContext, note = ''): MenuScreen {
  const { profile: p, game } = c;
  const again = (n: string): MenuScreen => fashionShop(c, n);
  const items: MenuItem[] = OUTFITS.list.map((o) => {
    const owned = p.outfits.includes(o.id);
    const worn = p.outfit === o.id;
    const tag: MenuItem['tag'] = worn ? { text: '입는 중' } : owned ? { text: '내 것, 그냥 입어도 됩니다', kind: 'ready' } : p.cash >= o.price ? { text: `${pounds(o.price)}에 구입`, kind: 'ready' } : { text: `${pounds(o.price)}, ${pounds(o.price - p.cash)} 부족`, kind: 'short' };
    return {
      label: o.name,
      tag,
      hint: `발라클라바 위에 입습니다. 최근에 갈아입지 않았고 수배 중이라면 ${OUTFITS.wearDisguise}초 동안 무전이 다른 사람을 설명합니다. 별 4개나 5개에서는 아무도 속지 않습니다.`,
      action: () => {
        if (worn) return c.changed(again, '이미 입고 있습니다.');
        if (owned) {
          wearOutfit(p, o.id);
          return c.changed(again, outfitNote(game.changeOutfit()));
        }
        const r = buyOutfit(p, o.id);
        c.changed(again, r === 'ok' ? `${o.name}. ${outfitNote(game.changeOutfit())}` : said[r]);
      },
    };
  });
  items.push({ label: '나가기', action: c.leave });
  return { kind: 'shop', ident: '시장', strap: c.venue.street, title: c.venue.name, subtitle: `맡긴 돈 ${pounds(p.cash)}.${note ? `   ${note}` : '   발라클라바는 그대로입니다. 팔지도 않고, 선택 사항도 아닙니다.'}`, items, onBack: c.leave };
}

/** Which row to start on: in a ride shop, the next one the bank will cover. */
export function shopStart(c: ShopContext): number {
  if (c.venue.kind !== 'bikes') return 0;
  const ids = Object.keys(VEHICLES) as VehicleId[];
  const next = ids.findIndex((v) => !c.profile.owned.includes(v));
  return next < 0 ? ids.indexOf(c.profile.vehicle) : next;
}

/** The counter for a venue, or null if there is nothing to buy. */
export function shopScreen(c: ShopContext): MenuScreen | null {
  switch (c.venue.kind) {
    case 'bikes':
      return bikeShop(c);
    case 'candy':
    case 'repair':
      return fenceShop(c);
    case 'vape':
      return vapeShop(c);
    case 'fashion':
      return fashionShop(c);
    default:
      return null;
  }
}
