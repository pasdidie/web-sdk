import * as PIXI from 'pixi.js';

import { anim, ease, rand } from './anim';
import { ParticleSystem } from './particles';
import { COLORS } from './theme';
import { fx, tex, hasArt } from './textures';
import planesMeta from '../game/bgPlanes.json';

type Grid = { nx: number; ny: number; w: number[] };
type PlaneMeta = { box: [number, number, number, number]; sway?: Grid };
const PM = planesMeta as unknown as {
	size: [number, number];
	rays: [number, number, number, number];
	planes: Record<string, PlaneMeta>;
	anemones: [number, number, number][];
	twinkles: [number, number, number, string][];
};

/**
 * Living trench, all cut from the ONE painting (tools/assets/bg_planes.py, no video):
 * far plate (open water + canyon) < painted god rays that breathe < painted glints that pulse < the two rock
 * spires < the two coral walls (meshes: the corals sway from their roots, the anemones breathe, the rock stays).
 * Each plane drifts and follows the pointer at its own depth (parallax). Marine snow, vent bubbles and a
 * free-spins colour grade (magenta frenzy) on top.
 */
export class Background {
	readonly root = new PIXI.Container();
	private base = new PIXI.Graphics();
	private far = new PIXI.Sprite();
	private near = new PIXI.Sprite();
	private shafts: PIXI.Sprite[] = [];
	/** the painting in its own pixels (PM.size), cover-scaled; planes inside it */
	private paint = new PIXI.Container();
	private plate = new PIXI.Sprite();
	private rays = new PIXI.Sprite();
	private glints = new PIXI.Container();
	private glintList: { s: PIXI.Sprite; ph: number; sp: number; base: number }[] = [];
	private mid = new PIXI.Sprite();
	private walls: { mesh: PIXI.MeshPlane; base: Float32Array; meta: PlaneMeta; anem: [number, number, number, number][] }[] = [];
	private planesOn = false;
	private pointer = { x: 0, y: 0, tx: 0, ty: 0 };
	private tintLayer = new PIXI.Sprite(fx.softGlow());
	/** violet glow from above in free spins (with tintLayer: the frenzy colour grade) */
	private tintTop = new PIXI.Sprite(fx.softGlow());
	/** parallax drift clock: runs faster in free spins */
	private drift = 0;
	private gradeDirty = true;
	private snow = new ParticleSystem(180);
	private bubbles = new ParticleSystem(80);
	private glowFish: { s: PIXI.Container; vx: number; phase: number }[] = [];
	private vignette = new PIXI.Sprite(fx.vignette());
	private w = 1;
	private h = 1;
	private t = 0;
	private frenzy = 0;
	private frenzyTarget = 0;
	private vents: number[] = [0.12, 0.33, 0.7, 0.9];
	reduced = false;

	constructor() {
		this.far.anchor.set(0.5);
		this.near.anchor.set(0.5, 1);
		this.tintLayer.anchor.set(0.5);
		this.tintLayer.blendMode = 'add';
		this.tintLayer.tint = COLORS.magenta;
		this.tintLayer.alpha = 0;
		this.tintTop.anchor.set(0.5);
		this.tintTop.blendMode = 'add';
		this.tintTop.tint = COLORS.violet;
		this.tintTop.alpha = 0;
		this.root.addChild(this.base, this.far);
		for (let i = 0; i < 4; i++) {
			const s = new PIXI.Sprite(fx.beam());
			s.anchor.set(0.5, 0);
			s.blendMode = 'add';
			s.tint = i % 2 ? 0x4fd8ff : COLORS.cyan;
			s.alpha = 0.08;
			this.shafts.push(s);
			this.root.addChild(s);
		}
		this.rays.blendMode = 'add';
		this.glints.blendMode = 'add';
		this.root.addChildAt(this.paint, 2);
		this.root.addChild(this.snow.container, this.near, this.bubbles.container, this.tintLayer, this.tintTop, this.vignette);
		this.vignette.anchor.set(0.5);
		if (typeof window !== 'undefined')
			window.addEventListener('pointermove', (e) => {
				this.pointer.tx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
				this.pointer.ty = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
			});
	}

	/** build the depth planes once their art is loaded (falls back to the single still otherwise) */
	private buildPlanes() {
		if (this.planesOn || !['bg_plate', 'bg_mid', 'bg_nearL', 'bg_nearR', 'bg_rays', 'bg_glints'].every(hasArt)) return;
		this.planesOn = true;
		this.plate.texture = tex('bg_plate');
		this.rays.texture = tex('bg_rays');
		const [rx, ry, rw, rh] = PM.rays;
		this.rays.position.set(rx + rw / 2, ry);
		this.rays.anchor.set(0.5, 0);
		this.rays.width = rw;
		this.rays.height = rh;
		this.paint.addChild(this.plate, this.rays, this.glints, this.mid);
		// painted glints: additive patches of the glint layer (the glints alone on black), pulsing out of phase
		const src = tex('bg_glints');
		const kx = src.width / PM.size[0];
		for (const [x, y, r] of PM.twinkles) {
			const fr = new PIXI.Rectangle(src.frame.x + (x - r) * kx, src.frame.y + (y - r) * kx, 2 * r * kx, 2 * r * kx);
			const s = new PIXI.Sprite(new PIXI.Texture({ source: src.source, frame: fr }));
			s.anchor.set(0.5);
			s.position.set(x, y);
			s.width = s.height = 2 * r;
			this.glints.addChild(s);
			this.glintList.push({ s, ph: rand(0, 6.28), sp: rand(0.6, 1.8), base: rand(0.2, 0.5) });
		}
		const m = PM.planes.bg_mid;
		this.mid.texture = tex('bg_mid');
		this.mid.position.set(m.box[0], m.box[1]);
		this.mid.width = m.box[2];
		this.mid.height = m.box[3];
		for (const key of ['bg_nearL', 'bg_nearR']) {
			const meta = PM.planes[key];
			const g = meta.sway!;
			const t = tex(key);
			const mesh = new PIXI.MeshPlane({ texture: t, verticesX: g.nx, verticesY: g.ny });
			mesh.position.set(meta.box[0], meta.box[1]);
			mesh.scale.set(meta.box[2] / t.width, meta.box[3] / t.height);
			const buf = mesh.geometry.getAttribute('aPosition').buffer;
			const anem = PM.anemones
				.filter(([x, y]) => x >= meta.box[0] && x < meta.box[0] + meta.box[2] && y >= meta.box[1] && y < meta.box[1] + meta.box[3])
				.map(([x, y, r]) => [x - meta.box[0], y - meta.box[1], r, rand(0, 6.28)] as [number, number, number, number]);
			this.walls.push({ mesh, base: new Float32Array(buf.data as Float32Array), meta, anem });
			this.paint.addChild(mesh);
		}
		this.far.visible = false;
		for (const sh of this.shafts) sh.visible = false;
	}

	/** corals sway from their roots (weight grid from the painting), anemones breathe; rock stays put */
	private swayWalls(sec: number) {
		const amp = this.reduced ? 0.3 : 1;
		for (const w of this.walls) {
			const buf = w.mesh.geometry.getAttribute('aPosition').buffer;
			const d = buf.data as Float32Array;
			const b = w.base;
			const g = w.meta.sway!;
			const kx = w.meta.box[2] / (w.mesh.texture.width || 1);
			const ky = w.meta.box[3] / (w.mesh.texture.height || 1);
			const cur = 1 + this.frenzy * 0.8;
			for (let i = 0, v = 0; i < b.length; i += 2, v++) {
				const x = b[i] * kx;
				const y = b[i + 1] * ky;
				const wt = g.w[v] ?? 0;
				let dx = 0;
				let dy = 0;
				if (wt > 0.02) {
					// a slow current crossing the wall + a quicker flutter, phase running up the fronds
					dx = (Math.sin(sec * 0.8 * cur + y * 0.006 + x * 0.002) * 9 + Math.sin(sec * 2.3 * cur + y * 0.03) * 2.5) * wt * amp;
					dy = Math.sin(sec * 1.1 * cur + x * 0.01) * 3 * wt * amp;
				}
				for (const [ax, ay, r, ph] of w.anem) {
					const ex = x - ax;
					const ey = y - ay;
					const dist = Math.hypot(ex, ey);
					if (dist < r * 1.3) {
						const f = 1 - dist / (r * 1.3);
						const k = Math.sin(sec * 1.6 + ph) * 0.09 * f * f * amp;
						dx += ex * k;
						dy += ey * k;
					}
				}
				d[i] = b[i] + dx / kx;
				d[i + 1] = b[i + 1] + dy / ky;
			}
			buf.update();
		}
	}

	/** The Veo loop is gone (backgrounds come from the painting only): kept as no-ops for old callers. */
	startVideo(_url: string) {}
	upgradeVideo(_url: string) {}

	refreshArt() {
		this.far.texture = hasArt('bg_far') ? tex('bg_far') : PIXI.Texture.EMPTY;
		this.buildPlanes();
		this.near.texture = hasArt('bg_near') ? tex('bg_near') : PIXI.Texture.EMPTY;
		this.resize(this.w, this.h, true);
	}

	resize(w: number, h: number, force = false) {
		if (!force && w === this.w && h === this.h) return;
		this.w = w;
		this.h = h;
		this.base.clear();
		const g = new PIXI.FillGradient(0, 0, 0, 1);
		g.addColorStop(0, 0x07203a);
		g.addColorStop(0.55, 0x041022);
		g.addColorStop(1, 0x01040c);
		this.base.rect(0, 0, w, h).fill(g);
		const cover = (s: PIXI.Sprite, extra = 1.06) => {
			if (s.texture === PIXI.Texture.EMPTY) return;
			const k = Math.max(w / s.texture.width, h / s.texture.height) * extra;
			s.scale.set(k);
		};
		cover(this.far, 1.08);
		this.far.position.set(w / 2, h / 2);
		// the painting: cover with a margin so the planes can slide without showing an edge
		const pk = Math.max(w / PM.size[0], h / PM.size[1]) * 1.06;
		this.paint.scale.set(pk);
		this.paint.pivot.set(PM.size[0] / 2, PM.size[1] / 2);
		this.paint.position.set(w / 2, h / 2);
		if (this.near.texture !== PIXI.Texture.EMPTY) {
			const k = Math.max(w / this.near.texture.width, (h * 0.55) / this.near.texture.height) * 1.04;
			this.near.scale.set(k);
		}
		this.near.position.set(w / 2, h + 4);
		this.shafts.forEach((s, i) => {
			s.x = w * (0.18 + i * 0.22);
			s.y = -h * 0.05;
			s.height = h * 1.15;
			s.width = w * 0.09 * (1 + (i % 2) * 0.6);
			s.rotation = -0.18 + i * 0.09;
		});
		this.tintLayer.position.set(w / 2, h * 0.7);
		this.tintLayer.width = w * 1.6;
		this.tintLayer.height = h * 1.3;
		this.tintTop.position.set(w / 2, -h * 0.05);
		this.tintTop.width = w * 1.4;
		this.tintTop.height = h * 0.9;
		this.vignette.position.set(w / 2, h / 2);
		this.vignette.width = w * 1.15;
		this.vignette.height = h * 1.15;
		this.snow.clear();
		for (let i = 0; i < 70; i++) this.spawnSnow(true);
	}

	/** instant: swap the grade at once (used under the dive transition) instead of drifting over ~1 s */
	setFrenzy(on: boolean, instant = false) {
		this.frenzyTarget = on ? 1 : 0;
		if (instant) {
			this.frenzy = this.frenzyTarget;
			this.gradeDirty = true;
		}
	}

	/** 0 = abyss, 1 = full frenzy grade (animated); the scene tints the frame and tiles from it */
	get frenzyLevel() {
		return this.frenzy;
	}

	/** One-off: vents erupt (free spins trigger, big win). */
	erupt(strength = 1) {
		for (const v of this.vents) {
			this.bubbles.spawn({
				texture: fx.bubble(),
				x: this.w * v,
				y: this.h * 0.98,
				spreadX: 30,
				count: Math.round(10 * strength),
				angle: -Math.PI / 2,
				cone: 0.5,
				speed: [140, 320],
				life: [1800, 3200],
				size: [8, 26],
				endSizeRatio: 1.1,
				alpha: 0.6,
				blend: 'normal',
			});
		}
	}

	private spawnSnow(anywhere = false) {
		this.snow.spawn({
			texture: fx.spark(),
			x: rand(0, this.w),
			y: anywhere ? rand(0, this.h) : -10,
			count: 1,
			angle: Math.PI / 2,
			cone: 0.6,
			speed: this.frenzy > 0.5 ? [20, 60] : [8, 26],
			life: [9000, 16000],
			size: [2, 5],
			endSizeRatio: 0.7,
			tint: this.frenzy > 0.5 ? [0xff9be8, 0xc79bff, 0xffffff] : [0xbfe9ff, 0x9ffcf0, 0xffffff],
			alpha: 0.55 + this.frenzy * 0.2,
			fadeIn: 0.15,
		});
	}

	private spawnFish() {
		const c = new PIXI.Container();
		const n = 1 + Math.floor(rand(0, 4));
		for (let i = 0; i < n; i++) {
			const d = new PIXI.Sprite(fx.spark());
			d.anchor.set(0.5);
			d.blendMode = 'add';
			d.tint = this.frenzy > 0.5 ? (Math.random() < 0.5 ? COLORS.magenta : 0xc79bff) : Math.random() < 0.5 ? COLORS.cyan : 0x7ab8ff;
			d.scale.set(rand(0.12, 0.22));
			d.x = i * rand(10, 18);
			d.y = rand(-8, 8);
			c.addChild(d);
		}
		const dir = Math.random() < 0.5 ? 1 : -1;
		c.x = dir > 0 ? -60 : this.w + 60;
		c.y = rand(this.h * 0.12, this.h * 0.6);
		c.alpha = 0.7;
		this.root.addChildAt(c, this.root.getChildIndex(this.near));
		this.glowFish.push({ s: c, vx: dir * rand(25, 55), phase: rand(0, 6) });
	}

	update(dt: number) {
		this.t += dt;
		const s = this.t / 1000;
		const prevF = this.frenzy;
		this.frenzy += (this.frenzyTarget - this.frenzy) * Math.min(1, dt * 0.002);
		if (Math.abs(this.frenzy - this.frenzyTarget) < 0.002) this.frenzy = this.frenzyTarget;
		const f = this.frenzy;
		// frenzy drift: the water moves ~2.5x faster
		this.drift += (dt / 1000) * (1 + 1.5 * f);
		const d = this.drift;
		if (this.planesOn) {
			const P = this.pointer;
			P.x += (P.tx - P.x) * Math.min(1, dt * 0.003);
			P.y += (P.ty - P.y) * Math.min(1, dt * 0.003);
			const m = this.reduced ? 0 : 1;
			// depth parallax in painting px: the plate barely moves, the spires more, the coral walls most
			const ox = (Math.sin(d * 0.07) * 10 - P.x * 14) * m;
			const oy = (Math.sin(d * 0.05) * 6 - P.y * 8) * m;
			this.plate.position.set(ox * 0.25, oy * 0.25);
			this.rays.x = PM.rays[0] + PM.rays[2] / 2 + ox * 0.3;
			this.glints.position.set(ox * 0.3, oy * 0.3);
			this.mid.position.set(PM.planes.bg_mid.box[0] + ox * 0.6, PM.planes.bg_mid.box[1] + oy * 0.6);
			for (const wl of this.walls) wl.mesh.position.set(wl.meta.box[0] + ox * 1.5, wl.meta.box[1] + oy * 1.2);
			// god rays breathe and lean slowly with the surface
			this.rays.alpha = (0.35 + 0.3 * Math.sin(s * 0.45) + 0.12 * Math.sin(s * 1.3 + 1)) * (1 + f * 0.4);
			this.rays.skew.x = Math.sin(s * 0.21) * 0.06 * m;
			for (const g of this.glintList) g.s.alpha = Math.max(0, g.base + 0.6 * Math.sin(s * g.sp + g.ph)) * (1 + f * 0.5);
			this.swayWalls(s);
		}
		if (!this.reduced) {
			this.far.x = this.w / 2 + Math.sin(d * 0.07) * this.w * 0.012;
			this.far.y = this.h / 2 + Math.sin(d * 0.05) * this.h * 0.008;
			this.near.x = this.w / 2 + Math.sin(d * 0.09 + 1) * this.w * 0.02;
		}
		if (f !== prevF || this.gradeDirty) {
			this.gradeDirty = false;
			// colour grade by tint only (no filters): painted layers go magenta-violet
			this.far.tint = lerpColor(0xffffff, 0xd78cff, f);
			this.plate.tint = this.mid.tint = lerpColor(0xffffff, 0xd78cff, f);
			for (const wl of this.walls) wl.mesh.tint = lerpColor(0xffffff, 0xc98cff, f);
			this.rays.tint = lerpColor(0xffffff, 0xff8fe6, f);
			this.near.tint = lerpColor(0xffffff, 0xc070ff, f);
			this.base.tint = lerpColor(0xffffff, 0xd070ff, f);
		}
		this.shafts.forEach((sh, i) => {
			sh.alpha = (0.05 + 0.05 * Math.sin(s * (0.3 + i * 0.07) + i * 2)) * (1 + this.frenzy * 0.6);
			sh.tint = this.frenzy > 0.5 ? (i % 2 ? COLORS.magenta : COLORS.violet) : i % 2 ? 0x4fd8ff : COLORS.cyan;
		});
		this.tintLayer.alpha = f * (0.3 + 0.08 * Math.sin(s * 1.3));
		this.tintTop.alpha = f * (0.22 + 0.06 * Math.sin(s * 0.9 + 1));
		if (Math.random() < dt * 0.006 * (1 + 2 * f)) this.spawnSnow();
		if (Math.random() < dt * (0.0025 + this.frenzy * 0.006)) {
			const v = this.vents[Math.floor(Math.random() * this.vents.length)];
			this.bubbles.spawn({
				texture: fx.bubble(),
				x: this.w * v + rand(-20, 20),
				y: this.h * 0.98,
				count: 1,
				angle: -Math.PI / 2,
				cone: 0.25,
				speed: [50, 120],
				life: [4000, 7000],
				size: [6, 16],
				endSizeRatio: 1.2,
				alpha: 0.45,
				blend: 'normal',
			});
		}
		// (the old spark-cluster 'glow fish' were sprites over the art: the painted glints replace them)
		if (!this.planesOn && !this.reduced && this.glowFish.length < 3 && Math.random() < dt * 0.00012) this.spawnFish();
		for (let i = this.glowFish.length - 1; i >= 0; i--) {
			const f = this.glowFish[i];
			f.phase += dt * 0.003;
			f.s.x += (f.vx * dt) / 1000;
			f.s.y += Math.sin(f.phase) * 0.15;
			f.s.children.forEach((c, k) => (c.alpha = 0.5 + 0.5 * Math.sin(f.phase * 2 + k)));
			if (f.s.x < -100 || f.s.x > this.w + 100) {
				f.s.destroy({ children: true });
				this.glowFish.splice(i, 1);
			}
		}
		this.snow.update(dt);
		this.bubbles.update(dt);
	}

	/** quick full-screen colour flash (feature trigger, max win) */
	flash(color = 0xffffff, ms = 500) {
		const f = new PIXI.Graphics().rect(0, 0, this.w, this.h).fill(color);
		f.blendMode = 'add';
		this.root.addChild(f);
		anim.tween({ duration: ms, ease: ease.outCubic }, (t) => (f.alpha = 0.8 * (1 - t))).then(() => f.destroy());
	}
}

const lerpColor = (a: number, b: number, t: number) => {
	const ch = (sh: number) => Math.round(((a >> sh) & 255) + (((b >> sh) & 255) - ((a >> sh) & 255)) * t);
	return (ch(16) << 16) | (ch(8) << 8) | ch(0);
};
