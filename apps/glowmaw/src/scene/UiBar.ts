import * as PIXI from 'pixi.js';
import { COLORS, FONT } from './theme';

import { anim, ease } from './anim';
import { fx, hasArt, tex } from './textures';
import type { LayoutType } from './Scene';

export type UiIcon = 'menu' | 'sound' | 'mute' | 'info' | 'turbo' | 'speed0' | 'speed1' | 'speed2' | 'auto' | 'plus' | 'minus' | 'spin' | 'stop' | 'close' | 'settings';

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
		case 'speed0':
		case 'speed1':
		case 'speed2': {
			// game speed: one, two or three chevrons (normal / quick / turbo)
			const n = icon === 'speed0' ? 1 : icon === 'speed1' ? 2 : 3;
			const step = s * 0.2;
			const x0 = -((n - 1) * step) / 2;
			for (let i = 0; i < n; i++) {
				const x = x0 + i * step;
				g.moveTo(x - s * 0.1, -s * 0.24).lineTo(x + s * 0.1, 0).lineTo(x - s * 0.1, s * 0.24);
			}
			g.stroke({ ...st, width: w * 1.25, join: 'round', cap: 'round' });
			break;
		}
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
	label: 0xa9e6f2,
	accent: COLORS.cyan,
	value: 0xffffff,
	buy: 0xffb22e,
	buyHi: 0xffc85a,
	buyText: 0x1a0d00,
	fs: 0xffc2ec,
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
	// NO masks here: on WebGPU a masked band intermittently escaped its mask (a white diagonal across the
	// screen) and broke the batch (the buttons' art vanished for a frame). The band is instead clipped
	// geometrically to the rounded shape and drawn as a few stacked additive strips (soft profile).
	private g = new PIXI.Graphics();
	private glow: PIXI.Sprite | null = null;
	private shape = { w: 0, h: 0, r: 0 };
	private poly: number[][] = [];
	private t: number;
	/** src: a texture for a whole-art shimmer (logo), or null for a band clipped to setShape()'s pill */
	constructor(
		src: PIXI.Texture | null,
		private period = 5200,
		private strength = 0.55,
	) {
		super();
		this.g.blendMode = 'add';
		this.addChild(this.g);
		if (src) {
			this.glow = new PIXI.Sprite(src);
			this.glow.anchor.set(0.5);
			this.glow.blendMode = 'add';
			this.glow.alpha = 0;
			this.addChild(this.glow);
		}
		this.t = Math.random() * period;
	}
	/** the rounded rect (centred on 0) the band is clipped to */
	setShape(w: number, h: number, r: number) {
		if (w === this.shape.w && h === this.shape.h && r === this.shape.r) return;
		this.shape = { w, h, r };
		r = Math.max(0, Math.min(r, w / 2, h / 2));
		const pts: number[][] = [];
		const corners = [
			[w / 2 - r, -h / 2 + r, -Math.PI / 2],
			[w / 2 - r, h / 2 - r, 0],
			[-w / 2 + r, h / 2 - r, Math.PI / 2],
			[-w / 2 + r, -h / 2 + r, Math.PI],
		];
		for (const [cx, cy, a0] of corners) for (let i = 0; i <= 6; i++) pts.push([cx + Math.cos(a0 + (i / 6) * (Math.PI / 2)) * r, cy + Math.sin(a0 + (i / 6) * (Math.PI / 2)) * r]);
		this.poly = pts;
	}
	/** w, h = size of the art in this container's space, centred on 0 */
	update(dt: number, w: number, h: number) {
		this.t = (this.t + dt) % this.period;
		const k = this.t / 900;
		const on = k < 1;
		if (this.glow) {
			this.glow.alpha = on ? this.strength * 0.3 * Math.sin(k * Math.PI) : 0;
			return;
		}
		this.g.clear();
		if (!on || this.poly.length < 3) return;
		const s = Math.tan(0.38);
		const bw = Math.max(30, h * 0.55);
		const c = -w / 2 - h * 0.6 + (w + h * 1.2) * k;
		const a = this.strength * Math.sin(k * Math.PI);
		// 4 nested strips, additive: a soft triangular profile across the band
		for (let i = 0; i < 4; i++) {
			const hw = bw * (1 - i / 4);
			const p = clipBand(this.poly, s, c - hw, c + hw);
			if (p.length >= 3) this.g.poly(p.flat()).fill({ color: 0xffffff, alpha: a / 4 });
		}
	}
}

/** convex polygon ∩ { lo <= x - y*s <= hi } (Sutherland-Hodgman on two parallel half-planes) */
function clipBand(poly: number[][], s: number, lo: number, hi: number) {
	const clip = (pts: number[][], f: (p: number[]) => number) => {
		const out: number[][] = [];
		for (let i = 0; i < pts.length; i++) {
			const a = pts[i];
			const b = pts[(i + 1) % pts.length];
			const fa = f(a);
			const fb = f(b);
			if (fa >= 0) out.push(a);
			if (fa >= 0 !== fb >= 0) {
				const t = fa / (fa - fb);
				out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
			}
		}
		return out;
	};
	return clip(clip(poly, (p) => p[0] - p[1] * s - lo), (p) => hi - (p[0] - p[1] * s));
}

function lerpColor(a: number, b: number, t: number) {
	t = t < 0 ? 0 : t > 1 ? 1 : t;
	const ch = (sh: number) => Math.round(((a >> sh) & 255) + ((((b >> sh) & 255) - ((a >> sh) & 255)) * t));
	return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

/** A press-able UI element with hover / press / disabled feedback. */
class Pressable extends PIXI.Container {
	hovered = false;
	pressed = false;
	disabled = false;
	/** smoothed disabled amount 0..1 */
	dk = 0;
	/** shown target and its smoothed amount: buttons fade in/out (~250 ms) instead of popping */
	private want = true;
	private vk = 1;
	private faded = false;
	setShown(on: boolean) {
		if (on && this.faded) {
			this.vk = Math.min(this.vk, 0.02);
			this.visible = true;
			this.faded = false;
		}
		this.want = on;
	}
	onPress: () => void = () => {};
	scaleBase = 1;
	/** hover amount eased 0..1 (tints / glows fade in and out instead of popping) */
	hk = 0;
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
		const target = this.disabled ? 1 : this.pressed ? 0.97 : this.hovered ? 1.02 : 1;
		const cur = this.scale.x / this.scaleBase;
		const n = cur + (target - cur) * 0.35;
		this.scale.set(n * this.scaleBase);
		this.hk += ((this.hovered && !this.disabled ? 1 : 0) - this.hk) * 0.18;
		// eased disabled state (~200 ms): glows and dimming never switch in one frame (review 6)
		this.dk += ((this.disabled ? 1 : 0) - this.dk) * 0.12;
		this.alpha = 1 + (dimTo - 1) * this.dk;
		this.vk += ((this.want ? 1 : 0) - this.vk) * 0.14;
		if (!this.want && this.vk < 0.02) this.vk = 0;
		this.alpha *= this.vk;
		// only the fade owns visibility while hidden by setShown; other code may still hide a button outright
		if (!this.want && this.vk === 0 && this.visible) {
			this.visible = false;
			this.faded = true;
		}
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
		drawIcon(this.glyph, this.icon, this.r * (this.variant === 'ghost' ? 1.25 : onArt ? 0.95 : 1.05), this.active ? (onArt ? UI.accent : 0x04131a) : UI.value, onArt ? 1.25 : 0.85);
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
			this.pearlGlow.alpha = 0.05 * this.dk + (1 - this.dk) * (0.22 + 0.12 * Math.sin(this.t * 2.3)) + this.hk * 0.25;
			this.halo.alpha = (1 - this.dk) * (0.12 + idleCall * 0.18 + (this.playing ? 0.25 : 0));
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
		// short labels never go under 22 px (12.6 px in the 920 px Stake player)
		this.title = capLabel(title, title.length <= 9 ? Math.max(22, Math.round(size * 0.56)) : Math.round(size * 0.56));
		this.value = flat('', size, UI.value, '800');
		this.title.y = -size * 0.52 - (title.length <= 9 ? Math.max(0, 22 - size * 0.56) * 0.5 : 0);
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
	/** bioluminescent aura hugging the pill (always on, breathing) */
	private aura = new PIXI.Sprite(fx.pillGlow());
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
		this.aura.anchor.set(0.5);
		this.aura.blendMode = 'add';
		this.aura.tint = 0xffa53a;
		this.addChild(this.halo, this.aura, this.plate);
		if (hasArt('ui2_buy')) {
			const mk = () => new PIXI.NineSliceSprite({ texture: tex('ui2_buy'), leftWidth: 170, rightWidth: 170, topHeight: 90, bottomHeight: 90 });
			this.art = mk();
			// vector mask (a nine-slice sprite as mask breaks the WebGPU batcher)
			this.sweep = new Sweep(null, 4300, 0.32);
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
			this.sweep!.setShape(w * 0.92, h * 0.8, h * 0.4);
			this.halo.width = aw * 1.5;
			this.halo.height = ah * 2.4;
			this.aura.width = aw * 1.7;
			this.aura.height = ah * 2.8;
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
		if (this.art) {
			this.art.tint = lerpColor(0xf0e6dc, 0xffffff, this.hk);
			return;
		}
		if (hov === this.shownHover) return;
		this.shownHover = hov;
		const { w, h } = this;
		this.plate.clear();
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
		this.halo.alpha = (1 - this.dk) * (0.14 + 0.08 * Math.sin(this.t * 2.4) + this.hk * 0.14);
		this.aura.alpha = 0.08 * this.dk + (1 - this.dk) * (0.55 + 0.17 * Math.sin(this.t * 2.4) + this.hk * 0.25);
		this.sweep?.update(this.disabled ? 0 : dt, this.w * 1.08, this.h * 1.18);
	}
}

/**
 * LURE BAIT: the same carved pill as BUY BONUS but dark glass inside; Maw's lure bulb is the lamp on the left
 * (dim when OFF, lit and breathing when ON, the glass then glows magenta). Title + "+25% BET" on the right.
 */
export class AnteToggle extends Pressable {
	private plate = new PIXI.Graphics();
	private art: PIXI.NineSliceSprite | null = null;
	private inner = new PIXI.Sprite(fx.softGlow());
	private aura = new PIXI.Sprite(fx.pillGlow());
	private lamp = new PIXI.Sprite();
	private lampGlow = new PIXI.Sprite(fx.glow());
	private sw = new PIXI.Graphics();
	readonly top = flat('LURE BAIT', 22, UI.value, '800', 1.5);
	readonly bottom = capLabel('+25% BET', 15);
	private swText = flat('OFF', 13, 0xa9b4c2, '900');
	active = false;
	private shownHover: boolean | null = null;
	private lit = 0;
	private t = Math.random() * 10;
	constructor(
		private w = 220,
		private h = 72,
	) {
		super();
		if (hasArt('ui2_toggle') && hasArt('maw_bulb')) {
			this.art = new PIXI.NineSliceSprite({ texture: tex('ui2_toggle'), leftWidth: 150, rightWidth: 150, topHeight: 100, bottomHeight: 100 });
			this.lamp.texture = tex('maw_bulb');
			for (const s of [this.inner, this.lamp, this.lampGlow]) s.anchor.set(0.5);
			this.inner.blendMode = this.lampGlow.blendMode = 'add';
			this.inner.tint = this.lampGlow.tint = COLORS.magenta;
			this.aura.anchor.set(0.5);
			this.aura.blendMode = 'add';
			this.addChild(this.aura, this.art, this.inner, this.lampGlow, this.lamp, this.top, this.bottom);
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
		if (this.art) {
			const ah = h * 1.12;
			const aw = w * 1.04;
			const k = ah / 304;
			this.art.scale.set(k);
			this.art.width = aw / k;
			this.art.height = 304;
			this.art.position.set(-aw / 2, -ah / 2);
			this.inner.width = w * 0.95;
			this.inner.height = h * 1.1;
			this.aura.width = aw * 1.7;
			this.aura.height = ah * 2.8;
			const lh = h * 0.62;
			this.lamp.height = lh;
			this.lamp.width = lh * (this.lamp.texture.width / (this.lamp.texture.height || 1));
			this.lamp.position.set(-w / 2 + h * 0.52, 0);
			this.lampGlow.position.copyFrom(this.lamp.position);
			this.lampGlow.width = this.lampGlow.height = lh * 1.9;
			const lx = -w / 2 + h * 0.95;
			const textW = w / 2 - h * 0.25 - lx;
			this.top.anchor.set(0, 0.5);
			this.bottom.anchor.set(0, 0.5);
			this.top.style.fontSize = h * 0.27;
			this.bottom.style.fontSize = h * 0.2;
			this.top.position.set(lx, -h * 0.12);
			this.bottom.position.set(lx, h * 0.18);
			for (const t of [this.top, this.bottom]) {
				t.scale.set(1);
				if (t.width > textW) t.scale.set(textW / t.width);
			}
		} else {
			const tw = h * 0.78;
			const th = h * 0.4;
			const tx = w / 2 - h * 0.25 - tw / 2;
			this.sw.clear().roundRect(tx - tw / 2, -th / 2, tw, th, th / 2).fill(on ? UI.accent : 0x2a313b);
			this.sw.circle(on ? tx + tw / 2 - th / 2 : tx - tw / 2 + th / 2, 0, th / 2 - 3).fill(on ? 0x04131a : 0xd9e0e8);
			this.swText.text = on ? 'ON' : 'OFF';
			this.swText.style.fontSize = th * 0.5;
			this.swText.style.fill = on ? 0x04131a : 0xa9b4c2;
			this.swText.position.set(on ? tx - th * 0.32 : tx + th * 0.32, 1);
			const textW = w - tw - h * 0.85;
			const lx = -w / 2 + h * 0.36;
			this.top.anchor.set(0, 0.5);
			this.bottom.anchor.set(0, 0.5);
			this.top.style.fontSize = h * 0.27;
			this.bottom.style.fontSize = h * 0.2;
			this.top.position.set(lx, -h * 0.12);
			this.bottom.position.set(lx, h * 0.2);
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
		if (this.art) {
			this.art.tint = lerpColor(0xe2e8ee, 0xffffff, this.hk);
			return;
		}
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
		if (this.rawBottom) this.bottom.text = this.label();
		this.redraw();
	}
	private rawBottom = '';
	/** the state is written out (ON / OFF): a pink glow alone did not read as a switch (jury 2) */
	private label() {
		return `${this.active ? 'ON' : 'OFF'} · ${this.rawBottom}`;
	}
	setText(top: string, bottom: string) {
		if (this.top.text === top && this.rawBottom === bottom) return;
		this.top.text = top;
		this.rawBottom = bottom;
		this.bottom.text = this.label();
		this.redraw();
	}
	update(dt = 16) {
		this.tickPress();
		this.drawPlate();
		if (!this.art) return;
		this.t += dt / 1000;
		// the lamp lights up / goes out over ~250 ms, then breathes while ON
		this.lit += ((this.active ? 1 : 0) - this.lit) * Math.min(1, dt * 0.012);
		const pulse = 0.5 + 0.5 * Math.sin(this.t * 3.1);
		this.lamp.tint = this.lit > 0.5 ? 0xffffff : 0x7d6c88;
		this.lamp.alpha = 0.75 + 0.25 * this.lit;
		this.lamp.rotation = Math.sin(this.t * 1.8) * 0.06;
		this.lampGlow.alpha = this.lit * (0.55 + 0.3 * pulse) + this.hk * 0.1;
		this.inner.alpha = this.lit * (0.16 + 0.08 * pulse);
		// aura: cyan bioluminescence when OFF, the lure's magenta when ON (blended as the lamp lights)
		this.aura.tint = lerpColor(0x2ff0e0, 0xff4fc0, this.lit);
		this.aura.alpha = 0.08 * this.dk + (1 - this.dk) * (0.6 + 0.18 * Math.sin(this.t * 2.1 + 1) + this.lit * 0.12 + this.hk * 0.25);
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
	/** 0 normal, 1 quick, 2 turbo */
	speed: number;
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
	/** the bet stepper sits in its own painted pill (ui2_toggle), no longer a flat dark box (review 6 bar) */
	private betArt: PIXI.NineSliceSprite | null = null;
	private barSweep: Sweep | null = null;
	private barGlow = new PIXI.Sprite(fx.softGlow());
	private barRect: Rect | null = null;
	private t = 0;
	private spin = new SpinButton(58);
	private plus = new RoundButton('plus', 23);
	private minus = new RoundButton('minus', 23);
	private turbo = new RoundButton('speed0', 23);
	private auto = new RoundButton('auto', 23);
	private menu = new RoundButton('menu', 22, 'ghost');
	private sound = new RoundButton('sound', 22, 'ghost');
	private info = new RoundButton('info', 22, 'ghost');
	// review 6 (bar): values 34 design px (27 px at 1280), labels 17
	private balance = new Readout('BALANCE', 205, 34);
	private bet = new Readout('BET', 150, 40, true);
	private win = new Readout('WIN', 108, 34);
	private fsLeft = new Readout('FREE SPINS LEFT', 150, 40);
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
			this.barSweep = new Sweep(null, 9000, 0.16);
			this.barGlow.anchor.set(0.5);
			this.barGlow.blendMode = 'add';
			this.barGlow.tint = UI.accent;
			this.group.addChild(this.barGlow, this.barArt, this.barSweep);
			if (this.betArt) this.group.addChild(this.betArt);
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
				this.barSweep!.setShape(aw, ah, ah / 2);
				this.barRect = { x: p.x - p.h * 0.25, y: p.y - p.h * 0.16, w: aw, h: ah, r: 0 };
				this.barSweep!.position.set(0, 0);
				this.barGlow.position.set(p.x + p.w / 2, p.y + p.h / 2);
				this.barGlow.width = p.w * 1.3;
				this.barGlow.height = p.h * 2.6;
				continue;
			}
			if (p.inset && this.betArt) {
				// painted pill a bit larger than the well (its rim sits outside the readout area)
				const ah = p.h * 1.3;
				const k = ah / 304;
				this.betArt.scale.set(k);
				this.betArt.width = (p.w + p.h * 0.3) / k;
				this.betArt.height = 304;
				this.betArt.position.set(p.x - p.h * 0.15, p.y - p.h * 0.15);
				this.betArt.tint = this.fsShown ? 0xffc6ee : 0xffffff;
				continue;
			}
			if (p.inset) {
				// jury 2: one flat strip, no box inside the bar; a hairline separates the bet block
				const fs = !!this.fsShown;
				g.moveTo(p.x, p.y + 12).lineTo(p.x, p.y + p.h - 12).stroke({ color: UI.edge, width: 1.5, alpha: 0.14 });
				if (fs) g.roundRect(p.x + 8, p.y, p.w - 16, p.h, p.r).fill({ color: UI.fs, alpha: 0.1 });
				continue;
			}
			if (p.inset) {
				const fs = !!this.fsShown;
				g.roundRect(p.x, p.y, p.w, p.h, p.r).fill({ color: UI.inset, alpha: UI.insetAlpha });
				// free spins: the well takes a faint magenta glass tint (a hard pink outline read as a plain box)
				if (fs) g.roundRect(p.x, p.y, p.w, p.h, p.r).fill({ color: UI.fs, alpha: 0.14 });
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
			const top = 776;
			const h = 100;
			this.rects.push({ x: 206, y: top, w: 880, h, r: 26 });
			this.betInset = { x: 770, y: top + 10, w: 306, h: h - 20, r: 16, inset: true };
			this.rects.push(this.betInset);
			P(this.menu, 258, cy, 1.3);
			P(this.sound, 316, cy, 1.3);
			P(this.info, 372, cy, 1.3);
			this.seps.push({ x: 412, y0: cy - 28, y1: cy + 28 });
			for (const r of [this.balance, this.win]) r.setAlign('left');
			this.bet.setAlign('center');
			this.fsLeft.setAlign('center');
			P(this.balance, 432, cy);
			P(this.win, 664, cy);
			P(this.minus, 812, cy, 1.3);
			P(this.bet, 924, cy);
			P(this.fsLeft, 924, cy);
			P(this.plus, 1036, cy, 1.3);
			P(this.spin, 1214, cy);
			// clear of the spin ring (art radius ~80) with an even gap: the coral rings no longer touch
			P(this.turbo, 1350, cy - 40, 1.3);
			P(this.auto, 1350, cy + 40, 1.3);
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
				this.ante.resize(232, 72);
				P(this.buy, 152, L ? 452 : 456, L ? 1.06 : 1);
				P(this.ante, 152, L ? 548 : 552, L ? 1.06 : 1);
				P(this.msg, 680, L ? 756 : 768, L ? 1.15 : 1);
			}
		} else {
			// ---- portrait (900x1600 stage): features row, spin row, readout pill ----
			G.position.set(0, 0);
			G.scale.set(1);
			const top = 1436;
			const h = 152;
			const cy = top + h / 2;
			this.rects.push({ x: 22, y: top, w: 856, h, r: 26 });
			this.betInset = { x: 398, y: top + 16, w: 188, h: h - 32, r: 18, inset: true };
			this.rects.push(this.betInset);
			for (const r of [this.balance, this.win, this.bet, this.fsLeft]) r.setAlign('center');
			P(this.menu, 72, cy, 1.5);
			this.seps.push({ x: 122, y0: cy - 34, y1: cy + 34 });
			// phone: readouts enlarged so labels reach ~13 px at 390 px wide (juries 2 and 3)
			P(this.balance, 258, cy, 1.35);
			P(this.bet, 492, cy, 1.5);
			P(this.fsLeft, 492, cy, 1.3);
			P(this.win, 678, cy, 1.35);
			this.seps.push({ x: 766, y0: cy - 34, y1: cy + 34 });
			P(this.sound, 816, cy - 36, 1.45);
			P(this.info, 816, cy + 36, 1.45);
			// spin row: autoplay, -, SPIN (hero), +, turbo
			const sy = 1330;
			P(this.auto, 96, sy, 1.7);
			P(this.minus, 262, sy, 1.75);
			P(this.spin, 450, sy - 6, 1.36);
			P(this.plus, 638, sy, 1.75);
			P(this.turbo, 804, sy, 1.7);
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
		this.turbo.setIcon(s.speed === 2 ? 'speed2' : s.speed === 1 ? 'speed1' : 'speed0');
		this.turbo.setActive(s.speed > 0);
		this.turbo.visible = !s.hideTurbo;
		this.auto.setActive(s.autoCount !== 0);
		this.auto.disabled = (!s.idle && s.autoCount === 0) || !s.showFeatures;
		this.sound.setIcon(s.sound ? 'sound' : 'mute');
		this.menu.disabled = !s.idle;
		this.info.disabled = !s.idle;
		// free spins: TOTAL WIN + FREE SPINS LEFT replace the bet controls; buy / ante / autoplay go away
		this.bet.visible = this.plus.visible = this.minus.visible = !fs;
		this.fsLeft.visible = fs;
		this.auto.setShown(!s.hideAutoplay && !fs && !s.replay);
		this.buy.setShown(!s.hideBuy && s.showFeatures && !s.replay && !fs);
		this.ante.setShown(s.showFeatures && !s.replay && !fs);
		if (s.replay) {
			// replay: no way into real play (Engine [171]); spin button = watch again
			this.plus.visible = this.minus.visible = false;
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
		const dimTo = s.dim ? 0.7 : 1; // 0.4 made the readouts unreadable under panels (jury 2)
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
