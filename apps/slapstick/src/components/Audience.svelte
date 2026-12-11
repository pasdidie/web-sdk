<script lang="ts" module>
	export type EmitterEventAudience =
		// a losing spin, rarely (game/lossGags.ts): a spectator boos, and throws a
		// tomato at the screen once the tomato art exists
		{ type: 'audienceBoo' };
</script>

<script lang="ts">
	/**
	 * The front row of the house (user request: "un public animé"). Spectators
	 * seen from behind, cut from ONE Gemini edit of the theatre painting
	 * (tools/assets/build_audience_fx.py -> game/audience.json): two seat
	 * groups as plates, every head its own sprite pivoting at the neck.
	 * They sit in front of the stage, over the footlights, their seat backs
	 * under the bet bar, heads never over the reels. Desktop base game only
	 * (phones: no room under the frame; free spins: the gala floor is lower).
	 *
	 * Life: staggered breathing bobs and slow head turns; they lean in on
	 * anticipation, nod on small wins, bounce on medium wins, cheer for as long
	 * as a big-win card is up (harder each tier). On a rare losing spin one of
	 * them shakes his head (audienceBoo) and, when the tomato art is present
	 * (fx_tomato_whole / _flight / _splat), throws one at the screen: it arcs
	 * to the board glass, splats, slides down and fades. Reduced motion: still.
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
	import LAYOUT from '../game/audience.json';

	type Props = { visible: boolean };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();

	const root = new PIXI.Container();
	root.eventMode = 'none';
	parent.addToParent(root);

	type Head = { sprite: PIXI.Sprite; key: string; px: number; py: number; phase: number; speed: number; turn: number; turnTarget: number; nextTurn: number; boo: number; jump: number };
	type Group = { box: PIXI.Container; plate: PIXI.Sprite; key: string; art: (typeof LAYOUT.groups)[number]; heads: Head[] };

	// right-hand group first: it is laid out from Pip's side toward the right edge
	const groups: Group[] = [LAYOUT.groups[1], LAYOUT.groups[0]].map((art) => {
		const box = new PIXI.Container();
		const plate = new PIXI.Sprite(PIXI.Texture.EMPTY);
		plate.position.set(0, 0);
		const heads: Head[] = art.heads.map((h, i) => {
			const sprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
			// pivot at the neck (art px, relative to the group plate)
			sprite.anchor.set((h.neck[0] - h.x) / h.w, Math.min(0.98, (h.neck[1] - h.y) / h.h));
			sprite.position.set(h.neck[0] - art.x, Math.min(h.neck[1], h.y + h.h * 0.98) - art.y);
			return { sprite, key: h.key, px: h.neck[0] - art.x, py: Math.min(h.neck[1], h.y + h.h * 0.98) - art.y, phase: i * 1.7 + art.x * 0.01, speed: 0.55 + ((i * 37) % 10) / 30, turn: 0, turnTarget: 0, nextTurn: 2 + i * 1.3, boo: -1, jump: 0 };
		});
		// heads behind the plate's seat backs? no: the plate has holes where
		// the heads are, the heads go on top (their necks overlap the plate)
		box.addChild(plate);
		for (const h of heads) box.addChild(h.sprite);
		root.addChild(box);
		return { box, plate, key: art.key, art, heads };
	});

	// tomatoes: over the audience, aimed at the board glass. judge round 12
	// (portrait: no front row on screen, the boo showed nothing): the tomato
	// layer lives on its own, so on phones the hidden house still throws one
	// from the wings
	const fx = new PIXI.Container();
	fx.eventMode = 'none';
	parent.addToParent(fx);

	// ------------------------------------------------------------ layout
	const tex = (key: string) => app.stateApp.loadedAssets?.[key] as PIXI.Texture | undefined;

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
		const right = toMainX(canvas.width);
		const ok = type === 'desktop' && context.stateGame.gameType === 'basegame';
		// art y 645 (the shoulders) sits on the desk top, the bar hides the seats; the head tops (art
		// ~541) stay under the frame's lower moulding
		const SEAT = 645;
		const HEADTOP = 541;
		const room = deskTop - frameBottom + 22 / main.scale;
		const s = Math.max(0, Math.min(board.scale * 1.6, room / (SEAT - HEADTOP)));
		// from Pip's side (the stage zone's left edge) toward the right edge
		const left = Math.max(toMainX(0), stateBigWin.zone.left - 10);
		if (import.meta.env.DEV) (globalThis as any).__audPlace = { deskTop, frameBottom, room, s, mainScale: main.scale, boardScale: board.scale };
		return { ok: ok && s > 0.35 && room > 40, s, left, y: deskTop - SEAT * s, right, boardX: board.x, boardY: board.y, boardScale: board.scale };
	});

	$effect(() => {
		const p = place;
		root.visible = props.visible && p.ok;
		let x = p.left;
		for (const g of groups) {
			g.box.scale.set(p.s);
			g.box.position.set(x, p.y + g.art.y * p.s);
			// a group's first columns are bare seat backs: tuck them under the previous one
			x += (g.art.w - 40) * p.s;
		}
	});

	// ------------------------------------------------------------ reactions
	let mood: 'idle' | 'lean' | 'nod' | 'bounce' | 'cheer' = 'idle';
	let moodUntil = 0;
	let cheerLevel = 0;
	let time = 0;

	const setMood = (m: typeof mood, ms: number) => {
		mood = m;
		moodUntil = time + ms / 1000;
	};

	type Tomato = { stage: 'fly' | 'splat'; t0: number; from: PIXI.Point; to: PIXI.Point; apex: PIXI.Point; sprite: PIXI.Sprite };
	const tomatoes: Tomato[] = [];
	// judge round 15 (a splat stuck on the glass for several spins, over the next
	// win's plaque): tomatoes run on the wall clock, not on the crowd's clamped
	// clock (which slows down with the frame rate), and any tomato still on
	// screen is wiped when a spin starts or a win shows
	const wall = () => performance.now() / 1000;
	const clearTomatoes = () => {
		for (const tm of tomatoes) tm.sprite.destroy();
		tomatoes.length = 0;
	};

	const throwTomato = (head: Head | null, g: Group | null) => {
		const whole = tex('fx_tomato_whole');
		const flight = tex('fx_tomato_flight');
		const splat = tex('fx_tomato_splat');
		if (!whole || !flight || !splat) return; // art not there yet: the boo alone
		const p = place;
		// no house on screen (phones): it comes in from the wings, at the height
		// of the board's lower edge, from the side away from Pip
		const main = context.stateLayoutDerived.mainLayout();
		const canvas = context.stateLayoutDerived.canvasSizes();
		const edgeL = main.width / 2 - canvas.width / 2 / main.scale;
		const edgeR = main.width / 2 + canvas.width / 2 / main.scale;
		const pipLeft = stateBigWin.pipFeet.x < p.boardX;
		const from =
			head && g
				? new PIXI.Point(g.box.x + head.px * p.s, g.box.y + (head.py - 40) * p.s)
				: new PIXI.Point(pipLeft ? edgeR + 60 : edgeL - 60, p.boardY + 1.2 * SYMBOL_SIZE * p.boardScale);
		// judge round 8 (a ~20 px tomato on the top moulding nobody saw): it
		// splats on the board GLASS, over a reel. A losing spin has no amount
		// on screen, the splat is gone within ~1.1 s and never reaches the bar.
		const to = new PIXI.Point(
			p.boardX + (Math.random() - 0.5) * 1.6 * SYMBOL_SIZE * p.boardScale,
			p.boardY + (Math.random() - 0.6) * 0.9 * SYMBOL_SIZE * p.boardScale,
		);
		const apex = new PIXI.Point((from.x + to.x) / 2, Math.min(from.y, to.y) - (head ? 220 : 140) * p.boardScale);
		const sprite = new PIXI.Sprite(flight);
		sprite.anchor.set(0.5);
		fx.addChild(sprite);
		tomatoes.push({ stage: 'fly', t0: wall(), from, to, apex, sprite });
		context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_pie_throw' });
	};

	context.eventEmitter.subscribeOnMount({
		pipMood: ({ mood: m }) => {
			if (m === 'crank') clearTomatoes();
			if (m === 'anticipation') setMood('lean', 4000);
			else if (m === 'winSmall') setMood('nod', 1400);
			else if (m === 'winMedium') setMood('bounce', 1800);
			else if (m === 'winBig') ((cheerLevel = Math.max(cheerLevel, 0)), setMood('cheer', 60000));
			else if (m === 'idle' && mood === 'lean') setMood('idle', 0);
		},
		winTier: ({ tier }) => {
			cheerLevel = tier;
			setMood('cheer', 60000);
		},
		winShow: () => clearTomatoes(),
		winHide: () => {
			if (mood === 'cheer') setMood('idle', 0);
			cheerLevel = 0;
		},
		audienceBoo: () => {
			if (still || !props.visible || context.stateGame.gameType !== 'basegame') return;
			if (!root.visible) {
				// phones: an unseen spectator boos from the house and the tomato flies in
				context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_honk' });
				setTimeout(() => throwTomato(null, null), 360);
				return;
			}
			const all = groups.flatMap((g) => g.heads.map((h) => ({ h, g })));
			const pick = all[Math.floor(Math.random() * all.length)];
			pick.h.boo = time;
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_honk' });
			setTimeout(() => throwTomato(pick.h, pick.g), 520);
		},
	});

	// ------------------------------------------------------------ ticker
	const FLY = 0.6;
	// stuck on the glass a moment, then it slides down and fades (~1.1 s)
	const SPLAT = 1.15;
	const easeOutBack = (u: number) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2;

	onMount(() => {
		if (import.meta.env.DEV) (globalThis as any).__fxEmit = (e: any) => context.eventEmitter.broadcast(e);
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			time += dt;
			for (const g of groups) {
				const t = tex(g.key);
				if (t && g.plate.texture !== t) g.plate.texture = t;
				for (const h of g.heads) {
					const ht = tex(h.key);
					if (ht && h.sprite.texture !== ht) h.sprite.texture = ht;
				}
			}
			if (time > moodUntil && mood !== 'idle' && mood !== 'cheer') mood = 'idle';
			const cheering = mood === 'cheer' && stateBigWin.active;
			if (mood === 'cheer' && !stateBigWin.active && time > moodUntil - 59) mood = 'idle';
			const turbo = stateBet.isTurbo ? 1.5 : 1;
			for (const g of groups) {
				for (const h of g.heads) {
					if (still) {
						h.sprite.position.set(h.px, h.py);
						h.sprite.rotation = 0;
						continue;
					}
					// idle: breathing bob, an occasional glance left / right
					if (time > h.nextTurn) {
						h.turnTarget = Math.random() < 0.4 ? 0 : (Math.random() - 0.5) * 0.12;
						h.nextTurn = time + 3 + Math.random() * 6;
					}
					let target = h.turnTarget;
					let dy = Math.sin(time * h.speed * 2 + h.phase) * 1.1;
					if (mood === 'lean') {
						// everybody cranes toward the screen (up and a little forward)
						target = g.box.x + h.px * g.box.scale.x < place.boardX ? 0.05 : -0.05;
						dy -= 5;
					} else if (mood === 'nod') {
						dy += Math.max(0, Math.sin((time - (moodUntil - 1.4)) * 9 + h.phase)) * 3;
					} else if (mood === 'bounce') {
						dy -= Math.abs(Math.sin((time + h.phase * 0.15) * 9 * turbo)) * 7;
					} else if (cheering) {
						const amp = 7 + cheerLevel * 2.5;
						dy -= Math.abs(Math.sin((time + h.phase * 0.21) * (8 + cheerLevel) * turbo)) * amp;
						target = Math.sin(time * 5 + h.phase) * (0.06 + cheerLevel * 0.01);
					}
					// the boo: three firm head shakes over ~0.9 s
					if (h.boo >= 0) {
						const u = (time - h.boo) / 0.9;
						if (u >= 1) h.boo = -1;
						else target = Math.sin(u * Math.PI * 6) * 0.16 * (1 - u);
					}
					h.turn += (target - h.turn) * Math.min(1, dt * 7);
					h.jump += (dy - h.jump) * Math.min(1, dt * 14);
					h.sprite.position.set(h.px, h.py + h.jump);
					h.sprite.rotation = h.turn;
				}
			}
			// tomatoes
			for (let i = tomatoes.length - 1; i >= 0; i--) {
				const tm = tomatoes[i];
				const s = place.boardScale;
				if (tm.stage === 'fly') {
					const u = Math.min(1, (wall() - tm.t0) / FLY);
					const a = 1 - u;
					tm.sprite.x = a * a * tm.from.x + 2 * a * u * tm.apex.x + u * u * tm.to.x;
					tm.sprite.y = a * a * tm.from.y + 2 * a * u * tm.apex.y + u * u * tm.to.y;
					tm.sprite.rotation = u * Math.PI * 3;
					// judge round 8: ~3x bigger, it grows as it comes at the screen
					const size = SYMBOL_SIZE * s * (0.7 + u * 0.9);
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
			if (import.meta.env.DEV) (globalThis as any).__aud = { mood, cheerLevel, visible: root.visible, s: place.s, tomatoes: tomatoes.length };
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => () => {
		try {
			root.removeFromParent();
			if (!root.destroyed) root.destroy({ children: true });
			fx.removeFromParent();
			if (!fx.destroyed) fx.destroy({ children: true });
		} catch {
			/* renderer already torn down */
		}
	});
</script>
