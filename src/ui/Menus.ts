import { TOUCH } from '../core/device';
import { CHANNEL } from './broadcast';
import type { HowCard, HowPage, HowSign } from './howto';

/** One row of a menu: a button, a slider or an on/off toggle. */
export interface MenuItem {
  label: string;
  /** Shown below the list while the item is selected (mission briefs, best scores). */
  hint?: string;
  /** Programme-guide time in front of the label. */
  slot?: string;
  /** Figure at the end of the row, and how it reads. */
  tag?: { text: string; kind?: 'short' | 'ready' };
  /** Bars under the list while the item is selected, 0..1, with a mark where you are now. */
  stats?: { label: string; value: number; now: number }[];
  /** A picture of it (FB-1211-9): small in the row, large in the window while selected. */
  picture?: string;
  action?: () => void;
  slider?: { get: () => number; set: (v: number) => void; min: number; max: number; step: number; format?: (v: number) => string };
  toggle?: { get: () => boolean; set: (v: boolean) => void };
}

export interface MenuScreen {
  title: string;
  subtitle?: string;
  /** Paragraphs shown above the items. A `href` makes the line a link. */
  body?: { text: string; href?: string }[];
  items: MenuItem[];
  footer?: string;
  /** Esc / pad B. */
  onBack?: () => void;
  /** Extra class on the screen ("title", "result-win", "result-fail"). */
  kind?: string;
  /** The red tab and the line after the channel's name. */
  ident?: string;
  strap?: string;
  /** The row it opens on (the first). */
  start?: number;
  /** Pages of pictures over the rows, turned with left and right (FB-1226-2). */
  pages?: readonly HowPage[];
}

/**
 * Full-screen HTML menus (title, pause, settings, credits, results). Usable with the mouse,
 * the keyboard (arrows / WASD, Enter, Esc) and a gamepad (d-pad or stick, A, B) via the calls below.
 */
export class Menus {
  private readonly root: HTMLElement;
  private screen: MenuScreen | null = null;
  private rows: HTMLElement[] = [];
  private selected = 0;
  private page = 0;
  private hint: HTMLElement | null = null;
  private stats: HTMLElement | null = null;
  private window: HTMLImageElement | null = null;
  /** Called whenever the selection moves or a value changes (for the click sound). */
  onFeedback: () => void = () => undefined;

  constructor(id = 'menu') {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing #${id} in index.html`);
    this.root = el;
  }

  /** Selected row. */
  get index(): number {
    return this.selected;
  }

  get visible(): boolean {
    return this.screen !== null;
  }

  show(screen: MenuScreen, select = screen.start ?? 0): void {
    this.screen = screen;
    this.page = 0;
    this.selected = Math.min(select, Math.max(0, screen.items.length - 1));
    this.render();
    this.root.hidden = false;
  }

  hide(): void {
    this.screen = null;
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  move(dir: number): void {
    if (!this.screen || this.screen.items.length === 0) return;
    // One row and a long page: up and down go along the page.
    if (this.screen.pages && this.screen.items.length === 1) return void this.root.scrollBy({ top: dir * this.root.clientHeight * 0.4 });
    const n = this.screen.items.length;
    this.select((this.selected + dir + n) % n);
    this.onFeedback();
  }

  /** To page `i`, as far as there are any. */
  private turnTo(i: number): void {
    const last = (this.screen?.pages?.length ?? 1) - 1;
    const to = Math.max(0, Math.min(last, i));
    if (to === this.page) return;
    this.page = to;
    this.render();
    this.root.scrollTop = 0;
    this.onFeedback();
  }

  /** Left / right: turn a page, nudge a slider or flip a toggle. */
  adjust(dir: number): void {
    if (this.screen?.pages) return this.turnTo(this.page + dir);
    const item = this.screen?.items[this.selected];
    if (!item) return;
    if (item.slider) {
      const s = item.slider;
      const v = Math.round((Math.max(s.min, Math.min(s.max, s.get() + dir * s.step)) + Number.EPSILON) * 1000) / 1000;
      s.set(v);
    } else if (item.toggle) {
      item.toggle.set(!item.toggle.get());
    } else {
      return;
    }
    this.refreshValues();
    this.onFeedback();
  }

  activate(): void {
    const item = this.screen?.items[this.selected];
    if (!item) return;
    this.onFeedback();
    if (item.toggle) {
      item.toggle.set(!item.toggle.get());
      this.refreshValues();
    } else if (item.slider) {
      this.adjust(1);
    } else {
      item.action?.();
    }
  }

  back(): void {
    this.screen?.onBack?.();
  }

  private select(i: number): void {
    this.selected = i;
    this.rows.forEach((row, k) => row.classList.toggle('sel', k === i));
    this.rows[i]?.scrollIntoView({ block: 'nearest' });
    // Not focused on purpose: the game handles Enter / Space itself, and a focused button would fire twice.
    this.rows.forEach((row, k) => (k === i ? row.setAttribute('aria-current', 'true') : row.removeAttribute('aria-current')));
    if (this.hint) this.hint.textContent = this.screen?.items[i]?.hint ?? '';
    if (this.stats) this.fillStats(this.stats, this.screen?.items[i]);
    if (this.window) {
      const pic = this.screen?.items[i]?.picture;
      this.window.classList.toggle('empty', !pic);
      if (pic) this.window.src = pic;
      else this.window.removeAttribute('src');
    }
  }

  /** Draw an item's value: a bar and a figure for sliders, ON / OFF for toggles. */
  private fillValue(node: HTMLElement, item: MenuItem): void {
    node.replaceChildren();
    if (item.tag) {
      if (item.tag.kind) node.classList.add(item.tag.kind);
      node.append(item.tag.text);
    } else if (item.slider) {
      const s = item.slider;
      const v = s.get();
      const bar = document.createElement('span');
      bar.className = 'bar';
      const fill = document.createElement('div');
      fill.style.width = `${((v - s.min) / (s.max - s.min)) * 100}%`;
      bar.append(fill);
      node.append(bar, s.format ? s.format(v) : v.toFixed(1));
    } else if (item.toggle) {
      node.append(item.toggle.get() ? '켜짐' : '꺼짐');
    }
  }

  private fillStats(root: HTMLElement, item: MenuItem | undefined): void {
    root.replaceChildren();
    for (const s of item?.stats ?? []) {
      const label = document.createElement('span');
      label.className = 'ink';
      label.textContent = s.label;
      const bar = document.createElement('div');
      bar.className = 'bar';
      const fill = document.createElement('div');
      fill.style.width = `${Math.min(1, s.value) * 100}%`;
      const now = document.createElement('i');
      now.style.left = `${Math.min(1, s.now) * 100}%`;
      bar.append(fill, now);
      root.append(label, bar);
    }
  }

  private refreshValues(): void {
    this.screen?.items.forEach((item, i) => {
      const value = this.rows[i]?.querySelector<HTMLElement>('.value');
      if (value) this.fillValue(value, item);
    });
  }

  /** The names of the pages, and the one that is open. */
  private pages(pages: readonly HowPage[], node: (tag: string, cls: string, text?: string) => HTMLElement): HTMLElement[] {
    const drawn = (cls: string, svg: string): HTMLElement => {
      const e = node('div', cls);
      e.innerHTML = svg; // our own drawings, from `howto.ts`
      return e;
    };
    const tabs = node('div', 'tabs');
    const turn = (text: string, to: number, name: string): HTMLElement => {
      const b = node('button', 'turn', text);
      b.setAttribute('type', 'button');
      b.setAttribute('aria-label', name);
      (b as HTMLButtonElement).disabled = to < 0 || to >= pages.length;
      b.addEventListener('click', () => this.turnTo(to));
      return b;
    };
    tabs.append(turn('\u25c0', this.page - 1, '이전 페이지'));
    pages.forEach((p, i) => {
      const b = node('button', i === this.page ? 'tab on' : 'tab', p.name);
      b.setAttribute('type', 'button');
      if (i === this.page) b.setAttribute('aria-current', 'page');
      b.addEventListener('click', () => this.turnTo(i));
      tabs.append(b);
    });
    tabs.append(turn('\u25b6', this.page + 1, '다음 페이지'));

    const open = pages[this.page]!;
    const card = (c: HowCard, i: number): HTMLElement => {
      const e = node('div', 'card');
      const picture = node('div', 'pic');
      const src = c.photo ? `${import.meta.env.BASE_URL}assets/howto/${c.photo}.jpg` : c.picture;
      if (src) {
        const img = document.createElement('img');
        img.alt = '';
        img.src = src;
        picture.append(img);
      }
      if (open.numbered) picture.append(node('b', 'no', String(i + 1)));
      e.append(picture);
      const head = node('div', 'head');
      head.append(node('strong', '', c.head));
      if (c.keys) {
        const keys = node('span', 'keys');
        if (c.press) keys.append(node('em', '', c.press));
        for (const k of c.keys) keys.append(node('span', 'keycap', k));
        head.append(keys);
      }
      e.append(head);
      if (c.text) e.append(node('p', '', c.text));
      return e;
    };
    const sign = (s: HowSign): HTMLElement => {
      const e = node('div', 'sign');
      const words = node('span', '');
      words.append(node('strong', '', s.label));
      if (s.note) words.append(node('small', '', s.note));
      e.append(drawn('mark', s.svg), words);
      return e;
    };
    const page = node('div', `howto${open.drawing ? (open.wide ? ' wide' : ' beside') : ''}`);
    const row = (cls: string, all: HTMLElement[]): void => {
      const e = node('div', cls);
      e.style.setProperty('--n', String(all.length));
      e.append(...all);
      page.append(e);
    };
    if (open.drawing) page.append(drawn('drawing', open.drawing));
    if (open.cards) row('cards', open.cards.map(card));
    if (open.caption) {
      const e = node('div', 'caption', open.caption.text);
      e.append(node('span', 'keycap', open.caption.key));
      page.append(e);
    }
    if (open.small) row('cards small', open.small.map(card));
    if (open.signs) row('signs', open.signs.map(sign));
    return [tabs, page];
  }

  private render(): void {
    const screen = this.screen;
    if (!screen) return;
    const node = (tag: string, cls: string, text?: string): HTMLElement => {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (text !== undefined) e.textContent = text;
      return e;
    };
    const panel = node('div', `screen ${screen.kind ?? ''}`);
    const ident = node('div', 'ident');
    ident.append(node('b', '', screen.ident ?? 'LIVE'), node('span', '', CHANNEL.name), node('i', '', screen.strap ?? CHANNEL.tag));
    panel.append(ident);
    const title = node('h1', 'ink');
    // The title screen stacks its lines.
    for (const line of screen.kind === 'title' ? screen.title.split('\n') : [screen.title]) title.append(node('span', '', line));
    panel.append(title);
    if (screen.subtitle) panel.append(node('p', 'sub ink', screen.subtitle));
    for (const line of screen.body ?? []) {
      if (line.href) {
        const p = node('p', 'body');
        const a = document.createElement('a');
        a.href = line.href;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = line.text;
        p.append(a);
        panel.append(p);
      } else {
        panel.append(node('p', 'body', line.text));
      }
    }
    if (screen.pages) panel.append(...this.pages(screen.pages, node));
    const pictures = screen.items.some((i) => i.picture);
    this.window = null;
    if (pictures) {
      this.window = document.createElement('img');
      this.window.className = 'window';
      this.window.alt = '';
      panel.append(this.window);
    }
    const list = node('div', 'items');
    this.rows = screen.items.map((item, i) => {
      const row = node('button', 'item ink');
      row.setAttribute('type', 'button');
      const value = node('span', 'value');
      this.fillValue(value, item);
      if (item.slot !== undefined) row.append(node('span', 'slot', item.slot));
      if (pictures) {
        const thumb = document.createElement('img');
        thumb.className = 'thumb';
        thumb.alt = '';
        if (item.picture) thumb.src = item.picture;
        else thumb.classList.add('empty');
        row.append(thumb);
      }
      row.append(node('span', 'label', item.label), value);
      if (item.hint) row.title = item.hint;
      // (MOBILE: a finger does not hover, and its tap would count as both. In a shop the first tap shows the thing, the second buys it.)
      if (!TOUCH) row.addEventListener('mouseenter', () => this.select(i));
      row.addEventListener('click', (ev) => {
        row.blur();
        const showing = TOUCH && item.tag !== undefined && i !== this.selected;
        this.select(i);
        if (showing) return;
        if (item.slider) {
          // Left half lowers, right half raises.
          const rect = row.getBoundingClientRect();
          this.adjust(ev.clientX < rect.left + rect.width / 2 ? -1 : 1);
        } else {
          this.activate();
        }
      });
      list.append(row);
      return row;
    });
    panel.append(list);
    this.stats = screen.items.some((i) => i.stats) ? node('div', 'stats') : null;
    if (this.stats) panel.append(this.stats);
    this.hint = screen.items.some((i) => i.hint) ? node('p', 'hintline') : null;
    if (this.hint) panel.append(this.hint);
    if (screen.footer) panel.append(node('p', 'footer', screen.footer));
    this.root.replaceChildren(panel);
    this.select(this.selected);
  }
}
