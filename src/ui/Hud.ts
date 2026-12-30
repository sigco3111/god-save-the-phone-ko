import { onAir, sentence, titled, useButton } from './words';
import { TOUCH } from '../core/device';
import { type PhoneTier, bagValue, haulBonus } from '../sim/carry';
import type { Interaction } from '../sim/interact';
import { CARRY, HUD, PED_MODEL } from '../config';
import { foodArt } from './foodArt';
import { type Broadcast, INTEREST, speakerClass } from './broadcast';
import type { MissionDef, MissionRun } from '../sim/missions';
import type { Card } from './tutorialWords';
import { type Running, conditionLook, onScreen } from './programme';
import type { ItemKind } from '../sim/items';
import { ITEM_WORDS } from './itemWords';
import type { ScoreState } from '../sim/score';
import type { WantedState } from '../sim/wanted';

function el(id: string): HTMLElement {
  const e = document.getElementById(id);
  if (!e) throw new Error(`Missing #${id} in index.html`);
  return e;
}

function keycap(name: string): HTMLElement {
  const k = document.createElement('span');
  k.className = 'key';
  k.textContent = name;
  return k;
}

/** In-play HUD, as an outside broadcast: plain HTML over the canvas, so it stays sharp above the low-res LOOK pass. */
export class Hud {
  private readonly score = el('hud-score');
  private readonly combo = el('hud-combo');
  private readonly comboBar = el('hud-combo-bar');
  private readonly phones = el('hud-phones');
  private readonly prompt = el('prompt');
  private readonly promptText = el('prompt-text');
  private readonly goal = el('hud-goal');
  private readonly goalText = el('hud-goal-text');
  private readonly goalBar = el('hud-goal-bar');
  private readonly goalArrow = el('hud-goal-arrow');
  private lastGoal = '';
  private readonly figures = el('hud');
  private readonly mission = el('mission');
  private readonly bagRow = el('hud-bag-row');
  private readonly interestRow = el('hud-interest-row');
  private readonly health = el('health');
  private readonly conditionWordEl = el('hud-condition');
  private readonly conditionBar = el('hud-condition-bar');
  private readonly hitEl = el('hud-hit');
  private hurtSeen = false;
  private lastCondition = '';
  private readonly ticker = el('ticker');
  private hasGoal = false;
  private airTime = 0;
  private moneyAge = 99;
  private lastCash = -1;
  private comment = false;
  private advice = false;
  /** Advice waiting for a quiet moment. */
  private waiting: string | null = null;
  private readonly pips = el('hud-pips');
  private readonly vapes = el('hud-vapes');
  private readonly items = el('items');
  private readonly slots = [el('item-now'), el('item-next')] as const;
  private readonly itemName = el('item-name');
  /** A picture of each (`itemShot`). */
  readonly itemPictures: Partial<Record<ItemKind, string>> = {};
  private readonly use = el('use');
  private readonly useText = el('use-text');
  private readonly useBar = el('use-bar');
  private readonly toast = el('toast');
  /** FB-1211-12: the phone's name and value, rising from where it was taken. */
  private readonly pop = el('snatch-pop');
  private readonly clock = el('hud-clock');
  private readonly comboRow = el('hud-combo-row');
  private readonly phoneSlot = el('hud-phones-slot');
  private readonly stars = el('hud-stars');
  private readonly starShapes = Array.from(this.stars.querySelectorAll('.star'));
  private readonly status = el('hud-status');
  private readonly bust = el('hud-bust');
  private readonly bustBar = el('hud-bust-bar');
  private lastWanted = '';
  private readonly missionTitle = el('mission-title');
  private readonly missionObjective = el('mission-objective');
  private readonly missionAside = el('mission-aside');
  private readonly missionTimer = el('mission-timer');
  private readonly missionDrop = el('mission-drop');
  private readonly missionGoal = el('mission-goal');
  private readonly missionArrow = el('mission-arrow');
  private readonly missionDist = el('mission-dist');
  private readonly speedo = el('speedo-value');
  private readonly boost = el('boost');
  private readonly boostBar = el('boost-bar');
  private readonly fade = el('fade');
  private readonly radio = el('radio');
  private readonly radioWho = el('radio-who');
  private readonly radioText = el('radio-text');
  private readonly interest = el('hud-interest');
  private readonly place = el('channel-place');
  private readonly third = el('third');
  private readonly thirdHead = el('third-head');
  private readonly thirdSub = el('third-sub');
  private readonly tickerRun = el('ticker-run');
  private readonly tickerText = el('ticker-text');
  private readonly tickerTag = el('ticker-tag');
  private tickerAt = 0;
  private tickerWidth = 0;
  private lastEdition = -1;
  private lastHead = '';
  private readonly calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private radioTimer = 0;
  private readonly playOnly = Array.from(document.querySelectorAll<HTMLElement>('.play-only'));
  private lastObjective = '';
  private lastTimer = '';
  private lastSpeed = -1;

  private readonly briefBox = el('brief');
  private lastBrief = '';
  /** The tutorial's instruction, over a stopped street; null takes it down. `go`: what to press to start. */
  brief(card: Card | null, go: string): void {
    const now = card ? [card.title, card.text, card.keys.join(), go].join('|') : '';
    if (now === this.lastBrief) return;
    this.lastBrief = now;
    this.briefBox.hidden = card === null;
    document.body.classList.toggle('briefing', card !== null);
    if (!card) return;
    el('brief-title').textContent = card.title;
    el('brief-head').textContent = card.head;
    el('brief-text').replaceChildren(...card.keys.map(keycap), card.text);
    el('brief-go').replaceChildren(keycap(go), '이제 당신 차례');
  }

  /** Show or hide everything that only makes sense while riding. */
  setVisible(visible: boolean): void {
    for (const e of this.playOnly) e.hidden = !visible;
    if (!visible) {
      this.passage(null);
      this.radioTimer = 0;
      this.radio.classList.remove('show');
      this.third.classList.remove('show');
      this.lastHead = '';
      this.prompt.hidden = true;
      this.use.hidden = true;
      this.bust.hidden = true;
    }
  }

  /** Objective, clock, and a pointer to the drop-off (angle is relative to the camera's forward). In the tutorial, its `card` instead. */
  updateMission(def: MissionDef, run: MissionRun, hasTarget: boolean, dropDistance: number, dropAngle: number, card: Card | null = null): void {
    const text = card?.text ?? run.objective;
    const title = card?.title ?? def.title;
    const objective = [title, text, card?.keys.join(), card?.aside].join('|');
    if (objective !== this.lastObjective) {
      this.lastObjective = objective;
      // Free Roam says nothing for itself: only the way to a stash, when there is something to stash (FB-1225-6).
      const quiet = def.id === 'free';
      this.missionTitle.textContent = quiet ? '' : (card?.title ?? titled(def.title));
      this.missionObjective.replaceChildren(...(card?.keys ?? []).map(keycap), quiet ? '' : text);
      this.missionAside.textContent = card?.aside ?? '';
      this.mission.classList.toggle('part', card !== null);
      this.mission.classList.toggle('done', card?.done === true);
    }
    const timer = Number.isFinite(run.timeLeft) ? `${Math.floor(Math.max(0, run.timeLeft) / 60)}:${String(Math.floor(Math.max(0, run.timeLeft) % 60)).padStart(2, '0')}` : '';
    if (timer !== this.lastTimer) {
      this.lastTimer = timer;
      this.missionTimer.textContent = timer;
      this.missionTimer.className = run.timeLeft < 15 ? 'low' : '';
    }
    const pointing = hasTarget && (card ? card.goal !== null : run.showDropOff);
    // In Free Roam the panel goes as a whole, with this still in it.
    this.missionDrop.hidden = !pointing && def.id !== 'free';
    if (pointing) {
      this.missionGoal.textContent = card?.goal ?? 'Stash';
      this.missionArrow.style.transform = `rotate(${dropAngle}rad)`;
      this.missionDist.textContent = `${dropDistance.toFixed(0)} m`;
    }
  }

  updateSpeed(mph: number, charge: number, boostReady: boolean, boosting: boolean): void {
    const v = Math.round(mph);
    if (v !== this.lastSpeed) {
      this.lastSpeed = v;
      this.speedo.textContent = String(v);
    }
    this.boost.classList.toggle('on', boosting);
    this.boost.classList.toggle('ready', boostReady && !boosting);
    this.boostBar.style.width = `${Math.round(Math.min(1, charge) * 100)}%`;
  }

  /** Ride into the dark, with the name of the passage over the door. */
  passage(name: string | null): void {
    this.fade.classList.toggle('show', name !== null);
    if (name === null) return;
    const small = document.createElement('small');
    small.textContent = titled(name);
    this.fade.replaceChildren('화면을 잃은 것 같습니다.', small);
  }

  updateClock(hours: number): void {
    const text = onAir(hours);
    if (text === this.lastClock) return;
    this.lastClock = text;
    this.clock.textContent = text;
  }
  private lastClock = '';
  private toastTimer = 0;
  private last = '';

  /** Stars, hidden / wanted status and the busted meter. */
  updateWanted(w: WantedState, bustMeter: number): void {
    const key = `${w.stars}|${w.hidden}|${w.seen}`;
    if (key !== this.lastWanted) {
      this.lastWanted = key;
      this.starShapes.forEach((s, i) => s.classList.toggle('lit', i < w.stars));
      this.interest.textContent = INTEREST[w.stars] ?? INTEREST[0];
      this.stars.classList.toggle('lost', w.stars > 0 && w.hidden);
      this.stars.setAttribute('aria-label', `수배 단계 ${w.stars}/${this.starShapes.length}${w.hidden ? ', 숨음' : ''}`);
      this.status.className = w.hidden ? 'calm' : '';
      this.status.textContent = w.stars === 0 ? '' : w.hidden ? '숨음: 라이더를 찾지 못합니다' : w.seen ? '발각: 라이더가 보입니다' : '수배: 찾고 있습니다';
    }
    this.bust.hidden = bustMeter <= 0;
    this.bustBar.style.width = `${Math.min(1, bustMeter) * 100}%`;
  }

  /** Status flags under the stars (filmed, marked, coughing). */
  updatePips(list: readonly string[]): void {
    const key = list.join('\n');
    if (key === this.lastPips) return;
    this.lastPips = key;
    this.pips.textContent = key;
  }
  private lastPips = '';

  updateVapes(n: number): void {
    if (n === this.lastVapes) return;
    this.lastVapes = n;
    this.vapes.hidden = n === 0;
    this.vapes.textContent = `Vapes carried: ${n} (V)`;
  }
  private lastVapes = -1;

  /** ITEMS, FB-1225-4: the older in the large place, the newer in the small one. `ready`: which X would use now; the key is on it, and one that would do nothing here is dim. */
  updateItems(held: readonly ItemKind[], ready: number): void {
    const key = `${held.join('|')}/${ready}`;
    if (key === this.lastItems) return;
    this.lastItems = key;
    const before = this.shown;
    this.shown = [...held];
    this.slots.forEach((slot, i) => {
      const kind = held[i];
      const pic = slot.querySelector('img')!;
      const src = kind && this.itemPictures[kind];
      slot.classList.toggle('full', kind !== undefined);
      slot.classList.toggle('ready', i === ready);
      slot.classList.toggle('idle', kind !== undefined && (ready < 0 || i < ready));
      pic.hidden = !src;
      if (src) pic.src = src;
    });
    this.itemName.textContent = held[0] ? ITEM_WORDS[held[0]].name : '';
    this.items.setAttribute('aria-label', held.length ? `소지: ${held.map((k) => ITEM_WORDS[k].name).join(', 다음 ')}` : '소지품 없음');
    // Found: it lands in its place. The older one used: the next moves up.
    if (held.length > before.length) restart(this.slots[held.length - 1]!, 'found');
    else if (held.length > 0 && held.length < before.length && held[0] === before[1] && held[0] !== before[0]) restart(this.slots[0], 'up');
  }
  private shown: ItemKind[] = [];
  private lastItems = '';

  /** The hold-to-use prompt, or null to hide it. */
  updateUse(i: Interaction | null): void {
    const o = i?.offer ?? null;
    this.use.hidden = !o;
    if (!o || !i) return;
    const text = sentence(o.blocked ?? o.label);
    if (text !== this.lastUse) {
      this.lastUse = text;
      this.useText.textContent = text;
      this.use.classList.toggle('blocked', o.blocked !== undefined);
    }
    const pic = foodArt(o.kind);
    if (pic !== this.lastPic) {
      this.lastPic = pic;
      this.usePic.hidden = pic === null;
      if (pic) this.usePic.src = pic;
    }
    this.useBar.style.width = `${Math.min(1, i.progress) * 100}%`;
    if (!TOUCH || o.blocked) return;
    // D-058: under a thumb it is a button like the others: a picture, a word, and how far it has got round its edge.
    const { word, icon } = useButton(o);
    if (word !== this.lastWord) {
      this.lastWord = word;
      this.useWord.textContent = word;
      this.useIcon.setAttribute('d', icon);
    }
    this.use.style.setProperty('--held', `${Math.round(Math.min(1, i.progress) * 100)}`);
  }
  private lastUse = '';
  private lastWord = '';
  private readonly useWord = el('use-word');
  private readonly useIcon = el('use-icon');
  private lastPic: string | null = null;
  private readonly usePic = el('use-pic') as HTMLImageElement;

  /** What the money is for, and where to spend it once there is enough. */
  updateGoal(r: { name: string; price: number; afford: boolean } | null, cash: number, dist: number, angle: number, food: string | null = null): void {
    // A hungry rider is told where to eat before being told what to buy.
    const ready = food !== null || r?.afford === true;
    const text = food !== null ? `Somewhere to eat: ${sentence(food)}, ${dist.toFixed(0)} m` : r === null ? '' : r.afford ? `Buy the ${r.name.toLowerCase()}, ${dist.toFixed(0)} m` : `${sentence(r.name)}: £${cash} of £${r.price}`;
    this.hasGoal = r !== null || food !== null;
    if (ready) this.goalArrow.style.transform = `rotate(${angle}rad)`;
    if (text === this.lastGoal) return;
    this.lastGoal = text;
    this.goalText.textContent = text;
    this.goal.classList.toggle('ready', ready);
    this.goalBar.style.width = `${food === null && r ? Math.min(1, cash / r.price) * 100 : 0}%`;
  }

  update(s: ScoreState, cash: number, canSnatch: boolean, dt: number, again = false, tier: PhoneTier | null = null): void {
    const potential = Math.round(bagValue(s.bag) * (1 + haulBonus(s.phonesHeld)));
    const key = `${cash}|${s.combo}|${s.phonesHeld}|${potential}`;
    if (cash !== this.lastCash) {
      // Not for the first figure of a ride.
      this.moneyAge = this.lastCash < 0 ? 99 : 0;
      this.lastCash = cash;
    }
    if (key !== this.last) {
      this.last = key;
      this.score.textContent = `£${String(cash).padStart(5, '0')}`;
      this.phones.textContent = s.phonesHeld > 0 ? `${s.phonesHeld}대, £${potential} 상당` : '없음';
      this.phoneSlot.classList.toggle('none', s.phonesHeld === 0);
      this.combo.textContent = s.combo > 1 ? `${s.combo}연속${s.frenzy > 1 ? `, ×${s.frenzy.toFixed(1)}` : ''}` : '연속 중';
    }
    this.comboBar.style.width = `${s.combo > 0 ? (s.comboTimer / s.comboSpan) * 100 : 0}%`;
    this.prompt.hidden = !canSnatch;
    // Keeps its last word while it is off screen.
    const what = tier === null ? this.promptText.textContent! : `${again ? '하나 더: ' : ''}${CARRY.tiers[tier].label} 가져오기`;
    if (what !== this.promptText.textContent) this.promptText.textContent = what;
    this.prompt.classList.toggle('again', again);
    if (tier !== null) this.prompt.dataset.tier = tier;
    if (this.radioTimer > 0) {
      this.radioTimer -= dt;
      if (this.radioTimer <= 0) this.radio.classList.remove('show');
    }
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0) this.toast.classList.remove('show');
    }
  }

  /** What has earned its place on screen this frame. `r` carries everything but the timers, which live here. */
  programme(r: Omit<Running, 'time' | 'moneyAge'>, dt: number): void {
    this.airTime += dt;
    this.moneyAge += dt;
    const o = onScreen({ ...r, time: this.airTime, moneyAge: this.moneyAge });
    this.comment = o.comment;
    this.advice = o.advice;
    for (const [e, on] of [[this.figures, o.figures], [this.mission, o.mission], [this.ticker, o.ticker], [this.boost, o.boost], [this.health, o.rider], [this.items, o.rider]] as const) e.classList.toggle('off', !on);
    this.bagRow.hidden = !o.bag;
    this.interestRow.hidden = !o.interest;
    this.comboRow.hidden = !o.combo;
    this.goal.hidden = !(o.goal && this.hasGoal);
    if (this.waiting !== null && this.advice && this.radioTimer <= 0 && this.toastTimer <= 0 && !this.third.classList.contains('show')) {
      this.say('안내', this.waiting);
      this.waiting = null;
    }
  }

  /**
   * The rider has been hurt: the edges flash red and Condition comes up large for a moment. The first hurt of a run says what condition is (FB-1211-2).
   */
  hurt(value: number): void {
    const first = !this.hurtSeen;
    this.hurtSeen = true;
    restart(this.hitEl, 'on');
    restart(this.health, 'pop');
    const word = conditionLook(value).word;
    if (first) this.flash(`Condition: ${word}. Rest or eat to mend`, 'bad', HUD.hurtFirst);
    else this.flash(`Condition: ${word}`, 'bad', HUD.hurtLine);
  }

  /** Condition, above the radar. The edges dim under 25 (`#hud.critical`). */
  updateCondition(value: number): void {
    const l = conditionLook(value);
    const key = `${l.word}|${l.pct}`;
    if (key === this.lastCondition) return;
    this.lastCondition = key;
    this.conditionWordEl.textContent = l.word;
    this.conditionBar.style.width = `${l.pct}%`;
    this.figures.classList.toggle('critical', l.critical);
    this.health.classList.toggle('low', l.low);
    this.health.classList.toggle('critical', l.critical);
    this.health.setAttribute('aria-label', `Condition: ${l.word}, ${l.pct} of 100`);
  }

  /** Somebody is speaking: the commentator lets them finish. */
  get busy(): boolean {
    return !this.comment || this.radioTimer > 0;
  }

  /** Advice. It can wait: it is never shown over anything else, nor while the Patrol is interested. */
  tip(text: string): void {
    this.waiting = text;
  }

  /** Going on air. */
  opening(head: string, sub: string): void {
    this.airTime = 0;
    this.hurtSeen = false;
    this.moneyAge = 99;
    this.lastCash = -1;
    this.waiting = null;
    this.radioTimer = 0;
    this.radio.classList.remove('show');
    this.toastTimer = 0;
    this.toast.classList.remove('show');
    el('opening-head').textContent = head;
    el('opening-sub').textContent = sub;
    const o = el('opening');
    o.classList.remove('show');
    void o.offsetWidth;
    o.classList.add('show');
    // Off air when it is done, whatever happened to the animation meanwhile (a reload, a hidden tab, reduced motion):
    // left on, it could hang over the street, faint (FB-1209).
    clearTimeout(this.openingOff);
    const off = (): void => {
      o.classList.remove('show');
      clearTimeout(this.openingOff);
    };
    o.addEventListener('animationend', off, { once: true });
    this.openingOff = window.setTimeout(off, 3600);
  }
  private openingOff = 0;

  /** The commentator, the place and the ticker. */
  updateBroadcast(b: Broadcast, street: string, dt: number): void {
    if (street !== this.lastStreet) {
      this.lastStreet = street;
      this.place.textContent = street;
    }
    // One voice at a time: a headline gives way to a subtitle.
    const line = this.busy ? null : b.line;
    const head = line ? `${line.head}|${line.sub}` : '';
    if (head !== this.lastHead) {
      this.lastHead = head;
      this.third.classList.toggle('show', line !== null);
      if (line) {
        this.thirdHead.textContent = line.head;
        this.thirdSub.textContent = line.sub;
        const box = this.third.firstElementChild as HTMLElement;
        box.style.animation = 'none';
        void box.offsetWidth;
        box.style.animation = '';
      }
    }
    if (b.edition !== this.lastEdition) {
      // A new running order comes on from the right, at once, as news does.
      const first = this.lastEdition < 0;
      this.lastEdition = b.edition;
      const parts: (string | HTMLElement)[] = [];
      for (const t of b.headlines()) parts.push(t, document.createElement('i'));
      this.tickerText.replaceChildren(...parts);
      this.tickerWidth = this.tickerText.offsetWidth;
      this.tickerAt = this.tickerRun.clientWidth * (first ? 0.3 : 0.7);
      this.tickerTag.textContent = b.breaking ? '속보' : '헤드라인';
    }
    // FB-1211-13: one voice at a time; the ticker waits, faded, while the commentator speaks.
    this.ticker.classList.toggle('hushed', line !== null);
    if (!this.calm && line === null) {
      this.tickerAt -= dt * HUD.tickerSpeed * this.tickerRun.clientHeight;
      if (this.tickerAt < -this.tickerWidth) b.nextEdition();
      this.tickerText.style.transform = `translate(${this.tickerAt.toFixed(1)}px, -50%)`;
    } else if (this.calm) this.tickerText.style.transform = 'translate(1em, -50%)';
  }
  private lastStreet = '';

  /** One subtitle. */
  say(who: string, text: string): void {
    this.radioWho.textContent = `${titled(who)}:`;
    this.radioText.textContent = text;
    this.radio.className = `hud ${speakerClass(who)}`;
    this.radio.classList.add('show');
    this.radioTimer = HUD.radioTime + text.length * HUD.radioPerLetter;
  }

  /** Short message in the middle of the screen ("Orchid, £200 ×2"). */
  popSnatch(text: string, tier: PhoneTier, big = false): void {
    this.pop.textContent = text;
    this.pop.classList.toggle('big', big);
    this.pop.style.setProperty('--tier', `#${PED_MODEL.tierColors[tier].toString(16).padStart(6, '0')}`);
    this.pop.hidden = false;
  }

  /** Where the label is (fractions of the screen; x below 0 is behind the camera) and how far through its rise. */
  placeSnatch(x: number, y: number, k: number): void {
    if (k >= 1 || x < 0) {
      this.pop.hidden = true;
      return;
    }
    this.pop.style.left = `${(x * 100).toFixed(2)}%`;
    this.pop.style.top = `${(y * 100).toFixed(2)}%`;
    this.pop.style.opacity = (k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3).toFixed(3);
    this.pop.style.transform = `translate(-50%, -100%) scale(${(1 + 0.25 * Math.max(0, 1 - k * 6)).toFixed(3)})`;
  }

  flash(text: string, kind: 'good' | 'bad' | 'info' = 'info', seconds = 1.2): void {
    this.toast.textContent = text;
    // Restart the wipe.
    this.toast.className = 'hud';
    void this.toast.offsetWidth;
    this.toast.className = `hud show ${kind}`;
    this.toastTimer = seconds;
  }
}

/** Play a CSS animation again from the start, even if it is still running. */
function restart(el: HTMLElement, cls: string): void {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true });
}
