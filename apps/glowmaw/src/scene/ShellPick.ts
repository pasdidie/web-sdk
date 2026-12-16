import * as PIXI from 'pixi.js';

import { anim, ease, sleep, rand } from './anim';
import { makeText } from './Overlays';
import { ParticleSystem } from './particles';
import { COLORS } from './theme';
import { fx, tex, hasArt } from './textures';
import { FEAST_CATCHES } from '../game/feast';

type Shell = {
	root: PIXI.Container;
	art: PIXI.Sprite;
	glow: PIXI.Sprite;
	label: ReturnType<typeof makeText>;
	sub: ReturnType<typeof makeText>;
	ph: number;
	hover: number;
	open: boolean;
};

/**
 * ABYSS FEAST opening: three shut clams on the sea bed, the player opens one. The catch (free spins + Lure start)
 * was drawn by the RGS when the feature started; the shell the player opens shows it, the two others then open
 * on the catches that were left. The pick is staging only: it never changes the result (stated in the rules).
 * Autoplay, replay and the space bar pick for the player.
 */
export class ShellPick {
	readonly root = new PIXI.Container();
	private veil = new PIXI.Graphics();
	private halo = new PIXI.Sprite(fx.glow());
	private content = new PIXI.Container();
	private title = makeText('OPEN A SHELL', 70, { gold: true, glow: COLORS.magenta });
	private hint = makeText('One of them hides your catch', 26, { weight: '700', italic: false, glow: COLORS.cyan });
	private shells: Shell[] = [];
	private burst = new ParticleSystem(160);
	private picked: ((i: number) => void) | null = null;
	private cx = 0;
	private cy = 0;
	private k = 1;
	private t = 0;
	private off: (() => void) | null = null;
	sfx: (name: string, o?: { volume?: number; rate?: number }) => void = () => {};

	constructor() {
		this.halo.anchor.set(0.5);
		this.halo.blendMode = 'add';
		this.halo.tint = COLORS.violet;
		this.content.addChild(this.title, this.hint);
		for (let i = 0; i < 3; i++) {
			const root = new PIXI.Container();
			const glow = new PIXI.Sprite(fx.glow());
			glow.anchor.set(0.5);
			glow.blendMode = 'add';
			glow.tint = COLORS.cyan;
			glow.alpha = 0;
			const art = new PIXI.Sprite();
			art.anchor.set(0.5, 0.62);
			const label = makeText('', 44, { gold: true, glow: COLORS.amber });
			const sub = makeText('', 26, { weight: '800', glow: COLORS.magenta });
			label.visible = sub.visible = false;
			root.addChild(glow, art, label, sub);
			root.eventMode = 'static';
			root.cursor = 'pointer';
			const s: Shell = { root, art, glow, label, sub, ph: i * 2.1, hover: 0, open: false };
			root.on('pointerover', () => (s.hover = 1));
			root.on('pointerout', () => (s.hover = 0));
			root.on('pointertap', () => this.picked?.(i));
			this.shells.push(s);
			this.content.addChild(root);
		}
		this.root.addChild(this.veil, this.halo, this.content, this.burst.container);
		this.root.visible = false;
	}

	layout(w: number, h: number, cx: number, cy: number, k: number) {
		this.veil.clear().rect(0, 0, w, h).fill({ color: 0x03000c, alpha: 0.8 });
		this.cx = cx;
		this.cy = cy;
		this.k = k;
		this.halo.position.set(cx, cy);
		this.halo.scale.set((1300 * k) / 256, (800 * k) / 256);
		this.content.position.set(cx, cy);
		this.content.scale.set(k);
		this.title.position.set(0, -250);
		this.hint.position.set(0, -185);
		this.shells.forEach((s, i) => {
			s.root.position.set((i - 1) * 330, 40);
			s.root.hitArea = new PIXI.Rectangle(-150, -170, 300, 300);
			s.glow.scale.set(380 / 256, 300 / 256);
			s.glow.y = -20;
			s.label.y = 165;
			s.sub.y = 212;
		});
	}

	/** space bar / stop button while the shells wait: open the middle one */
	pickForPlayer() {
		this.picked?.(1);
	}

	/**
	 * Stage the pick for the catch the RGS drew (`spins` free spins). Resolves once every shell is open and the
	 * catch has been read. `auto`: the game picks (autoplay, replay, turbo keeps it short).
	 */
	async run(spins: number, o: { auto: boolean; turbo: boolean }) {
		const catchIdx = Math.max(0, FEAST_CATCHES.findIndex((c) => c[0] === spins));
		const others = FEAST_CATCHES.map((_, i) => i).filter((i) => i !== catchIdx);
		if (Math.random() < 0.5) others.reverse();
		const closed = hasArt('shell_closed') ? tex('shell_closed') : tex('sym_S');
		for (const s of this.shells) {
			s.art.texture = closed;
			s.art.scale.set(270 / Math.max(1, closed.width));
			s.art.alpha = 1;
			s.art.tint = 0xffffff;
			s.label.visible = s.sub.visible = false;
			s.glow.alpha = 0;
			s.open = false;
			s.hover = 0;
			s.root.eventMode = 'static';
			s.root.scale.set(0);
		}
		this.title.text = 'OPEN A SHELL';
		this.hint.text = 'One of them hides your catch';
		this.title.alpha = this.hint.alpha = 0;
		this.root.visible = true;
		this.root.alpha = 1;
		this.veil.alpha = 0;
		this.t = 0;
		this.off = anim.onFrame((dt) => this.tick(dt));
		// the clams rise from the sand one after the other
		anim.tween({ duration: 300 }, (t) => {
			this.veil.alpha = t;
			this.halo.alpha = 0.35 * t;
		});
		anim.tween({ duration: 420, ease: ease.outBack }, (t) => {
			this.title.alpha = this.hint.alpha = Math.min(1, t * 2);
			this.title.scale.set(0.6 + 0.4 * t);
		});
		await Promise.all(
			this.shells.map((s, i) =>
				sleep(i * 110).then(() => {
					this.sfx('sfx_scatter_land', { volume: 0.6, rate: 0.9 + i * 0.08 });
					return anim.tween({ duration: 520, ease: ease.outBackBig }, (t) => s.root.scale.set(t));
				}),
			),
		);
		// wait for the player (or pick for them)
		const choice = await new Promise<number>((res) => {
			let done = false;
			this.picked = (i) => {
				if (done) return;
				done = true;
				this.picked = null;
				res(i);
			};
			if (o.auto) sleep(o.turbo ? 350 : 900).then(() => this.picked?.(Math.floor(rand(0, 3))));
		});
		for (const s of this.shells) s.root.eventMode = 'none';
		const order = [choice, ...[0, 1, 2].filter((i) => i !== choice)];
		const shown = [catchIdx, ...others];
		anim.tween({ duration: 220 }, (t) => (this.hint.alpha = 1 - t));
		// the chosen shell: trembles, then bursts open on the catch
		await this.openShell(order[0], shown[0], true, o.turbo);
		this.title.text = 'YOUR CATCH';
		anim.tween({ duration: 380, ease: ease.outBack }, (t) => this.title.scale.set(0.8 + 0.2 * t));
		await sleep(o.turbo ? 250 : 650);
		// the others open quietly, dimmed
		await Promise.all([1, 2].map((j) => sleep((j - 1) * 160).then(() => this.openShell(order[j], shown[j], false, o.turbo))));
		await sleep(o.turbo ? 500 : 1500);
		await anim.tween({ duration: 300, ease: ease.inCubic }, (t) => (this.root.alpha = 1 - t));
		this.root.visible = false;
		this.off?.();
		this.off = null;
		this.burst.clear();
	}

	private async openShell(i: number, c: number, chosen: boolean, turbo: boolean) {
		const s = this.shells[i];
		const [spins, lure] = FEAST_CATCHES[c];
		if (chosen) {
			this.sfx('sfx_orb_charge', { volume: 0.8 });
			await anim.tween({ duration: turbo ? 260 : 520 }, (t) => {
				s.art.rotation = Math.sin(t * 40) * 0.06 * t;
				s.glow.alpha = 0.9 * t;
				s.root.scale.set(1 + 0.08 * t);
			});
			s.art.rotation = 0;
		}
		this.sfx(chosen ? 'sfx_maw_open' : 'sfx_orb_land', { volume: chosen ? 1 : 0.45, rate: chosen ? 1 : 1.2 });
		// squash shut, then spring open on the open clam (the scatter painting)
		await anim.tween({ duration: 110, ease: ease.inQuad }, (t) => s.art.scale.set((270 / Math.max(1, s.art.texture.width)) * (1 + 0.12 * t), (270 / Math.max(1, s.art.texture.width)) * (1 - 0.16 * t)));
		const open = tex('sym_S');
		s.art.texture = open;
		const base = 270 / Math.max(1, open.width);
		s.open = true;
		s.label.text = `${spins} SPINS`;
		s.sub.text = `LURE ×${lure}`;
		s.label.visible = s.sub.visible = true;
		s.label.alpha = s.sub.alpha = 0;
		const g = this.content.toGlobal(new PIXI.Point(s.root.x, s.root.y - 20));
		if (chosen) {
			this.burst.spawn({ texture: fx.spark(), x: g.x, y: g.y, count: 50, speed: [260, 820], drag: 0.12, gravity: 260, life: [700, 1300], size: [10 * this.k, 28 * this.k], tint: [COLORS.cyan, 0xffffff, COLORS.violet] });
			this.burst.spawn({ texture: fx.bubble(), x: g.x, y: g.y, count: 16, speed: [120, 380], drag: 0.1, gravity: -140, life: [900, 1600], size: [12 * this.k, 30 * this.k], alpha: 0.8, blend: 'normal' });
			this.sfx('sfx_scatter_win');
		}
		await anim.tween({ duration: chosen ? 520 : 380, ease: ease.outBackBig }, (t) => {
			s.art.scale.set(base * (1.12 - 0.12 * t) * (chosen ? 1.08 : 1), base * (0.84 + 0.16 * t) * (chosen ? 1.08 : 1));
			s.label.alpha = s.sub.alpha = Math.min(1, t * 1.6) * (chosen ? 1 : 0.6);
			s.label.scale.set(chosen ? 0.5 + 0.6 * t : 0.9);
			if (!chosen) s.art.alpha = 1 - 0.45 * t;
			s.glow.alpha = chosen ? 0.9 : 0;
		});
		if (!chosen) s.art.tint = 0x9a8fb8;
	}

	private tick(dt: number) {
		this.t += dt / 1000;
		this.burst.update(dt);
		this.halo.alpha = Math.max(0, this.halo.alpha);
		for (const s of this.shells) {
			if (s.root.scale.x < 0.01) continue;
			// shut clams breathe on the sand, staggered; the hovered one lifts and glows
			if (!s.open) {
				const b = Math.sin(this.t * 1.7 + s.ph);
				s.art.y = -6 * b - 14 * s.hover;
				s.art.rotation = Math.sin(this.t * 1.1 + s.ph) * 0.025;
				s.glow.alpha += ((0.25 + 0.25 * Math.max(0, b)) * (0.4 + s.hover) - s.glow.alpha) * Math.min(1, dt * 0.01);
			} else s.art.y += (0 - s.art.y) * Math.min(1, dt * 0.01);
		}
	}
}
