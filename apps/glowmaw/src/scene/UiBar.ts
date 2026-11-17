import * as PIXI from 'pixi.js';
import { COLORS, FONT } from './theme';

import { anim, ease } from './anim';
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
	readonly glyph = new PIXI.Graphics();
	active = false;
	private r: number;
	private shown = -1;
	constructor(public icon: UiIcon, r = 22, private variant: 'ghost' | 'disc' = 'disc') {
		super();
		this.r = r;
		this.addChild(this.disc, this.glyph);
		this.hitArea = new PIXI.Circle(0, 0, r * 1.25);
		this.redraw();
	}
	redraw() {
		this.drawDisc();
		drawIcon(this.glyph, this.icon, this.r * (this.variant === 'ghost' ? 1.25 : 1.05), this.active ? 0x04131a : UI.value, 0.85);
	}
	private drawDisc() {
		const r = this.r;
		const state = this.active ? 2 : this.hovered && !this.disabled ? 1 : 0;
		if (state === this.shown) return;
		this.shown = state;
		const g = this.disc.clear();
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
	update() {
		this.tickPress();
		this.drawDisc();
	}
}

/** The big spin button: plain near-white disc, dark glyph (spin arrows / stop square / autoplay count). */
export class SpinButton extends Pressable {
	private shadow = new PIXI.Graphics();
	private disc = new PIXI.Graphics();
	private ring = new PIXI.Graphics();
	private glyph = new PIXI.Graphics();
	private counter = flat('', 34, 0x0b1118, '900');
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
		this.addChild(this.shadow, this.disc, this.ring, this.glyph, this.counter);
		this.hitArea = new PIXI.Circle(0, 0, r * 1.08);
		this.redraw();
	}
	redraw() {
		const r = this.r;
		this.shadow.clear().circle(0, 3, r + 5).fill({ color: 0x000000, alpha: 0.38 });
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
		this.disc.clear().circle(0, 0, r).fill(dis ? 0x5d6672 : hov ? 0xffffff : 0xeef3f7);
		this.disc.circle(0, 0, r).stroke({ color: dis ? 0x3b424b : 0x0b1118, width: 3, alpha: 0.35 });
		this.glyph.tint = this.counter.tint = dis ? 0x2a3038 : 0xffffff;
	}
	private drawGlyph() {
		drawIcon(this.glyph, this.mode === 'stop' ? 'stop' : 'spin', this.r * 1.05, 0x0b1118, 1.05);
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

/** BUY BONUS: bright warm pill with dark bold text, separate from the bar. */
export class BuyButton extends Pressable {
	private plate = new PIXI.Graphics();
	readonly top = flat('BUY', 30, UI.buyText, '900', 1);
	readonly bottom = flat('BONUS', 30, UI.buyText, '900', 1);
	private shownHover: boolean | null = null;
	constructor(private w = 220, private h = 84) {
		super();
		this.addChild(this.plate, this.top, this.bottom);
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
		// one line when the pill is wide and short (portrait/tablet), two lines otherwise
		const oneLine = w / h > 3.2;
		const size = oneLine ? h * 0.4 : h * 0.3;
		for (const t of [this.top, this.bottom]) {
			t.style.fontSize = size;
			t.scale.set(1);
		}
		if (oneLine) {
			const gap = size * 0.3;
			const tw = this.top.width + gap + this.bottom.width;
			this.top.position.set(-tw / 2 + this.top.width / 2, 1);
			this.bottom.position.set(tw / 2 - this.bottom.width / 2, 1);
		} else {
			this.top.position.set(0, -h * 0.17);
			this.bottom.position.set(0, h * 0.19);
			for (const t of [this.top, this.bottom]) if (t.width > w * 0.84) t.scale.set((w * 0.84) / t.width);
		}
	}
	private drawPlate() {
		const hov = this.hovered && !this.disabled;
		if (hov === this.shownHover) return;
		this.shownHover = hov;
		const { w, h } = this;
		const r = Math.min(20, h / 2);
		this.plate.clear().roundRect(-w / 2, -h / 2 + 3, w, h, r).fill({ color: 0x000000, alpha: 0.35 });
		this.plate.roundRect(-w / 2, -h / 2, w, h, r).fill(hov ? UI.buyHi : UI.buy);
		this.plate.roundRect(-w / 2 + 2, -h / 2 + 2, w - 4, h - 4, r - 2).stroke({ color: 0xffffff, width: 1.5, alpha: 0.35 });
	}
	setText(top: string) {
		if (this.top.text === top) return;
		this.top.text = top;
		this.redraw();
	}
	update() {
		this.tickPress();
		this.drawPlate();
	}
}

/** LURE BAIT: dark pill with title, "+25% BET" hint and a real ON/OFF switch. */
export class AnteToggle extends Pressable {
	private plate = new PIXI.Graphics();
	private sw = new PIXI.Graphics();
	readonly top = flat('LURE BAIT', 22, UI.value, '800', 1.5);
	readonly bottom = capLabel('+25% BET', 15);
	private swText = flat('OFF', 13, 0xa9b4c2, '900');
	active = false;
	private shownHover: boolean | null = null;
	constructor(private w = 220, private h = 72) {
		super();
		this.addChild(this.plate, this.top, this.bottom, this.sw, this.swText);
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
		const tw = h * 0.78;
		const th = h * 0.4;
		const tx = w / 2 - h * 0.25 - tw / 2;
		this.sw.clear().roundRect(tx - tw / 2, -th / 2, tw, th, th / 2).fill(on ? UI.accent : 0x2a313b);
		this.sw.circle(on ? tx + tw / 2 - th / 2 : tx - tw / 2 + th / 2, 0, th / 2 - 3).fill(on ? 0x04131a : 0xd9e0e8);
		this.swText.text = on ? 'ON' : 'OFF';
		this.swText.style.fontSize = th * 0.5;
		this.swText.style.fill = on ? 0x04131a : 0xa9b4c2;
		this.swText.position.set(on ? tx - th * 0.32 : tx + th * 0.32, 1);
		const textW = w - tw - h * 0.8;
		const lx = -w / 2 + h * 0.28;
		this.top.anchor.set(0, 0.5);
		this.bottom.anchor.set(0, 0.5);
		this.top.style.fontSize = h * 0.3;
		this.bottom.style.fontSize = h * 0.2;
		this.top.position.set(lx, -h * 0.14);
		this.bottom.position.set(lx, h * 0.2);
		for (const t of [this.top, this.bottom]) {
			t.scale.set(1);
			if (t.width > textW) t.scale.set(textW / t.width);
		}
		this.top.style.fill = UI.value;
		this.bottom.style.fill = on ? UI.accent : UI.label;
	}
	private drawPlate() {
		const hov = this.hovered && !this.disabled;
		if (hov === this.shownHover) return;
		this.shownHover = hov;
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
	update() {
		this.tickPress();
		this.drawPlate();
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
			P(this.spin, 1192, cy);
			P(this.turbo, 1284, cy - 25);
			P(this.auto, 1284, cy + 25);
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
				this.buy.resize(220, 92);
				this.ante.resize(220, 76);
				P(this.buy, 172, L ? 470 : 480, L ? 1.12 : 1);
				P(this.ante, 172, L ? 590 : 594, L ? 1.12 : 1);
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
		for (const b of [this.plus, this.minus, this.turbo, this.auto, this.menu, this.sound, this.info]) b.update();
		this.spin.update(dt);
		this.buy.update();
		this.ante.update();
	}
}
