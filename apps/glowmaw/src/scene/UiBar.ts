import * as PIXI from 'pixi.js';
import { COLORS, FONT } from './theme';

import { anim, ease } from './anim';
import { fx, hasArt, tex } from './textures';
import { Plaque } from './Plaque';
import type { LayoutType } from './Scene';

export type UiIcon = 'menu' | 'sound' | 'mute' | 'info' | 'turbo' | 'auto' | 'plus' | 'minus' | 'spin' | 'stop' | 'close' | 'settings';

/** Crisp vector icons (UI glyphs). */
export const drawIcon = (g: PIXI.Graphics, icon: UiIcon, s: number, color = 0xe9fbff, wk = 1) => {
	g.clear();
	const w = Math.max(2, s * 0.12) * wk;
	const st = { color, width: w, cap: 'round' as const, join: 'round' as const };
	switch (icon) {
		case 'menu':
			for (const y of [-0.28, 0, 0.28]) g.moveTo(-s * 0.32, y * s).lineTo(s * 0.32, y * s);
			g.stroke(st);
			break;
		case 'plus':
			g.moveTo(-s * 0.3, 0).lineTo(s * 0.3, 0).moveTo(0, -s * 0.3).lineTo(0, s * 0.3).stroke({ ...st, width: w * 1.3 });
			break;
		case 'minus':
			g.moveTo(-s * 0.3, 0).lineTo(s * 0.3, 0).stroke({ ...st, width: w * 1.3 });
			break;
		case 'info':
			g.circle(0, -s * 0.28, w * 0.75).fill(color);
			g.moveTo(0, -s * 0.08).lineTo(0, s * 0.32).stroke({ ...st, width: w * 1.2 });
			break;
		case 'sound':
		case 'mute': {
			g.poly([-s * 0.34, -s * 0.12, -s * 0.16, -s * 0.12, s * 0.06, -s * 0.32, s * 0.06, s * 0.32, -s * 0.16, s * 0.12, -s * 0.34, s * 0.12]).fill(color);
			if (icon === 'sound') {
				g.arc(s * 0.08, 0, s * 0.2, -0.8, 0.8).stroke(st);
				g.arc(s * 0.08, 0, s * 0.36, -0.8, 0.8).stroke(st);
			} else {
				g.moveTo(s * 0.16, -s * 0.14).lineTo(s * 0.4, s * 0.14).moveTo(s * 0.4, -s * 0.14).lineTo(s * 0.16, s * 0.14).stroke(st);
			}
			break;
		}
		case 'turbo':
			g.poly([s * 0.06, -s * 0.4, -s * 0.24, s * 0.05, -s * 0.02, s * 0.05, -s * 0.08, s * 0.4, s * 0.24, -s * 0.06, s * 0.02, -s * 0.06]).fill(color);
			break;
		case 'auto':
			g.arc(0, 0, s * 0.3, -Math.PI * 0.15, Math.PI * 1.45).stroke(st);
			g.poly([s * 0.3, -s * 0.36, s * 0.38, -s * 0.06, s * 0.1, -s * 0.12]).fill(color);
			break;
		case 'spin':
			g.arc(0, 0, s * 0.3, Math.PI * 0.1, Math.PI * 0.9).stroke({ ...st, width: w * 1.4 });
			g.arc(0, 0, s * 0.3, Math.PI * 1.1, Math.PI * 1.9).stroke({ ...st, width: w * 1.4 });
			g.poly([s * 0.3, -s * 0.02, s * 0.44, -s * 0.2, s * 0.16, -s * 0.2]).fill(color);
			g.poly([-s * 0.3, s * 0.02, -s * 0.44, s * 0.2, -s * 0.16, s * 0.2]).fill(color);
			break;
		case 'stop':
			g.roundRect(-s * 0.22, -s * 0.22, s * 0.44, s * 0.44, s * 0.06).fill(color);
			break;
		case 'close':
			g.moveTo(-s * 0.26, -s * 0.26).lineTo(s * 0.26, s * 0.26).moveTo(s * 0.26, -s * 0.26).lineTo(-s * 0.26, s * 0.26).stroke({ ...st, width: w * 1.2 });
			break;
		case 'settings':
			g.circle(0, 0, s * 0.14).stroke(st);
			for (let i = 0; i < 8; i++) {
				const a = (i / 8) * Math.PI * 2;
				g.moveTo(Math.cos(a) * s * 0.24, Math.sin(a) * s * 0.24).lineTo(Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36);
			}
			g.stroke({ ...st, width: w * 1.3 });
			break;
	}
};


/* ------------------------------------------------------------------------------------------------
 * Flat bet bar (Valkyrie / Hacksaw pattern, see docs/research/APPROVAL_PATTERN.md pillar 6):
 * dark translucent pills drawn in code, small-caps labels + white bold values in one sans,
 * a plain white round spin button, small turbo/autoplay discs, a bright separate BUY BONUS
 * button and a clear LURE BAIT ON/OFF toggle. No painted console art.
 * ---------------------------------------------------------------------------------------------- */

/** bar palette: neutral darks + the game's cyan as the only accent */
const UI = {
	pill: 0x0e1117,
	pillAlpha: 0.84,
	inset: 0x000000,
	insetAlpha: 0.42,
	edge: 0xffffff,
	label: 0x8b98a8,
	accent: COLORS.cyan,
	value: 0xffffff,
	buy: 0xffb22e,
	buyHi: 0xffc85a,
	buyText: 0x1a0d00,
	fs: 0xff5cc4,
};

const flat = (text: string, size: number, fill: number = UI.value, weight = '800', spacing = 0) => {
	const t = new PIXI.Text({
		text,
		style: { fontFamily: FONT, fontSize: size, fontWeight: weight as any, fontStyle: 'normal', fill, letterSpacing: spacing, align: 'center' },
	});
	t.anchor.set(0.5);
	return t;
};
/** small-caps style label */
const capLabel = (text: string, size: number, fill: number = UI.label) => flat(text, size, fill, '700', size * 0.14);

/**
 * Light band sweeping across a piece of art (masked by a copy of it): the "alive" glint every themed
 * control gets, each on its own period so they never flash together.
 */
export class Sweep extends PIXI.Container {
	private band = new PIXI.Sprite(fx.shine());
	private t: number;
	constructor(
		private mask_: PIXI.Container,
		private period = 5200,
		private strength = 0.55,
	) {
		super();
		this.band.anchor.set(0.5);
		this.band.blendMode = 'add';
		this.band.rotation = 0.38;
		this.addChild(this.band, mask_);
		this.band.mask = mask_;
		this.t = Math.random() * period;
	}
	/** w, h = size of the art in this container's space, centred on 0 */
	update(dt: number, w: number, h: number) {
		this.t = (this.t + dt) % this.period;
		const k = this.t / 900;
		this.band.visible = k < 1;
		if (k >= 1) return;
		this.band.height = h * 2.4;
		this.band.width = Math.max(60, h * 1.1);
		this.band.x = -w / 2 - h + (w + 2 * h) * k;
		this.band.alpha = this.strength * Math.sin(k * Math.PI);
	}
}

/** A press-able UI element with hover / press / disabled feedback. */
class Pressable extends PIXI.Container {
	hovered = false;
	pressed = false;
	disabled = false;
	onPress: () => void = () => {};
	scaleBase = 1;
	constructor() {
		super();
		this.eventMode = 'static';
		this.cursor = 'pointer';
		this.on('pointerover', () => (this.hovered = true));
		this.on('pointerout', () => {
			this.hovered = false;
			this.pressed = false;
		});
		this.on('pointerdown', () => !this.disabled && (this.pressed = true));
		this.on('pointerup', () => {
			if (this.pressed && !this.disabled) this.onPress();
			this.pressed = false;
		});
		this.on('pointerupoutside', () => (this.pressed = false));
	}
	tickPress(dimTo = 0.38) {
		const target = this.disabled ? 1 : this.pressed ? 0.92 : this.hovered ? 1.05 : 1;
		const cur = this.scale.x / this.scaleBase;
		const n = cur + (target - cur) * 0.35;
		this.scale.set(n * this.scaleBase);
		this.alpha += ((this.disabled ? dimTo : 1) - this.alpha) * 0.3;
		this.cursor = this.disabled ? 'default' : 'pointer';
	}
}

/**
 * Small round icon button. 'ghost' = glyph only (a faint disc appears on hover), 'disc' = dark
 * translucent disc with a hairline rim. Active (turbo / autoplay running) = cyan disc, dark glyph.
 */
export class RoundButton extends Pressable {
	private disc = new PIXI.Graphics();
	/** v2 kit: carved coral ring with a smoky glass disc (disc variant only) */
	private art = new PIXI.Sprite();
	private glow = new PIXI.Sprite(fx.glow());
	private t = Math.random() * 10;
	readonly glyph = new PIXI.Graphics();
	active = false;
	private r: number;
	private shown = -1;
	constructor(public icon: UiIcon, r = 22, private variant: 'ghost' | 'disc' = 'disc') {
		super();
		this.r = r;
		this.art.anchor.set(0.5);
		this.glow.anchor.set(0.5);
		this.glow.blendMode = 'add';
		this.glow.tint = UI.accent;
		this.addChild(this.glow, this.disc, this.art, this.glyph);
		this.hitArea = new PIXI.Circle(0, 0, r * 1.25);
		this.redraw();
	}
	private get useArt() {
		return this.variant === 'disc' && hasArt('ui2_btn');
	}
	redraw() {
		if (this.useArt) {
			this.art.texture = tex('ui2_btn');
			this.art.width = this.art.height = this.r * 2.5;
		}
		this.art.visible = this.useArt;
		this.drawDisc();
		const onArt = this.useArt;
		drawIcon(this.glyph, this.icon, this.r * (this.variant === 'ghost' ? 1.25 : onArt ? 0.95 : 1.05), this.active ? (onArt ? UI.accent : 0x04131a) : UI.value, 0.85);
	}
	private drawDisc() {
		const r = this.r;
		const state = this.active ? 2 : this.hovered && !this.disabled ? 1 : 0;
		if (state === this.shown) return;
		this.shown = state;
		const g = this.disc.clear();
		if (this.useArt) return;
		if (this.active) {
			g.circle(0, 0, r).fill(UI.accent);
		} else if (this.variant === 'disc') {
			g.circle(0, 0, r).fill({ color: 0x000000, alpha: state ? 0.6 : 0.45 }).stroke({ color: UI.edge, width: 1.5, alpha: state ? 0.55 : 0.22 });
		} else if (state) {
			g.circle(0, 0, r).fill({ color: 0xffffff, alpha: 0.1 });
		}
	}
	setIcon(icon: UiIcon) {
		if (icon === this.icon) return;
		this.icon = icon;
		this.redraw();
	}
	setActive(a: boolean) {
		if (a === this.active) return;
		this.active = a;
		this.shown = -1;
		this.redraw();
	}
	update(dt = 16) {
		this.tickPress();
		this.drawDisc();
		this.t += dt / 1000;
		// bioluminescent breathing (stronger when active / hovered)
		const on = this.useArt;
		this.glow.visible = on;
		if (on) {
			const base = this.active ? 0.55 : this.hovered && !this.disabled ? 0.4 : 0.12;
			this.glow.alpha = base + 0.08 * Math.sin(this.t * 2.1);
			this.glow.width = this.glow.height = this.r * (this.active ? 4.2 : 3.4);
			this.art.tint = this.hovered && !this.disabled ? 0xffffff : 0xdfe8f0;
		}
	}
}

/** The big spin button: plain near-white disc, dark glyph (spin arrows / stop square / autoplay count). */
export class SpinButton extends Pressable {
	private shadow = new PIXI.Graphics();
	private disc = new PIXI.Graphics();
	private ring = new PIXI.Graphics();
	private glyph = new PIXI.Graphics();
	private counter = flat('', 34, 0x0b1118, '900');
	/** v2 kit: pearl disc in a carved coral ring (turns slowly, faster while a round plays) */
	private art = new PIXI.Sprite();
	private pearlGlow = new PIXI.Sprite(fx.glow());
	private halo = new PIXI.Sprite(fx.softGlow());
	private t = 0;
	playing = false;
	mode: 'spin' | 'stop' = 'spin';
	autoCount = 0;
	private r: number;
	private spinAngle = 0;
	private speed = 0;
	private shownDisabled: boolean | null = null;
	private shownHover: boolean | null = null;
	constructor(r = 60) {
		super();
		this.r = r;
		this.counter.style.fontSize = r * 0.62;
		for (const s of [this.art, this.pearlGlow, this.halo]) s.anchor.set(0.5);
		this.pearlGlow.blendMode = this.halo.blendMode = 'add';
		this.pearlGlow.tint = 0xbff6ff;
		this.halo.tint = UI.accent;
		this.addChild(this.halo, this.shadow, this.disc, this.art, this.pearlGlow, this.ring, this.glyph, this.counter);
		this.hitArea = new PIXI.Circle(0, 0, r * 1.08);
		this.redraw();
	}
	private get useArt() {
		return hasArt('ui2_spin');
	}
	redraw() {
		const r = this.r;
		if (this.useArt) {
			this.art.texture = tex('ui2_spin');
			// the pearl is ~57 % of the art: it lands at ~0.8 r, the carved ring around it
			this.art.width = this.art.height = r * 2.75;
			this.pearlGlow.width = this.pearlGlow.height = r * 1.9;
			this.halo.width = this.halo.height = r * 4.4;
		}
		this.art.visible = this.pearlGlow.visible = this.halo.visible = this.useArt;
		this.shadow.clear().circle(0, 3, (this.useArt ? r * 1.36 : r) + 5).fill({ color: 0x000000, alpha: 0.38 });
		this.shownDisabled = null;
		this.drawDisc();
		// thin cyan arc that turns while a round plays: the only theme accent on the button
		this.ring.clear().arc(0, 0, r + 4.5, -0.9, 0.9).stroke({ color: UI.accent, width: 3.5, cap: 'round' });
		this.ring.arc(0, 0, r + 4.5, Math.PI - 0.9, Math.PI + 0.9).stroke({ color: UI.accent, width: 3.5, cap: 'round' });
		this.drawGlyph();
	}
	private drawDisc() {
		const dis = this.disabled;
		const hov = this.hovered && !dis;
		if (dis === this.shownDisabled && hov === this.shownHover) return;
		this.shownDisabled = dis;
		this.shownHover = hov;
		const r = this.r;
		if (this.useArt) {
			this.disc.clear();
			this.art.tint = dis ? 0x7b8794 : 0xffffff;
			this.glyph.tint = this.counter.tint = dis ? 0x55606c : 0xffffff;
			return;
		}
		this.disc.clear().circle(0, 0, r).fill(dis ? 0x5d6672 : hov ? 0xffffff : 0xeef3f7);
		this.disc.circle(0, 0, r).stroke({ color: dis ? 0x3b424b : 0x0b1118, width: 3, alpha: 0.35 });
		this.glyph.tint = this.counter.tint = dis ? 0x2a3038 : 0xffffff;
	}
	private drawGlyph() {
		drawIcon(this.glyph, this.mode === 'stop' ? 'stop' : 'spin', this.r * (this.useArt ? 0.82 : 1.05), this.useArt ? 0x0c2a3c : 0x0b1118, 1.05);
		this.glyph.visible = this.autoCount === 0;
		this.counter.visible = this.autoCount !== 0;
		this.counter.text = Number.isFinite(this.autoCount) ? `${this.autoCount}` : '∞';
		this.counter.scale.set(1);
		const mw = this.r * 1.4;
		if (this.counter.width > mw) this.counter.scale.set(mw / this.counter.width);
	}
	set(mode: 'spin' | 'stop', playing: boolean, autoCount: number) {
		const changed = mode !== this.mode || autoCount !== this.autoCount;
		this.mode = mode;
		this.playing = playing;
		this.autoCount = autoCount;
		if (changed) this.drawGlyph();
	}
	update(dt: number) {
		this.tickPress(0.85);
		this.drawDisc();
		const target = this.playing ? 7 : 0;
		this.speed += (target - this.speed) * Math.min(1, dt * 0.004);
		this.spinAngle += (this.speed * dt) / 1000;
		this.ring.rotation = this.spinAngle;
		this.ring.alpha += ((this.playing && !this.disabled ? 0.95 : 0) - this.ring.alpha) * 0.15;
		this.t += dt / 1000;
		if (this.useArt) {
			// the carved ring drifts round (pearls orbit), the pearl breathes light, a halo calls the player
			this.art.rotation += ((0.06 + this.speed * 0.05) * dt) / 1000;
			const idleCall = this.disabled || this.playing ? 0 : 0.5 + 0.5 * Math.sin(this.t * 1.6);
			this.pearlGlow.alpha = (this.disabled ? 0.05 : 0.22 + 0.12 * Math.sin(this.t * 2.3)) + (this.hovered && !this.disabled ? 0.25 : 0);
			this.halo.alpha = this.disabled ? 0 : 0.12 + idleCall * 0.18 + (this.playing ? 0.25 : 0);
		}
		// the counter always stays upright (only the arrows glyph may turn)
		this.counter.rotation = 0;
	}
	/** little "kick" on press (arrows only; the stop square and autoplay counter stay still) */
	kick() {
		if (this.mode !== 'spin' || this.autoCount !== 0) return;
		anim.tween({ duration: 300, ease: ease.outBack }, (t) => (this.glyph.rotation = t * Math.PI)).then(() => (this.glyph.rotation = 0));
	}
}

/** Amount readout (BALANCE / BET / WIN / FREE SPINS): small grey label over a white bold value. */
export class Readout extends PIXI.Container {
	readonly title: PIXI.Text;
	readonly value: PIXI.Text;
	/** small "opens a menu" chevron after the title (BET) */
	private chevron?: PIXI.Graphics;
	private fit = 1;
	private popT = 1;
	align: 'left' | 'center' = 'center';
	constructor(title: string, public maxW = 190, private size = 28, chevron = false) {
		super();
		this.title = capLabel(title, Math.round(size * 0.5));
		this.value = flat('', size, UI.value, '800');
		this.title.y = -size * 0.52;
		this.value.y = size * 0.32;
		this.addChild(this.title, this.value);
		if (chevron) {
			this.chevron = new PIXI.Graphics();
			this.addChild(this.chevron);
		}
		this.setAlign('center');
	}
	setAlign(a: 'left' | 'center') {
		this.align = a;
		const ax = a === 'left' ? 0 : 0.5;
		this.title.anchor.set(ax, 0.5);
		this.value.anchor.set(ax, 0.5);
		this.placeChevron();
	}
	setAccent(labelColor: number, valueColor: number = UI.value) {
		this.title.style.fill = labelColor;
		this.value.style.fill = valueColor;
		if (this.chevron) this.placeChevron(labelColor);
	}
	private placeChevron(color = UI.label) {
		if (!this.chevron) return;
		const k = this.size * 0.5;
		this.chevron.clear().moveTo(-k * 0.3, -k * 0.14).lineTo(0, k * 0.16).lineTo(k * 0.3, -k * 0.14).stroke({ color, width: Math.max(2, k * 0.15), cap: 'round', join: 'round' });
		const right = this.align === 'left' ? this.title.width : this.title.width / 2;
		this.chevron.position.set(right + k * 0.55, this.title.y + k * 0.02);
	}
	setTitle(text: string) {
		if (this.title.text === text) return;
		this.title.text = text;
		this.placeChevron(this.title.style.fill as number);
	}
	set(text: string) {
		if (this.value.text === text) return;
		this.value.text = text;
		this.value.scale.set(1);
		this.fit = this.value.width > this.maxW ? this.maxW / this.value.width : 1;
		this.value.scale.set(this.fit * (this.popT < 1 ? 1 + 0.18 * Math.sin(Math.PI * this.popT) : 1));
	}
	/** quick swell when a win lands on the meter */
	pop() {
		this.popT = 0;
	}
	tick(dt: number) {
		if (this.popT >= 1) return;
		this.popT = Math.min(1, this.popT + dt / 420);
		this.value.scale.set(this.fit * (1 + 0.18 * Math.sin(Math.PI * this.popT)));
	}
}

/** BUY BONUS: amber nacre treasure button (v2 kit), one bold line, breathing halo + light sweep. */
export class BuyButton extends Pressable {
	private plate = new PIXI.Graphics();
	private art: PIXI.NineSliceSprite | null = null;
	private halo = new PIXI.Sprite(fx.softGlow());
	private sweep: Sweep | null = null;
	private t = Math.random() * 10;
	readonly top = flat('BUY', 30, 0xffffff, '900', 1);
	readonly bottom = flat('BONUS', 30, 0xffffff, '900', 1);
	private shownHover: boolean | null = null;
	constructor(
		private w = 220,
		private h = 84,
	) {
		super();
		this.halo.anchor.set(0.5);
		this.halo.blendMode = 'add';
		this.halo.tint = 0xffb84a;
		this.addChild(this.halo, this.plate);
		if (hasArt('ui2_buy')) {
			const mk = () => new PIXI.NineSliceSprite({ texture: tex('ui2_buy'), leftWidth: 170, rightWidth: 170, topHeight: 90, bottomHeight: 90 });
			this.art = mk();
			// vector mask (a nine-slice sprite as mask breaks the WebGPU batcher)
			this.sweep = new Sweep(new PIXI.Graphics(), 4300, 0.6);
			this.addChild(this.art, this.sweep);
			for (const t of [this.top, this.bottom]) t.style.stroke = { color: 0x3a1600, width: 5, join: 'round' };
		} else for (const t of [this.top, this.bottom]) t.style.fill = UI.buyText;
		this.addChild(this.top, this.bottom);
		this.redraw();
	}
	resize(w: number, h: number) {
		this.w = w;
		this.h = h;
		this.redraw();
	}
	redraw() {
		const { w, h } = this;
		this.hitArea = new PIXI.Rectangle(-w / 2, -h / 2, w, h);
		this.shownHover = null;
		this.drawPlate();
		if (this.art) {
			// art rim ~ 20 % of its height outside the amber: the drawn piece is a bit larger than the hit box
			const ah = h * 1.18;
			const aw = w * 1.08;
			const k = ah / 264;
			this.art.scale.set(k);
			this.art.width = aw / k;
			this.art.height = 264;
			this.art.position.set(-aw / 2, -ah / 2);
			(this.sweep!.children[1] as PIXI.Graphics).clear().roundRect(-w * 0.46, -h * 0.4, w * 0.92, h * 0.8, h * 0.4).fill(0xffffff);
			this.halo.width = aw * 1.5;
			this.halo.height = ah * 2.4;
		}
		// one line when the pill is wide and short, two lines otherwise
		const oneLine = w / h > 2.6;
		const size = oneLine ? h * 0.36 : h * 0.3;
		for (const t of [this.top, this.bottom]) {
			t.style.fontSize = size;
			t.scale.set(1);
		}
		if (oneLine) {
			const gap = size * 0.3;
			const tw = this.top.width + gap + this.bottom.width;
			const room = w * 0.72;
			const k = tw > room ? room / tw : 1;
			this.top.scale.set(k);
			this.bottom.scale.set(k);
			this.top.position.set(-(tw * k) / 2 + (this.top.width) / 2, 1);
			this.bottom.position.set((tw * k) / 2 - (this.bottom.width) / 2, 1);
		} else {
			this.top.position.set(0, -h * 0.17);
			this.bottom.position.set(0, h * 0.19);
			for (const t of [this.top, this.bottom]) if (t.width > w * 0.7) t.scale.set((w * 0.7) / t.width);
		}
	}
	private drawPlate() {
		const hov = this.hovered && !this.disabled;
		if (hov === this.shownHover) return;
		this.shownHover = hov;
		const { w, h } = this;
		this.plate.clear();
		if (this.art) {
			this.art.tint = hov ? 0xffffff : 0xf0e6dc;
			return;
		}
		const r = Math.min(20, h / 2);
		this.plate.roundRect(-w / 2, -h / 2 + 3, w, h, r).fill({ color: 0x000000, alpha: 0.35 });
		this.plate.roundRect(-w / 2, -h / 2, w, h, r).fill(hov ? UI.buyHi : UI.buy);
		this.plate.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, r - 2).stroke({ color: 0xffffff, width: 1.5, alpha: 0.35 });
	}
	setText(top: string) {
		if (this.top.text === top) return;
		this.top.text = top;
		this.redraw();
	}
	update(dt = 16) {
		this.tickPress();
		this.drawPlate();
		this.t += dt / 1000;
		this.halo.alpha = this.disabled ? 0 : 0.18 + 0.12 * Math.sin(this.t * 2.4) + (this.hovered ? 0.15 : 0);
		this.sweep?.update(this.disabled ? 0 : dt, this.w * 1.08, this.h * 1.18);
	}
}

/** LURE BAIT: carved panel, title + "+25% BET", a coral track whose knob is Maw's glowing lure bulb. */
export class AnteToggle extends Pressable {
	private plate = new PIXI.Graphics();
	private panel: Plaque | null = null;
	private track = new PIXI.Sprite();
	private trackGlow = new PIXI.Sprite(fx.softGlow());
	private knob = new PIXI.Sprite();
	private knobGlow = new PIXI.Sprite(fx.glow());
	private sw = new PIXI.Graphics();
	readonly top = flat('LURE BAIT', 22, UI.value, '800', 1.5);
	readonly bottom = capLabel('+25% BET', 15);
	private swText = flat('OFF', 13, 0xa9b4c2, '900');
	active = false;
	private shownHover: boolean | null = null;
	private knobPos = 0;
	private t = Math.random() * 10;
	private tw = 0;
	constructor(
		private w = 220,
		private h = 72,
	) {
		super();
		const art = hasArt('ui2_toggle') && hasArt('maw_bulb');
		if (art) {
			this.panel = new Plaque(UI.accent);
			this.track.texture = tex('ui2_toggle');
			this.knob.texture = tex('maw_bulb');
			for (const s of [this.track, this.trackGlow, this.knobGlow]) s.anchor.set(0.5);
			this.knob.anchor.set(0.5, 0.62);
			this.trackGlow.blendMode = this.knobGlow.blendMode = 'add';
			this.trackGlow.tint = COLORS.magenta;
			this.knobGlow.tint = COLORS.magenta;
			this.addChild(this.panel, this.trackGlow, this.track, this.knobGlow, this.knob, this.top, this.bottom);
		} else this.addChild(this.plate, this.top, this.bottom, this.sw, this.swText);
		this.redraw();
	}
	resize(w: number, h: number) {
		this.w = w;
		this.h = h;
		this.redraw();
	}
	redraw() {
		const { w, h } = this;
		this.hitArea = new PIXI.Rectangle(-w / 2, -h / 2, w, h);
		this.shownHover = null;
		this.drawPlate();
		const on = this.active;
		const tw = h * (this.panel ? 1.15 : 0.78);
		const th = h * 0.4;
		const tx = w / 2 - h * 0.28 - tw / 2;
		this.tw = tw;
		if (this.panel) {
			this.panel.resize(w, h);
			this.track.width = tw;
			this.track.height = tw / 2.95;
			this.track.position.set(tx, 0);
			this.trackGlow.position.set(tx, 0);
			this.trackGlow.width = tw * 1.5;
			this.trackGlow.height = tw * 0.7;
			const kh = this.track.height * 1.5;
			this.knob.height = kh;
			this.knob.width = kh * (90 / 155);
			this.knobGlow.width = this.knobGlow.height = kh * 1.6;
		} else {
			this.sw.clear().roundRect(tx - tw / 2, -th / 2, tw, th, th / 2).fill(on ? UI.accent : 0x2a313b);
			this.sw.circle(on ? tx + tw / 2 - th / 2 : tx - tw / 2 + th / 2, 0, th / 2 - 3).fill(on ? 0x04131a : 0xd9e0e8);
			this.swText.text = on ? 'ON' : 'OFF';
			this.swText.style.fontSize = th * 0.5;
			this.swText.style.fill = on ? 0x04131a : 0xa9b4c2;
			this.swText.position.set(on ? tx - th * 0.32 : tx + th * 0.32, 1);
		}
		if (this.panel) {
			// stacked: title across the top, "+25% BET" and the lure switch on the row under it
			const tw2 = w * 0.42;
			const tx2 = w * 0.2;
			this.tw = tw2;
			this.track.width = tw2;
			this.track.height = tw2 / 2.95;
			this.track.position.set(tx2, h * 0.17);
			this.trackGlow.position.copyFrom(this.track.position);
			this.trackGlow.width = tw2 * 1.5;
			this.trackGlow.height = tw2 * 0.7;
			const kh = this.track.height * 1.45;
			this.knob.height = kh;
			this.knob.width = kh * (90 / 155);
			this.knobGlow.width = this.knobGlow.height = kh * 1.7;
			this.top.anchor.set(0.5, 0.5);
			this.bottom.anchor.set(0.5, 0.5);
			this.top.style.fontSize = h * 0.24;
			this.bottom.style.fontSize = h * 0.17;
			this.top.position.set(0, -h * 0.17);
			this.bottom.position.set(-w * 0.2, h * 0.17);
			this.top.scale.set(1);
			this.bottom.scale.set(1);
			if (this.top.width > w * 0.7) this.top.scale.set((w * 0.7) / this.top.width);
			if (this.bottom.width > w * 0.36) this.bottom.scale.set((w * 0.36) / this.bottom.width);
		} else {
			const textW = w - tw - h * 0.85;
			const lx = -w / 2 + h * 0.36;
			this.top.anchor.set(0, 0.5);
			this.bottom.anchor.set(0, 0.5);
			this.top.style.fontSize = h * 0.27;
			this.bottom.style.fontSize = h * 0.18;
			this.top.position.set(lx, -h * 0.12);
			this.bottom.position.set(lx, h * 0.18);
			for (const t of [this.top, this.bottom]) {
				t.scale.set(1);
				if (t.width > textW) t.scale.set(textW / t.width);
			}
		}
		this.top.style.fill = UI.value;
		this.bottom.style.fill = on ? 0xff8fd8 : UI.label;
	}
	private drawPlate() {
		const hov = this.hovered && !this.disabled;
		if (hov === this.shownHover) return;
		this.shownHover = hov;
		if (this.panel) return;
		const { w, h } = this;
		const r = Math.min(18, h / 2);
		this.plate.clear().roundRect(-w / 2, -h / 2, w, h, r).fill({ color: UI.pill, alpha: hov ? 0.94 : UI.pillAlpha });
		this.plate.roundRect(-w / 2, -h / 2, w, h, r).stroke({ color: this.active ? UI.accent : UI.edge, width: this.active ? 2 : 1.5, alpha: this.active ? 0.9 : 0.14 });
	}
	setActive(a: boolean) {
		if (a === this.active) return;
		this.active = a;
		this.redraw();
	}
	setText(top: string, bottom: string) {
		if (this.top.text === top && this.bottom.text === bottom) return;
		this.top.text = top;
		this.bottom.text = bottom;
		this.redraw();
	}
	update(dt = 16) {
		this.tickPress();
		this.drawPlate();
		if (!this.panel) return;
		this.t += dt / 1000;
		// knob = the lure: slides with a little overshoot, lights up when ON, dims and sleeps when OFF
		const target = this.active ? 1 : 0;
		this.knobPos += (target - this.knobPos) * Math.min(1, dt * 0.012);
		const travel = this.tw * 0.3;
		const kx = this.track.x - travel + travel * 2 * this.knobPos;
		const sway = Math.sin(this.t * 2.2) * 0.08;
		this.knob.position.set(kx, this.track.y + Math.sin(this.t * 1.7) * 1.2);
		this.knob.rotation = sway;
		this.knob.tint = this.active ? 0xffffff : 0x8c7a96;
		this.knobGlow.position.copyFrom(this.knob.position);
		const pulse = 0.5 + 0.5 * Math.sin(this.t * 3.1);
		this.knobGlow.alpha = this.active ? 0.55 + pulse * 0.35 : 0.08 + (this.hovered ? 0.15 : 0);
		this.trackGlow.alpha = this.active ? 0.18 + pulse * 0.1 : 0;
	}
}

export type UiState = {
	layout: LayoutType;
	balance: string;
	bet: string;
	betLabel: string;
	win: string;
	idle: boolean;
	canBet: boolean;
	spinMode: 'spin' | 'stop';
	autoCount: number;
	turbo: boolean;
	sound: boolean;
	anteOn: boolean;
	anteCost: string;
	buyLabel: string;
	anteLabel: string;
	showFeatures: boolean;
	featureDisabled: boolean;
	hideAutoplay: boolean;
	hideTurbo: boolean;
	hideBuy: boolean;
	minBet: boolean;
	maxBet: boolean;
	message: string;
	replay: boolean;
	/** free-spins mode: the bar shows TOTAL WIN + FREE SPINS LEFT instead of bet/buy controls */
	freeSpins?: boolean;
	fsLeft?: number;
	/** a popup / panel is up: the bar dims back */
	dim?: boolean;
};

export type UiActions = {
	spin: () => void;
	betUp: () => void;
	betDown: () => void;
	betMenu: () => void;
	turbo: () => void;
	auto: () => void;
	sound: () => void;
	menu: () => void;
	info: () => void;
	buy: () => void;
	ante: () => void;
};

type Rect = { x: number; y: number; w: number; h: number; r: number; inset?: boolean };

/**
 * Flat bet bar. Desktop/landscape/tablet: one translucent pill
 * [menu sound info | BALANCE | WIN | BET - value +] + the white spin disc + turbo/autoplay discs;
 * BUY BONUS / LURE BAIT stand apart. Portrait: feature row, spin row (hero), readout pill.
 */
export class UiBar {
	readonly root = new PIXI.Container();
	/** everything that belongs to the bar row: scaled as one block per layout */
	private group = new PIXI.Container();
	private pills = new PIXI.Graphics();
	/** v2 kit: carved coral bar (nine-slice) under the readouts, with its own light run */
	private barArt: PIXI.NineSliceSprite | null = null;
	private barSweep: Sweep | null = null;
	private barGlow = new PIXI.Sprite(fx.softGlow());
	private barRect: Rect | null = null;
	private t = 0;
	private spin = new SpinButton(58);
	private plus = new RoundButton('plus', 21);
	private minus = new RoundButton('minus', 21);
	private turbo = new RoundButton('turbo', 23);
	private auto = new RoundButton('auto', 23);
	private menu = new RoundButton('menu', 22, 'ghost');
	private sound = new RoundButton('sound', 22, 'ghost');
	private info = new RoundButton('info', 22, 'ghost');
	private balance = new Readout('BALANCE', 180);
	private bet = new Readout('BET', 140, 28, true);
	private win = new Readout('WIN', 190);
	private fsLeft = new Readout('FREE SPINS LEFT', 140);
	private lastWin = '';
	private buy = new BuyButton();
	private ante = new AnteToggle();
	private msg = flat('', 20, UI.value, '700');
	/** dark pill behind the message line */
	private msgTab = new PIXI.Graphics();
	private layoutType: LayoutType | null = null;
	private rects: Rect[] = [];
	private betInset: Rect | null = null;
	private fsShown: boolean | null = null;
	private winAnchorPt = { x: 0, y: 0 };

	constructor(private actions: UiActions) {
		this.spin.onPress = () => {
			this.spin.kick();
			actions.spin();
		};
		this.plus.onPress = actions.betUp;
		this.minus.onPress = actions.betDown;
		this.turbo.onPress = actions.turbo;
		this.auto.onPress = actions.auto;
		this.menu.onPress = actions.menu;
		this.sound.onPress = actions.sound;
		this.info.onPress = actions.info;
		this.buy.onPress = actions.buy;
		this.ante.onPress = actions.ante;
		// the whole BET value (title + amount) opens the bet menu
		const betHit = new Pressable();
		betHit.hitArea = new PIXI.Rectangle(-80, -30, 160, 60);
		betHit.onPress = actions.betMenu;
		this.bet.addChild(betHit);
		this.fsLeft.setAccent(UI.fs);
		this.fsLeft.visible = false;
		this.msg.alpha = 0;
		this.msgTab.alpha = 0;
		if (hasArt('ui2_bar')) {
			const mk = () => new PIXI.NineSliceSprite({ texture: tex('ui2_bar'), leftWidth: 110, rightWidth: 110, topHeight: 50, bottomHeight: 50 });
			this.barArt = mk();
			this.barSweep = new Sweep(new PIXI.Graphics(), 9000, 0.16);
			this.barGlow.anchor.set(0.5);
			this.barGlow.blendMode = 'add';
			this.barGlow.tint = UI.accent;
			this.group.addChild(this.barGlow, this.barArt, this.barSweep);
		}
		this.group.addChild(this.pills, this.balance, this.win, this.bet, this.fsLeft, this.minus, this.plus, this.menu, this.sound, this.info, this.turbo, this.auto, this.spin);
		this.root.addChild(this.group, this.buy, this.ante, this.msgTab, this.msg);
	}

	/** kept for SceneHost: the bar no longer uses painted art, only re-runs its layout */
	refreshArt() {
		this.layoutType = null;
	}

	/** WIN value centre in stage coordinates (target of Scene's win transfer) */
	winAnchor() {
		return this.winAnchorPt;
	}

	private drawPills() {
		const g = this.pills.clear();
		for (const p of this.rects) {
			if (!p.inset && this.barArt) {
				// art bar: rim ~ 30 % of its 144 px height drawn around the readout area
				const ah = p.h * 1.32;
				const aw = p.w + p.h * 0.5;
				const k = ah / 144;
				this.barArt.scale.set(k);
				this.barArt.width = aw / k;
				this.barArt.height = 144;
				this.barArt.position.set(p.x - p.h * 0.25, p.y - p.h * 0.16);
				(this.barSweep!.children[1] as PIXI.Graphics).clear().roundRect(-aw / 2, -ah / 2, aw, ah, ah / 2).fill(0xffffff);
				this.barRect = { x: p.x - p.h * 0.25, y: p.y - p.h * 0.16, w: aw, h: ah, r: 0 };
				this.barSweep!.position.set(0, 0);
				this.barGlow.position.set(p.x + p.w / 2, p.y + p.h / 2);
				this.barGlow.width = p.w * 1.3;
				this.barGlow.height = p.h * 2.6;
				continue;
			}
			if (p.inset) {
				const fs = !!this.fsShown;
				g.roundRect(p.x, p.y, p.w, p.h, p.r).fill({ color: UI.inset, alpha: UI.insetAlpha });
				if (fs) g.roundRect(p.x, p.y, p.w, p.h, p.r).stroke({ color: UI.fs, width: 2, alpha: 0.75 });
			} else {
				g.roundRect(p.x, p.y + 3, p.w, p.h, p.r).fill({ color: 0x000000, alpha: 0.25 });
				g.roundRect(p.x, p.y, p.w, p.h, p.r).fill({ color: UI.pill, alpha: UI.pillAlpha });
				g.roundRect(p.x, p.y, p.w, p.h, p.r).stroke({ color: UI.edge, width: 1.5, alpha: 0.12 });
			}
		}
		// hairline separator after the icon cluster
		for (const s of this.seps) g.moveTo(s.x, s.y0).lineTo(s.x, s.y1).stroke({ color: UI.edge, width: 1.5, alpha: 0.14 });
	}
	private seps: { x: number; y0: number; y1: number }[] = [];

	layout(type: LayoutType) {
		if (type === this.layoutType) return;
		this.layoutType = type;
		const P = (c: PIXI.Container, x: number, y: number, s = 1) => {
			c.position.set(x, y);
			c.scale.set(s);
			if (c instanceof Pressable) c.scaleBase = s;
		};
		this.rects = [];
		this.seps = [];
		const G = this.group;
		if (type !== 'portrait') {
			// ---- one bar row (group-local design coords; the group scales per layout) ----
			const cy = 826;
			const top = 786;
			const h = 80;
			this.rects.push({ x: 214, y: top, w: 896, h, r: 22 });
			this.betInset = { x: 792, y: top + 8, w: 308, h: h - 16, r: 14, inset: true };
			this.rects.push(this.betInset);
			P(this.menu, 256, cy);
			P(this.sound, 304, cy);
			P(this.info, 352, cy);
			this.seps.push({ x: 392, y0: cy - 22, y1: cy + 22 });
			for (const r of [this.balance, this.win]) r.setAlign('left');
			this.bet.setAlign('center');
			this.fsLeft.setAlign('center');
			P(this.balance, 416, cy);
			P(this.win, 622, cy);
			P(this.minus, 826, cy);
			P(this.bet, 946, cy);
			P(this.fsLeft, 946, cy);
			P(this.plus, 1066, cy);
			P(this.spin, 1196, cy);
			P(this.turbo, 1306, cy - 27);
			P(this.auto, 1306, cy + 27);
			let gs = 1;
			let gx = 0;
			let gy = 0;
			if (type === 'desktop') {
				gx = 0;
				gy = 0;
			} else if (type === 'landscape') {
				// phones: bigger touch targets, block centred on the 1600 stage, bottom at ~888
				gs = 1.2;
				gx = 800 - 760 * gs;
				gy = 894 - 890 * gs; // spin disc (+ring) bottom stays inside the 900 stage
			} else {
				// tablet (1200x1200 stage): row centred, under the feature row
				gs = 1;
				gx = 600 - 760;
				gy = 1194 - 890; // spin disc (+ring) bottom inside the 1200 stage
			}
			G.position.set(gx, gy);
			G.scale.set(gs);
			const winVal = this.win.position;
			this.winAnchorPt = { x: gx + (winVal.x + 70) * gs, y: gy + (winVal.y + 9) * gs };
			if (type === 'tablet') {
				this.buy.resize(250, 60);
				this.ante.resize(270, 60);
				P(this.buy, 168, 1024);
				P(this.ante, 448, 1024);
				P(this.msg, 860, 1024);
			} else {
				const L = type === 'landscape';
				this.buy.resize(232, 72);
				this.ante.resize(236, 104);
				P(this.buy, 152, L ? 452 : 456, L ? 1.06 : 1);
				P(this.ante, 152, L ? 566 : 570, L ? 1.06 : 1);
				P(this.msg, 680, L ? 756 : 768, L ? 1.15 : 1);
			}
		} else {
			// ---- portrait (900x1600 stage): features row, spin row, readout pill ----
			G.position.set(0, 0);
			G.scale.set(1);
			const top = 1452;
			const h = 116;
			const cy = top + h / 2;
			this.rects.push({ x: 22, y: top, w: 856, h, r: 26 });
			this.betInset = { x: 352, y: top + 12, w: 196, h: h - 24, r: 16, inset: true };
			this.rects.push(this.betInset);
			for (const r of [this.balance, this.win, this.bet, this.fsLeft]) r.setAlign('center');
			P(this.menu, 72, cy, 1.15);
			this.seps.push({ x: 116, y0: cy - 28, y1: cy + 28 });
			P(this.balance, 236, cy, 1.1);
			P(this.bet, 450, cy, 1.15);
			P(this.fsLeft, 450, cy, 1.15);
			P(this.win, 660, cy, 1.1);
			this.seps.push({ x: 772, y0: cy - 28, y1: cy + 28 });
			P(this.sound, 806, cy - 26, 1.0);
			P(this.info, 806, cy + 26, 1.0);
			// spin row: autoplay, -, SPIN (hero), +, turbo
			const sy = 1330;
			P(this.auto, 104, sy, 1.35);
			P(this.minus, 268, sy, 1.5);
			P(this.spin, 450, sy, 1.25);
			P(this.plus, 632, sy, 1.5);
			P(this.turbo, 796, sy, 1.35);
			this.buy.resize(300, 76);
			this.ante.resize(320, 76);
			P(this.buy, 186, 1210);
			P(this.ante, 702, 1210);
			P(this.msg, 450, 1420, 1.2);
			this.winAnchorPt = { x: 660, y: cy + 10 };
		}
		this.fsShown = null;
	}

	private lastMsg = '';
	update(s: UiState, dt: number) {
		this.layout(s.layout);
		const fs = !!s.freeSpins && !s.replay;
		if (fs !== this.fsShown) {
			this.fsShown = fs;
			this.win.setTitle(fs ? 'TOTAL WIN' : 'WIN');
			this.win.setAccent(fs ? UI.fs : UI.label);
			this.drawPills();
		}
		this.balance.set(s.balance);
		this.bet.set(s.bet);
		this.bet.setTitle(s.betLabel);
		this.win.set(s.win);
		this.fsLeft.set(`${Math.max(0, s.fsLeft ?? 0)}`);
		// the win meter swells each time a (non-zero) win lands on it
		if (s.win !== this.lastWin) {
			if (/[1-9]/.test(s.win)) this.win.pop();
			this.lastWin = s.win;
		}
		this.win.tick(dt);
		this.spin.set(s.spinMode, !s.idle, s.autoCount);
		this.spin.disabled = s.idle && !s.canBet;
		this.plus.disabled = !s.idle || s.maxBet || !s.showFeatures;
		this.minus.disabled = !s.idle || s.minBet || !s.showFeatures;
		this.bet.alpha = !s.idle || !s.showFeatures ? 0.6 : 1;
		this.turbo.setActive(s.turbo);
		this.turbo.visible = !s.hideTurbo;
		this.auto.setActive(s.autoCount !== 0);
		this.auto.disabled = (!s.idle && s.autoCount === 0) || !s.showFeatures;
		this.sound.setIcon(s.sound ? 'sound' : 'mute');
		this.menu.disabled = !s.idle;
		this.info.disabled = !s.idle;
		// free spins: TOTAL WIN + FREE SPINS LEFT replace the bet controls; buy / ante / autoplay go away
		this.bet.visible = this.plus.visible = this.minus.visible = !fs;
		this.fsLeft.visible = fs;
		this.auto.visible = !s.hideAutoplay && !fs;
		this.buy.visible = !s.hideBuy && s.showFeatures && !s.replay && !fs;
		this.ante.visible = s.showFeatures && !s.replay && !fs;
		if (s.replay) {
			// replay: no way into real play (Engine [171]); spin button = watch again
			this.plus.visible = this.minus.visible = this.auto.visible = false;
			this.balance.visible = false;
			this.spin.disabled = !s.idle;
		} else {
			this.balance.visible = true;
		}
		this.buy.disabled = this.ante.disabled = !s.idle || s.featureDisabled;
		this.ante.setActive(s.anteOn);
		this.buy.setText(s.buyLabel);
		this.ante.setText(s.anteLabel, `+25% ${s.betLabel}`);
		if (s.message !== this.lastMsg) {
			this.lastMsg = s.message;
			this.msg.text = s.message;
			const w = this.msg.width / Math.max(this.msg.scale.x, 1e-6) + 40;
			const h = 36;
			this.msgTab.clear().roundRect(-w / 2, -h / 2, w, h, h / 2).fill({ color: UI.pill, alpha: 0.94 }).stroke({ color: UI.accent, width: 1.5, alpha: 0.55 });
		}
		this.msg.alpha += ((s.message ? 1 : 0) - this.msg.alpha) * 0.2;
		this.msgTab.alpha = this.msg.alpha;
		this.msgTab.position.copyFrom(this.msg.position);
		this.msgTab.scale.copyFrom(this.msg.scale);
		// popups / FS intro-outro: the whole bar steps back
		const dimTo = s.dim ? 0.4 : 1;
		this.group.alpha += (dimTo - this.group.alpha) * 0.2;
		for (const b of [this.plus, this.minus, this.turbo, this.auto, this.menu, this.sound, this.info]) b.update(dt);
		this.spin.update(dt);
		this.buy.update(dt);
		this.ante.update(dt);
		this.t += dt / 1000;
		if (this.barArt && this.barRect) {
			this.barSweep!.update(dt, this.barRect.w, this.barRect.h);
			this.barSweep!.position.set(this.barRect.x + this.barRect.w / 2, this.barRect.y + this.barRect.h / 2);
			// slow bioluminescent breathing under the bar (free spins: magenta)
			this.barGlow.tint = this.fsShown ? UI.fs : UI.accent;
			this.barGlow.alpha = 0.08 + 0.05 * Math.sin(this.t * 1.3);
		}
	}
}
