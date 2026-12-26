<script lang="ts" module>
	export type EmitterEventAudience =
		// a losing spin, rarely (game/lossGags.ts): the bowler man boos and the
		// boy in the flat cap stands up and throws a tomato at the screen
		| { type: 'audienceBoo' }
		// round 3b: the house reacts to what happens on the stage
		| { type: 'audienceReact'; kind: 'laugh' | 'groan' | 'gasp' | 'ovation' | 'applause' | 'wave' };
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
	// round 6 art: in-between frames (clapO, clapM, cheerH, cheerT2, idle), tools/assets/build_r6_audience.py
	import LAYOUT3 from '../game/audience3.json';

	// mode 'house': the same spectators as the nearest row of the wide shot
	// (bonus features), along the whole bar, in front of the painted stalls
	type Props = { visible: boolean; mode?: 'base' | 'house' | 'finale' };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();
	// 'finale': the house row again, in front of THE GRAND FINALE painting, on its feet the whole time
	const finaleMode = props.mode === 'finale';
	const house = props.mode === 'house' || finaleMode;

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
		sink: number; // groan: seconds since it started (-1 = none)
		// round 5b: the pose being left stays under the new one while it fades in (90 ms)
		ghost: PIXI.Sprite;
		fadeT0: number;
		fadeDur?: number;
		ts?: number;
		ghostTs?: number;
		idleUntil?: number;
		lift?: number;
		nextAct?: number;
		riseT0: number; // when he rose into a clap / cheer / boo
		beat: number;
	};

	const chars: Char[] = [...FAR, ...NEAR].map((k, i) => {
		const sprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
		// in the dark of the house, lit from the stage: a step under the painting's
		// own values (the nearest seats darker still)
		sprite.tint = finaleMode ? 0xd8d8d8 : house ? 0xaeaeae : NEAR.includes(k) ? 0xb8b8b8 : 0xcecece; // round 11 (B2: the finale crowd read as a dark mass)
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
			sink: -1,
			ghost: new PIXI.Sprite(PIXI.Texture.EMPTY),
			fadeT0: -10,
			riseT0: -10,
			beat: -1,
		};
	});
	// draw order: the far row (odd seats a little closer, on top), then the near seats
	for (const c of chars.filter((c) => !c.near && c.k % 2 === 0)) root.addChild(c.ghost, c.sprite);
	for (const c of chars.filter((c) => !c.near && c.k % 2 === 1)) root.addChild(c.ghost, c.sprite);
	for (const c of chars.filter((c) => c.near)) root.addChild(c.ghost, c.sprite);
	for (const c of chars) c.ghost.visible = false;
	const byK = new Map(chars.map((c) => [c.k, c]));
	// round 8 (P3: the tomato boy still showed a translucent ghost for ~0.3 s): he is
	// his own sprite, alpha 1 from his first frame, clipped under the row's seat line
	// by a mask while he rises (no cross-fade, no ghost, no shared seat sprite)
	const kidSprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
	const kidMask = new PIXI.Graphics();
	kidSprite.visible = false;
	kidSprite.mask = kidMask;
	{
		const seat = byK.get(5);
		if (seat) root.addChildAt(kidSprite, root.getChildIndex(seat.sprite) + 1);
		else root.addChild(kidSprite);
		root.addChild(kidMask);
	}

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
	// any frame of either atlas by its id; `ts` = sprite scale that brings it to the row's size
	const FRAMES3 = (LAYOUT3 as any).frames as Record<string, Frame>;
	const K3 = ((LAYOUT3 as any).k as number) ?? 1;
	let atlas3Ready = false;
	const frameById = (k: number, id: string) => {
		const key = `${k}_${id}`;
		const f2 = FRAMES[key];
		const f = f2 ?? FRAMES3[key];
		if (!f) return null;
		let t = sub.get(key);
		if (!t) {
			const atlas = tex(f2 ? 'aud2_atlas' : 'aud3_atlas');
			if (!atlas) return null;
			if (!f2 && !atlas3Ready) {
				atlas3Ready = true;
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
		const k3 = f2 ? 1 : K3;
		// the idle frames of spectators 0-5 came back ~7 % larger
		const ts = (1 / k3) * (!f2 && id === 'idle' && k <= 5 ? 1 / 1.07 : 1);
		return { t, ax: (f.ax * k3) / f.w, ay: (f.ay * k3) / f.h, ts };
	};
	/** swap a spectator's painting with a cross-fade (the old one stays underneath) */
	const setFrame = (c: Char, id: string, fade: number) => {
		const r = frameById(c.k, id);
		if (!r || c.sprite.texture === r.t) return !!r;
		if (!still && c.sprite.texture !== PIXI.Texture.EMPTY && !c.ghost.visible) {
			c.ghost.texture = c.sprite.texture;
			c.ghost.anchor.copyFrom(c.sprite.anchor);
			c.ghost.tint = c.sprite.tint;
			c.ghost.visible = true;
			c.ghostTs = c.ts ?? 1;
			c.fadeT0 = time;
			c.fadeDur = fade;
		}
		c.sprite.texture = r.t;
		c.sprite.anchor.set(r.ax, r.ay);
		c.ts = r.ts;
		return true;
	};
	// round 6 loops (6 frames a second, cross-faded). cheerT2 changes the figure
	// (hats waved): kept only where it stays the same person on screen
	const CLAP_SEQ = ['clapO', 'clap', 'clapM', 'clap'];
	const T2_OK = new Set([1, 2, 6, 7, 9, 10, 11]);
	const cheerSeq = (k: number) => {
		const h = k === 5 ? 'cheer' : 'cheerH';
		return T2_OK.has(k) ? [h, 'cheer', 'cheerT2', 'cheer'] : [h, 'cheer'];
	};

	const show = (c: Char, pose: Pose) => {
		const r = frameTex(c.k, pose);
		if (!r) return false;
		if (c.sprite.texture !== PIXI.Texture.EMPTY && c.sprite.texture !== r.t && !still) {
			// cross-fade: the old pose stays underneath for 90 ms
			c.ghost.texture = c.sprite.texture;
			c.ghost.anchor.copyFrom(c.sprite.anchor);
			c.ghost.tint = c.sprite.tint;
			c.ghost.visible = true;
			c.fadeT0 = time;
			c.fadeDur = 0.12;
		}
		if (pose !== 'calm' && c.shown === 'calm') c.riseT0 = time;
		c.beat = -1;
		c.ghostTs = c.ts ?? 1;
		c.ts = 1;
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
		if (!house && type === 'portrait') {
			// round 4 (art lead, streamer: the phone lost the show): a cropped front
			// row along the two-row desk, in the base game and in the features
			// (phones keep the stage view), behind Pip
			const top = toMainY(canvas.height - 470 * stdScale);
			// round 11 (C6: an empty stage floor between the board and the desk): the front row rises higher
			const roomP = Math.min((canvas.height * 0.19) / main.scale, top - frameBottom + FRAME_GEOM.visibleH * 0.03 * board.scale);
			return { ok: roomP > 30, portrait: true, room: roomP, left: toMainX(0), deskTop: top, frameBottom, frameRight: toMainX(canvas.width), deskRight: toMainX(canvas.width), boardX: board.x, boardY: board.y, boardScale: board.scale };
		}
		if (finaleMode) {
			// along the bottom edge of the screen (the bar has stepped aside)
			const roomF = (canvas.height * (type === 'portrait' ? 0.085 : 0.13)) / main.scale;
			return { ok: true, room: roomF, left: toMainX(canvas.width * 0.02), deskTop: toMainY(canvas.height) - roomF * 0.1, frameBottom, frameRight: toMainX(canvas.width * 0.98), deskRight: toMainX(canvas.width * 0.98), boardX: toMainX(canvas.width / 2), boardY: board.y, boardScale: board.scale };
		}
		if (house) {
			// the wide shot: one row along the bar, as tall as the stage floor
			// under Pip's boots allows (never over him), ~15 % of the screen
			const feet = stateBigWin.pipFeet;
			const deskLeft = toMainX(canvas.width * 0.06);
			const roomH = Math.min((canvas.height * 0.15) / main.scale, Number.isFinite(feet.y) && feet.height > 0 ? deskTop - feet.y - 4 : 1e9);
			return { ok: ok && roomH > 26, room: roomH, left: deskLeft, deskTop, frameBottom, frameRight: deskRight, deskRight, boardX: board.x, boardY: board.y, boardScale: board.scale };
		}
		// far row: the heads rise over the footlights, up to the foot of the frame
		// round 6 (M9/M12): the bigger frame leaves less floor: the hats may rise over
		// its bottom moulding (9 % of the frame), never over the bottom row's cells
		const room = deskTop - frameBottom + FRAME_GEOM.visibleH * 0.05 * board.scale; // pass b: heads as large as in round 5b, up to the frame's foot moulding
		// from Pip's side (the stage zone's left edge) to the frame's right foot
		const left = Math.max(toMainX(0), stateBigWin.zone.left - 6);
		return { ok: ok && room > 34, room, left, deskTop, frameBottom, frameRight, deskRight, boardX: board.x, boardY: board.y, boardScale: board.scale };
	});

	$effect(() => {
		const p = place;
		// seated height above the desk: the far row fills the room, the near seats ~2x
		// round 4 (animation supervisor: a 40 px strip of hats at 920): the base row is
		// 1.3x, its heads overlap the frame's bottom rail
		// round 5b (animation supervisor: heads ~20 px at 920, reactions read as idle): 1.75x / 1.3x
		const sFar = Math.max(0.05, p.room / (H_REF * 0.9)) * (house ? 1.3 : 1.55);
		if (house) {
			const x0 = p.left + 80 * sFar;
			const x1 = p.deskRight - 80 * sFar;
			const row = [...chars].sort((a, b) => a.k - b.k);
			row.forEach((c, i) => {
				const closer = c.k % 2 === 1;
				c.s = sFar * (closer ? 1.12 : 1);
				c.x = x0 + ((x1 - x0) * i) / (row.length - 1);
				c.y = p.deskTop + H_REF * (closer ? 0.3 : 0.24) * sFar;
			});
			return;
		}
		if ((p as any).portrait) {
			// seven seats across the phone
			const sP = Math.max(0.05, p.room / (H_REF * 0.9)) * 0.82; // round 6 (M7): a lower, smaller front row, clear of Pip's boots and the sign
			const seats = [0, 2, 3, 5, 7, 8, 9];
			const row = chars.filter((c) => seats.includes(c.k)).sort((a, b) => a.k - b.k);
			for (const c of chars) c.sprite.visible = seats.includes(c.k);
			const xa = p.left + 55 * sP;
			const xb = p.deskRight - 55 * sP;
			row.forEach((c, i) => {
				const closer = i % 2 === 1;
				c.s = sP * (closer ? 1.1 : 0.98);
				c.x = xa + ((xb - xa) * i) / (row.length - 1);
				c.y = p.deskTop + H_REF * (closer ? 0.26 : 0.2) * sP;
			});
			// round 8 (P5: Pip's boots on the hats): the heads stay under the forestage lip
			// in front of his feet (PortraitApron); the row sinks behind the desk for it
			const feet = stateBigWin.pipFeet;
			if (Number.isFinite(feet.y) && feet.height > 0) {
				const lip = feet.y + 0.165 * ((p.deskRight - p.left) * 280) / 830; // PortraitApron: the lip sits 0.165 of the strip under his soles
				let top = Infinity;
				for (const c of row) {
					const r = frameTex(c.k, 'calm');
					if (r) top = Math.min(top, c.y - r.f.ay * c.s);
				}
				const shift = Number.isFinite(top) ? Math.max(0, Math.min(lip - top, p.room * 0.55)) : 0;
				for (const c of row) c.y += shift;
			}
			return;
		}
		for (const c of chars) c.sprite.visible = true;
		const far = chars.filter((c) => !c.near);
		const x0 = p.left + 70 * sFar;
		const x1 = p.frameRight - 40 * sFar;
		far.forEach((c, i) => {
			const closer = c.k % 2 === 1;
			c.s = sFar * (closer ? 1.1 : 0.98);
			c.x = x0 + ((x1 - x0) * i) / (far.length - 1);
			// the bust is cut by a straight line: it goes under the bar's top edge
			c.y = p.deskTop + H_REF * (closer ? 0.38 : 0.33) * sFar;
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
	let fadingIn = true;
	let sink = 0;
	let riseInT0 = -1;
	let time = 0;
	let lean = 0; // 0..1, everybody cranes toward the screen
	let leanUntil = 0;
	let leanT0 = -10; // when the crowd started craning
	let leanAmt = 0;
	let cheerLevel = 0;
	let cheering = false;
	let nextAct = 2.5;
	let nextOvation = 0;

	/** ask a spectator for a pose, `delay` s from now, held `hold` s */
	const pose = (c: Char, p: Pose, delay: number, hold: number) => {
		// round 4 (art lead: hats and raised hands over the Silver Reels TOTAL):
		// during the hold round the seats under the plaques applaud seated
		if (p === 'cheer' && context.stateGame.holdActive && Math.abs(c.x - place.boardX) < FRAME_GEOM.visibleW * 0.6 * place.boardScale) p = 'clap';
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
		for (const c of chars) c.shake = 1.2 + Math.random() * 0.4;
		some(5, 'clap', 1.4);
	};
	const groan = () => {
		for (const c of chars) c.sink = 0;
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
	// kid_windup 292x315 / kid_throw 324x346 (atlas px): feet anchor and the hand (kid_anchors.json x 0.72)
	const KID = { windup: { ax: 146, ay: 311, hx: 18, hy: 38 }, throw: { ax: 162, ay: 342, hx: 301, hy: 17 } };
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
				if (lean === 0) leanT0 = time;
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
			if (!(house || (place as any).portrait) || !newCoins?.length) return;
			if (newCoins.length > 1) everybody('cheer', 1.6, 0.03);
			else everybody('clap', 1.1);
		},
		holdCollect: ({ fullHouse }: any) => {
			if (house || (place as any).portrait) everybody(fullHouse ? 'cheer' : 'clap', fullHouse ? 3 : 1.6, 0.03);
		},
		encoreAdd: ({ wilds }: any) => {
			if ((house || (place as any).portrait) && wilds?.length) some(4, 'clap', 0.8);
		},
		pieGagPlay: () => {
			// the pie lands ~0.8 s after the throw: the house roars
			setTimeout(laugh, 820);
		},
		audienceReact: ({ kind }) => {
			if (kind === 'laugh') laugh();
			else if (kind === 'groan') groan();
			else if (kind === 'gasp') ((leanT0 = lean === 0 ? time : leanT0), (lean = 1), (leanUntil = time + 1.2));
			else if (kind === 'applause') everybody('clap', 1.4);
			else if (kind === 'ovation') everybody('cheer', 2.2, 0.03);
			// round 9 (A1): a wave runs along the row, left to right, 50 ms a seat
			else if (kind === 'wave') [...chars].sort((a, b) => a.x - b.x).forEach((c, i) => pose(c, 'cheer', i * 0.05, 0.55));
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
			throwT0 = time + 0.08;
			thrown = false;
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
		if (import.meta.env.DEV && !props.mode) (globalThis as any).__pixiApp = app.stateApp.pixiApplication;
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
			// eased in and out with the scene (the curtain, the wide shot), never a pop
			const wantA = props.visible && place.ok ? 1 : 0;
			// round 4: out in ~260 ms, back in ~320 ms, with the curtain
			// round 7 (T3c: a translucent crowd floated over the stage as it left): out in 110 ms, in place
			fadingIn = wantA;
			// round 7b (T3c: the 110 ms fade still left a translucent crowd over the stage): they
			// leave opaque, sinking out of the bottom of the shot (200 ms easeIn), never see-through
			if (wantA) {
				// round 9 (A7: the crowd popped back in at turbo): opaque, each head rises
				// back into its seat, 280 ms easeOutCubic, 30 ms apart along the row
				if (root.alpha < 0.99 && !still) riseInT0 = performance.now();
				sink = 0;
				root.alpha = 1;
			} else if (root.alpha > 0.01 && !still) {
				// round 8 (P3): out fully in 80 ms (a short sink with the fade) before the cloth moves
				sink = Math.min(1, sink + dt / 0.08);
				root.alpha = Math.max(0, 1 - sink);
				if (sink >= 1) root.alpha = 0;
			} else root.alpha = 0;
			root.visible = root.alpha > 0.01;
			if (root.visible) {
				time += dt;
				if (finaleMode && props.visible && time > nextOvation) {
					nextOvation = time + 1.9;
					cheerLevel = 3;
					everybody('cheer', 2.3, 0.03);
				}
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
		// lean: 280 ms backOut in, 300 ms out
		if (lean > 0) {
			const u = Math.min(1, (time - leanT0) / 0.28);
			leanAmt = 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
		} else leanAmt = Math.max(0, leanAmt - dt / 0.3);
		// idle acts: a glance, a couple leaning in to whisper, someone shifting in his seat
		if (!still && time > nextAct && !cheering && lean === 0) {
			nextAct = time + 1.5 + Math.random() * 1.5;
			const far = chars.filter((c) => !c.near);
			const r = Math.random();
			if (r < 0.45) {
				const i = Math.floor(Math.random() * (far.length - 1));
				const a = far[i];
				const b = far[i + 1];
				const hold = 1.4 + Math.random() * 1.2;
				a.actRot = 0.17;
				a.actDx = 0.08;
				b.actRot = -0.17;
				b.actDx = -0.08;
				a.actUntil = b.actUntil = time + hold;
			} else if (r < 0.8) {
				const c = chars[Math.floor(Math.random() * chars.length)];
				c.actRot = (Math.random() < 0.5 ? -1 : 1) * 0.12;
				c.actDx = 0;
				c.actUntil = time + 0.9 + Math.random();
			} else {
				const c = chars[Math.floor(Math.random() * chars.length)];
				c.pop = 0.6;
			}
		}
		// round 6 (N3): every spectator has his own bit of business every 4 to 6 s
		// (a head turn, a hat tip, a nudge to the neighbour): the row is never a still strip
		if (!still && !cheering && lean === 0) {
			for (let i = 0; i < chars.length; i++) {
				const c = chars[i];
				if (c.nextAct === undefined) c.nextAct = time + Math.random() * 5;
				if (time < c.nextAct || c.shown !== 'calm') continue;
				c.nextAct = time + 2.6 + Math.random() * 2.2;
				const r = Math.random();
				if (r < 0.45) {
					// round 6 art: his own idle painting (head turned, hat tipped, glasses lowered)
					c.idleUntil = time + 1.1 + Math.random() * 0.9;
				} else if (r < 0.6) {
					c.actRot = (Math.random() < 0.5 ? -1 : 1) * 0.13;
					c.actDx = 0;
					c.actUntil = time + 0.9 + Math.random() * 0.8;
				} else if (r < 0.78) {
					// hat tip: a nod forward and back
					c.actRot = (c.x < p.boardX ? 1 : -1) * 0.08;
					c.actDx = 0;
					c.actUntil = time + 0.45;
					c.pop = 0.5;
				} else {
					const n = chars[i + 1] && !chars[i + 1].near === !c.near ? chars[i + 1] : chars[i - 1];
					c.actRot = n && n.x > c.x ? 0.16 : -0.16;
					c.actDx = n && n.x > c.x ? 0.07 : -0.07;
					c.actUntil = time + 1.1 + Math.random() * 0.6;
					if (n && n.shown === 'calm') {
						n.actRot = -c.actRot * 0.7;
						n.actDx = -c.actDx * 0.5;
						n.actUntil = time + 0.25 + 1.0;
					}
				}
			}
		}
		for (const c of chars) {
			if (!c.sprite.texture || c.sprite.texture === PIXI.Texture.EMPTY) show(c, 'calm');
			// pose changes: a swap with a little squash, never a hard cut
			if (c.want !== 'calm' && time > c.until) c.want = 'calm';
			if (c.want !== c.shown && time >= c.wantAt) {
				show(c, c.want);
			}
			if (c.shown === 'calm' && !still && !(c.k === THROWER && throwT0 >= 0)) setFrame(c, time < (c.idleUntil ?? 0) ? 'idle' : 'calm', 0.18);
			if (still) {
				c.sprite.position.set(c.x, c.y);
				c.sprite.scale.set(c.s);
				c.sprite.rotation = 0;
				continue;
			}
			const h = H_REF * c.s;
			// round 7 (T1: the idle row read as a still photograph): whoever has a bit of
			// business sits up a quarter of a head for it (eased ~400 ms), so the event is
			// seen over the hat line; everybody sways a pixel or two
			const acting = time < c.actUntil || time < (c.idleUntil ?? 0);
			c.lift = (c.lift ?? 0) + ((acting && c.shown === 'calm' ? 1 : 0) - (c.lift ?? 0)) * Math.min(1, dt * 6);
			let rotT = time < c.actUntil ? c.actRot * 1.4 : 0;
			let dx = (time < c.actUntil ? c.actDx * h : 0) + Math.sin(time * 0.9 + c.phase * 2.1) * 0.014 * h;
			let dyT = Math.sin(time * c.speed * 2 + c.phase) * 0.035 * h; // round 6 (N3): breathing 0.035 h
			let dyNow = -0.13 * h * (c.lift ?? 0) - 0.16 * h * Math.min(1, c.shake); // timed moves (lean, slump), added after the smoothing
			let rotNow = 0;
			let sx = 1;
			let sy = 1;
			if (leanAmt > 0.001) {
				// everybody cranes toward the screen: up 0.16 h, heads toward the board
				// (280 ms backOut in, eased out)
				rotNow += (c.x < p.boardX ? 0.1 : -0.1) * (c.near ? 1.2 : 1) * leanAmt;
				dyNow -= 0.16 * h * leanAmt;
				sy *= 1 + 0.04 * leanAmt;
			}
			if (c.shown === 'clap') {
				// hands flutter at ~6 Hz, the shoulders bob with them
				// two hand frames at 6 Hz (apart / together), raised over the hat line
				// round 6 (N3: a binary pulse at 12 Hz read as a strobe): one sine at 6 Hz
				// drives the squeeze and the bob, nothing switches
				// round 6 art: hands apart / together / meeting, 6 frames a second, each
				// change a 120 ms cross-fade; the shoulders bob in phase (one bob per clap)
				const ph = time * 6 * turbo + c.phase * 1.3;
				const beat = Math.floor(ph) % CLAP_SEQ.length;
				if (beat !== c.beat) {
					c.beat = beat;
					setFrame(c, CLAP_SEQ[beat], 0.12);
				}
				const sn = Math.sin((ph / 2) * Math.PI * 2);
				sx *= 1 - 0.04 * sn;
				sy *= 1 + 0.035 * sn;
				dyNow -= 0.04 * h * (0.5 + 0.5 * sn);
				dyT -= 0.14 * h; // pass b: they sit up to clap, the hands clear the bar's edge
				rotT += 0.04 * Math.sin(time * 3 + c.phase);
			} else if (c.shown === 'cheer') {
				// round 5b: a real jump (was 0.09 h), and the arms alternate between the two
				// raised paintings at 6 Hz
				// round 6 art: arms half raised / up / hats waved, 6 frames a second,
				// cross-faded (150 ms into and out of the hat wave)
				const seq = cheerSeq(c.k);
				const beat = Math.floor(time * 6 * turbo + c.phase * 1.5) % seq.length;
				if (beat !== c.beat) {
					const wave = seq[beat] === 'cheerT2' || seq[(beat + seq.length - 1) % seq.length] === 'cheerT2';
					c.beat = beat;
					setFrame(c, seq[beat], wave ? 0.16 : 0.13);
				}
				const amp = 0.2 + cheerLevel * 0.035;
				dyT -= Math.abs(Math.sin((time + c.phase * 0.21) * (7.5 + cheerLevel) * turbo)) * amp * h;
				rotT += Math.sin(time * 5.2 + c.phase) * (0.09 + cheerLevel * 0.015);
			}
			if (c.shake > 0.01) {
				// laughter / a boo: the shoulders shake
				// round 7 (T1: the laugh was a light bob): they sit up and rock with it
				// round 7b (T1: the laugh read as a light bob): a bigger, slower rock (about 2 Hz)
				// and a deeper heave, the head thrown back on each peal
				rotT += (Math.sin(time * 13 + c.phase) * 0.2 - 0.06) * Math.min(1, c.shake);
				dyT -= Math.abs(Math.sin(time * 6.5 + c.phase)) * 0.26 * h * Math.min(1, c.shake);
				c.shake = Math.max(0, c.shake - dt * 0.8);
			}
			if (c.sink >= 0) {
				// the groan: 350 ms down (cubicOut), held 0.9 s, 600 ms back (sineInOut)
				c.sink += dt;
				const t = c.sink;
				let u = 0;
				if (t < 0.35) u = 1 - (1 - t / 0.35) ** 3;
				else if (t < 1.25) u = 1;
				else if (t < 1.85) u = 0.5 + 0.5 * Math.cos(((t - 1.25) / 0.6) * Math.PI);
				else c.sink = -1;
				dyNow += u * 0.14 * h;
				rotNow += u * (c.x < p.boardX ? -0.09 : 0.09);
			}
			// the boy's wind-up and throw
			const kidW = c.k === THROWER && throwT0 >= 0 ? tex('kid_windup') : undefined;
			const kidT = kidW ? tex('kid_throw') : undefined;
			if (kidW && kidT && time >= throwT0) {
				// round 4 art: the boy really gets up (two paintings cut from edits of
				// the row: wind-up with the tomato cocked, then the arm thrown out)
				const since = time - throwT0;
				const out = since >= WIND;
				const K = out ? KID.throw : KID.windup;
				const t = out ? kidT : kidW;
				// round 6 (N4: he appeared standing): 120 ms seated lean first, then he
				// RISES from his seat (220 ms backOut from behind the desk), cross-faded
				const LEAN = 0.12;
				if (since < LEAN) {
					rotT = 0.09 * (since / LEAN);
					dyNow += 0.03 * h * (since / LEAN);
				} else {
					// round 8 (P3): the seat's painting steps out, the boy's own sprite (alpha 1)
					// rises 280 ms backOut from behind the seat line; he sinks back 250 ms at the end
					c.sprite.visible = false;
					c.ghost.visible = false;
					kidSprite.visible = true;
					kidSprite.alpha = 1;
					kidSprite.tint = c.sprite.tint;
					if (kidSprite.texture !== t) {
						kidSprite.texture = t;
						kidSprite.anchor.set(K.ax / t.width, K.ay / t.height);
					}
					const ur = Math.min(1, (since - LEAN) / 0.28);
					const END = WIND + 0.6;
					const down = since > END - 0.25 ? Math.min(1, (since - (END - 0.25)) / 0.25) ** 2 : 0;
					const off = ((1 - easeOutBack(ur)) + down) * 0.85 * h;
					rotT = out ? 0.1 * (1 - easeOut(Math.min(1, (since - WIND) / 0.2))) - 0.04 : -0.07 * easeOut(Math.min(1, (since - LEAN) / (WIND - LEAN)));
					kidSprite.position.set(c.x, c.y + off);
					kidSprite.rotation = c.rot;
					kidSprite.scale.set(c.s);
					// the seat line: the boy's own feet line, everything under it is behind the row
					const line = c.y + 0.02 * h;
					kidMask.clear().rect(c.x - 3 * h, line - 4 * h, 6 * h, 4 * h).fill(0xffffff);
				}
				if (out && !thrown) {
					thrown = true;
					throwTomato(new PIXI.Point(c.x + (K.hx - K.ax) * c.s, c.y + (K.hy - K.ay) * c.s));
				}
				if (since > WIND + 0.6) {
					throwT0 = -1;
					kidSprite.visible = false;
					c.sprite.visible = true;
					c.ghost.visible = false;
					c.sprite.alpha = 1;
					c.want = 'calm';
					c.riseT0 = time;
				}
			} else if (c.k === THROWER && throwT0 >= 0) {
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
			c.rot += (rotT - c.rot) * Math.min(1, dt * (c.k === THROWER && throwT0 >= 0 ? 9 : 7));
			c.dy += (dyT - c.dy) * Math.min(1, dt * 16);
			// the swap's squash: down on the change, a small overshoot up
			if (c.pop > 0.01) {
				const u = 1 - c.pop;
				sy *= 1 + 0.1 * Math.sin(u * Math.PI * 2.2) * c.pop;
				sx *= 1 - 0.05 * Math.sin(u * Math.PI * 2.2) * c.pop;
				c.pop = Math.max(0, c.pop - dt * 4.2);
			}
			if (c.shown !== 'calm') {
				// the rise into a reaction: up a quarter of a head and more, 220 ms backOut
				const u = Math.min(1, (time - c.riseT0) / 0.22);
				dyNow -= (c.shown === 'clap' ? 0.1 : 0.15) * h * easeOutBack(u);
			}
			let riseIn = 0;
			if (fadingIn && riseInT0 > 0) {
				const ord = chars.indexOf(c);
				const ru = Math.min(1, Math.max(0, (performance.now() - riseInT0 - ord * 30) / 280));
				riseIn = (1 - (1 - (1 - ru) ** 3)) * h * 1.4;
			}
			c.sprite.position.set(c.x + dx, c.y + c.dy + dyNow + (fadingIn ? riseIn : sink * sink * h * 1.4));
			c.sprite.rotation = c.rot + rotNow;
			c.sprite.scale.set(c.s * sx * (c.ts ?? 1), c.s * sy * (c.ts ?? 1));
			if (c.ghost.visible) {
				const f = (time - c.fadeT0) / (c.fadeDur || 0.09);
				if (f >= 1) {
					c.ghost.visible = false;
					c.sprite.alpha = 1;
				} else {
					c.sprite.alpha = f;
					c.ghost.position.copyFrom(c.sprite.position);
					c.ghost.rotation = c.sprite.rotation;
					c.ghost.scale.set(c.s * sx * (c.ghostTs ?? 1), c.s * sy * (c.ghostTs ?? 1));
				}
			}
			// round 7b (T10: a reaction cross-fade started on the same frame still showed him
			// see-through): the boy is solid for the whole throw, never cross-faded
			if (c.k === THROWER && throwT0 >= 0 && (kidW ? c.sprite.texture === kidW || c.sprite.texture === kidT : false)) {
				c.ghost.visible = false;
				c.sprite.alpha = 1;
			}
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
