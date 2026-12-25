<script lang="ts">
	/**
	 * Board-space decoration layer: spark bursts on reel stops and winning
	 * symbols, the azure "molten line" drawn through each winning payline,
	 * shockwave rings on scatter landings, and the shared screen shake.
	 * Mounted inside a BoardContainer so every coordinate matches ReelSymbol
	 * (getSymbolX(reel), reelSymbol.symbolY()). Driven only by `fx` events --
	 * never awaited by the book-event flow.
	 */
	import * as PIXI from 'pixi.js';
	import { onDestroy, onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';
	import { stateBet } from 'state-shared';

	import { fx, type FxEvent, type FxPoint } from '../game/fx';
	import { stateFx } from '../game/stateFx.svelte';
	import { ParticleSystem, getFxTexture } from '../game/particles';
	import { SYMBOL_SIZE, BOARD_DIMENSIONS } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';

	const app = getContextApp();
	const parent = getContextParent();

	const AZURE = 0x3fb6ff;
	const AZURE_LIGHT = 0xa8e4ff;
	const EMBER = 0xff9a3c;
	const GOLD = 0xffd36b;

	const root = new PIXI.Container();
	root.zIndex = 50;
	const ringLayer = new PIXI.Container();
	const particles = new ParticleSystem(150);
	root.addChild(ringLayer, particles.container);
	parent.addToParent(root);

	const tex = (key: string) => getFxTexture(app.stateApp.loadedAssets, key);
	const reelBottom = SYMBOL_SIZE * BOARD_DIMENSIONS.y;

	// ---- win lines: a run of molten metal --------------------------------
	// The line is painted forge fire (fx_molten from the FX sheet when loaded,
	// else the Gemini fx_flame) stamped along the payline, laid along its
	// tangent: a white-hot head runs from the board's left edge through every
	// winning cell, the band behind it cools from straw to ember to dull red,
	// and each cell flares when the head reaches it. No vector strokes.
	type Stamp = { sprite: PIXI.Sprite; d: number; seed: number };
	type ActiveLine = {
		pts: FxPoint[];
		cum: number[];
		total: number;
		nodeAt: number[];
		lit: boolean[];
		stamps: Stamp[];
		age: number;
		durationMs: number;
	};
	let lines: ActiveLine[] = [];
	const lineLayer = new PIXI.Container();
	root.addChildAt(lineLayer, 0);
	const STEP = SYMBOL_SIZE * 0.16;
	const RUN_MS = 520;
	const SHOW_BAND = false;
	const bandTex = () => tex('fx_flame');
	// the running head: the painted molten streak (fx_molten, head on its left), laid along the line
	const headSprite = new PIXI.Sprite();
	headSprite.anchor.set(0.22, 0.5);
	headSprite.blendMode = 'add';
	headSprite.visible = false;
	lineLayer.addChild(headSprite);
	const lerpColor = (a: number, b: number, k: number) => {
		const ch = (s: number) => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k);
		return (ch(16) << 16) | (ch(8) << 8) | ch(0);
	};
	const HEAT = [0xfff4d0, 0xffc45a, EMBER, 0xb8380c];
	const heatColor = (h: number) => {
		const x = Math.max(0, Math.min(1, h)) * (HEAT.length - 1);
		const i = Math.min(HEAT.length - 2, Math.floor(x));
		return lerpColor(HEAT[i], HEAT[i + 1], x - i);
	};
	const pointAt = (l: ActiveLine, d: number) => {
		let i = 1;
		while (i < l.cum.length - 1 && l.cum[i] < d) i++;
		const a = l.pts[i - 1];
		const b = l.pts[i];
		const seg = l.cum[i] - l.cum[i - 1] || 1;
		const k = Math.max(0, Math.min(1, (d - l.cum[i - 1]) / seg));
		return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: Math.atan2(b.y - a.y, b.x - a.x) };
	};
	const addLine = (points: FxPoint[], durationMs: number) => {
		const nodes = [...points].sort((a, b) => a.x - b.x);
		const pts = [{ x: nodes[0].x - SYMBOL_SIZE * 0.5, y: nodes[0].y }, ...nodes, { x: nodes[nodes.length - 1].x + SYMBOL_SIZE * 0.5, y: nodes[nodes.length - 1].y }];
		const cum = [0];
		for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
		const total = cum[cum.length - 1];
		const t = bandTex();
		const stamps: Stamp[] = [];
		// the stamped light band along the line was rejected (2026-12-25): only the running
		// ember comet links the cells, each cell then forges its own frame
		for (let d = 0; d <= (SHOW_BAND ? total : -1); d += STEP) {
			const sprite = new PIXI.Sprite(t);
			sprite.anchor.set(0.5);
			sprite.blendMode = 'add';
			sprite.alpha = 0;
			lineLayer.addChild(sprite);
			stamps.push({ sprite, d, seed: Math.random() * 1000 });
		}
		lines.push({ pts, cum, total, nodeAt: cum.slice(1, -1), lit: nodes.map(() => false), stamps, age: 0, durationMs });
	};
	const drawLines = () => {
		for (const l of lines) {
			const run = Math.min(1, l.age / RUN_MS);
			const eased = 1 - (1 - run) ** 2;
			const head = eased * l.total;
			const fadeStart = l.durationMs - 260;
			const fade = l.age > fadeStart ? Math.max(0, 1 - (l.age - fadeStart) / 260) : 1;
			const cool = Math.min(1, l.age / l.durationMs);
			const t = l.stamps[0]?.sprite.texture;
			const tw = t?.width || 1;
			const th = t?.height || 1;
			for (const s of l.stamps) {
				if (s.d > head) {
					s.sprite.alpha = 0;
					continue;
				}
				const p = pointAt(l, s.d);
				const behind = (head - s.d) / SYMBOL_SIZE; // cells behind the head
				const flick = 0.82 + 0.18 * Math.sin(l.age / 55 + s.seed);
				// the flame is painted upright: lay it along the line
				s.sprite.position.set(p.x, p.y);
				s.sprite.rotation = p.r + Math.PI / 2;
				const thick = SYMBOL_SIZE * (0.3 + 0.12 * Math.max(0, 1 - behind)) * flick;
				s.sprite.scale.set(thick / tw, (STEP * 2.6) / th);
				s.sprite.tint = heatColor(Math.min(1, behind * 0.35 + cool * 0.55));
				s.sprite.alpha = fade * (0.55 + 0.35 * flick);
			}
			if (run < 1 && fade > 0) {
				const hp = pointAt(l, head);
				const mt = (app.stateApp.loadedAssets as Record<string, unknown> | undefined)?.['fx_molten'] as PIXI.Texture | undefined;
				if (mt) {
					headSprite.texture = mt;
					headSprite.visible = true;
					headSprite.position.set(hp.x, hp.y);
					headSprite.rotation = hp.r + Math.PI; // painted flying right-to-left
					const k = (SYMBOL_SIZE * 0.9) / (mt.width || 1);
					headSprite.scale.set(k);
					headSprite.alpha = 1;
				}
				particles.spawn({
					texture: tex('fx_spark'),
					x: hp.x,
					y: hp.y,
					count: 3,
					speed: [80, 260],
					gravity: 500,
					life: [260, 520],
					size: [10, 22],
					tint: [0xfff4d0, GOLD, EMBER],
					alignToVelocity: true,
					stretch: 2.2,
				});
			}
			l.nodeAt.forEach((at, i) => {
				if (l.lit[i] || head < at) return;
				l.lit[i] = true;
				const p = l.pts[i + 1];
				spawnCellFrame(p.x, p.y, l.durationMs - l.age);
				particles.spawn({
					texture: tex('fx_spark'),
					x: p.x,
					y: p.y,
					spreadX: SYMBOL_SIZE * 0.35,
					spreadY: SYMBOL_SIZE * 0.35,
					count: 10,
					speed: [120, 340],
					gravity: 420,
					life: [320, 700],
					size: [8, 18],
					tint: [0xfff4d0, GOLD, AZURE_LIGHT],
					alignToVelocity: true,
					stretch: 2.4,
				});
			});
		}
	};
	const dropLine = (l: ActiveLine) => {
		for (const s of l.stamps) s.sprite.destroy();
	};

	// ---- forged cell frames (painted cell_frame, additive): each winning cell
	// gets its frame slammed in by the comet, it glows while the line shows
	type CellFrame = { sprite: PIXI.Sprite; hot: PIXI.Sprite; age: number; life: number };
	let cellFrames: CellFrame[] = [];
	const frameLayer = new PIXI.Container();
	root.addChildAt(frameLayer, 0);
	const spawnCellFrame = (x: number, y: number, life: number) => {
		const t = (app.stateApp.loadedAssets as Record<string, unknown> | undefined)?.['cell_frame'] as PIXI.Texture | undefined;
		if (!t) return;
		const sprite = new PIXI.Sprite(t);
		sprite.anchor.set(0.5);
		sprite.position.set(x, y);
		// the same painting, additive: the forged iron glows hot when slammed in, then breathes
		const hot = new PIXI.Sprite(t);
		hot.anchor.set(0.5);
		hot.blendMode = 'add';
		hot.position.set(x, y);
		frameLayer.addChild(sprite, hot);
		cellFrames.push({ sprite, hot, age: 0, life: Math.max(400, life) });
	};
	const updateCellFrames = (dt: number) => {
		cellFrames = cellFrames.filter((f) => {
			f.age += dt;
			if (f.age >= f.life) {
				f.sprite.destroy();
				f.hot.destroy();
				return false;
			}
			const pop = Math.min(1, f.age / 160);
			const k = 1.3 - 0.3 * (1 - Math.pow(1 - pop, 3));
			const size = SYMBOL_SIZE * 1.08 * k;
			f.sprite.scale.set(size / (f.sprite.texture.width || 1));
			const out = f.age > f.life - 240 ? (f.life - f.age) / 240 : 1;
			f.sprite.alpha = out;
			f.hot.scale.copyFrom(f.sprite.scale);
			f.hot.alpha = out * (0.25 + 0.55 * Math.max(0, 1 - f.age / 300) + 0.15 * Math.sin(f.age / 110));
			return true;
		});
	};

	// ---- shockwave rings --------------------------------------------------
	type Ring = { sprite: PIXI.Sprite; age: number; life: number; from: number; to: number };
	let rings: Ring[] = [];
	const spawnRing = (x: number, y: number, from: number, to: number, life: number, tint = AZURE) => {
		const sprite = new PIXI.Sprite(tex('fx_ring'));
		sprite.anchor.set(0.5);
		sprite.blendMode = 'add';
		sprite.tint = tint;
		sprite.position.set(x, y);
		ringLayer.addChild(sprite);
		rings.push({ sprite, age: 0, life, from, to });
	};
	const updateRings = (dt: number) => {
		rings = rings.filter((r) => {
			r.age += dt;
			const t = r.age / r.life;
			if (t >= 1) {
				r.sprite.destroy();
				return false;
			}
			const eased = 1 - Math.pow(1 - t, 3);
			const size = r.from + (r.to - r.from) * eased;
			const w = r.sprite.texture.width || 1;
			r.sprite.scale.set(size / w);
			r.sprite.alpha = 1 - t;
			return true;
		});
	};

	// ---- column beams (wild / scatter land) --------------------------------
	type Beam = { sprite: PIXI.Sprite; age: number; life: number; baseW: number; baseH: number };
	let beams: Beam[] = [];
	const beamLayer = new PIXI.Container();
	root.addChildAt(beamLayer, 0);
	const spawnBeam = (reelIndex: number, special: 'W' | 'S') => {
		const sprite = new PIXI.Sprite(tex('fx_beam'));
		sprite.anchor.set(0.5);
		sprite.blendMode = 'add';
		sprite.tint = special === 'S' ? AZURE_LIGHT : AZURE;
		sprite.position.set(getSymbolX(reelIndex), reelBottom / 2);
		beamLayer.addChild(sprite);
		beams.push({
			sprite,
			age: 0,
			life: special === 'S' ? 900 : 700,
			baseW: SYMBOL_SIZE * 1.25,
			baseH: reelBottom * 1.45,
		});
	};
	const updateBeams = (dt: number) => {
		beams = beams.filter((b) => {
			b.age += dt;
			const t = b.age / b.life;
			if (t >= 1) {
				b.sprite.destroy();
				return false;
			}
			// fast flare-up (first 15%), then a slow fade with a slight narrowing
			const rise = Math.min(1, t / 0.15);
			const fade = t < 0.15 ? 1 : 1 - (t - 0.15) / 0.85;
			const w = b.baseW * (0.35 + 0.65 * rise) * (1 - 0.3 * (1 - fade));
			const texW = b.sprite.texture.width || 1;
			const texH = b.sprite.texture.height || 1;
			b.sprite.scale.set(w / texW, b.baseH / texH);
			b.sprite.alpha = Math.max(0, fade) * 0.95;
			return true;
		});
	};

	// ---- screen shake -----------------------------------------------------
	let shakeAge = 0;
	let shakeLife = 0;
	let shakeIntensity = 0;
	const startShake = (intensity: number, durationMs: number) => {
		if (prefersReducedMotion()) return;
		if (intensity < shakeIntensity * (1 - shakeAge / Math.max(shakeLife, 1))) return;
		shakeIntensity = intensity;
		shakeLife = durationMs;
		shakeAge = 0;
	};
	const updateShake = (dt: number) => {
		if (shakeAge >= shakeLife) {
			if (stateFx.shakeX !== 0 || stateFx.shakeY !== 0) {
				stateFx.shakeX = 0;
				stateFx.shakeY = 0;
			}
			return;
		}
		shakeAge += dt;
		const k = Math.max(0, 1 - shakeAge / shakeLife);
		const amp = shakeIntensity * k * k;
		stateFx.shakeX = (Math.random() * 2 - 1) * amp;
		stateFx.shakeY = (Math.random() * 2 - 1) * amp;
	};

	// ---- event handlers ---------------------------------------------------

	const handle = (e: FxEvent) => {
		if (prefersReducedMotion() && e.kind !== 'winLine') return;
		switch (e.kind) {
			case 'reelLand': {
				const x = getSymbolX(e.reelIndex);
				const turbo = stateBet.isTurbo;
				particles.spawn({
					texture: tex('fx_spark'),
					x,
					y: reelBottom - 6,
					spreadX: SYMBOL_SIZE * 0.42,
					count: turbo ? 4 : 9,
					angle: -Math.PI / 2,
					cone: Math.PI * 0.9,
					speed: [180, 420],
					gravity: 900,
					life: [350, 650],
					size: [10, 20],
					endSizeRatio: 0.3,
					tint: [EMBER, GOLD, AZURE_LIGHT],
					alignToVelocity: true,
					stretch: 2.6,
				});
				if (!turbo) startShake(e.heavy ? 7 : 3, e.heavy ? 260 : 140);
				break;
			}
			case 'symbolWin': {
				for (const p of e.points) {
					particles.spawn({
						texture: tex('fx_spark'),
						x: p.x,
						y: p.y,
						spreadX: SYMBOL_SIZE * 0.2,
						spreadY: SYMBOL_SIZE * 0.2,
						count: e.special ? 16 : 9,
						speed: [120, 360],
						drag: 0.08,
						life: [450, 850],
						size: [12, 26],
						tint: e.special ? [AZURE, AZURE_LIGHT, 0xffffff] : [GOLD, AZURE_LIGHT, 0xffffff],
						alignToVelocity: true,
						stretch: 2.2,
					});
					if (e.special) spawnRing(p.x, p.y, SYMBOL_SIZE * 0.5, SYMBOL_SIZE * 1.5, 520, AZURE);
				}
				break;
			}
			case 'winLine': {
				if (e.points.length >= 2) addLine(e.points, e.durationMs);
				break;
			}
			case 'scatterLand': {
				spawnRing(e.point.x, e.point.y, SYMBOL_SIZE * 0.4, SYMBOL_SIZE * 2.2, 650, AZURE);
				particles.spawn({
					texture: tex('fx_flame'),
					x: e.point.x,
					y: e.point.y + SYMBOL_SIZE * 0.2,
					spreadX: SYMBOL_SIZE * 0.25,
					count: 8,
					angle: -Math.PI / 2,
					cone: 0.6,
					speed: [60, 160],
					life: [500, 900],
					size: [30, 55],
					endSizeRatio: 0.1,
					tint: [AZURE, AZURE_LIGHT],
					spin: [-1, 1],
				});
				startShake(4, 180);
				break;
			}
			case 'columnBeam': {
				spawnBeam(e.reelIndex, e.special);
				particles.spawn({
					texture: tex('fx_spark'),
					x: getSymbolX(e.reelIndex),
					y: reelBottom,
					spreadX: SYMBOL_SIZE * 0.3,
					count: stateBet.isTurbo ? 6 : 14,
					angle: -Math.PI / 2,
					cone: 0.5,
					speed: [420, 900],
					drag: 0.25,
					life: [400, 800],
					size: [10, 22],
					tint: [AZURE, AZURE_LIGHT, 0xffffff],
					alignToVelocity: true,
					stretch: 3,
				});
				break;
			}
			case 'shake':
				startShake(e.intensity, e.durationMs);
				break;
			default:
				break;
		}
	};

	const tick = (ticker: PIXI.Ticker) => {
		const dt = Math.min(ticker.deltaMS, 50);
		particles.update(dt);
		updateRings(dt);
		updateCellFrames(dt);
		updateBeams(dt);
		if (!lines.some((l) => l.age < RUN_MS)) headSprite.visible = false;
		lines = lines.filter((l) => {
			l.age += dt;
			if (l.age < l.durationMs) return true;
			dropLine(l);
			return false;
		});
		drawLines();
		updateShake(dt);
	};

	let unsubscribe: (() => void) | undefined;
	let attachedTicker: PIXI.Ticker | undefined;

	onMount(() => {
		unsubscribe = fx.subscribe(handle);
	});

	$effect(() => {
		const ticker = app.stateApp.pixiApplication?.ticker;
		if (ticker && ticker !== attachedTicker) {
			attachedTicker?.remove(tick);
			ticker.add(tick);
			attachedTicker = ticker;
		}
	});

	onDestroy(() => {
		unsubscribe?.();
		attachedTicker?.remove(tick);
		stateFx.shakeX = 0;
		stateFx.shakeY = 0;
		for (const r of rings) r.sprite.destroy();
		rings = [];
		for (const f of cellFrames) f.sprite.destroy();
		cellFrames = [];
		for (const b of beams) b.sprite.destroy();
		beams = [];
		for (const l of lines) dropLine(l);
		lines = [];
		particles.destroy();
	});
</script>
