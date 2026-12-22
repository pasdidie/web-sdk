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
	/** Lure Bait on: a violet aura through the whole trench (grade + edge glow + violet motes), 0..1 */
	private bait = 0;
	private baitTarget = 0;
	private aura = new PIXI.Sprite(fx.aura());
	private auraLow = new PIXI.Sprite(fx.softGlow());
	private vents: number[] = [0.12, 0.33, 0.7, 0.9];
	reduced = false;
	// ---- interaction (rework pass 8): the painting answers the game and the player ----
	/** water shock rings in painting px (wins, landings, taps): corals bend away, glints flare as a ring passes */
	private rings: { x: number; y: number; t: number; amp: number; speed: number }[] = [];
	/** a current pushing every frond at once (spin start, Maw's dart), spring back to rest */
	private gust = { x: 0, v: 0 };
	/** pointer in painting px (null = gone for a while) */
	private touch: { x: number; y: number; seen: number } | null = null;
	/** Maw's lure light in painting px and its strength: nearby glints and anemones answer it */
	private light = { x: 0, y: 0, k: 0 };
	/** 0..1 scatter tension: rays and glints hold their breath, drift slows */
	private tension = 0;
	private tensionTarget = 0;
	/** win glow 0..1 decaying: rays and glints swell with the money */
	private glow = 0;
	/** anemone contraction per anemone (0 open .. 1 shut), spring driven */
	private anemShut = new Map<number[], { v: number; x: number }>();
	/** called when the player taps the open water (not the machine) */
	onTap: ((global: PIXI.Point) => void) | null = null;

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
		for (const a of [this.aura, this.auraLow]) {
			a.anchor.set(0.5);
			a.blendMode = 'add';
			a.tint = COLORS.violet;
			a.alpha = 0;
		}
		// Maw sits IN the water: a soft occlusion patch behind him, the glow of his skin and of his lure on the scene
		// (juries 3 and 4: "pasted on the background, no shadow, no light from him on the rocks")
		for (const [sp, tint, blend] of [[this.bodyShade, 0x01060c, 'normal'], [this.bodyGlow, 0x3fd9f5, 'add'], [this.lurePool, 0xff5cc4, 'add']] as const) {
			sp.texture = fx.softGlow();
			sp.anchor.set(0.5);
			sp.tint = tint;
			sp.blendMode = blend;
			sp.alpha = 0;
		}
		this.root.addChild(this.snow.container, this.bodyShade, this.bodyGlow, this.lurePool, this.near, this.bubbles.container, this.tintLayer, this.tintTop, this.vignette, this.auraLow, this.aura);
		this.vignette.anchor.set(0.5);
		// taps on the open water (anything above it that is interactive takes its own taps first)
		this.root.eventMode = 'static';
		this.root.on('pointertap', (e: PIXI.FederatedPointerEvent) => {
			const g = e.global.clone();
			this.ripple(g, 0.8);
			this.bubbles.spawn({ texture: fx.bubble(), x: g.x, y: g.y, spreadX: 10, spreadY: 10, count: this.reduced ? 3 : 9, angle: -Math.PI / 2, cone: 1.2, speed: [40, 160], gravity: -140, drag: 0.2, life: [900, 1600], size: [6, 20], endSizeRatio: 1.2, alpha: 0.7, blend: 'normal' });
			this.onTap?.(g);
		});
		this.root.on('globalpointermove', (e: PIXI.FederatedPointerEvent) => {
			const q = this.paint.toLocal(e.global);
			this.touch = { x: q.x, y: q.y, seen: this.t };
		});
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
		const T = this.touch && this.t - this.touch.seen < 1800 ? this.touch : null;
		const touchK = T ? Math.max(0, 1 - (this.t - T.seen) / 1800) : 0;
		for (const w of this.walls) {
			const buf = w.mesh.geometry.getAttribute('aPosition').buffer;
			const d = buf.data as Float32Array;
			const b = w.base;
			const g = w.meta.sway!;
			const kx = w.meta.box[2] / (w.mesh.texture.width || 1);
			const ky = w.meta.box[3] / (w.mesh.texture.height || 1);
			const cur = (1 + this.frenzy * 0.8) * (1 - this.tension * 0.5);
			const mx = w.mesh.position.x;
			const my = w.mesh.position.y;
			// anemones: shut when touched, by a passing ring; open wide toward the lure light
			for (const an of w.anem) {
				let st = this.anemShut.get(an);
				if (!st) this.anemShut.set(an, (st = { v: 0, x: 0 }));
				const [ax, ay, r] = an;
				let want = 0;
				if (T) {
					const dd = Math.hypot(T.x - (ax + mx), T.y - (ay + my));
					if (dd < r * 2.2) want = Math.max(want, (1 - dd / (r * 2.2)) * 1.4 * touchK);
				}
				for (const R of this.rings) {
					const dd = Math.hypot(R.x - (ax + mx), R.y - (ay + my));
					const band = Math.exp(-(((dd - R.t * R.speed) / 90) ** 2));
					want = Math.max(want, band * Math.min(1, R.amp) * Math.max(0, 1 - R.t / 1.6));
				}
				if (this.light.k > 0) {
					const dl = Math.hypot(this.light.x - (ax + mx), this.light.y - (ay + my));
					want -= Math.max(0, 1 - dl / 700) * 0.5 * this.light.k;
				}
				// shut fast, reopen slowly (a real anemone)
				const k = want > st.x ? 0.35 : 0.04;
				st.x += (Math.max(-0.6, Math.min(1, want)) - st.x) * k;
			}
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
					// the whole wall leans with the current, tips first
					dx += this.gust.x * wt * (0.6 + 0.4 * Math.sin(y * 0.01 + sec * 3));
					const px = x + mx;
					const py = y + my;
					// shock rings push the fronds outward as they pass
					for (const R of this.rings) {
						const ex = px - R.x;
						const ey = py - R.y;
						const dist = Math.hypot(ex, ey) || 1;
						const band = Math.exp(-(((dist - R.t * R.speed) / 120) ** 2));
						if (band < 0.01) continue;
						const a = band * R.amp * 26 * Math.max(0, 1 - R.t / 1.8) * wt;
						dx += (ex / dist) * a;
						dy += (ey / dist) * a * 0.6;
					}
					// a finger in the water parts the corals
					if (T) {
						const ex = px - T.x;
						const ey = py - T.y;
						const dist = Math.hypot(ex, ey) || 1;
						if (dist < 220) {
							const a = (1 - dist / 220) ** 2 * 34 * wt * touchK * amp;
							dx += (ex / dist) * a;
							dy += (ey / dist) * a * 0.5;
						}
					}
				}
				for (const an of w.anem) {
					const [ax, ay, r, ph] = an;
					const ex = x - ax;
					const ey = y - ay;
					const dist = Math.hypot(ex, ey);
					if (dist < r * 1.3) {
						const f = 1 - dist / (r * 1.3);
						const shut = this.anemShut.get(an)?.x ?? 0;
						const k = (Math.sin(sec * 1.6 + ph) * 0.09 * (1 - Math.max(0, shut)) - 0.32 * shut) * f * f * amp;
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

	/** a ring of moving water from a screen point (global px); strength ~0.5 tap .. 3 max win */
	ripple(global: PIXI.PointData, strength = 1) {
		if (!this.planesOn) return;
		const q = this.paint.toLocal(global);
		if (this.rings.length > 8) this.rings.shift();
		this.rings.push({ x: q.x, y: q.y, t: 0, amp: strength * (this.reduced ? 0.35 : 1), speed: 900 + 300 * strength });
	}
	/** a current through the trench: dir -1 toward the left, +1 right */
	current(dir: number, strength = 1) {
		this.gust.v += dir * 140 * strength * (this.reduced ? 0.3 : 1);
	}
	/** Maw's lure (global px), strength 0..~2; call every frame */
	private bodyShade = new PIXI.Sprite();
	private bodyGlow = new PIXI.Sprite();
	private lurePool = new PIXI.Sprite();
	/** where Maw's body and lure are (global), his height on screen, and how lit his lure is */
	setBody(body: PIXI.PointData | null, lure: PIXI.PointData | null, h = 300, k = 1) {
		const on = body && lure ? 1 : 0;
		for (const sp of [this.bodyShade, this.bodyGlow, this.lurePool]) sp.visible = !!on || sp.alpha > 0.01;
		const f = 0.12;
		if (!body || !lure) {
			for (const sp of [this.bodyShade, this.bodyGlow, this.lurePool]) sp.alpha += (0 - sp.alpha) * f;
			return;
		}
		const b = this.root.toLocal(body);
		const l = this.root.toLocal(lure);
		const sc = h / (this.root.scale.x || 1);
		this.bodyShade.position.set(b.x + sc * 0.06, b.y + sc * 0.16);
		this.bodyShade.width = sc * 2.5;
		this.bodyShade.height = sc * 1.5;
		this.bodyShade.alpha += (0.62 - this.bodyShade.alpha) * f;
		this.bodyGlow.position.set(b.x, b.y - sc * 0.05);
		this.bodyGlow.width = sc * 2.9;
		this.bodyGlow.height = sc * 2.0;
		this.bodyGlow.alpha += (0.16 - this.bodyGlow.alpha) * f;
		this.lurePool.position.set(l.x, l.y);
		this.lurePool.width = this.lurePool.height = sc * (1.1 + 0.35 * k);
		this.lurePool.alpha += (0.2 + 0.14 * k - this.lurePool.alpha) * f;
	}
	setLight(global: PIXI.PointData | null, k = 1) {
		if (!global || !this.planesOn) {
			this.light.k = 0;
			return;
		}
		const q = this.paint.toLocal(global);
		this.light.x = q.x;
		this.light.y = q.y;
		this.light.k = k;
	}
	setTension(v: number) {
		this.tensionTarget = Math.max(0, Math.min(1, v));
	}
	/** a win warms the water: rays and glints swell, decays over ~2 s */
	winGlow(v: number) {
		this.glow = Math.max(this.glow, Math.min(1.5, v));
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
		this.aura.position.set(w / 2, h / 2);
		this.aura.width = w * 1.25;
		this.aura.height = h * 1.3;
		this.auraLow.position.set(w / 2, h * 0.95);
		this.auraLow.width = w * 1.7;
		this.auraLow.height = h * 0.95;
		this.root.hitArea = new PIXI.Rectangle(0, 0, w, h);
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

	/** Lure Bait: the trench takes a violet aura while the mode is on (it yields to the frenzy grade in free spins) */
	setBait(on: boolean) {
		this.baitTarget = on ? 1 : 0;
	}
	get baitLevel() {
		return this.bait * (1 - this.frenzy);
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
			tint: this.frenzy > 0.5 ? [0xff9be8, 0xc79bff, 0xffffff] : this.bait > 0.5 ? [0xb98cff, 0xd9b8ff, 0x9b5cff] : [0xbfe9ff, 0x9ffcf0, 0xffffff],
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
		const sec = dt / 1000;
		const prevB = this.bait;
		this.bait += (this.baitTarget - this.bait) * Math.min(1, dt * 0.0035);
		if (Math.abs(this.bait - this.baitTarget) < 0.002) this.bait = this.baitTarget;
		if (this.bait !== prevB) this.gradeDirty = true;
		/** the aura that shows: it gives way to the frenzy grade */
		const b = this.bait * (1 - f);
		for (let i = this.rings.length - 1; i >= 0; i--) if ((this.rings[i].t += sec) > 2) this.rings.splice(i, 1);
		// the current springs back to rest (underdamped: the fronds overshoot once)
		this.gust.v += (-this.gust.x * 18 - this.gust.v * 3.2) * sec;
		this.gust.x += this.gust.v * sec;
		this.tension += (this.tensionTarget - this.tension) * Math.min(1, dt * 0.004);
		this.glow = Math.max(0, this.glow - sec * 0.6);
		// frenzy drift: the water moves ~2.5x faster (and almost stops while a tease holds its breath)
		this.drift += (dt / 1000) * (1 + 1.5 * f) * (1 - this.tension * 0.7);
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
			this.rays.alpha = (0.35 + 0.3 * Math.sin(s * 0.45) + 0.12 * Math.sin(s * 1.3 + 1)) * (1 + f * 0.4 + b * 0.45) * (1 - this.tension * 0.6) + this.glow * 0.35;
			this.rays.skew.x = Math.sin(s * 0.21) * 0.06 * m + this.gust.x * 0.0012;
			const gx = this.glints.x;
			const gy = this.glints.y;
			const L = this.light;
			for (const g of this.glintList) {
				let a = Math.max(0, g.base + 0.6 * Math.sin(s * g.sp + g.ph)) * (1 + f * 0.5 + b * 0.7) * (1 - this.tension * 0.65);
				const px = g.s.x + gx;
				const py = g.s.y + gy;
				// the lure lights what is near it
				if (L.k > 0) a += Math.max(0, 1 - Math.hypot(px - L.x, py - L.y) / 520) ** 2 * 0.9 * L.k;
				// a passing shock ring flares each glint once
				for (const R of this.rings) a += Math.exp(-(((Math.hypot(px - R.x, py - R.y) - R.t * R.speed) / 110) ** 2)) * R.amp * 0.8 * Math.max(0, 1 - R.t / 1.8);
				g.s.alpha = Math.min(1.6, a + this.glow * 0.4);
			}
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
			// Lure Bait first (cool violet), the frenzy grade over it
			const grade = (baitCol: number, frenzyCol: number) => lerpColor(lerpColor(0xffffff, baitCol, this.bait), frenzyCol, f);
			this.far.tint = grade(0xb9a0ff, 0xd78cff);
			this.plate.tint = this.mid.tint = grade(0xb9a0ff, 0xd78cff);
			for (const wl of this.walls) wl.mesh.tint = grade(0xc4a4ff, 0xc98cff);
			this.rays.tint = grade(0xb47cff, 0xff8fe6);
			this.glints.tint = grade(0xcf9cff, 0xffffff);
			this.near.tint = grade(0xa884ff, 0xc070ff);
			this.base.tint = grade(0x9c78ff, 0xd070ff);
		}
		this.shafts.forEach((sh, i) => {
			sh.alpha = (0.05 + 0.05 * Math.sin(s * (0.3 + i * 0.07) + i * 2)) * (1 + this.frenzy * 0.6);
			sh.tint = this.frenzy > 0.5 ? (i % 2 ? COLORS.magenta : COLORS.violet) : i % 2 ? 0x4fd8ff : COLORS.cyan;
		});
		this.tintLayer.alpha = f * (0.3 + 0.08 * Math.sin(s * 1.3));
		this.tintTop.alpha = f * (0.22 + 0.06 * Math.sin(s * 0.9 + 1));
		// the aura breathes at the edges of the trench and rises from the sea bed
		this.aura.alpha = b * (0.15 + 0.06 * Math.sin(s * 1.05)) * (this.reduced ? 0.7 : 1);
		this.auraLow.alpha = b * (0.2 + 0.07 * Math.sin(s * 0.8 + 2));
		if (Math.random() < dt * 0.006 * (1 + 2 * f + 1.5 * b)) this.spawnSnow();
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
