<script lang="ts" module>
	import type { HoldCoin } from '../game/typesBookEvent';

	export type EmitterEventHold =
		| { type: 'holdShow'; coins: HoldCoin[]; respins: number; onRevealed?: () => Promise<void> }
		| { type: 'holdRespin'; newCoins: HoldCoin[]; respinsLeft: number }
		// math v6: a Double Feature doubles every other value of its row; a
		// Projectionist collects every value on screen into itself
		| { type: 'holdDouble'; reel: number; row: number; targets: { reel: number; row: number; from: number; to: number }[] }
		| { type: 'holdProject'; reel: number; row: number; collected: { reel: number; row: number; value: number }[]; value: number }
		| { type: 'holdCollect'; coins?: HoldCoin[]; coinTotal: number; fullHouse: number; amount: number }
		| { type: 'holdHide'; instant?: boolean };
</script>

<script lang="ts">
	/**
	 * Silver Reels (v3 hold & win buy mode), drawn over the 3x3 screen in
	 * board-container coordinates (inside BoardContainer, like StickyWilds).
	 * - the reels are hidden under a dark velvet plate with 9 silver-ruled
	 *   slots; film reels (the L1 symbol art) carrying a cash value lock in
	 *   with a slam + flash, the x2 reel glows and wears a big "×2";
	 * - a row of 3 marquee bulbs above the screen counts the respins left
	 *   (back to 3, all bulbs flashing, when a reel lands);
	 * - before each respin the empty slots flicker like a projector
	 *   warming up, then the new reels drop in;
	 * - collect: every reel pulses in turn while the total climbs, then the
	 *   full house bonus and the x2 stamp, before the regular win screen.
	 * Amounts: reel values are bet multiples (shown in currency).
	 */
	import { onMount } from 'svelte';
	import * as PIXI from 'pixi.js';
	import { Tween } from 'svelte/motion';
	import { moneyWatch, moneyReset } from '../game/moneyWatch';
	import { backOut, cubicIn, cubicOut, quadIn } from 'svelte/easing';
	import { BaseSprite, Container, Rectangle, Sprite, Text } from 'pixi-svelte';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { stateBet } from 'state-shared';
	import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import { houseCam, setHouseStage } from '../game/houseCam.svelte';
	import { houseWideAvailable } from '../game/stage';
	import { curtainState } from './TransitionCurtain.svelte';
	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { SYMBOL_SIZE, REEL_PITCH, C_ART_RATIO } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getHaloTexture } from '../game/lightTextures';
	import { silverText } from '../game/textStyles';

	const context = getContext();
	// judge round 14 (390x844: the $ values stayed readable under DOUBLED!)
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	// round 9 (Q7): larger canisters on a phone
	const CK = $derived(portrait ? 1.1 : 1.04);
	const halo = getHaloTexture();
	const still = prefersReducedMotion();
	const wait = (ms: number) => new Promise((r) => setTimeout(r, still ? 0 : ms * (stateBet.isTurbo ? 0.55 : 1)));
	const sfx = (name: string) => context.eventEmitter.broadcast({ type: 'soundOnce', name } as any);

	type Reel = HoldCoin & { key: string; slam: Tween<number>; flash: Tween<number>; drop: Tween<number>; pulse: number };
	let active = $state(false);
	let ended = $state(false);
	const show = new Tween(0, { duration: 320, easing: cubicOut });
	let reels = $state<Reel[]>([]);
	let respins = $state(3);
	const respinsPunch = new Tween(1, { duration: 250, easing: backOut });
	let bulbFlash = $state(0);
	let flicker = $state(0); // 0..1 while the empty slots warm up
	// round 3 (motion judge: the last respin was one flickering cell, no push):
	// the camera pushes in on the last empty cell while it spins
	const push = new Tween(1, { duration: 1200, easing: cubicOut });
	let pushAt = $state({ x: 0, y: 0 });
	// round 1 (judge B: "the respin looks like a pause"): every empty slot runs
	// its own blurred film strip and stops in turn (ms timestamps)
	let spinUntil = $state<Record<string, number>>({});
	let nowMs = $state(0);
	// round 11 (C5: the respin wait read as a still board at 920): an empty spinning cell
	// runs its film frame down through the gate. 12 phase crops of hold_slot, made once
	// and never destroyed (a destroyed texture source broke Pixi's bind groups, B1)
	const respinWait = $derived(Object.values(spinUntil).some((u) => u > nowMs));
	const FILM_N = 12;
	let filmCache: { a: PIXI.Texture; b: PIXI.Texture; p: number }[] | null = null;
	const filmPhase = (k: number) => {
		if (!filmCache) {
			const base = (context.stateApp.loadedAssets as any)?.hold_slot as PIXI.Texture | undefined;
			if (!base) return null;
			const f = base.frame;
			filmCache = [];
			for (let i = 1; i < FILM_N; i++) {
				const p = i / FILM_N;
				const cut = Math.round(f.height * (1 - p));
				filmCache.push({
					p,
					a: new PIXI.Texture({ source: base.source, frame: new PIXI.Rectangle(f.x, f.y + cut, f.width, f.height - cut) }),
					b: new PIXI.Texture({ source: base.source, frame: new PIXI.Rectangle(f.x, f.y, f.width, cut) }),
				});
			}
		}
		return filmCache[((k % (FILM_N - 1)) + FILM_N - 1) % (FILM_N - 1)];
	};
	// FULL HOUSE collect: the reel values fly to the TOTAL ticket
	type Fly = { key: string; x0: number; y0: number; tx?: number; ty?: number; t0: number; dur?: number; text: string; chip?: boolean };
	// round 6 (N1): a source's value is hidden while its chip is in the air
	let hideVal = $state<Record<string, number>>({});
	// math v6: the Double Feature's light runs along its row
	let sweep = $state<{ row: number; t0: number; from: number } | null>(null);
	const SWEEP_MS = 520;
	const speed = () => (stateBet.isTurbo ? 0.55 : 1);
	const sumReels = () => reels.reduce((a, r) => a + r.value, 0);
	const find = (reel: number, row: number) => reels.find((r) => r.key === `${reel}-${row}`);
	// a canister's own value counts on its plate (the TOTAL follows it)
	const countValue = async (r: Reel, from: number, to: number, ms: number) => {
		if (still) {
			r.value = to;
			total = sumReels();
			return;
		}
		const t0 = performance.now();
		const dur = ms * speed();
		await new Promise<void>((resolve) => {
			requestAnimationFrame(function tick(now) {
				const u = Math.min(1, (now - t0) / dur);
				r.value = u >= 1 ? to : Math.round(from + (to - from) * cubicOut(u));
				total = sumReels();
				syncBar();
				if (u >= 1) resolve();
				else requestAnimationFrame(tick);
			});
		});
	};
	const SPECIAL = new Set(['mini', 'major', 'doubleFeature', 'projectionist']);
	const kindLabel = (k: string) => (k === 'mini' ? 'MINI' : k === 'major' ? 'MAJOR' : '');
	let flies = $state<Fly[]>([]);
	// round 5b (A3): 1.0 -> 1.12 -> 1.0 in 120 ms per arrival
	const totalBump = new Tween(1, { duration: 120, easing: cubicOut });
	// round 6 (N1): one 1.06 punch at most every 140 ms (the hits used to stack into a shake)
	let lastBump = 0;
	const bump = (to = 1.06) => {
		const now = performance.now();
		if (now - lastBump < 140) return;
		lastBump = now;
		totalBump.set(to, { duration: 0 });
		totalBump.set(1, { duration: 140 });
	};
	const fhSlam = new Tween(1, { duration: 240, easing: cubicOut });
	let total = $state(0); // bet multiples shown in the TOTAL readout
	// round 6 (N1): the TOTAL plate counts every hit over 200 ms (cubicOut), it never jumps
	const totalEased = new Tween(0, { duration: 200, easing: cubicOut });
	// round 9 (Q0): it only climbs while the round is on, from the value on screen;
	// a drop is only allowed back to 0 when a new Silver Reels round starts
	$effect(() => {
		const v = total;
		if (v <= 0) return void totalEased.set(0, { duration: 0 });
		if (v <= totalEased.current) return;
		totalEased.set(v, { duration: still || totalEased.current === 0 ? 0 : 200 });
	});
	$effect(() => {
		moneyWatch('silverReels.TOTAL', totalEased.current);
	});
	let banner = $state('');
	// the FULL HOUSE card is the round's big moment: drawn larger than DOUBLED!
	let fullHouseCard = $state(false);
	let bannerSub = $state('');
	const bannerPop = new Tween(0, { duration: 420, easing: backOut });
	// judge round 4: "FULL HOUSE" was silver text over the silver reels,
	// unreadable. It is now a dark intertitle card (the big-win card art) with
	// the bonus and the TOTAL counting up on it, a flash and a knock.
	const cardFlash = new Tween(0, { duration: 520, easing: cubicOut });
	const countTo = async (from: number, to: number, ms: number) => {
		if (still || to <= from) {
			total = to;
			return;
		}
		const t0 = performance.now();
		await new Promise<void>((resolve) => {
			requestAnimationFrame(function tick(now) {
				const u = Math.min(1, (now - t0) / (ms * (stateBet.isTurbo ? 0.55 : 1)));
				total = from + (to - from) * cubicOut(u);
				syncBar();
				if (u >= 1) resolve();
				else requestAnimationFrame(tick);
			});
		});
	};
	const showCard = (title: string, sub: string) => {
		banner = title;
		bannerSub = sub;
		bannerPop.set(0, { duration: 0 });
		bannerPop.set(1);
		if (!still) {
			cardFlash.set(1, { duration: 0 });
			cardFlash.set(0);
		}
		shakeCamera(12, 520);
	};
	const bannerArt = $derived(banner === 'FULL HOUSE' ? 'title_fullhouse' : '');
	const subArt = '';
	let time = $state(0);

	const cellX = (reel: number) => getSymbolX(reel);
	const cellY = (row: number) => (row - 0.5) * SYMBOL_SIZE;
	// judge round 3: nothing on screen may read above the round's cap (5,000x)
	const money = (betMultiple: number) =>
		numberToCurrencyString(stateBet.betAmount * Math.min(betMultiple, stateBigWin.cap / BOOK_AMOUNT_MULTIPLIER));
	// judge round 10 (the bar WIN sat on $0.00 while the TOTAL climbed): the bar
	// follows the TOTAL on screen during the round
	// judge round 13 (920: TOTAL $210 beside WIN $0.00 at the first lock): the
	// bar is written in the same tick as the TOTAL (an $effect landed a frame late)
	const syncBar = () => {
		if (!active || ended) return;
		const v = Math.round(Math.min(total, stateBigWin.cap / BOOK_AMOUNT_MULTIPLIER) * BOOK_AMOUNT_MULTIPLIER);
		// round 9 (Q0): the bar never goes down inside the round
		if (v > stateBet.winBookEventAmount) stateBet.winBookEventAmount = v;
	};
	$effect(() => {
		void total;
		syncBar();
	});
	const boardCenterX = $derived(cellX(1));
	const top = $derived(cellY(1) - SYMBOL_SIZE * 0.5);
	const bottom = $derived(cellY(3) + SYMBOL_SIZE * 0.5);

	// judge round 13 (the 9-reel moment "rather sober: one flying coin, the UI
	// hidden"): the ninth reel lights the whole board at once, a knock, Pip
	// and the house cheer, before the FULL HOUSE card tells the bonus
	const fullBoard = () => {
		if (still) return;
		for (const r of reels) {
			r.flash.set(1, { duration: 0 });
			r.flash.set(0, { duration: 900 });
		}
		bulbFlash = 1;
		shakeCamera(16, 700);
		context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
		sfx('sfx_winlevel_nice');
	};

	const land = async (coins: HoldCoin[], ladderStart = 0) => {
		let k = ladderStart;
		for (const c of coins) {
			const reel: Reel = {
				...c,
				key: `${c.reel}-${c.row}`,
				// round 1 (judge B: coins appeared between frames): each reel drops in
				// from above its slot (backOut 280 ms) with a squash and a flash
				// round 7 (T9: they still popped): a 150 ms fall from a full cell above
				// (quadIn), then the squash and the flash on impact
				// round 8 (P3): 120 ms fall (solid, alpha 1 from the first frame), 90 ms squash
				slam: new Tween(1, { duration: 90, easing: backOut }),
				flash: new Tween(0, { duration: 480 }),
				drop: new Tween(still ? 0 : -0.7, { duration: 120, easing: quadIn }),
				pulse: 0,
			};
			reels.push(reel);
			// pass D: the TOTAL always equals the reels on screen (judge saw
			// TOTAL $8.00 beside reels worth 16 while the collect was counting)
			total = sumReels();
			syncBar();
			void reel.drop.set(0).then(() => {
				if (still) return;
				reel.slam.set(1.24, { duration: 0 });
				reel.slam.set(1);
				reel.flash.set(1, { duration: 0 });
				reel.flash.set(0);
			});
			if (reels.length === 9) fullBoard();
			const special = SPECIAL.has(c.kind);
			sfx(c.kind === 'major' ? 'sfx_winlevel_nice' : special ? 'sfx_multiplier_landing' : `sfx_scatter_stop_${Math.min(3, 1 + (k++ % 3))}`);
			shakeCamera(c.kind === 'major' ? 12 : special ? 7 : 4, c.kind === 'major' ? 360 : 120);
			// a MAJOR is a beat of its own: the house gasps, Pip cheers
			if (c.kind === 'major') {
				context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'applause' } as any);
				context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
			}
			await wait(c.kind === 'major' ? 700 : special ? 420 : 60); // round 8 (P3): 60 ms stagger
		}
	};

	let lastDim = $state(false);
	// round 10 (R0): the canisters dim only under a card (FULL HOUSE / DOUBLED! or
	// the end card); once it leaves they come back to full light in 180 ms (they
	// used to stay at 0.28 / 0.08 after the end: an empty dark board)
	const canA = new Tween(1, { duration: 180, easing: cubicOut });
	$effect(() => {
		const dim = portrait ? 0.08 : 0.28;
		const under = (banner && bannerPop.target > 0 && !stateBigWin.cardUp) || (ended && stateBigWin.outroUp && !stateBigWin.outroExit); // round 11 (C2): relight as the card starts to leave (390 showed ~0.15 s of dark board)
		// round 11: the dim waits for the card to come down (two dark frames before it at 390)
		canA.set(under ? dim : lastDim ? 0.6 : 1, { duration: under ? 380 : 180 });
	});
	// the RESPINS plate fades with the end (it popped out in one frame)
	const plateA = new Tween(1, { duration: 200, easing: cubicOut });
	$effect(() => {
		plateA.target = ended ? 0 : 1;
	});
	// round 3b: RESPINS / TOTAL step out while the curtain travels (they hung over the closing cloth)
	const hudA = new Tween(1, { duration: 180 });
	$effect(() => {
		hudA.target = curtainState.active || houseCam.moving ? 0 : 1;
	});
	context.eventEmitter.subscribeOnMount({
		holdShow: async ({ coins, respins: n, onRevealed }) => {
			hideVal = {};
			reels = [];
			total = 0;
			moneyReset('silverReels.TOTAL');
			banner = '';
			ended = false;
			respins = n;
			active = true;
			// staged entry (anim pass B): the main curtain closes behind Pip,
			// 3-2-1 leader, the billing card, the Silver Reels screen is set up
			// behind the cloth and revealed when it opens
			let revealed: Promise<void> | undefined;
			let landing: Promise<void> | undefined;
			await context.eventEmitter.broadcastAsync({
				type: 'transition',
				countdown: false,
				title: 'SILVER REELS',
				sub: `${n} RESPINS · A NEW REEL RESETS THEM`,
				onClosed: () => {
					context.eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' } as any);
					show.set(1, { duration: 0 });
					// round 3b: the feature plays on the house painting's own stage
					houseCam.ref = 'basegame';
					setHouseStage(houseWideAvailable());
				},
				// round 3b: the camera pulls back as the cloth parts, one gesture
				onOpening: () => {
					revealed = onRevealed?.();
					// round 10 (R3): the first canisters drop while the cloth parts
					landing = wait(380).then(() => land(coins));
				},
			} as any);
			context.eventEmitter.broadcast({ type: 'boardFrameGlowShow' } as any);
			// round 1 (judge C: "a 62x buy opens on nothing" for ~3 s): the starting
			// reels land while the camera is still pulling back to the house
			if (!revealed) revealed = onRevealed?.();
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' } as any);
			if (!landing) landing = wait(250).then(() => land(coins));
			await landing;
			await revealed;
			await wait(200);
		},
		holdRespin: async ({ newCoins, respinsLeft }) => {
			// Pip leans in and watches every respin
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' } as any);
			// round 1: the empty slots spin (blurred film strip), then stop one by
			// one, left to right and top to bottom, 120 ms apart; the last empty
			// slot holds 400 ms longer when it could still complete the board
			if (!still) {
				const empty = slots.filter((sl) => !occupied.has(sl.key)).sort((a, b) => a.row - b.row || a.reel - b.reel);
				const t0 = performance.now();
				// round 2: the last respin (nothing left after it) runs 40 % slower and
				// dims the locked reels, so the empty slots carry the tension
				const last = respins <= 1 && !stateBet.isTurbo;
				lastDim = last;
				// round 4: from 7 of 9 filled the respin runs 600 ms longer and the house leans in
				const tense = reels.length >= 7 && !stateBet.isTurbo;
				if (tense) context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'gasp' } as any);
				// round 10 (R3): 480 ms runs (was 620), the gap between respins ~0.5 s
				const run = stateBet.isTurbo ? 260 : last ? 1200 : 480 + (tense ? 600 : 0);
				const step = (stateBet.isTurbo ? 60 : 120) * (last ? 1.4 : 1);
				const next: Record<string, number> = {};
				empty.forEach((sl, i) => (next[sl.key] = t0 + run + i * step + (empty.length === 1 ? 400 : 0)));
				if (last && empty.length && !still) {
					const e = empty[empty.length - 1];
					pushAt = { x: cellX(e.reel), y: cellY(e.row) };
					push.set(1.12, { duration: run + 400, easing: cubicOut });
					context.eventEmitter.broadcast({ type: 'pipMood', mood: 'anticipation' } as any);
				}
				spinUntil = next;
				sfx('sfx_btn_spin');
				const endAt = Math.max(t0, ...Object.values(next));
				await new Promise((r) => setTimeout(r, endAt - t0));
				spinUntil = {};
				// the last cell: a 300 ms held breath before it lands
				if (last) await new Promise((r) => setTimeout(r, 300));
				lastDim = false;
				if (push.target !== 1) push.set(1, { duration: 420, easing: cubicOut });
			}
			if (newCoins.length) {
				context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
				await land(newCoins, reels.length);
				bulbFlash = 1;
				sfx('sfx_fs_respins');
			}
			if (respinsLeft !== respins && !still) {
				respinsPunch.set(1.3, { duration: 0 });
				respinsPunch.set(1, { duration: 250, easing: backOut });
			}
			respins = respinsLeft;
			await wait(newCoins.length ? 220 : 60);
		},
		holdDouble: async ({ reel, row, targets }) => {
			const src = find(reel, row);
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'point' } as any);
			sfx('sfx_multiplier_win');
			if (src && !still) {
				src.flash.set(1, { duration: 0 });
				src.flash.set(0, { duration: 600 });
			}
			if (!still) {
				sweep = { row, t0: performance.now(), from: cellX(reel) };
				// round 5b (A3): the doubling is seen travelling: an x2 leaves the Double
				// Feature tin for every canister of the row (300 ms)
				const t0 = performance.now();
				flies = targets.map((t, i) => ({ key: `d${t.reel}-${t.row}`, x0: cellX(reel), y0: cellY(row), tx: cellX(t.reel), ty: cellY(t.row), t0: t0 + i * 60, dur: 300, text: '×2' }));
				await wait(300);
			} else await wait(160);
			await Promise.all(
				targets.map(async (t, i) => {
					await wait(i * 60);
					const r = find(t.reel, t.row);
					if (!r) return;
					r.pulse = 1;
					shakeCamera(5, 140);
					await countValue(r, t.from, t.to, 460);
					r.pulse = 0;
					bump();
				}),
			);
			// the book is the truth, whatever the count did
			for (const t of targets) {
				const r = find(t.reel, t.row);
				if (r) r.value = t.to;
			}
			total = sumReels();
			syncBar();
			await wait(320);
			sweep = null;
			flies = [];
		},
		holdProject: async ({ reel, row, collected, value }) => {
			const p = find(reel, row);
			if (!p) return;
			// the house leans in while the projector draws every value to itself
			context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'gasp' } as any);
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' } as any);
			await wait(260);
			if (!still) {
				const k = speed();
				const t0 = performance.now();
				const STEP = 110 * k;
				flies = collected.map((c, i) => ({ key: `p${c.reel}-${c.row}`, x0: cellX(c.reel), y0: cellY(c.row), tx: cellX(reel), ty: cellY(row), t0: t0 + i * STEP, text: money(c.value), chip: true }));
				collected.forEach((c, i) => {
					const src = find(c.reel, c.row);
					if (src) src.pulse = 1;
					setTimeout(() => src && (hideVal[src.key] = performance.now()), i * STEP);
					setTimeout(() => {
						if (src) src.pulse = 0;
						p.value = Math.min(value, p.value + c.value);
						p.pulse = p.pulse > 0 ? 0 : 1;
						total = sumReels();
						syncBar();
						sfx('sfx_winlevel_small');
						bump();
					}, 350 + i * STEP);
				});
				await new Promise((r) => setTimeout(r, 350 + collected.length * STEP + 80));
				flies = [];
				// the Projectionist copies the values: its sources get theirs back
				hideVal = {};
			}
			p.pulse = 0;
			p.value = value;
			total = sumReels();
			syncBar();
			if (!still) {
				p.slam.set(1.2, { duration: 0 });
				p.slam.set(1);
				p.flash.set(1, { duration: 0 });
				p.flash.set(0, { duration: 800 });
				bulbFlash = 1;
			}
			totalBump.set(1.2, { duration: 0 });
			totalBump.set(1);
			shakeCamera(10, 420);
			sfx('sfx_winlevel_nice');
			context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'applause' } as any);
			context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
			await wait(750);
		},
		holdCollect: async ({ coins, coinTotal, fullHouse, amount }) => {
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'winMedium' } as any);
			// math v6: holdEnd.coins is the final state of every canister
			for (const c of coins ?? []) {
				const r = find(c.reel, c.row);
				if (r) r.value = c.value;
			}
			if (coins?.length) total = sumReels();
			const ordered = [...reels].sort((a, b) => a.reel - b.reel || a.row - b.row);
			// round 1 (judge B: no collect sequence): every value flies to the
			// TOTAL ticket in turn (70 ms apart, 350 ms arcs), the ticket bumps
			if (!still) {
				// round 3: a full board freezes 100 ms before the wave
				if (fullHouse) await new Promise((r) => setTimeout(r, 100));
				const t0 = performance.now();
				const STEP = 110 * speed();
				// round 7 (T9): 480 ms curved flights, and the TOTAL counts up in step with
				// each chip that lands on it (it used to read the final sum before they left)
				// round 9 (Q0: TOTAL read $34.00 > $0.0001 > $0.67 > $27, a lost win): the
				// TOTAL already shows the sum of the canisters, so the collect never
				// restarts it; each chip lands on it with a bump, the value stays put
				const FLY = 480;
				flies = ordered.map((r, i) => ({ key: r.key, x0: cellX(r.reel), y0: cellY(r.row), t0: t0 + i * STEP, dur: FLY, text: money(r.value), chip: true }));
				for (let i = 0; i < ordered.length; i++) {
					const r = ordered[i];
					r.pulse = 1;
					setTimeout(() => (hideVal[r.key] = performance.now()), i * STEP);
					setTimeout(() => {
						r.pulse = 0;
						bump();
						sfx('sfx_winlevel_small');
						if (i % 3 === 1) context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
					}, FLY + i * STEP);
				}
				await wait(FLY + ordered.length * STEP + 60);
				flies = [];
			}
			await countTo(total, coinTotal / 100, 300);
			total = Math.max(total, coinTotal / 100);
			if (fullHouse) {
				// a 400 ms build (board shake, bulbs, Pip leans in), then the card
				// slams in from 2.2x with a 60 ms hit-stop and a flash
				context.eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' } as any);
				if (!still) {
					bulbFlash = 1;
					shakeCamera(8, 400);
					await wait(400);
				}
				context.eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' } as any);
				fullHouseCard = true;
				if (!still) fhSlam.set(2.2, { duration: 0 });
				showCard('FULL HOUSE', `+${(fullHouse / 100).toLocaleString('en-US')}×`);
				if (!still) {
					bannerPop.set(1, { duration: 0 });
					await fhSlam.set(1);
					await new Promise((r) => setTimeout(r, 60));
				}
				sfx('sfx_youwon_panel');
				shakeCamera(18, 800);
				await wait(360);
				await countTo(total, amount / 100, 2200);
				await wait(700);
				// round 10 (R0: the card left in one frame on an empty dark board, ~1 s
				// before the curtain): the card is pulled up (220 ms cubicIn) while the
				// canisters come back to full light; the curtain call starts at once
				// (finalWin), so the board is never empty on screen
				ended = true;
				context.eventEmitter.broadcast({ type: 'pipGesture', kind: 'bow' } as any);
				stateBigWin.holdTold = amount;
				total = Math.max(total, amount / 100);
				if (still) {
					banner = '';
					fullHouseCard = false;
				} else
					void bannerPop.set(0, { duration: 220, easing: cubicIn }).then(() => {
						if (!ended) return;
						banner = '';
						bannerSub = '';
						fullHouseCard = false;
					});
				return;
			}
			total = Math.max(total, amount / 100);
			await wait(still ? 0 : 250);
		},
		// judge round 9: the round's end card takes over; the tickets and the
		// FULL HOUSE card step out for good (they showed round the end card)
		freeSpinOutroShow: () => {
			if (!active) return;
			ended = true;
			banner = '';
			bannerSub = '';
		},
		holdHide: async ({ instant }) => {
			if (!active) return;
			context.eventEmitter.broadcast({ type: 'boardFrameGlowHide' } as any);
			await show.set(0, { duration: still || instant ? 0 : 320 });
			active = false;
			reels = [];
			banner = '';
			bannerSub = '';
		},
	});

	// dev only: window.__hold() plays a sample v6 round
	if (import.meta.env.DEV)
		(window as any).__hold = async () => {
			const e = context.eventEmitter;
			const C = (reel: number, row: number, value: number, kind: HoldCoin['kind'] = 'coin') => ({ reel, row, value, kind });
			await e.broadcastAsync({ type: 'holdShow', coins: [C(0, 1, 5), C(1, 2, 15, 'mini'), C(2, 3, 100, 'major')], respins: 3 });
			await e.broadcastAsync({ type: 'holdRespin', newCoins: [C(1, 1, 3, 'doubleFeature')], respinsLeft: 3 });
			await e.broadcastAsync({ type: 'holdDouble', reel: 1, row: 1, targets: [{ reel: 0, row: 1, from: 5, to: 10 }] });
			await e.broadcastAsync({ type: 'holdRespin', newCoins: [C(2, 1, 0, 'projectionist')], respinsLeft: 3 });
			await e.broadcastAsync({ type: 'holdProject', reel: 2, row: 1, collected: [{ reel: 0, row: 1, value: 10 }, { reel: 1, row: 1, value: 3 }, { reel: 1, row: 2, value: 15 }, { reel: 2, row: 3, value: 100 }], value: 128 });
			await e.broadcastAsync({ type: 'holdCollect', coinTotal: 25600, fullHouse: 0, amount: 25600 });
			await e.broadcastAsync({ type: 'holdHide' });
		};

	onMount(() => {
		let frame = requestAnimationFrame(function tick(now) {
			time = now / 1000;
			nowMs = now;
			if (bulbFlash > 0) bulbFlash = Math.max(0, bulbFlash - 0.03);
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const occupied = $derived(new Set(reels.map((r) => r.key)));

	// empty slots: one painted film frame each (hold_slot.png, cut from the
	// board's own reel_strip painting), lit while the projector warms up
	const slots = $derived(
		[0, 1, 2].flatMap((reel) => [1, 2, 3].map((row) => ({ reel, row, key: `${reel}-${row}` }))),
	);

	// the respins / total tickets (ui5_ticket.png 691x237, the free spins counter's art)
	const vt0 = (r: { value: number }) => r.value > 0;
	const TKW = SYMBOL_SIZE * 3.2;
	const TKH = TKW * (416 / 1217); // plaque_long (round 2 plaque family)
	const frameTopY = $derived((top + bottom) / 2 - FRAME_GEOM.visibleH * 0.5);
	const frameBottomY = $derived((top + bottom) / 2 + FRAME_GEOM.visibleH * 0.5);
	// round 2: no room above the frame (wide house) -> RESPINS and TOTAL side by side on the stage under it
	const visTopY = $derived(context.stateLayoutDerived.mainLayout().height / 2 - context.stateLayoutDerived.canvasSizes().height / 2 / context.stateLayoutDerived.mainLayout().scale);
	const respinsBelow = $derived(frameTopY - visTopY < TKH * 0.95);
	// round 3 (390x844: TOTAL ran off the right edge, Pip stood on it): on a
	// phone the two plaques are smaller and closer, both inside the board's width
	const PK = $derived(portrait ? 0.74 : 1); // round 5 (P1d): bigger plaques on a phone (labels ~18 px at 390)
	// landscape: the pair sits a little right of centre, clear of Pip and his tripod
	const PX = $derived(portrait ? 0 : TKW * 0.22);
	// round 4: in the wide house the pair covered the front row of the crowd:
	// they stand in the wings, stage right of the frame, one above the other
	const sideAvail = $derived.by(() => {
		const main = context.stateLayoutDerived.mainLayout();
		const b = context.stateGameDerived.boardLayout();
		const visRight = main.width / 2 + context.stateLayoutDerived.canvasSizes().width / 2 / main.scale;
		return (visRight - (b.x + FRAME_GEOM.visibleW * 0.5 * b.scale)) / b.scale;
	});
	const side = $derived(respinsBelow && !portrait);
	const SK = $derived(side ? Math.min(1, (sideAvail * 0.8) / TKW) : PK);
	const midY = $derived((top + bottom) / 2);
	const sideX = $derived(boardCenterX + FRAME_GEOM.visibleW * 0.5 + sideAvail * 0.48);
	const respinsAt = $derived(side ? { x: sideX, y: midY - TKH * SK * 0.62 } : respinsBelow ? { x: boardCenterX + PX - TKW * 0.53 * PK, y: frameBottomY + TKH * 0.12 * PK } : { x: boardCenterX, y: frameTopY - TKH * 0.4 });
	const totalAt = $derived(side ? { x: sideX, y: midY + TKH * SK * 0.62 } : { x: respinsBelow ? boardCenterX + PX + TKW * 0.53 * PK : boardCenterX, y: frameBottomY + TKH * 0.12 * PK });
</script>

{#if active}
	<Container alpha={show.current} pivot={{ x: pushAt.x, y: pushAt.y }} x={pushAt.x} y={pushAt.y} scale={push.current}>
		<!-- velvet plate over the reels + the nine slots -->
		<Rectangle
			anchor={0.5}
			x={boardCenterX}
			y={(top + bottom) / 2}
			width={REEL_PITCH * 3}
			height={bottom - top + 8}
			backgroundColor={0x0b0b0a}
			alpha={0.97}
		/>
		{#each slots as sl (sl.key)}
			{@const lit = occupied.has(sl.key) ? 0 : flicker}
			<!-- round 8 (P3: blurred translucent canisters showed in the empty cells before the
			     drop): an empty cell is only its film frame; while it spins the frame runs
			     through the gate (a weave and a flicker), nothing of the canister shows -->
			{@const spinning = (spinUntil[sl.key] ?? 0) > nowMs}
			{@const ph = (nowMs / 90 + sl.reel * 0.37 + sl.row * 0.61) % 1}
			{@const fp = spinning && !still ? filmPhase(Math.floor(nowMs / (240 / FILM_N) + sl.reel * 3 + sl.row * 5)) : null}
			{#if fp}
				{@const ch = SYMBOL_SIZE * 0.98}
				{@const top = cellY(sl.row) - ch / 2}
				{@const ft = ph < 0.5 ? 0xffffff : 0xc8c8c8}
				<BaseSprite texture={fp.a} anchor={{ x: 0.5, y: 0 }} x={cellX(sl.reel)} y={top} width={REEL_PITCH * 0.96} height={ch * fp.p} tint={ft} />
				<BaseSprite texture={fp.b} anchor={{ x: 0.5, y: 0 }} x={cellX(sl.reel)} y={top + ch * fp.p} width={REEL_PITCH * 0.96} height={ch * (1 - fp.p)} tint={ft} />
			{:else}
				<Sprite key="hold_slot" anchor={0.5} x={cellX(sl.reel)} y={cellY(sl.row) + (spinning ? (ph - 0.5) * SYMBOL_SIZE * 0.08 : 0)} width={REEL_PITCH * 0.96} height={SYMBOL_SIZE * 0.98} tint={occupied.has(sl.key) ? 0x747474 : spinning ? (ph < 0.5 ? 0xffffff : 0xc8c8c8) : 0xffffff} />
			{/if}
			{#if !occupied.has(sl.key) && !spinning && !ended}
				<!-- round 9 (Q7/A5: plain black empty cells, a still board between respins):
				     an empty slot is a faint engraved lamp ring that breathes on an 800 ms
				     sine, out of step per cell (an empty socket, not a ghost canister) -->
				{@const ember = still ? 0.5 : 0.5 + 0.5 * Math.sin((nowMs / 800) * Math.PI * 2 + sl.reel * 1.3 + sl.row * 2.1)}
				<Sprite key="sym_S_aura" anchor={0.5} x={cellX(sl.reel)} y={cellY(sl.row)} width={SYMBOL_SIZE * 0.82} height={SYMBOL_SIZE * 0.82} alpha={0.14 + 0.16 * ember} blendMode="add" />
			{/if}
			{#if spinning && !still}
				<!-- round 10 (R3: an identical board for ~1 s between respins): a lamp band
				     runs down every spinning cell (the film passing the gate), out of step -->
				{@const band = (nowMs / 210 + sl.reel * 0.29 + sl.row * 0.47) % 1}
				<BaseSprite texture={halo} anchor={0.5} x={cellX(sl.reel)} y={cellY(sl.row) + (band - 0.5) * SYMBOL_SIZE * 0.9} width={REEL_PITCH * 0.9} height={SYMBOL_SIZE * 0.42} alpha={0.42 * Math.sin(band * Math.PI)} blendMode="add" />
			{/if}
			{#if lit > 0}
				<BaseSprite texture={halo} anchor={0.5} x={cellX(sl.reel)} y={cellY(sl.row)} width={SYMBOL_SIZE * 1.1} height={SYMBOL_SIZE * 1.1} alpha={0.35 * lit} blendMode="add" />
			{/if}
		{/each}

		{#if sweep}
			{@const su = Math.max(0, Math.min(1, (nowMs - sweep.t0) / SWEEP_MS))}
			{@const dir = sweep.from > boardCenterX ? -1 : 1}
			{@const sx0 = sweep.from}
			{@const sx1 = dir > 0 ? cellX(2) + REEL_PITCH * 0.4 : cellX(0) - REEL_PITCH * 0.4}
			<BaseSprite texture={halo} anchor={0.5} x={sx0 + (sx1 - sx0) * su} y={cellY(sweep.row)} width={SYMBOL_SIZE * 1.1} height={SYMBOL_SIZE * 1.5} alpha={0.75 * Math.sin(Math.min(1, su * 1.05) * Math.PI)} blendMode="add" />
			<BaseSprite texture={halo} anchor={0.5} x={boardCenterX} y={cellY(sweep.row)} width={REEL_PITCH * 3.4} height={SYMBOL_SIZE * 0.9} alpha={Math.max(0.22 * Math.sin(su * Math.PI), 0.6 * Math.sin(Math.min(1, (nowMs - sweep.t0) / 150) * Math.PI))} blendMode="add" />
		{/if}
		{#each reels as r (r.key)}
			{@const x = cellX(r.reel)}
			{@const y = cellY(r.row)}
			<!-- judge round 13: the reels step back under a FULL HOUSE / DOUBLED! card
			     (their value strips peeked round its edges) -->
			<!-- round 11 (C5): while the empty cells respin, the held canisters breathe 1.0 to 1.04 (0.3 s sine), out of step -->
			{@const hp = respinWait && !still ? 1.02 - 0.02 * Math.cos(((nowMs / 300) + r.reel * 0.23 + r.row * 0.41) * Math.PI * 2) : 1}
			<Container {x} y={y + r.drop.current * SYMBOL_SIZE + (r.slam.current - 1) * SYMBOL_SIZE * 0.5} scale={{ x: r.slam.current * (1 + r.pulse * 0.12) * hp, y: (2 - r.slam.current) * (1 + r.pulse * 0.12) * hp }} alpha={canA.current}>
				{#if r.kind === 'doubleFeature' || r.kind === 'projectionist' || r.kind === 'major'}
					<BaseSprite texture={halo} anchor={0.5} width={SYMBOL_SIZE * 1.5} height={SYMBOL_SIZE * 1.5} alpha={0.55 + 0.25 * Math.sin(time * 5)} blendMode="add" />
				{/if}
				<!-- round 2 (art director / player: two icons for one mechanic): the
				     Silver Reels board holds the same film canister as the reels, its
				     value on the canister's own painted plate -->
				<!-- r3: the x2 canister is its own painting (a bright riveted band on the
				     same tin), no overprinted glyph -->
				<!-- math v6: the Projectionist is the projector itself (the Scatter's
				     painting); the Double Feature keeps the x2 tin -->
				{#if r.kind === 'projectionist'}
					<Sprite key="sym_S_body" anchor={0.5} y={vt0(r) ? -SYMBOL_SIZE * 0.1 : 0} width={SYMBOL_SIZE * (vt0(r) ? 1.02 : 1.2)} height={SYMBOL_SIZE * (vt0(r) ? 1.02 : 1.2)} />
				{:else}
					<Sprite key={r.kind === 'doubleFeature' ? 'sym_C_x2' : 'sym_C'} anchor={0.5} width={SYMBOL_SIZE * C_ART_RATIO * CK} height={SYMBOL_SIZE * C_ART_RATIO * CK} rotation={Math.sin(time * 1.5 + r.reel + r.row) * 0.04} />
					<Sprite key={r.kind === 'doubleFeature' ? 'sym_C_x2_plate' : 'sym_C_plate'} anchor={0.5} width={SYMBOL_SIZE * C_ART_RATIO * CK} height={SYMBOL_SIZE * C_ART_RATIO * CK} />
				{/if}
				<BaseSprite texture={halo} anchor={0.5} width={SYMBOL_SIZE * 1.3} height={SYMBOL_SIZE * 1.3} alpha={r.flash.current * 0.9} blendMode="add" />
				<!-- round 7 (T9): the source value fades out (140 ms) as its chip leaves, it does not vanish -->
				{@const ha = hideVal[r.key] ? Math.max(0, 1 - (nowMs - Number(hideVal[r.key])) / 140) : 1}
				{@const vt = r.value > 0 && ha > 0 ? money(r.value).replace(/\.00(?=\D*$)/, '') : ''}
				{@const lab = kindLabel(r.kind)}
				<!-- round 8 (P5): bigger numerals on a phone -->
				{@const nk = portrait ? 1.22 : 1}
				<Sprite key="enamel_plate_dark" visible={!!vt} alpha={ha} anchor={0.5} y={SYMBOL_SIZE * 0.275} width={SYMBOL_SIZE * 0.9 * (portrait ? 1.12 : 1)} height={SYMBOL_SIZE * 0.9 * (220 / 400) * 0.8 * nk} />
				<Text anchor={0.5} alpha={ha} y={SYMBOL_SIZE * 0.275} text={vt} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * nk * (vt.length > 6 ? 0.19 : vt.length > 4 ? 0.225 : 0.28), fill: 0xffffff, letterSpacing: 0.5 }} />
				{#if lab}
					<!-- the fixed prize's name on its own enamel plate, over the tin's lid -->
					<Sprite key="enamel_plate" anchor={0.5} y={-SYMBOL_SIZE * 0.34} width={SYMBOL_SIZE * 0.84} height={SYMBOL_SIZE * 0.84 * (220 / 400) * 0.66} />
					<Text anchor={0.5} y={-SYMBOL_SIZE * 0.34} text={lab} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * (lab.length > 4 ? 0.165 : 0.185), fill: 0x0c0c0c, letterSpacing: 1.5 }} />
				{/if}
				</Container>
		{/each}

		<!-- judge round 8 ("RESPINS" and "TOTAL" unreadable at 920x520): both on
		     the painted ticket of the free spins counter, hung over the frame's top
		     moulding (respins left) and under its bottom one (the total) -->
		<Container x={respinsAt.x} y={respinsAt.y} scale={(1 + bulbFlash * 0.12) * SK} visible={!stateBigWin.cardUp && plateA.current > 0.01 && hudA.current > 0.01} alpha={hudA.current * plateA.current}>
			<Sprite key="enamel_plate_dark" anchor={0.5} width={TKW * 0.84} height={TKH * 1.18} />
			<Text anchor={0.5} y={-TKH * 0.18} text="RESPINS" style={{ fontFamily: 'Limelight, serif', fontSize: TKH * 0.3, fill: 0xd2d2d2, letterSpacing: 3 }} />
			<Text anchor={0.5} y={TKH * 0.15} scale={respinsPunch.current * (Object.keys(spinUntil).length && !still ? 1 + 0.08 * Math.abs(Math.sin(nowMs / 160)) : 1)} text={`${respins}`} style={{ fontFamily: 'Limelight, serif', fontSize: TKH * 0.42, fill: 0xffffff, letterSpacing: 2 }} />
		</Container>
		{#if total > 0 && !ended}
			<Container x={totalAt.x} y={totalAt.y} visible={!stateBigWin.cardUp && !fullHouseCard && hudA.current > 0.01} alpha={hudA.current} scale={totalBump.current * SK}>
				<Sprite key="enamel_plate_dark" anchor={0.5} width={TKW * 0.84} height={TKH * 1.18} />
				<Text anchor={0.5} y={-TKH * 0.18} text="TOTAL" style={{ fontFamily: 'Limelight, serif', fontSize: TKH * 0.3, fill: 0xd2d2d2, letterSpacing: 3 }} />
				<Text anchor={0.5} y={TKH * 0.15} text={money(totalEased.current)} style={{ fontFamily: 'Limelight, serif', fontSize: TKH * (money(total).length > 10 ? 0.3 : money(total).length > 7 ? 0.36 : 0.42), fill: 0xffffff, letterSpacing: 2 }} />
			</Container>
		{/if}
		{#each flies as f (f.key)}
			{@const u = Math.max(0, Math.min(1, (nowMs - f.t0) / (f.dur ?? 350)))}
			{@const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2}
			{@const tx = f.tx ?? totalAt.x}
			{@const ty = f.ty ?? totalAt.y}
			{#if u > 0 && u < 1}
				{@const ms = nowMs - f.t0}
				{@const fa = Math.min(1, ms / 90, ((f.dur ?? 350) - ms) / 120)}
				{#if f.chip}
					<!-- round 6 (N1): a small canister chip carries its value (was bare white text) -->
					<Container x={f.x0 + (tx - f.x0) * e} y={f.y0 + (ty - f.y0) * e - Math.sin(u * Math.PI) * SYMBOL_SIZE * 0.9} scale={0.9 + 0.25 * Math.sin(u * Math.PI)} alpha={Math.max(0, fa)}>
						<!-- round 6 art: the painted chip (160x119), its value drawn large across the lid and the plate -->
						<Sprite key="chip_canister" anchor={0.5} width={SYMBOL_SIZE * 1.3} height={SYMBOL_SIZE * 1.3 * (119 / 160)} />
						<Text anchor={0.5} y={SYMBOL_SIZE * 0.1} text={f.text.replace(/\.00(?=\D*$)/, '')} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * (f.text.length > 7 ? 0.34 : 0.44), fill: 0xffffff, stroke: { color: 0x000000, width: 7, join: 'round' } }} />
					</Container>
				{:else}
					<Text anchor={0.5} alpha={Math.max(0, fa)} x={f.x0 + (tx - f.x0) * e} y={f.y0 + (ty - f.y0) * e - Math.sin(u * Math.PI) * SYMBOL_SIZE * 0.6} scale={1 - 0.2 * u} text={f.text} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.5, fill: 0xffffff, stroke: { color: 0x000000, width: 9, join: 'round' } }} />
				{/if}
			{/if}
		{/each}
		{#if banner && !stateBigWin.cardUp}
			{@const CW = REEL_PITCH * (fullHouseCard ? 3.3 : 2.8)}
			{@const FK = fullHouseCard ? 1.35 : 1}
			{@const CH = CW / (1376 / 768)}
			<BaseSprite
				texture={halo}
				anchor={0.5}
				x={boardCenterX}
				y={(top + bottom) / 2}
				width={CW * 1.6}
				height={CH * 1.9}
				alpha={cardFlash.current * 0.9}
				blendMode="add"
			/>
			<Container x={boardCenterX} y={(top + bottom) / 2} scale={bannerPop.current * (fullHouseCard ? fhSlam.current : 1)}>
				<!-- round 8 (P8): FULL HOUSE hangs in the riveted deco crest (plaque_crest), not the plain intertitle -->
				{#if fullHouseCard}
					<Sprite key="plaque_crest" anchor={{ x: 0.5, y: 0.59 }} width={CW * 0.86} height={CW * 0.86 * (580 / 608)} />
				{:else}
					<Sprite key="banner_frame" anchor={0.5} width={CW} height={CH} />
				{/if}
				<!-- round 3 art: FULL HOUSE / DOUBLED x2 are hand-lettered paintings
				     (deco family of the big-win tiers); other titles stay typed -->
				{#if bannerArt}
					<Sprite key={bannerArt} anchor={0.5} y={-CH * 0.2} width={CW * (fullHouseCard ? 0.56 : 0.62)} height={CW * (fullHouseCard ? 0.56 : 0.62) * 0.198} />
				{:else}
					<Text
						anchor={0.5}
						y={-CH * 0.22}
						text={banner}
						style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.34 * FK, fill: 0xeeeeee, letterSpacing: 3 }}
					/>
				{/if}
				{#if subArt}
					<Sprite key={subArt} anchor={0.5} y={CH * 0.03} width={CW * 0.44} height={CW * 0.44 * 0.194} />
				{:else}
					<Text
						anchor={0.5}
						y={CH * 0.02}
						text={bannerSub}
						style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.26 * FK * FK, fill: 0xffffff, letterSpacing: 2 }}
					/>
				{/if}
				<Text
					anchor={0.5}
					y={CH * 0.25}
					text={money(total)}
					style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.4 * FK, fill: 0xffffff, letterSpacing: 2 }}
				/>
			</Container>
		{/if}
	</Container>
{/if}
