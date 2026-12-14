<script lang="ts" module>
	export type EmitterEventAudience =
		// a losing spin, rarely (game/lossGags.ts): the bowler man boos and the
		// boy in the flat cap stands up and throws a tomato at the screen
		| { type: 'audienceBoo' }
		// round 3b: the house reacts to what happens on the stage
		| { type: 'audienceReact'; kind: 'laugh' | 'groan' | 'gasp' | 'ovation' | 'applause' };
</script>

<script lang="ts">
	/**
	 * The front rows of the house (user: "un public animé"; round 3b: "le
	 * public peut être amélioré"). Twelve spectators seen from behind, each one
	 * its own sprite, cut from ONE Gemini painting and its aligned edits
	 * (tools/assets/build_audience_r3b.py -> game/audience2.json, one atlas):
	 * calm, applauding, standing ovation (arms up, hats and a handkerchief
	 * waved), plus the boy winding up with a tomato and the bowler man booing.
	 * A far row sits along the footlights, their backs under the bet bar; two
	 * bigger spectators sit closer to the lens, stage right of the frame.
	 * Desktop base game only (phones: no room under the frame; the bonus
	 * features have the wide house).
	 *
	 * Life: staggered breathing, glances, a couple leaning in to whisper. They
	 * crane toward the screen on anticipation, sink back with a groan on a near
	 * miss, clap on wins (a few on a small one, the whole row on a medium one),
	 * shake with laughter on the pie gag, and stand up cheering for as long as a
	 * big-win card is up (harder each tier) or when a feature is won. On a rare
	 * losing spin the bowler man boos, the boy stands, winds up and throws his
	 * tomato: it arcs to the board glass, splats, slides down and fades.
	 * Reduced motion: still.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';
	import { stateBet } from 'state-shared';

	import { getContext } from '../game/context';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { shakeCamera } from '../game/camera.svelte';
	import { SYMBOL_SIZE } from '../game/constants';
	import { houseWideAvailable } from '../game/stage';
	import LAYOUT from '../game/audience2.json';

	// mode 'house': the same spectators as the nearest row of the wide shot
	// (bonus features), along the whole bar, in front of the painted stalls
	type Props = { visible: boolean; mode?: 'base' | 'house' };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();
	const house = props.mode === 'house';

	const root = new PIXI.Container();
	root.eventMode = 'none';
	root.alpha = 0;
	parent.addToParent(root);

	type Pose = 'calm' | 'clap' | 'cheer' | 'boo';
	type Frame = { x: number; y: number; w: number; h: number; ax: number; ay: number };
	const FRAMES = LAYOUT.frames as Record<string, Frame>;
	const THROWER = 5; // the boy in the flat cap
	const BOOER = 2; // the man in the bowler hat
	// the far row along the footlights, and the two seats closer to the lens
	const FAR = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
	const NEAR = [10, 11];
	const H_REF = 190; // a seated spectator, atlas px

	type Char = {
		k: number;
		near: boolean;
		sprite: PIXI.Sprite;
		// seat (main units), scale (main units per atlas px)
		x: number;
		y: number;
		s: number;
		shown: Pose;
		want: Pose;
		wantAt: number;
		until: number; // the pose is held until then, then back to calm
		pop: number; // swap impulse, decays
		phase: number;
		speed: number;
		rot: number;
		dy: number;
		glance: number;
		nextGlance: number;
		actRot: number;
		actDx: number;
		actUntil: number;
		shake: number; // laughter / boo, decays
		sink: number; // groan target, decays
	};

	const chars: Char[] = [...FAR, ...NEAR].map((k, i) => {
		const sprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
		// in the dark of the house, lit from the stage: a step under the painting's
		// own values (the nearest seats darker still)
		sprite.tint = house ? 0xb2aea6 : NEAR.includes(k) ? 0xbcb8b0 : 0xd2cec6;
		return {
			k,
			near: NEAR.includes(k),
			sprite,
			x: 0,
			y: 0,
			s: 1,
			shown: 'calm',
			want: 'calm',
			wantAt: 0,
			until: 0,
			pop: 0,
			phase: k * 1.7 + 0.4,
			speed: 0.55 + ((k * 37) % 10) / 30,
			rot: 0,
			dy: 0,
			glance: 0,
			nextGlance: 1.5 + i * 0.9,
			actRot: 0,
			actDx: 0,
			actUntil: 0,
			shake: 0,
			sink: 0,
		};
	});
	// draw order: the far row (odd seats a little closer, on top), then the near seats
	for (const c of chars.filter((c) => !c.near && c.k % 2 === 0)) root.addChild(c.sprite);
	for (const c of chars.filter((c) => !c.near && c.k % 2 === 1)) root.addChild(c.sprite);
	for (const c of chars.filter((c) => c.near)) root.addChild(c.sprite);
	const byK = new Map(chars.map((c) => [c.k, c]));

	// tomatoes: over the audience, aimed at the board glass. On phones the
	// hidden house still throws one from the wings (judge round 12)
	const fx = new PIXI.Container();
	fx.eventMode = 'none';
	parent.addToParent(fx);

	// ------------------------------------------------------------ textures
	const tex = (key: string) => app.stateApp.loadedAssets?.[key] as PIXI.Texture | undefined;
	const sub = new Map<string, PIXI.Texture>();
	let atlasReady = false;
	const frameTex = (k: number, pose: Pose) => {
		const id = `${k}_${pose}`;
		const f = FRAMES[id] ?? FRAMES[`${k}_calm`];
		const key = FRAMES[id] ? id : `${k}_calm`;
		let t = sub.get(key);
		if (!t) {
			const atlas = tex('aud2_atlas');
			if (!atlas) return null;
			// drawn 3-6x smaller than its pixels on small screens: mipmaps, or the hatching shimmers
			if (!atlasReady) {
				atlasReady = true;
				try {
					atlas.source.autoGenerateMipmaps = true;
					atlas.source.style.mipmapFilter = 'linear';
					atlas.source.updateMipmaps?.();
				} catch {
					/* renderer without mipmaps */
				}
			}
			t = new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(f.x, f.y, f.w, f.h) });
			sub.set(key, t);
		}
		return { t, f };
	};
	const show = (c: Char, pose: Pose) => {
		const r = frameTex(c.k, pose);
		if (!r) return false;
		c.sprite.texture = r.t;
		c.sprite.anchor.set(r.f.ax / r.f.w, r.f.ay / r.f.h);
		c.shown = pose;
		return true;
	};

	// ------------------------------------------------------------ layout
	const place = $derived.by(() => {
		const type = context.stateLayoutDerived.layoutType();
		const main = context.stateLayoutDerived.mainLayout();
		const canvas = context.stateLayoutDerived.canvasSizes();
		const board = context.stateGameDerived.boardLayout();
		const stdScale = context.stateLayoutDerived.mainLayoutStandard().scale;
		const toMainX = (cx: number) => main.width / 2 + (cx - canvas.width / 2) / main.scale;
		const toMainY = (cy: number) => main.height / 2 + (cy - canvas.height / 2) / main.scale;
		// the top edge of the painted console (LayoutDesktopSlapstick: the desk
		// is 163 standard units, its art rises ~29 more)
		const deskTop = toMainY(canvas.height - 192 * stdScale);
		const frameBottom = board.y + FRAME_GEOM.visibleH * 0.5 * board.scale;
		const frameRight = board.x + FRAME_GEOM.visibleW * 0.5 * board.scale;
		// the console does not reach the canvas edges: the seats stay behind it
		const deskRight = toMainX(canvas.width * 0.945);
		const ok = type === 'desktop' && (house ? houseWideAvailable() : context.stateGame.gameType === 'basegame');
		if (house) {
			// the wide shot: one row along the bar, as tall as the stage floor
			// under Pip's boots allows (never over him), ~15 % of the screen
			const feet = stateBigWin.pipFeet;
			const deskLeft = toMainX(canvas.width * 0.06);
			const roomH = Math.min((canvas.height * 0.15) / main.scale, Number.isFinite(feet.y) && feet.height > 0 ? deskTop - feet.y - 4 : 1e9);
			return { ok: ok && roomH > 26, room: roomH, left: deskLeft, deskTop, frameBottom, frameRight: deskRight, deskRight, boardX: board.x, boardY: board.y, boardScale: board.scale };
		}
		// far row: the heads rise over the footlights, up to the foot of the frame
		const room = deskTop - frameBottom + FRAME_GEOM.visibleH * 0.035 * board.scale;
		// from Pip's side (the stage zone's left edge) to the frame's right foot
		const left = Math.max(toMainX(0), stateBigWin.zone.left - 6);
		return { ok: ok && room > 34, room, left, deskTop, frameBottom, frameRight, deskRight, boardX: board.x, boardY: board.y, boardScale: board.scale };
	});

	$effect(() => {
		const p = place;
		// seated height above the desk: the far row fills the room, the near seats ~2x
		const sFar = Math.max(0.05, p.room / (H_REF * 0.9));
		if (house) {
			const x0 = p.left + 80 * sFar;
			const x1 = p.deskRight - 80 * sFar;
			const row = [...chars].sort((a, b) => a.k - b.k);
			row.forEach((c, i) => {
				const closer = c.k % 2 === 1;
				c.s = sFar * (closer ? 1.12 : 1);
				c.x = x0 + ((x1 - x0) * i) / (row.length - 1);
				c.y = p.deskTop + H_REF * (closer ? 0.2 : 0.12) * sFar;
			});
			return;
		}
		const far = chars.filter((c) => !c.near);
		const x0 = p.left + 70 * sFar;
		const x1 = p.frameRight - 40 * sFar;
		far.forEach((c, i) => {
			const closer = c.k % 2 === 1;
			c.s = sFar * (closer ? 1.1 : 0.98);
			c.x = x0 + ((x1 - x0) * i) / (far.length - 1);
			// the bust is cut by a straight line: it goes under the bar's top edge
			c.y = p.deskTop + H_REF * (closer ? 0.16 : 0.1) * sFar;
		});
		const near = chars.filter((c) => c.near);
		const span = p.deskRight - p.frameRight;
		const sNear = Math.min(sFar * 2.05, (span * 0.5) / 190);
		near.forEach((c, i) => {
			c.s = sNear * (i === 1 ? 1.06 : 1);
			c.x = p.frameRight + span * (i === 0 ? 0.3 : 0.74);
			c.y = p.deskTop + H_REF * 0.1 * sNear;
		});
	});

	// ------------------------------------------------------------ reactions
	let time = 0;
	let lean = 0; // 0..1, everybody cranes toward the screen
	let leanUntil = 0;
	let cheerLevel = 0;
	let cheering = false;
	let nextAct = 2.5;

	/** ask a spectator for a pose, `delay` s from now, held `hold` s */
	const pose = (c: Char, p: Pose, delay: number, hold: number) => {
		c.want = p;
		c.wantAt = time + delay;
		c.until = time + delay + hold;
	};
	const centreDelay = (c: Char, per = 0.05) => (Math.abs(c.x - place.boardX) / Math.max(1, place.frameRight - place.boardX)) * per * 4;
	const everybody = (p: Pose, hold: number, per = 0.05) => {
		for (const c of chars) pose(c, p, centreDelay(c, per) + Math.random() * 0.05, hold);
	};
	const some = (n: number, p: Pose, hold: number) => {
		const pool = [...chars].sort(() => Math.random() - 0.5).slice(0, n);
		pool.forEach((c, i) => pose(c, p, i * 0.07, hold + Math.random() * 0.3));
	};
	const laugh = () => {
		for (const c of chars) c.shake = 1 + Math.random() * 0.4;
		some(3, 'clap', 1.0);
	};
	const groan = () => {
		for (const c of chars) c.sink = 1;
	};

	type Tomato = { stage: 'fly' | 'splat'; t0: number; from: PIXI.Point; to: PIXI.Point; apex: PIXI.Point; sprite: PIXI.Sprite };
	const tomatoes: Tomato[] = [];
	// judge round 15: tomatoes run on the wall clock, and any tomato still on
	// screen is wiped when a spin starts or a win shows
	const wall = () => performance.now() / 1000;
	const clearTomatoes = () => {
		for (const tm of tomatoes) tm.sprite.destroy();
		tomatoes.length = 0;
	};

	const throwTomato = (from: PIXI.Point | null) => {
		const flight = tex('fx_tomato_flight');
		const splat = tex('fx_tomato_splat');
		if (!flight || !splat) return;
		const p = place;
		const main = context.stateLayoutDerived.mainLayout();
		const canvas = context.stateLayoutDerived.canvasSizes();
		const edgeL = main.width / 2 - canvas.width / 2 / main.scale;
		const edgeR = main.width / 2 + canvas.width / 2 / main.scale;
		const pipLeft = stateBigWin.pipFeet.x < p.boardX;
		// no house on screen (phones): it comes in from the wings, from the side away from Pip
		const start = from ?? new PIXI.Point(pipLeft ? edgeR + 60 : edgeL - 60, p.boardY + 1.2 * SYMBOL_SIZE * p.boardScale);
		// judge round 8: it splats on the board GLASS, over a reel; a losing spin
		// has no amount on screen, the splat is gone within ~1.1 s
		const to = new PIXI.Point(
			p.boardX + (Math.random() - 0.5) * 1.6 * SYMBOL_SIZE * p.boardScale,
			p.boardY + (Math.random() - 0.6) * 0.9 * SYMBOL_SIZE * p.boardScale,
		);
		const apex = new PIXI.Point((start.x + to.x) / 2, Math.min(start.y, to.y) - (from ? 170 : 140) * p.boardScale);
		const sprite = new PIXI.Sprite(flight);
		sprite.anchor.set(0.5);
		fx.addChild(sprite);
		tomatoes.push({ stage: 'fly', t0: wall(), from: start, to, apex, sprite });
		context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_pie_throw' });
	};

	// the boy's throw: he stands and winds up (his tomato held high), Pip sees
	// it coming, then the arm snaps forward and the tomato leaves his hand
	let throwT0 = -1;
	let thrown = false;
	const WIND = 0.56;

	context.eventEmitter.subscribeOnMount({
		pipMood: ({ mood: m }) => {
			if (m === 'crank') {
				clearTomatoes();
				if (lean > 0 && time > leanUntil - 3.4) lean = 0;
			}
			if (m === 'anticipation') {
				lean = 1;
				leanUntil = time + 4;
			} else if (m === 'winSmall') some(3 + Math.floor(Math.random() * 2), 'clap', 0.9);
			else if (m === 'winMedium') everybody('clap', 1.5);
			else if (m === 'winBig') {
				cheering = true;
				everybody('cheer', 60, 0.04);
			} else if (m === 'freeSpins') everybody('cheer', 2.2, 0.03);
			else if ((m === 'idle' || m === 'shrug') && lean > 0) {
				// the suspense fell flat: they sink back into their seats
				lean = 0;
				groan();
			}
			if (m !== 'anticipation' && m !== 'idle' && m !== 'shrug' && m !== 'crank') lean = 0;
		},
		winTier: ({ tier }) => {
			cheerLevel = tier;
			cheering = true;
			for (const c of chars) {
				if (c.want !== 'cheer') pose(c, 'cheer', Math.random() * 0.12, 60);
				c.pop = 1;
			}
		},
		winShow: () => clearTomatoes(),
		winHide: () => {
			if (cheering) for (const c of chars) c.until = Math.min(c.until, time + 0.25 + Math.random() * 0.5);
			cheering = false;
			cheerLevel = 0;
		},
		holdRespin: ({ newCoins }: any) => {
			if (!house || !newCoins?.length) return;
			if (newCoins.length > 1) everybody('cheer', 1.6, 0.03);
			else everybody('clap', 1.1);
		},
		holdCollect: ({ fullHouse }: any) => {
			if (house) everybody(fullHouse ? 'cheer' : 'clap', fullHouse ? 3 : 1.6, 0.03);
		},
		encoreAdd: ({ wilds }: any) => {
			if (house && wilds?.length) some(4, 'clap', 0.8);
		},
		pieGagPlay: () => {
			// the pie lands ~0.8 s after the throw: the house roars
			setTimeout(laugh, 820);
		},
		audienceReact: ({ kind }) => {
			if (kind === 'laugh') laugh();
			else if (kind === 'groan') groan();
			else if (kind === 'gasp') ((lean = 1), (leanUntil = time + 1.2));
			else if (kind === 'applause') everybody('clap', 1.4);
			else if (kind === 'ovation') everybody('cheer', 2.2, 0.03);
		},
		audienceBoo: () => {
			if (house || still || !props.visible || context.stateGame.gameType !== 'basegame') return;
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_honk' });
			if (!place.ok) {
				// phones: an unseen spectator boos from the house and the tomato flies in
				setTimeout(() => throwTomato(null), 360);
				return;
			}
			const booer = byK.get(BOOER)!;
			pose(booer, 'boo', 0, 1.3);
			booer.shake = 1.2;
			const boy = byK.get(THROWER)!;
			pose(boy, 'boo', 0.08, WIND + 0.22);
			throwT0 = time + 0.08;
			thrown = false;
			// Pip sees it coming
			setTimeout(() => context.eventEmitter.broadcast({ type: 'pipBrace' }), 260);
		},
	});

	// ------------------------------------------------------------ ticker
	const FLY = 0.6;
	// stuck on the glass a moment, then it slides down and fades (~1.1 s)
	const SPLAT = 1.15;
	const easeOutBack = (u: number) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;
	const easeOut = (u: number) => 1 - (1 - u) ** 3;

	onMount(() => {
		if (import.meta.env.DEV) (globalThis as any).__fxEmit = (e: any) => context.eventEmitter.broadcast(e);
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
			// eased in and out with the scene (the curtain, the wide shot), never a pop
			const wantA = props.visible && place.ok ? 1 : 0;
			root.alpha += (wantA - root.alpha) * Math.min(1, dt * (wantA ? 5 : 9));
			root.visible = root.alpha > 0.01;
			if (root.visible) {
				time += dt;
				stepCrowd(dt);
			}
			if (tomatoes.length) stepTomatoes();
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	const stepCrowd = (dt: number) => {
		const p = place;
		const turbo = stateBet.isTurbo ? 1.5 : 1;
		if (time > leanUntil) lean = 0;
		// idle acts: a glance, a couple leaning in to whisper, someone shifting in his seat
		if (!still && time > nextAct && !cheering && lean === 0) {
			nextAct = time + 1.6 + Math.random() * 2.4;
			const far = chars.filter((c) => !c.near);
			const r = Math.random();
			if (r < 0.45) {
				const i = Math.floor(Math.random() * (far.length - 1));
				const a = far[i];
				const b = far[i + 1];
				const hold = 1.4 + Math.random() * 1.2;
				a.actRot = 0.11;
				a.actDx = 0.05;
				b.actRot = -0.11;
				b.actDx = -0.05;
				a.actUntil = b.actUntil = time + hold;
			} else if (r < 0.8) {
				const c = chars[Math.floor(Math.random() * chars.length)];
				c.actRot = (Math.random() < 0.5 ? -1 : 1) * 0.07;
				c.actDx = 0;
				c.actUntil = time + 0.9 + Math.random();
			} else {
				const c = chars[Math.floor(Math.random() * chars.length)];
				c.pop = 0.6;
			}
		}
		for (const c of chars) {
			if (!c.sprite.texture || c.sprite.texture === PIXI.Texture.EMPTY) show(c, 'calm');
			// pose changes: a swap with a little squash, never a hard cut
			if (c.want !== 'calm' && time > c.until) c.want = 'calm';
			if (c.want !== c.shown && time >= c.wantAt) {
				if (show(c, c.want)) c.pop = 1;
			}
			if (still) {
				c.sprite.position.set(c.x, c.y);
				c.sprite.scale.set(c.s);
				c.sprite.rotation = 0;
				continue;
			}
			const h = H_REF * c.s;
			let rotT = time < c.actUntil ? c.actRot : 0;
			let dx = time < c.actUntil ? c.actDx * h : 0;
			let dyT = Math.sin(time * c.speed * 2 + c.phase) * 0.006 * h;
			let sx = 1;
			let sy = 1;
			if (lean > 0) {
				// everybody cranes toward the screen: up, forward, heads toward the board
				rotT = (c.x < p.boardX ? 0.05 : -0.05) * (c.near ? 1.4 : 1);
				dyT -= 0.05 * h;
				sy *= 1.03;
			}
			if (c.shown === 'clap') {
				// hands flutter at ~6 Hz, the shoulders bob with them
				const f = Math.sin((time * 6 * turbo + c.phase) * Math.PI * 2);
				sx *= 1 + 0.03 * f;
				dyT -= Math.abs(f) * 0.022 * h;
				rotT += 0.015 * Math.sin(time * 3 + c.phase);
			} else if (c.shown === 'cheer') {
				const amp = 0.05 + cheerLevel * 0.014;
				dyT -= Math.abs(Math.sin((time + c.phase * 0.21) * (7.5 + cheerLevel) * turbo)) * amp * h;
				rotT += Math.sin(time * 5.2 + c.phase) * (0.045 + cheerLevel * 0.008);
			}
			if (c.shake > 0.01) {
				// laughter / a boo: the shoulders shake
				rotT += Math.sin(time * 38 + c.phase) * 0.035 * Math.min(1, c.shake);
				dyT -= Math.abs(Math.sin(time * 19 + c.phase)) * 0.03 * h * Math.min(1, c.shake);
				c.shake = Math.max(0, c.shake - dt * 0.95);
			}
			if (c.sink > 0.01) {
				// the groan: they slump back into their seats, heads away
				const u = Math.sin(Math.min(1, 1 - c.sink + 0.0001) * Math.PI);
				dyT += u * 0.05 * h;
				rotT += u * (c.x < p.boardX ? -0.07 : 0.07);
				c.sink = Math.max(0, c.sink - dt * 1.15);
			}
			// the boy's wind-up and throw
			if (c.k === THROWER && throwT0 >= 0) {
				const u = (time - throwT0) / WIND;
				if (u < 0) {
					/* about to stand */
				} else if (u < 1) {
					// he stands and leans back, the tomato held high
					const e = easeOut(u);
					dyT -= 0.16 * h * e;
					rotT = 0.2 * e;
					sy *= 1 + 0.05 * e;
				} else {
					// the arm snaps forward
					const v = Math.min(1, (time - throwT0 - WIND) / 0.22);
					dyT -= 0.16 * h * (1 - v * 0.6);
					rotT = 0.2 - 0.5 * easeOut(v);
					if (!thrown) {
						thrown = true;
						const f = FRAMES[`${THROWER}_boo`];
						// his raised hand in the boo frame (fractions of the frame, checked on the sheet)
						const lx = (f.w * 0.11 - f.ax) * c.s;
						const ly = (f.h * 0.19 - f.ay) * c.s;
						throwTomato(new PIXI.Point(c.x + lx, c.y + ly - 0.16 * h));
					}
					if (v >= 1) throwT0 = -1;
				}
			}
			c.rot += (rotT - c.rot) * Math.min(1, dt * (c.k === THROWER && throwT0 >= 0 ? 22 : 7));
			c.dy += (dyT - c.dy) * Math.min(1, dt * 16);
			// the swap's squash: down on the change, a small overshoot up
			if (c.pop > 0.01) {
				const u = 1 - c.pop;
				sy *= 1 + 0.1 * Math.sin(u * Math.PI * 2.2) * c.pop;
				sx *= 1 - 0.05 * Math.sin(u * Math.PI * 2.2) * c.pop;
				c.pop = Math.max(0, c.pop - dt * 4.2);
			}
			c.sprite.position.set(c.x + dx, c.y + c.dy + (1 - root.alpha) * h * 0.45);
			c.sprite.rotation = c.rot;
			c.sprite.scale.set(c.s * sx, c.s * sy);
		}
		if (import.meta.env.DEV) (globalThis as any).__aud = { lean, cheerLevel, cheering, visible: root.visible, room: p.room, tomatoes: tomatoes.length };
	};

	const stepTomatoes = () => {
		for (let i = tomatoes.length - 1; i >= 0; i--) {
			const tm = tomatoes[i];
			const s = place.boardScale;
			if (tm.stage === 'fly') {
				const u = Math.min(1, (wall() - tm.t0) / FLY);
				const a = 1 - u;
				tm.sprite.x = a * a * tm.from.x + 2 * a * u * tm.apex.x + u * u * tm.to.x;
				tm.sprite.y = a * a * tm.from.y + 2 * a * u * tm.apex.y + u * u * tm.to.y;
				tm.sprite.rotation = u * Math.PI * 3;
				// it grows as it comes at the screen
				const size = SYMBOL_SIZE * s * (0.45 + u * 1.15);
				tm.sprite.scale.set(size / Math.max(1, tm.sprite.texture.width));
				if (u >= 1) {
					tm.stage = 'splat';
					tm.t0 = wall();
					tm.sprite.texture = tex('fx_tomato_splat') ?? tm.sprite.texture;
					tm.sprite.rotation = (Math.random() - 0.5) * 0.6;
					shakeCamera(5, 260);
					context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_pie_splat' });
					// judge round 12: Pip jumps out of his skin at the splat
					context.eventEmitter.broadcast({ type: 'pipFlinch' });
					// the house finds it very funny
					if (root.visible) laugh();
				}
			} else {
				const u = Math.min(1, (wall() - tm.t0) / SPLAT);
				const pop = easeOutBack(Math.min(1, u * 5));
				const size = SYMBOL_SIZE * s * 2.1 * (0.6 + 0.4 * pop);
				tm.sprite.scale.set(size / Math.max(1, tm.sprite.texture.width));
				// stuck on the glass, then it slides down and fades
				const slide = u < 0.35 ? 0 : ((u - 0.35) / 0.65) ** 2;
				tm.sprite.x = tm.to.x;
				tm.sprite.y = tm.to.y + slide * SYMBOL_SIZE * s * 0.35;
				tm.sprite.alpha = u < 0.35 ? 1 : 1 - (u - 0.35) / 0.65;
				if (u >= 1) {
					tm.sprite.destroy();
					tomatoes.splice(i, 1);
				}
			}
		}
	};

	$effect(() => () => {
		try {
			root.removeFromParent();
			if (!root.destroyed) root.destroy({ children: true });
			fx.removeFromParent();
			if (!fx.destroyed) fx.destroy({ children: true });
			for (const t of sub.values()) t.destroy(false);
		} catch {
			/* renderer already torn down */
		}
	});
</script>
