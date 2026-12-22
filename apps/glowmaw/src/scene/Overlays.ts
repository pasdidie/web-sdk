import * as PIXI from 'pixi.js';
import { GText } from './theme';

import { anim, ease, rand, sleep } from './anim';
import { ParticleSystem } from './particles';
import { Plaque } from './Plaque';
import { Mascot } from './Mascot';
import { COLORS, textStyle } from './theme';
import { fx, tex, hasArt } from './textures';

const gold = () => {
	const g = new PIXI.FillGradient(0, 0, 0, 1, 'local');
	g.addColorStop(0, 0xfffbe6);
	g.addColorStop(0.45, 0xffd36a);
	g.addColorStop(0.55, 0xffa62b);
	g.addColorStop(1, 0xfff0b0);
	return g;
};
const aqua = () => {
	const g = new PIXI.FillGradient(0, 0, 0, 1, 'local');
	g.addColorStop(0, 0xffffff);
	g.addColorStop(0.5, 0x9ffcf3);
	g.addColorStop(1, 0x3ff5e6);
	return g;
};

/** Bevel-like vertical gradient: white highlight, tier colour body, pale bottom edge. */
const tierFill = (color: number) => {
	const r = (color >> 16) & 255, g = (color >> 8) & 255, b = color & 255;
	const mix = (k: number, to: number) => (Math.round(r + (to - r) * k) << 16) | (Math.round(g + (to - g) * k) << 8) | Math.round(b + (to - b) * k);
	const f = new PIXI.FillGradient(0, 0, 0, 1, 'local');
	f.addColorStop(0, 0xffffff);
	f.addColorStop(0.42, mix(0.45, 255));
	f.addColorStop(0.56, color);
	f.addColorStop(1, mix(0.7, 255));
	return f;
};

export const makeText = (text: string, size: number, opts: Parameters<typeof textStyle>[1] & { gold?: boolean; aqua?: boolean } = {}) => {
	const style = textStyle(size, opts);
	if (opts.gold) (style as any).fill = gold();
	if (opts.aqua) (style as any).fill = aqua();
	const t = new GText({ text, style });
	t.anchor.set(0.5);
	return t;
};

/** Text that counts from one amount to another. */
export class CountText {
	readonly text: PIXI.Text;
	value = 0;
	constructor(size: number, private fmt: (v: number) => string, opts: Parameters<typeof makeText>[2] = {}) {
		this.text = makeText(fmt(0), size, opts);
	}
	set(v: number) {
		this.value = v;
		this.text.text = this.fmt(v);
	}
	async countTo(v: number, ms: number, e = ease.outCubic) {
		const from = this.value;
		await anim.tween({ duration: ms, ease: e, group: 'count' }, (t) => this.set(from + (v - from) * t));
		this.set(v);
	}
	fitWidth(max: number, base: number) {
		this.text.scale.set(1);
		const w = this.text.width;
		this.text.scale.set(w > max ? (max / w) * base : base);
	}
}

/** Running win of the current spin, above the board. Gets the orb / Lure multiplier slam. */
export class WinBanner {
	readonly root = new PIXI.Container();
	private plaque = new Plaque(COLORS.cyan);
	private label = makeText('WIN', 20, { weight: '700', glow: COLORS.cyan });
	private amount: CountText;
	private mult = makeText('', 54, { gold: true, glow: COLORS.amber });
	/** additive flare behind the plaque: flashes on every count-up, hotter each tumble */
	private flare = new PIXI.Sprite(fx.glow());
	visible = false;
	/** called the instant a multiplier stamps onto the banner (shake, flash, sparks) */
	onImpact?: () => void;
	constructor(fmt: (v: number) => string, private sfx: (n: string) => void) {
		this.amount = new CountText(44, fmt, { aqua: true });
		this.flare.anchor.set(0.5);
		this.flare.blendMode = 'add';
		this.flare.tint = COLORS.cyan;
		this.flare.scale.set(520 / 256, 200 / 256);
		this.flare.alpha = 0;
		this.root.addChild(this.flare, this.plaque, this.label, this.amount.text, this.mult);
		this.plaque.resize(340, 96);
		this.label.y = -22;
		this.amount.text.y = 10;
		this.mult.alpha = 0;
		this.root.alpha = 0;
	}
	refreshArt() {
		this.plaque.refreshArt();
	}
	setLabel(s: string) {
		this.label.text = s;
	}
	async show() {
		if (this.visible) return;
		this.visible = true;
		await anim.tween({ duration: 220, ease: ease.outBack }, (t) => {
			this.root.alpha = t;
			this.root.scale.set(this.baseScale * (0.8 + 0.2 * t));
		});
	}
	async hide() {
		if (!this.visible) return;
		this.visible = false;
		await anim.tween({ duration: 200 }, (t) => (this.root.alpha = 1 - t));
		this.amount.set(0);
	}
	/** Count up to the running tumble total; `step` (tumble index) makes each punch a bit bigger. */
	async setAmount(v: number, animate = true, step = 0) {
		await this.show();
		if (!animate) {
			this.amount.set(v);
			this.amount.fitWidth(300, 1);
			return;
		}
		const lvl = Math.min(4, step);
		this.flare.tint = lvl >= 3 ? COLORS.magenta : lvl >= 1 ? COLORS.violet : COLORS.cyan;
		const p = this.amount.countTo(v, 420 + lvl * 40);
		anim.tween({ duration: 420, ease: ease.outCubic }, (t) => {
			const k = Math.sin(t * Math.PI);
			this.amount.text.scale.set(1 + (0.22 + 0.05 * lvl) * k);
			this.root.scale.set(this.baseScale * (1 + 0.05 * k));
			this.flare.alpha = (0.55 + 0.1 * lvl) * (1 - t);
		});
		await p;
		this.amount.fitWidth(300, 1);
	}
	baseScale = 1;
	/** "×N" stamps onto the banner then the amount jumps to the multiplied win. */
	async slam(mult: number, total: number, from: { x: number; y: number } | null) {
		await this.show();
		this.mult.text = `×${mult}`;
		const start = from ? this.root.toLocal(from) : new PIXI.Point(0, -140);
		this.mult.position.copyFrom(start);
		this.mult.alpha = 1;
		await anim.tween({ duration: 340, ease: ease.inQuad }, (t) => {
			this.mult.x = start.x + (190 - start.x) * t;
			this.mult.y = start.y + (0 - start.y) * t;
			this.mult.scale.set(1.6 - 0.6 * t);
		});
		this.sfx('sfx_mult_slam');
		this.onImpact?.();
		// localized impact: an amber glow pulse blooming behind the plaque + a number pop on the amount
		this.flare.tint = COLORS.amber;
		anim.tween({ duration: 420, ease: ease.outQuad }, (t) => {
			this.root.scale.set(this.baseScale * (1 + 0.16 * Math.sin(t * Math.PI)));
			this.flare.alpha = 0.7 * (1 - t);
			this.flare.scale.set((520 / 256) * (1 + 0.25 * t), (200 / 256) * (1 + 0.25 * t));
			this.mult.scale.set(1 + 0.35 * Math.sin(Math.min(1, t * 2) * Math.PI));
		}).then(() => this.flare.scale.set(520 / 256, 200 / 256));
		const fit = this.amount.text.scale.x;
		anim.tween({ duration: 240, ease: ease.outBack }, (t) => this.amount.text.scale.set(fit * (1 + 0.3 * Math.sin(t * Math.PI))));
		await this.amount.countTo(total, 620, ease.outQuart);
		await anim.tween({ duration: 260, ease: ease.outQuad }, (t) => this.amount.text.scale.set(1 + 0.2 * Math.sin(t * Math.PI)));
		this.amount.fitWidth(300, 1);
		await anim.tween({ duration: 260 }, (t) => (this.mult.alpha = 1 - t));
	}
	get value() {
		return this.amount.value;
	}
	/** the amount Text (for the fly-to-readout ghost) */
	get amountText() {
		return this.amount.text;
	}
}

/** Free-spins Lure meter: big glowing gauge beside Maw. */
export class LureMeter {
	readonly root = new PIXI.Container();
	private ring = new PIXI.Sprite(fx.ring());
	private glow = new PIXI.Sprite(fx.glow());
	private art = new PIXI.Sprite();
	private value = makeText('', 64, { gold: true, glow: COLORS.magenta });
	private label = makeText('LURE', 22, { weight: '800', glow: COLORS.magenta });
	private t = 0;
	lure = 0;
	constructor() {
		for (const s of [this.ring, this.glow]) {
			s.anchor.set(0.5);
			s.blendMode = 'add';
		}
		this.art.anchor.set(0.5);
		this.ring.tint = COLORS.magenta;
		this.glow.tint = COLORS.magenta;
		this.label.y = -88;
		this.root.addChild(this.glow, this.art, this.ring, this.value, this.label);
		this.root.visible = false;
		this.refreshArt();
	}
	refreshArt() {
		this.art.texture = hasArt('ui_lure') ? tex('ui_lure') : PIXI.Texture.EMPTY;
		if (this.art.texture !== PIXI.Texture.EMPTY) this.art.scale.set(210 / this.art.texture.width);
	}
	set(v: number) {
		this.lure = v;
		// an unlit lure until the first orb is swallowed: "×0" read as a zero multiplier
		// an unlit lure reads ×1 (dim): the empty black ring looked like a broken asset (jury 2)
		this.value.text = v > 0 ? `×${v}` : '×1';
		this.value.tint = v > 0 ? 0xffffff : 0x8f86a8;
		const w = this.value.width / this.value.scale.x;
		this.value.scale.set(Math.min(1, 150 / w));
	}
	async bump(v: number) {
		// the old number sinks and fades (90 ms), the new one pops up from small: no one-frame digit swap
		const s0 = this.value.scale.x;
		if (this.value.text) await anim.tween({ duration: 90, ease: ease.inQuad }, (t) => {
			this.value.alpha = 1 - 0.85 * t;
			this.value.scale.set(s0 * (1 - 0.35 * t));
		});
		this.set(v);
		const s1 = this.value.scale.x;
		await anim.tween({ duration: 420, ease: ease.outBack }, (t) => {
			this.value.alpha = Math.min(1, 0.15 + t * 2.5);
			this.value.scale.set(s1 * (0.65 + 0.35 * ease.outBack(t)));
			this.root.scale.set(this.baseScale * (1 + 0.25 * Math.sin(t * Math.PI)));
		});
		this.value.alpha = 1;
		this.value.scale.set(s1);
	}
	baseScale = 1;
	update(dt: number) {
		this.t += dt / 1000;
		const k = Math.min(1, this.lure / 80);
		this.ring.scale.set((180 + Math.sin(this.t * 2) * 6) / 256);
		this.ring.rotation += dt * 0.0004;
		const lit = this.lure > 0 ? 1 : 0.35;
		this.ring.alpha = (0.6 + 0.3 * Math.sin(this.t * 3)) * lit;
		this.glow.scale.set((260 + k * 120) / 256);
		this.glow.alpha = (0.35 + k * 0.4 + 0.1 * Math.sin(this.t * 2.4)) * lit;
	}
}

/** "FREE SPINS LEFT 9": same count as the console bar (total minus the spin being / already played) */
export class FsCounter {
	readonly root = new PIXI.Container();
	private plaque = new Plaque(COLORS.magenta);
	private text = makeText('', 30, { glow: COLORS.magenta });
	private small = makeText('FREE SPINS LEFT', 16, { weight: '700', glow: COLORS.magenta });
	constructor() {
		this.plaque.resize(230, 84);
		this.small.y = -14;
		this.text.y = 11;
		this.root.addChild(this.plaque, this.small, this.text);
		this.root.visible = false;
	}
	refreshArt() {
		this.plaque.refreshArt();
	}
	set(cur: number, total: number) {
		this.text.text = `${Math.max(0, total - cur)}`;
	}
	async bump() {
		await anim.tween({ duration: 380, ease: ease.outBack }, (t) => this.root.scale.set(this.baseScale * (1 + 0.3 * Math.sin(t * Math.PI))));
	}
	baseScale = 1;
}

/** Side promise plaque: WIN UP TO 10,000× */
export class MaxWinPlaque {
	readonly root = new PIXI.Container();
	private plaque = new Plaque(COLORS.amber);
	private a = makeText('WIN UP TO', 20, { weight: '700', glow: COLORS.amber });
	private b = makeText('', 48, { gold: true, glow: COLORS.amber });
	private c = makeText('YOUR BET', 18, { weight: '700', glow: COLORS.amber });
	private t = 0;
	constructor(maxWin: number, betWord = 'BET') {
		this.c.text = `YOUR ${betWord}`;
		this.b.text = `${maxWin.toLocaleString('en-US')}×`;
		this.plaque.resize(250, 160);
		this.a.y = -38;
		this.b.y = 2;
		this.c.y = 40;
		this.root.addChild(this.plaque, this.a, this.b, this.c);
		// the amount flashes white-gold every few seconds (additive copy)
		this.shimmer = makeText(this.b.text, 48, { gold: true });
		this.shimmer.position.copyFrom(this.b.position);
		this.shimmer.blendMode = 'add';
		this.shimmer.alpha = 0;
		this.root.addChild(this.shimmer);
	}
	private shimmer: PIXI.Text;
	refreshArt() {
		this.plaque.refreshArt();
	}
	update(dt: number) {
		this.t += dt / 1000;
		const k = 1 + Math.sin(this.t * 2.2) * 0.03;
		this.b.scale.set(k);
		this.shimmer.scale.set(k);
		this.shimmer.alpha = Math.max(0, Math.sin(this.t * 1.25)) ** 12 * 0.85;
		this.plaque.alpha = 0.94 + 0.06 * Math.sin(this.t * 1.3);
	}
}

export type WinTier = { key: string; title: string; min: number; color: number };
export const WIN_TIERS: WinTier[] = [
	{ key: 'big', title: 'BIG WIN', min: 15, color: COLORS.cyan },
	{ key: 'super', title: 'SUPER WIN', min: 40, color: COLORS.violet },
	{ key: 'mega', title: 'MEGA WIN', min: 100, color: COLORS.magenta },
	{ key: 'epic', title: 'EPIC WIN', min: 500, color: COLORS.amber },
];

/**
 * Full-screen big win: veil, rotating rays, plaque, escalating tier title as the
 * counter climbs, pearl/orb fountain, shake and flash on every tier change.
 * Tap to speed up (jumps to the final amount).
 */
export class BigWin {
	readonly root = new PIXI.Container();
	private veil = new PIXI.Graphics();
	private rays = new PIXI.Sprite(fx.rays());
	private rays2 = new PIXI.Sprite(fx.rays());
	private halo = new PIXI.Sprite(fx.glow());
	private plaque = new Plaque(COLORS.amber, 'ui_bigwin', { left: 330, right: 330, top: 150, bottom: 150, uniform: true });
	private title = makeText('BIG WIN', 96, { gold: true, glow: COLORS.amber });
	/** one pre-built title per tier (own colour gradient + glow): swapped, never restyled */
	private titles = new Map<string, PIXI.Text>();
	private shock = new PIXI.Sprite(fx.ring());
	private shock2 = new PIXI.Sprite(fx.ring());
	/** current tier index during play (drives rays, halo and shower intensity) */
	private level = 0;
	private grow = 1;
	private amount: CountText;
	private fountain = new ParticleSystem(240);
	/** Maw swims across the screen behind the plaque during the count */
	/** the real rigged Maw (same cut-out rig as the scene) sweeps across the screen during the count */
	private mawRig = new Mascot();
	private mawOn = false;
	private w = 1;
	private h = 1;
	private active = false;
	private skip = false;
	private tierColor = COLORS.cyan;
	constructor(
		private fmt: (v: number) => string,
		private hooks: { sfx: (n: string) => void; shake: (a: number, ms?: number) => void; onTier: (i: number) => void; flash: (c: number) => void },
	) {
		this.amount = new CountText(110, fmt, { aqua: true, glow: COLORS.cyan });
		for (const s of [this.rays, this.rays2, this.halo]) {
			s.anchor.set(0.5);
			s.blendMode = 'add';
		}
		this.plaque.resize(760, 220);
		this.title.y = -150;
		this.amount.text.y = 10;
		this.mawRig.root.visible = false;
		this.mawRig.setRoamLocal(0, 0, 0, 0);
		const tiers = [...WIN_TIERS, { key: 'max', title: 'MAX WIN', min: 0, color: COLORS.amber }];
		for (const t of tiers) {
			const goldTier = t.key === 'epic' || t.key === 'max';
			const txt = makeText(t.title, 104, { glow: t.color, strokeWidth: 12, gold: goldTier, fill: goldTier ? undefined : tierFill(t.color) });
			txt.visible = false;
			this.titles.set(t.key, txt);
		}
		this.title.visible = false;
		for (const r of [this.shock, this.shock2]) {
			r.anchor.set(0.5);
			r.blendMode = 'add';
			r.alpha = 0;
		}
		this.root.addChild(this.veil, this.halo, this.rays, this.rays2, this.mawRig.root, this.fountain.container, this.shock, this.shock2, this.plaque, ...this.titles.values(), this.amount.text);
		this.root.visible = false;
		this.root.eventMode = 'static';
		this.root.on('pointertap', () => (this.skip = true));
	}
	refreshArt() {
		this.plaque.refreshArt();
		this.mawRig.refreshArt();
	}
	/**
	 * Maw sweeps across the screen behind the plaque: dives in from the upper right on an S-curve, surges with
	 * each tail beat, pitches along his path, roars as he passes the amount, and leaves low on the left.
	 */
	private swim(ms: number) {
		const m = this.mawRig;
		const W = this.w;
		const H = this.h;
		const fishH = H * 0.4;
		m.setHeight(fishH);
		m.excitement = 1;
		m.reduced = false;
		const p0 = { x: W + fishH * 1.6, y: H * 0.18 };
		const p1 = { x: W * 0.72, y: H * 0.02 };
		const p2 = { x: W * 0.3, y: H * 0.95 };
		const p3 = { x: -fishH * 1.8, y: H * 0.55 };
		const at = (t: number) => {
			const a = (1 - t) ** 3;
			const b = 3 * (1 - t) ** 2 * t;
			const c = 3 * (1 - t) * t * t;
			const d = t ** 3;
			return { x: a * p0.x + b * p1.x + c * p2.x + d * p3.x, y: a * p0.y + b * p1.y + c * p2.y + d * p3.y };
		};
		this.mawOn = true;
		m.root.visible = true;
		m.root.alpha = 1;
		// the painted delighted face for the whole fly-past (not the rig's neutral stare)
		m.expression('celebrate', ms);
		let roared = false;
		let rolled = false;
		let u = 0;
		let last = 0;
		anim.tween({ duration: ms, ease: ease.linear }, (t) => {
			// progress surges with tail beats (thrust then glide), slower through the middle of the screen
			const dt = Math.max(0, t - last);
			last = t;
			const mid = 1 - 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.05));
			const surge = 0.65 + 0.7 * Math.max(0, Math.sin(t * Math.PI * 14));
			u = Math.min(1, Math.max(u + dt * mid * surge * 1.6, t * t));
			const pos = at(u);
			const nxt = at(Math.min(1, u + 0.01));
			m.root.position.set(pos.x, pos.y);
			// nose follows the path (he faces left, travelling left)
			const ang = Math.atan2(nxt.y - pos.y, nxt.x - pos.x) - Math.PI;
			const a2 = Math.atan2(Math.sin(ang), Math.cos(ang));
			m.root.rotation += (Math.max(-0.55, Math.min(0.55, a2)) - m.root.rotation) * 0.15;
			if (!rolled && u > 0.16) {
				// a joyful barrel roll on the way in, then the roar over the amount
				rolled = true;
				void m.play('roll');
			}
			if (!roared && u > 0.42) {
				roared = true;
				void m.roar(900);
			}
		}).then(() => {
			this.mawOn = false;
			m.root.visible = false;
			m.excitement = 0;
		});
	}
	layout(w: number, h: number, cx: number, cy: number, scale: number) {
		this.w = w;
		this.h = h;
		this.veil.clear().rect(0, 0, w, h).fill({ color: 0x00030a, alpha: 0.72 });
		for (const c of [this.halo, this.rays, this.rays2, this.plaque, this.title, this.amount.text, this.shock, this.shock2, ...this.titles.values()]) {
			c.x = cx;
		}
		this.halo.y = this.rays.y = this.rays2.y = this.shock.y = this.shock2.y = cy;
		this.plaque.y = cy + 10 * scale;
		this.title.y = cy - 150 * scale;
		for (const t of this.titles.values()) {
			t.y = cy - 150 * scale;
			t.scale.set(scale);
		}
		this.amount.text.y = cy + 10 * scale;
		this.plaque.scale.set(scale);
		this.title.scale.set(scale);
		this.fountain.container.position.set(0, 0);
		this.scale = scale;
		this.cy = cy;
		this.cx = cx;
	}
	private scale = 1;
	private cx = 0;
	private cy = 0;

	/** amountX: win in bet multiples; display amount in currency via fmt(value). */
	async play(amountCurrency: number, amountX: number, maxWin: boolean, durationScale = 1) {
		this.root.visible = true;
		this.active = true;
		this.skip = false;
		this.amount.set(0);
		this.root.alpha = 0;
		// fade in while the first title slams (no beat with an empty plaque)
		anim.tween({ duration: 260 }, (t) => (this.root.alpha = t));
		const tiers = maxWin ? [...WIN_TIERS, { key: 'max', title: 'MAX WIN', min: amountX, color: COLORS.amber }] : WIN_TIERS.filter((t) => amountX >= t.min);
		const finalTier = tiers.length - 1;
		const segs = Math.max(1, tiers.length);
		let tierIdx = -1;
		const total = Math.min(9000, (2400 + segs * 1800) * durationScale);
		this.level = 0;
		this.grow = 1;
		for (const t of this.titles.values()) t.visible = false;
		let prevTitle: PIXI.Text | null = null;
		const setTier = (i: number) => {
			if (i <= tierIdx) return;
			tierIdx = i;
			this.level = i;
			const tier = tiers[i];
			this.tierColor = tier.color;
			this.rays.tint = tier.color;
			this.rays2.tint = i >= 3 ? 0xffe9b0 : 0xffffff;
			this.halo.tint = tier.color;
			this.hooks.onTier(i);
			this.hooks.sfx(i === 0 ? 'sfx_bigwin_start' : 'sfx_bigwin_tier');
			this.hooks.shake(5 + i * 3, 300 + i * 80);
			this.hooks.flash(tier.color);
			// the old title blows outward and fades; the new one slams down from 2.4x with overshoot
			const old = prevTitle;
			if (old) {
				anim.tween({ duration: 260, ease: ease.outCubic }, (t) => {
					old.scale.set(this.scale * (1 + 0.6 * t));
					old.alpha = 1 - t;
				}).then(() => {
					old.visible = false;
					old.alpha = 1;
				});
			}
			const title = this.titles.get(tier.key) ?? this.title;
			title.visible = true;
			title.alpha = 1;
			prevTitle = title;
			const punch = 1 + i * 0.06;
			anim.tween({ duration: 560, ease: ease.outBackBig }, (t) => title.scale.set(this.scale * punch * (2.4 - 1.4 * t)));
			// plaque and amount thump with the title
			anim.tween({ duration: 420, ease: ease.outQuad }, (t) => this.plaque.scale.set(this.scale * (1 + (0.1 + 0.03 * i) * Math.sin(t * Math.PI))));
			this.grow = 1 + 0.06 * i;
			// two shockwave rings in the tier colour
			this.shockwave(this.shock, tier.color, 900 + i * 250, 0);
			this.shockwave(this.shock2, 0xffffff, 700 + i * 200, 90);
			this.burst(30 + i * 22);
		};
		setTier(0);
		this.swim(total + 900);
		this.hooks.sfx('sfx_bigwin_loop');
		// count with tier thresholds evenly spaced in time
		const stop = anim.onFrame((dt) => this.tick(dt));
		let elapsed = 0;
		const thresholds = tiers.map((t) => (maxWin && t.key === 'max' ? amountX : t.min));
		await new Promise<void>((resolve) => {
			const off = anim.onFrame((dt) => {
				elapsed += dt * (this.skip ? 8 : 1);
				const p = Math.min(1, elapsed / total);
				const seg = p * segs;
				const i = Math.min(segs - 1, Math.floor(seg));
				const lo = i === 0 ? 0 : thresholds[i];
				const hi = i + 1 < segs ? thresholds[i + 1] : amountX;
				// heavy count: slow start into each segment, eases into the next threshold
				const local = ease.inOutQuad(seg - i);
				const x = lo + (hi - lo) * Math.min(1, local);
				// whole cents only: the slow start of the count must not print "$0.0033"
				this.amount.set(Math.floor(((amountCurrency * Math.min(x, amountX)) / amountX) * 100) / 100);
				// the number swells as it climbs, with a heartbeat
				const g = this.grow * (1 + 0.06 * (seg - i)) * (1 + 0.025 * Math.max(0, Math.sin(elapsed * 0.012)));
				this.amount.fitWidth(470 * this.scale * g, this.scale * g);
				for (let k = finalTier; k >= 0; k--) if (x >= thresholds[k] - 1e-9) {
					setTier(k);
					break;
				}
				if (p >= 1) {
					off();
					resolve();
				}
			});
		});
		this.amount.set(amountCurrency);
		this.amount.fitWidth(470 * this.scale * this.grow, this.scale * this.grow);
		this.hooks.sfx('sfx_bigwin_end');
		this.burst(60 + this.level * 20);
		this.hooks.shake(8 + this.level * 2, 400);
		this.shockwave(this.shock, 0xffffff, 1100, 0);
		const base = this.amount.text.scale.x;
		anim.tween({ duration: 520, ease: ease.outQuad }, (t) => this.amount.text.scale.set(base * (1 + 0.18 * Math.sin(t * Math.PI))));
		await sleep(this.skip ? 600 : 1600);
		await anim.tween({ duration: 320 }, (t) => (this.root.alpha = 1 - t));
		stop();
		this.fountain.clear();
		for (const t of this.titles.values()) t.visible = false;
		this.root.visible = false;
		this.active = false;
	}
	private shockwave(r: PIXI.Sprite, tint: number, size: number, delay: number) {
		r.tint = tint;
		anim.tween({ duration: 620, delay, ease: ease.outCubic }, (t) => {
			r.scale.set(((0.15 + 0.85 * t) * size * this.scale) / 140);
			r.alpha = 0.95 * (1 - t);
		});
	}
	private burst(n: number) {
		this.fountain.spawn({ texture: fx.spark(), x: this.cx, y: this.cy, count: n, speed: [300, 900], drag: 0.15, gravity: 500, life: [900, 1700], size: [14, 34], tint: [this.tierColor, 0xffffff, COLORS.amber] });
		this.fountain.spawn({ texture: tex('orb_1'), x: this.cx, y: this.cy, count: Math.round(n / 4), speed: [250, 700], gravity: 700, life: [1200, 2000], size: [26, 48], endSizeRatio: 0.9, spin: [-4, 4], blend: 'normal' });
	}
	private tick(dt: number) {
		const L = this.level;
		this.rays.rotation += dt * 0.0004 * (1 + 0.5 * L);
		this.rays2.rotation -= dt * 0.00025 * (1 + 0.5 * L);
		const k = this.scale;
		this.rays.scale.set(((1100 + 120 * L) * k) / 512);
		this.rays2.scale.set(((800 + 90 * L) * k) / 512);
		this.rays.alpha = 0.22 + 0.07 * L;
		this.rays2.alpha = 0.12 + 0.04 * L;
		this.halo.scale.set(((900 + 100 * L) * k) / 256);
		this.halo.alpha = 0.35 + 0.08 * L;
		// sparks fountain + a shower of glow orbs from the top, both denser every tier
		if (Math.random() < dt * 0.02 * (1 + 0.8 * L))
			this.fountain.spawn({ texture: fx.spark(), x: this.cx + rand(-300, 300) * k, y: this.cy + 80 * k, count: 2 + L, angle: -Math.PI / 2, cone: 1.2, speed: [300, 700 + 80 * L], gravity: 600, life: [900, 1500], size: [10, 24 + 4 * L], tint: [this.tierColor, 0xffffff] });
		if (L >= 1 && Math.random() < dt * 0.004 * L)
			this.fountain.spawn({ texture: tex(`orb_${1 + Math.min(3, Math.floor(Math.random() * (L + 1)))}`), x: rand(0, this.w), y: -40, count: 1, angle: Math.PI / 2, cone: 0.3, speed: [250, 450], gravity: 500, life: [1800, 2600], size: [30, 52], endSizeRatio: 1, spin: [-3, 3], blend: 'normal' });
		this.fountain.update(dt);
		if (this.mawOn) this.mawRig.update(dt);
	}
	get isActive() {
		return this.active;
	}
}

/** Free-spins intro / outro / retrigger panel. */
export class FsPanel {
	readonly root = new PIXI.Container();
	private veil = new PIXI.Graphics();
	private halo = new PIXI.Sprite(fx.glow());
	private rays = new PIXI.Sprite(fx.rays());
	private plaque = new Plaque(COLORS.magenta);
	private title = makeText('', 62, { glow: COLORS.cyan, strokeWidth: 8 });
	private big = makeText('', 150, { gold: true, glow: COLORS.amber });
	private sub = makeText('', 30, { weight: '800', glow: COLORS.magenta });
	private hint = makeText('', 22, { weight: '700', italic: false, glow: COLORS.cyan });
	private amount: CountText;
	/** plaque + every line: scaled as one so the award pops in with overshoot */
	private content = new PIXI.Container();
	private burstFx = new ParticleSystem(140);
	private shock = new PIXI.Sprite(fx.ring());
	private skip = false;
	private cx = 0;
	private cy = 0;
	private k = 1;
	constructor(fmt: (v: number) => string) {
		this.amount = new CountText(110, fmt, { aqua: true });
		for (const s of [this.halo, this.rays]) {
			s.anchor.set(0.5);
			s.blendMode = 'add';
		}
		this.halo.tint = COLORS.magenta;
		this.rays.tint = 0xff7ad0;
		this.rays.alpha = 0.16;
		this.plaque.resize(820, 520);
		this.content.addChild(this.plaque, this.title, this.big, this.amount.text, this.sub, this.hint);
		this.shock.anchor.set(0.5);
		this.shock.blendMode = 'add';
		this.shock.tint = 0xff7ad0;
		this.shock.alpha = 0;
		this.root.addChild(this.veil, this.halo, this.rays, this.shock, this.content, this.burstFx.container);
		this.root.visible = false;
		this.root.eventMode = 'static';
		this.root.on('pointertap', () => (this.skip = true));
	}
	refreshArt() {
		this.plaque.refreshArt();
	}
	layout(w: number, h: number, cx: number, cy: number, k: number) {
		this.veil.clear().rect(0, 0, w, h).fill({ color: 0x02000a, alpha: 0.78 });
		this.cx = cx;
		this.cy = cy;
		this.k = k;
		this.arrange(this.withHint);
		this.content.pivot.set(cx, cy);
		this.content.position.set(cx, cy);
		this.shock.position.set(cx, cy);
		this.halo.position.set(cx, cy);
		this.rays.position.set(cx, cy);
		this.halo.scale.set((1000 * k) / 256);
		this.rays.scale.set((1200 * k) / 512);
	}
	private withHint = true;
	/**
	 * Vertical rhythm of the panel. With a hint line the plaque is taller (520) and the four lines
	 * share it; without (retrigger, outro) a shorter plaque (440) keeps the three lines centred instead
	 * of leaving the lower third empty. Offsets keep every line inside the art's inner window (rim ~50).
	 */
	private arrange(hint: boolean) {
		this.withHint = hint;
		const { cx, cy, k } = this;
		const place = (c: PIXI.Container, dy: number) => {
			c.x = cx;
			c.y = cy + dy * k;
			c.scale.set(k);
		};
		this.plaque.resize(820, hint ? 520 : 440);
		place(this.plaque, 0);
		if (hint) {
			// the painted coral rim (and its crest) is deeper than the old vector one: lines sit lower
			place(this.title, -126);
			place(this.big, -14);
			place(this.amount.text, -14);
			place(this.sub, 88);
			place(this.hint, 148);
		} else {
			place(this.title, -100);
			place(this.big, 10);
			place(this.amount.text, 10);
			place(this.sub, 106);
			place(this.hint, 160);
		}
	}
	private async open() {
		this.skip = false;
		this.arrange(!!this.hint.text);
		this.root.visible = true;
		this.root.alpha = 1;
		this.veil.alpha = 0;
		this.halo.alpha = 0;
		this.content.alpha = 0;
		this.content.scale.set(0.15);
		const fxOff = anim.onFrame((dt) => this.burstFx.update(dt));
		this.fxOff = fxOff;
		anim.tween({ duration: 260 }, (t) => (this.veil.alpha = t));
		// pop: 15 % -> ~118 % -> settle 100 %, with a little rotational wobble on the way
		const pop = anim.tween({ duration: 620, ease: ease.linear }, (t) => {
			const e = ease.outBackBig(Math.min(1, t * 1.05));
			this.content.scale.set(0.15 + 0.85 * e);
			this.content.rotation = Math.sin(t * Math.PI * 2) * 0.05 * (1 - t);
			this.content.alpha = Math.min(1, t * 4);
			this.halo.alpha = Math.min(1, t * 2) * (1 + 0.6 * (1 - t));
		});
		// on the overshoot peak: shockwave + spark burst
		anim.wait(200).then(() => {
			this.burstFx.spawn({ texture: fx.spark(), x: this.cx, y: this.cy, count: 46, speed: [300, 900], drag: 0.12, gravity: 300, life: [700, 1300], size: [12 * this.k, 30 * this.k], tint: [0xff7ad0, 0xffffff, COLORS.amber] });
			this.burstFx.spawn({ texture: fx.bubble(), x: this.cx, y: this.cy, count: 18, speed: [150, 450], drag: 0.1, gravity: -120, life: [900, 1600], size: [14 * this.k, 34 * this.k], alpha: 0.8, blend: 'normal' });
			anim.tween({ duration: 650, ease: ease.outCubic }, (t) => {
				this.shock.scale.set(((0.2 + 0.8 * t) * 1100 * this.k) / 140);
				this.shock.alpha = 0.9 * (1 - t);
			});
		});
		await pop;
		this.content.rotation = 0;
		this.content.scale.set(1);
	}
	private fxOff: (() => void) | null = null;
	private async close() {
		await anim.tween({ duration: 280, ease: ease.inBack }, (t) => {
			this.content.scale.set(1 - 0.25 * t);
			this.root.alpha = 1 - t;
		});
		this.root.visible = false;
		this.root.alpha = 1;
		this.content.scale.set(1);
		this.fxOff?.();
		this.fxOff = null;
		this.burstFx.clear();
	}
	private async hold(ms: number) {
		const spin = anim.onFrame((dt) => (this.rays.rotation += dt * 0.0003));
		let t = 0;
		await new Promise<void>((res) => {
			const off = anim.onFrame((dt) => {
				t += dt;
				if (this.skip || t >= ms) {
					off();
					res();
				}
			});
		});
		spin();
	}
	async intro(spins: number, kind: FsKind, autoplay: boolean, hint?: string) {
		this.title.text = FS_TITLE[kind];
		this.big.visible = true;
		this.amount.text.visible = false;
		this.big.text = '1'; // the count runs up from 1 (it flashed the final value first)
		this.sub.text = 'FREE SPINS';
		this.hint.text = hint ?? FS_HINT[kind];
		await this.open();
		// the count runs up to the award and keeps breathing: the panel read as a frozen loading screen (jury 2)
		anim.tween({ duration: 700, ease: ease.outQuad }, (t) => {
			this.big.text = `${Math.max(1, Math.round(spins * t))}`;
			this.big.scale.set(this.k * (0.2 + 0.8 * ease.outElastic(t)));
		});
		const t0 = performance.now();
		const stopPulse = anim.onFrame(() => {
			const u = (performance.now() - t0) / 1000;
			if (u > 0.75) this.big.scale.set(this.k * (1 + 0.06 * Math.sin((u - 0.75) * 5.2)));
		});
		await this.hold(autoplay ? 1500 : 2100);
		stopPulse();
		await this.close();
	}
	async retrigger(extra: number) {
		this.title.text = 'MORE SPINS';
		this.big.visible = true;
		this.amount.text.visible = false;
		this.big.text = `+${extra}`;
		this.sub.text = 'FREE SPINS';
		this.hint.text = '';
		await this.open();
		await this.hold(1300);
		await this.close();
	}
	async outro(amount: number, spins: number) {
		this.title.text = 'FRENZY OVER';
		this.big.visible = false;
		this.amount.text.visible = true;
		this.amount.set(0);
		this.sub.text = `TOTAL WIN · ${spins} FREE SPINS`;
		this.hint.text = '';
		await this.open();
		await this.amount.countTo(amount, this.skip ? 200 : 1800, ease.outQuart);
		this.amount.fitWidth(620 * this.k, this.k);
		await this.hold(2200);
		await this.close();
	}
}

/** Dive transition: the water floods with bubbles and darkens, then clears. */
export type FsKind = 'normal' | 'super' | 'feast';
const FS_TITLE: Record<FsKind, string> = { normal: 'FEEDING FRENZY', super: 'SUPER FRENZY', feast: 'ABYSS FEAST' };
const FS_HINT: Record<FsKind, string> = {
	normal: 'Every Glow Orb feeds the Lure. It never resets.',
	super: 'The Lure starts at ×25 and never resets',
	feast: 'The Lure is already lit and never resets',
};

export class Transition {
	readonly root = new PIXI.Container();
	private dark = new PIXI.Graphics();
	private bubbles = new ParticleSystem(200);
	private w = 1;
	private h = 1;
	constructor() {
		// bubbles above the veil: under it the dive was just a black screen
		this.root.addChild(this.dark, this.bubbles.container);
		this.root.visible = false;
	}
	layout(w: number, h: number) {
		this.w = w;
		this.h = h;
		this.dark.clear().rect(0, 0, w, h).fill(0x01030a);
	}
	/**
	 * Iris: the dark closes onto a point (a ring of bubbles rides its rim), the midpoint swaps the scene, then
	 * it opens again from another point. `onClose`/`onOpen` get the eased progress (camera moves ride on them).
	 */
	async iris(o: {
		closeAt: () => PIXI.PointData;
		openAt: () => PIXI.PointData;
		midpoint: () => void | Promise<void>;
		tint?: number;
		closeMs?: number;
		openMs?: number;
		onClose?: (t: number) => void;
		onOpen?: (t: number) => void;
	}) {
		const tint = o.tint ?? COLORS.cyan;
		// soft iris: a feathered hole (no hard black edge), eased both ways, and the last stretch melts into the
		// full dark instead of snapping shut. Review 6: "transitions between animations are not smooth".
		const R = Math.hypot(this.w, this.h) * 1.25;
		const rMin = Math.min(this.w, this.h) * 0.1;
		const hole = new PIXI.Graphics();
		const rim = new PIXI.Sprite(fx.irisSoft());
		rim.anchor.set(0.5);
		rim.tint = 0x01030a;
		this.root.addChildAt(rim, 0);
		this.root.addChildAt(hole, 0);
		this.root.visible = true;
		this.dark.alpha = 0;
		let at = o.closeAt();
		let r = R;
		const draw = () => {
			// no Graphics cut: a cut circle larger than the screen fails to triangulate and filled the whole
			// screen black for the first frames (the "hard cut" of reviews 5 and 6). The feathered sprite covers
			// its square (its corners are opaque), four bands cover the rest of the screen.
			rim.position.set(at.x, at.y);
			rim.width = rim.height = r * 2;
			const x0 = Math.max(0, at.x - r), x1 = Math.min(this.w, at.x + r);
			const y0 = Math.max(0, at.y - r), y1 = Math.min(this.h, at.y + r);
			hole.clear();
			if (y0 > 0) hole.rect(0, 0, this.w, y0);
			if (y1 < this.h) hole.rect(0, y1, this.w, this.h - y1);
			if (x0 > 0) hole.rect(0, y0, x0, y1 - y0);
			if (x1 < this.w) hole.rect(x1, y0, this.w - x1, y1 - y0);
			hole.fill(0x01030a);
		};
		draw();
		const stop = anim.onFrame((dt) => {
			this.bubbles.update(dt);
			if (r > rMin && r < R * 0.7) {
				for (let i = 0; i < 3; i++) {
					const a = rand(0, Math.PI * 2);
					const rr = r * 0.78;
					this.bubbles.spawn({ texture: fx.bubble(), x: at.x + Math.cos(a) * rr, y: at.y + Math.sin(a) * rr, count: 1, angle: a, cone: 0.6, speed: [20, 80], gravity: -80, life: [500, 900], size: [10, 30], endSizeRatio: 1.2, alpha: 0.7, blend: 'normal', tint: [0xffffff, tint] });
				}
			}
		});
		await anim.tween({ duration: o.closeMs ?? 650, ease: ease.inOutSine }, (t) => {
			at = o.closeAt();
			r = rMin + (R - rMin) * (1 - t);
			draw();
			// the last third melts the remaining hole into the dark
			this.dark.alpha = Math.max(0, (t - 0.66) / 0.34) ** 2;
			o.onClose?.(t);
		});
		this.dark.alpha = 1;
		await o.midpoint();
		await sleep(50); // 160 left ~0.5 s of black on the sheets (jury 4)
		at = o.openAt();
		await anim.tween({ duration: o.openMs ?? 760, ease: ease.inOutSine }, (t) => {
			at = o.openAt();
			r = rMin + (R - rMin) * t;
			draw();
			this.dark.alpha = Math.max(0, 1 - t / 0.2) ** 2;
			o.onOpen?.(t);
		});
		this.dark.alpha = 0;
		hole.destroy();
		rim.destroy();
		await sleep(250);
		stop();
		this.bubbles.clear();
		this.root.visible = false;
	}

	async play(midpoint: () => void | Promise<void>, tint = COLORS.cyan) {
		this.root.visible = true;
		this.dark.alpha = 0;
		const stop = anim.onFrame((dt) => {
			this.bubbles.update(dt);
			for (let i = 0; i < 3; i++)
				this.bubbles.spawn({ texture: fx.bubble(), x: rand(0, this.w), y: this.h + 20, count: 1, angle: -Math.PI / 2, cone: 0.3, speed: [600, 1300], life: [900, 1400], size: [20, 70], endSizeRatio: 1.3, alpha: 0.8, blend: 'normal', tint: [0xffffff, tint] });
		});
		await anim.tween({ duration: 520, ease: ease.inOutQuad }, (t) => (this.dark.alpha = 0.92 * t));
		await midpoint();
		await sleep(120);
		await anim.tween({ duration: 600, ease: ease.outQuad }, (t) => (this.dark.alpha = 0.92 * (1 - t)));
		await sleep(350);
		stop();
		this.bubbles.clear();
		this.root.visible = false;
	}
}
