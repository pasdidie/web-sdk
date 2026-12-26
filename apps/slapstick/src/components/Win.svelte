<script lang="ts" module>
	import { moneyWatch, moneyReset } from '../game/moneyWatch';
	import type { WinLevelData, WinLevelAlias } from '../game/winLevelMap';

	export type EmitterEventWin =
		| { type: 'winShow' }
		| { type: 'winHide' }
		| {
				type: 'winUpdate';
				amount: number;
				winLevelData: WinLevelData;
				grandFinale?: boolean;
				/** free spins: a big win whose tier was already reached this round (shorter card, straight on its tier) */
				repeat?: boolean;
				/** title / Pip pose variant for this card (stateBigWin.variant) */
				variant?: number;
				/** judge round 9: a bought round below its price (no confetti) */
				quiet?: boolean;
		  }
		/** big wins: fired each time the count-up climbs into a new tier (0 = big ... 4 = max), with the card's variant */
		| { type: 'winTier'; alias: WinLevelAlias; tier: number; variant?: number };
</script>

<script lang="ts">
	/**
	 * Win presentation.
	 * - small / medium wins: the amount pops over the board and counts up.
	 * - big wins: a silent-film intertitle card drops on its wires and the
	 *   amount climbs THROUGH the tiers it passes (BRAVO! -> WHAT LUCK! ->
	 *   MARVELLOUS! -> SENSATIONAL! -> THE GRAND FINALE!). Each new tier: the
	 *   card spins on its wires to show the next title, a knock (camera shake
	 *   growing with the tier), a piano sting, the tier's music, a denser
	 *   cinema shower, a darker house, and a `winTier` event for Pip.
	 *   Each tier gets an equal share of the time and the number eases into
	 *   each threshold, so a 5000x win does not flash its tiers in 0.2 s.
	 *   Whole screen 3 s (big) to 8 s (max); tap / Space once jumps to the
	 *   final tier and amount, twice closes.
	 * - judge round 4: in free spins a big win of a tier already reached this
	 *   round is still a full-screen card (never a small banner) but a short
	 *   one (~2.4 s), straight on its tier, with another title wording; every
	 *   card carries a variant index so Pip strikes another pose.
	 * - THE GRAND FINALE (wincap / max tier) is its own screen: the house goes
	 *   black, a spotlight irises open on the card, the main curtain drops
	 *   full height on both sides, the biggest knock (WinAnimationSprite finale).
	 */
	import { onDestroy } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived, stateBet } from 'state-shared';
	import { FadeContainer, ResponsiveText } from 'components-pixi';
	import { Tween } from 'svelte/motion';
	import { cubicOut, backOut } from 'svelte/easing';
	import { silverText } from '../game/textStyles';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
	import { CanvasSizeRectangle, MainContainer } from 'components-layout';

	import WinCoins from './WinCoins.svelte';
	import Confetti from './Confetti.svelte';
	import WinAnimation from './WinAnimationSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import PopIn from './PopIn.svelte';
	import PortraitBoardShade from './PortraitBoardShade.svelte';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { SYMBOL_SIZE } from '../game/constants';
	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateBigWin, TIER_TITLES, fitCard, portraitCard } from '../game/stateBigWin.svelte';
	import { BaseSprite } from 'pixi-svelte';
	import { cubicIn } from 'svelte/easing';
	import { houseCam } from '../game/houseCam.svelte';
	import { houseWideAvailable } from '../game/stage';
	import { getHouseDimTexture, getHaloTexture } from '../game/lightTextures';
	import config from '../game/config';

	const context = getContext();
	const t = stateI18nDerived.translate;
	const MAX_WIN_X = (config.betModes as any).base?.max_win ?? 5000;

	// The big tiers, in order, with the multiple of the bet where each starts
	// (math src/config/config.py get_win_level "standard": 15 / 30 / 50 / 100 / wincap).
	// pass I (judge round 5): ONE fixed word per tier, a repeat keeps its word
	// (Pip's pose and the card's motion vary instead)
	const TIERS: { alias: WinLevelAlias; from: number; music: string }[] = [
		{ alias: 'big', from: 15, music: 'bgm_winlevel_big' },
		{ alias: 'superwin', from: 30, music: 'bgm_winlevel_superwin' },
		{ alias: 'mega', from: 50, music: 'bgm_winlevel_mega' },
		{ alias: 'epic', from: 100, music: 'bgm_winlevel_epic' },
		{ alias: 'max', from: 5000, music: 'bgm_winlevel_max' },
	];
	const titleOf = (i: number) => TIER_TITLES[TIERS[i].alias];
	// lettered tier words (assets/processed/r2 title_*.webp): width / height
	// round 3: one hand-lettered deco family (assets/processed/r3)
	const TITLE_ASPECT: Record<string, number> = { big: 502 / 146, superwin: 844 / 147, mega: 953 / 144, epic: 968 / 145, max: 1360 / 508 };
	// whole count-up per final tier (s)
	const HOLD_MS = 1800; // round 4 (animation supervisor: the climax did not hold), skippable; was 800 // round 1 (judge B: 1.6 s still hold) // final amount on screen before the card leaves on its own
	const REPEAT_COUNT_MS = 1100; // a repeated tier: short count, short hold
	const REPEAT_HOLD_MS = 900;

	let show = $state(false);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();

	// ---------------------------------------------------------------- big win state
	let bigAmount = $state(0); // book amount shown
	let tier = $state(-1); // index into TIERS currently shown
	let bigDone = $state(false);
	let amountShown = $state(false);
	let landed = $state(false); // the card has settled (the caption waits for it)
	// judge round 11 (1920 on a slow renderer: the caption showed under a card
	// still up in the flies): the caption also waits for the card's own clock
	let cardSettled = $state(false);
	let variant = $state(0);
	let finale = $state(false); // THE GRAND FINALE screen
	let skip = () => {};
	let close = () => {};

	const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

	// round 1 (judge B): the number punches on every new tier
	const amtPunch = new Tween(1, { duration: 220, easing: backOut });
	const enterTier = (i: number) => {
		if (i > tier && tier >= 0 && !prefersReducedMotion()) {
			amtPunch.set(1.12, { duration: 0 });
			amtPunch.set(1);
		}
		tier = i;
		stateBigWin.tier = i;
		const tr = TIERS[i];
		context.eventEmitter.broadcast({ type: 'winTier', alias: tr.alias, tier: i, variant });
		context.eventEmitter.broadcast({ type: 'soundMusic', name: tr.music as any });
		if (i > 0) context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' });
		if (tr.alias === 'max') shakeCamera(24, 1000);
		else shakeCamera(6 + i * 3, 380 + i * 90);
	};

	let rafId = 0;
	// round 8 (P2): GRAND FINALE hold
	let confettiBurst = $state(0);
	let finSwayT0 = $state(-1);
	// round 4: the final amount breathes while the card holds (1 -> 1.05, 1.2 s)
	let holdPulse = $state(1);
	let finSway = $state(0);
	// round 9 (A4): the finale's slow push (1 -> 1.03 over 2.5 s, easeOutQuad) and a vignette pulse
	let finPush = $state(1);
	let finVig = $state(0);
	let finaleBurst = $state(0);
	let sweep = $state(-1); // light sweep across THE GRAND FINALE, 0..1 every 2.5 s
	$effect(() => {
		if (!bigDone || !show || prefersReducedMotion()) {
			holdPulse = 1;
			sweep = -1;
			finSway = 0;
			return;
		}
		const t0 = performance.now();
		let id = requestAnimationFrame(function f(ts) {
			const tt = (ts - t0) / 1000;
			holdPulse = 1.025 - 0.025 * Math.cos((tt / 1.2) * Math.PI * 2);
			const ph = (tt % 2.5) / 0.9;
			sweep = finale && ph <= 1 ? ph : -1;
			finSway = finale && finSwayT0 > 0 ? Math.min(1, (ts - finSwayT0) / 600) * 0.0262 * Math.sin(((ts - finSwayT0) / 2400) * Math.PI * 2) : 0;
			if (finale && finSwayT0 > 0) {
				const pu = Math.min(1, (ts - finSwayT0) / 2500);
				finPush = 1 + 0.03 * (1 - (1 - pu) ** 2);
				finVig = 0.08 * Math.sin(((ts - finSwayT0) / 1200) * Math.PI * 2);
			} else {
				finPush = 1;
				finVig = 0;
			}
			id = requestAnimationFrame(f);
		});
		return () => cancelAnimationFrame(id);
	});
	$effect(() => {
		stateBigWin.finaleUp = show && finale && tier >= TIERS.length - 1 && exit.target <= 0;
	});
	// the card's exit (0 on screen .. 1 gone up into the flies)
	const exit = new Tween(0, { duration: 200 });
	let exitToken = 0;
	onDestroy(() => cancelAnimationFrame(rafId));

	// grand finale (wincap): a white flash as the card drops
	const flash = new Tween(0, { duration: 450, easing: cubicOut });
	// round 3 (motion judge: the 5,000x card swapped in already flat): the
	// finale card slams in from 1.6x with backOut after a short hit-stop
	const cardSlam = new Tween(1, { duration: 400, easing: backOut });

	// judge round 13: the bar's WIN follows the card's count-up (never down) and
	// lands on the round total with it, so the card and the bar never disagree
	const mirrorBar = (total: number) => {
		const t = stateBigWin.barTotal;
		if (!(t > 0)) return;
		const v = Math.round(t - Math.max(0, total - bigAmount));
		if (v > stateBet.winBookEventAmount) stateBet.winBookEventAmount = v;
	};

	const runBig = async (total: number, finalAliasIn: WinLevelAlias, grandFinale = false, repeat = false, variantIn = 0) => {
		// the cap was hit this round: the climb ends on the top tier
		const finalAlias: WinLevelAlias = grandFinale || stateBigWin.maxWin ? 'max' : finalAliasIn;
		const finalIdx = Math.max(0, TIERS.findIndex((x) => x.alias === finalAlias));
		variant = variantIn;
		finale = finalAlias === 'max';
		const x = total / BOOK_AMOUNT_MULTIPLIER; // win as a multiple of the bet
		// round 2 (lead animator: THE GRAND FINALE counted $4,954 -> $5,000): the
		// finale climbs from the bet through EVERY tier over its own ~8 s; other
		// cards open on 1x the bet (never "$0.00"), below the first tier
		// a repeat card opens on its tier: its count starts at that tier's
		// threshold, never "SENSATIONAL! $1.00"
		const repeatFloor = repeat ? (TIERS[finalIdx]?.from ?? 0) * BOOK_AMOUNT_MULTIPLIER : 0;
		// round 6 (M3: "BRAVO! $1.00 / 1x BET" read as a celebration of a 1x win):
		// the count opens on the first tier's threshold, never under it
		const tierFloor = TIERS[0].from * BOOK_AMOUNT_MULTIPLIER;
		const from = grandFinale ? Math.min(total, tierFloor) : Math.min(total, Math.max(tierFloor, repeatFloor, stateBigWin.from || 0));
		const fx = from / BOOK_AMOUNT_MULTIPLIER;
		stateBigWin.from = 0;
		// the card opens on the tier the starting amount is already in
		let startIdx = 0;
		for (let i = 1; i <= finalIdx; i++) if (TIERS[i].from <= fx) startIdx = i;
		if (repeat) startIdx = finalIdx;
		if (grandFinale && !prefersReducedMotion()) {
			// round 11 (B2: a near-black frame at the portrait finale entry): a lighter dip on phones
			flash.set(portrait ? 0.35 : 1, { duration: 0 });
			flash.set(0, { duration: portrait ? 300 : 700, easing: cubicIn });
		}
		// round 2 (lead animator: the count crawled ~0.6 s around every threshold,
		// easeInOut per tier segment): ONE continuous, monotonic, slightly
		// accelerating count for the whole win, in log space so 1x..5000x gives
		// every tier its share; each tier fires the moment the count passes it
		// round 4 (animation supervisor: BRAVO ran 3.8 s, the three upper tiers
		// passed in 1.1 s): the count is piecewise, every tier passed gets an EQUAL
		// slice of the time (>= 900 ms, so each slam finishes), log inside a slice,
		// cubicOut on the last one
		const slices = finalIdx - startIdx + 1;
		// round 9 (A3/Q1: mid free spins cards of 5.6 to 6 s): inside a feature a card
		// under 100x is one short exponential count (1.5 s) and a 0.6 s hold, about
		// 2.8 s with the drop and the exit; 100x and more count 2.4 s and hold 1.4 s
		const inFeature = !grandFinale && finalAlias !== 'max' && context.stateGame.gameType === 'freegame';
		const quickCard = inFeature && x < 100;
		// round 11 (C4: a high win counted ~6 s then held 3.1 s): every tier step is ~0.55 s,
		// the last one gets 0.6 s more to settle; the cap climb is ~3.4 s
		const stepMs = slices * 550 + 600;
		const totalMs = grandFinale
			? 3400
			: repeat
				? REPEAT_COUNT_MS
				: quickCard
					? 1500
					: inFeature
						? Math.min(2400, Math.max(1500, stepMs))
						: Math.max(1200, stepMs);
		bigDone = false;
		stateBigWin.cardUp = true;
		moneyReset('card.big');
		bigAmount = from;
		amountShown = true;
		landed = false;
		cardSettled = false;
		stateBigWin.active = true;
		cardLock = null;
		let skipped = false;
		enterTier(startIdx);
		if (prefersReducedMotion()) skipped = true;
		// the card lands, then the count-up starts
		await Promise.race([sleep(420), new Promise<void>((r) => (skip = () => ((skipped = true), r())))]);
		skip = () => (skipped = true);
		landed = true;
		const a = Math.max(1e-6, fx);
		const lnA = Math.log(a);
		const lnB = Math.log(Math.max(a, x));
		if (!skipped && x > fx) {
			await new Promise<void>((resolve) => {
				const t0 = performance.now();
				const tick = (ts: number) => {
					// round 5 (P7b): a frame's timestamp can be older than t0 (slow phones):
					// a negative u indexed TIERS[-1], the count died and the card stayed up
					const u = Math.max(0, Math.min(1, (ts - t0) / totalMs));
					let vx: number;
					if (grandFinale && x > fx * 1.25) {
						// round 3 (motion judge: the last $1,000 was a blur of digits): log climb
						// to 80 % of the cap over 80 % of the time, then the last fifth crawls
						// up in linear space with an ease-out (~1.6 s)
						const x80 = Math.max(fx, x * 0.8);
						if (u < 0.8) vx = Math.exp(lnA + (Math.log(x80) - lnA) * (u / 0.8) ** 1.25);
						else vx = x80 + (x - x80) * (1 - (1 - (u - 0.8) / 0.2) ** 3);
					} else if (quickCard) {
						// one exponential climb, fast then settling (1 - 2^-10u)
						const e = (1 - 2 ** (-10 * u)) / (1 - 2 ** -10);
						vx = Math.exp(lnA + (lnB - lnA) * e);
					} else if (!grandFinale && !repeat && slices > 1) {
						const k = Math.min(slices - 1, Math.floor(u * slices));
						const v = u * slices - k;
						const lo = Math.max(fx, k === 0 ? fx : TIERS[startIdx + k].from);
						const hi = k === slices - 1 ? x : Math.min(x, TIERS[startIdx + k + 1].from);
						const e = k === slices - 1 ? 1 - (1 - v) ** 3 : v;
						vx = Math.exp(Math.log(Math.max(1e-6, lo)) + (Math.log(Math.max(lo, hi)) - Math.log(Math.max(1e-6, lo))) * e);
					} else vx = Math.exp(lnA + (lnB - lnA) * u ** 1.25);
					bigAmount = Math.min(total, vx * BOOK_AMOUNT_MULTIPLIER);
					mirrorBar(total);
					// fire every tier the count has passed
					while (tier < finalIdx && TIERS[tier + 1].from <= vx + 1e-9 && !(grandFinale && TIERS[tier + 1].alias === 'max')) enterTier(tier + 1);
					if (u >= 1 || skipped) return resolve();
					rafId = requestAnimationFrame(tick);
				};
				rafId = requestAnimationFrame(tick);
			});
		}
		cancelAnimationFrame(rafId);
		if (grandFinale && tier !== finalIdx && !prefersReducedMotion()) {
			// hit-stop on the cap, then the finale card slams in out of a blackout
			bigAmount = total;
			await sleep(150);
			// round 11 (B2: a near-black frame at the portrait finale entry): on a phone the
			// plate cross-fades in over 0.2 s, no blackout
			if (!portrait) {
				flash.set(0.55, { duration: 0 });
				flash.set(0, { duration: 320, easing: cubicOut });
			}
			cardSlam.set(1.6, { duration: 0 });
			cardSlam.set(1, { duration: 400, easing: backOut });
		}
		if (tier !== finalIdx) enterTier(finalIdx);
		if (grandFinale && !prefersReducedMotion()) {
			amtPunch.set(1.3, { duration: 0 });
			amtPunch.set(1, { duration: 400, easing: backOut });
		}
		bigAmount = total;
		mirrorBar(total);
		stateBigWin.barTotal = 0;
		amountShown = true;
		bigDone = true;
		context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_end' });
		// hold the final card; a press closes it now
		// round 3 (all three judges: the 5,000x card closed itself after ~1 s under
		// PRESS ANYWHERE): THE GRAND FINALE stays until a press (8 s in autoplay)
		// round 8 (P2: the GRAND FINALE hold was dead): a second confetti burst,
		// the house's ovation lift, the card sways, Pip tosses his hat at 2 s; the
		// card holds 3 s (8 s in autoplay was the old rule), a press closes it sooner
		if (finalAlias === 'max') {
			finSwayT0 = performance.now();
			confettiBurst++;
			finaleBurst = 1;
			context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'ovation' } as any);
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' } as any);
			// round 11 (B2): the hat toss at 1.2 s throws a second burst over the plate
			setTimeout(() => {
				if (!finale) return;
				context.eventEmitter.broadcast({ type: 'pipGesture', kind: 'hatToss' } as any);
				finaleBurst += 1;
			}, 1200);
		}
		const holdP = finalAlias === 'max' ? sleep(2600) : sleep(quickCard ? 600 : inFeature ? 1400 : repeat ? REPEAT_HOLD_MS : HOLD_MS);
		await Promise.race([holdP, new Promise<void>((r) => (close = r))]);
		close = () => {};
		skip = () => {};
		stateBigWin.active = false;
		stateBigWin.tier = -1;
	};

	// ---------------------------------------------------------------- small / medium
	// judge round 3: a count-up starts from the amount already on screen (the
	// line plaque / LINE WINS total), never back from $0.
	let smallAmount = $state(0);
	let smallKey = $state(0);
	// judge round 14 (Premiere: a big frameless "$10.00" over the next spin's
	// reels): the small amount leaves on a cut when the win is over, it never
	// fades out over the spinning reels
	let smallGone = $state(false);
	let smallSkip = () => {};
	const runSmall = async (total: number, durationMs: number) => {
		const from = Math.min(total, Math.max(0, stateBigWin.from || 0));
		stateBigWin.from = 0;
		smallKey += 1;
		moneyReset('card.small');
		smallAmount = from;
		let skipped = prefersReducedMotion();
		smallSkip = () => (skipped = true);
		if (from < total && durationMs > 0 && !skipped) {
			await new Promise<void>((resolve) => {
				const t0 = performance.now();
				const tick = (ts: number) => {
					const u = Math.min(1, (ts - t0) / durationMs);
					smallAmount = from + (total - from) * cubicOut(u);
					if (u >= 1 || skipped) return resolve();
					rafId = requestAnimationFrame(tick);
				};
				rafId = requestAnimationFrame(tick);
			});
		}
		cancelAnimationFrame(rafId);
		smallAmount = total;
		// already counted on the plaque: a short look, else the usual 300 ms
		await Promise.race([sleep((from >= total ? 520 : 300) * (stateBet.isTurbo ? 1 : 1.4)), new Promise<void>((r) => (smallSkip = r))]);
		smallSkip = () => {};
	};

	context.eventEmitter.subscribeOnMount({
		winShow: () => {
			exitToken++;
			exit.set(0, { duration: 0 });
			smallGone = false;
			show = true;
		},
		winHide: async () => {
			stateBigWin.active = false;
			stateBigWin.tier = -1;
			// judge round 8 (the card faded out over the returning stage: two
			// logos, the counter over the card, the plaque over the bar): a big-win
			// card is pulled up on its wires in ~200 ms, THEN the house lights
			// come back; nothing cross-fades with the stage
			const token = ++exitToken;
			if (winLevelData?.type !== 'big') smallGone = true;
			if (winLevelData?.type === 'big' && !prefersReducedMotion()) await exit.set(1, { duration: 300, easing: cubicIn });
			if (token !== exitToken) return;
			show = false;
			tier = -1;
			finale = false;
			finaleBurst = 0;
			finSwayT0 = -1;
			stateBigWin.cardUp = false;
		},
		winUpdate: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			if (emitterEvent.winLevelData?.type === 'big') {
				await runBig(
					emitterEvent.amount,
					emitterEvent.winLevelData.alias,
					!!emitterEvent.grandFinale,
					!!emitterEvent.repeat,
					emitterEvent.variant ?? 0,
				);
				return;
			}
			// 2026-12-12 (user: base rhythm too fast): small / medium counts run ~35%
			// longer at normal speed, turbo keeps them short
			const d = emitterEvent.winLevelData?.presentDuration ?? 600;
			await runSmall(emitterEvent.amount, stateBet.isTurbo ? d * 0.7 : d * 1.35);
		},
	});

	$effect(() => moneyWatch('card.big', bigAmount));
	$effect(() => moneyWatch('card.small', smallAmount));
	const isBig = $derived(winLevelData?.type === 'big');
	// the small win's ticket: centred on the board's bottom moulding
	const SMALL_W = SYMBOL_SIZE * 1.9;
	const smallAt = $derived.by(() => {
		const b = context.stateGameDerived.boardLayout();
		const borderY = (FRAME_GEOM.visibleH - FRAME_GEOM.openH) / 2;
		return { x: b.x, y: b.y + b.scale * (FRAME_GEOM.openH / 2 + borderY * 0.45), s: b.scale };
	});
	// pass I (judge round 5: Pip and his camera over the card, "PRESS ANYWHERE"
	// on its moulding): the card is laid out in the free stage zone (right of
	// Pip in landscape, above him in portrait) and the caption hangs under it.
	// Dressed extents per unit of card width (WinAnimationSprite: silver frame
	// grown to the top tier, the curtain proscenium, the marquee crest above).
	const CARD_EXT = { halfW: 0.72, up: 0.52, down: 0.5 };
	// judge round 10 (wide shot: the card sat right of Pip, off the grid, its
	// curtain wings cutting the house arch): in the bonus wide shot the card
	// hangs centred on the grid, without the curtain wings (WinAnimationSprite
	// wide), so its extents are the silver frame's and the marquee crest's
	const WIDE_EXT = { halfW: 0.6, up: 0.52, down: 0.44 };
	// judge round 11 (THE GRAND FINALE in the wide shot: black house, full-height
	// cloth with a black gap under the card, the card off to the right over Pip's
	// camera): the finale hangs centred like the other cards, over the house, its
	// gala proscenium and the top-tier growth make it a little wider
	const WIDE_FIN_EXT = { halfW: 0.7, up: 0.54, down: 0.46 };
	// (only where the wide shot really plays: portrait / compact keep the stage view)
	const wide = $derived(houseCam.t > 0.5 && houseWideAvailable());
	// judge round 12 (390x844: a small card at the top over the grid's top row,
	// a black screen under a curtain stopping mid-height): on tall screens the
	// card hangs centred on the grid, ~85 % of the screen wide for its frame,
	// without the curtain wings or the finale's drop cloth, over a lighter dim
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	// dressed extents in portrait: the silver frame (grown at the top tiers) and the crest
	const PORTRAIT_EXT = { up: 0.52, down: 0.46 };
	const nominalW = $derived(context.stateGameDerived.boardLayout().height * 2.1);
	const card = $derived.by(() => {
		const board = context.stateGameDerived.boardLayout();
		const main = context.stateLayoutDerived.mainLayout();
		const canvasW = context.stateLayoutDerived.canvasSizes().width / main.scale;
		// round 9 (Q4: SENSATIONAL nearly full-bleed): the dressed card keeps 16 px each side
		if (portrait && !wide) return portraitCard(Math.min(nominalW * 1.2, (canvasW - 32 / main.scale) / 1.44), PORTRAIT_EXT, { x: board.x, y: board.y });
		if (!wide) {
			// round 2 (art director / player: the card was pushed right over a half
			// hidden board): centred on the board, sized to the stage height
			const z = stateBigWin.zone;
			const zh = (Number.isFinite(z.bottom) && Number.isFinite(z.top) ? z.bottom - z.top : main.height) - 20 - 60;
			// round 4 (art lead: Pip and his camera overlapped the card's left edge):
			// the card is as wide as the room right of his camera allows
			const pf = stateBigWin.pipFeet;
			const pipR = pf.height > 0 && Number.isFinite(pf.y) && pf.x < board.x ? pf.x + pf.height * 0.62 : -1e9;
			const clearW = (board.x - pipR - 8) / CARD_EXT.halfW;
			const w = Math.max(80, Math.min(nominalW, canvasW * 0.7, zh / (CARD_EXT.up + CARD_EXT.down), Math.max(nominalW * 0.72, clearW)));
			const top = (Number.isFinite(z.top) ? z.top : 0) + 10 + w * CARD_EXT.up;
			const bottom = (Number.isFinite(z.bottom) ? z.bottom : main.height) - 10 - 60 - w * CARD_EXT.down;
			const y = top > bottom ? (top + bottom) / 2 : Math.min(bottom, Math.max(top, board.y));
			return { width: w, x: board.x, y, captionY: y + w * CARD_EXT.down + 8 };
		}
		// centred on the grid: as wide as the room on Pip's side allows (his body,
		// not his camera: the card hangs in front of the tripod)
		const p = stateBigWin.pipFeet;
		const z = stateBigWin.zone;
		const canvasL = main.width / 2 - canvasW / 2;
		const pipR = Number.isFinite(p.y) ? p.x + p.height * 0.2 : canvasL;
		const half = Math.max(0, board.x - Math.max(canvasL, pipR) - 6);
		const E = finale ? WIDE_FIN_EXT : WIDE_EXT;
		const w = Math.min(nominalW * 1.05, half / E.halfW);
		const zh = z.bottom - z.top - 20 - 60;
		const wFit = Math.max(80, Math.min(w, zh / (E.up + E.down)));
		const top = z.top + 10 + wFit * E.up;
		const bottom = z.bottom - 10 - 60 - wFit * E.down;
		const y = top > bottom ? (top + bottom) / 2 : Math.min(bottom, Math.max(top, board.y));
		return { width: wFit, x: board.x, y, captionY: y + wFit * E.down + 8 };
	});
	// round 2 (lead animator: the plaque drifted left and right while counting,
	// following Pip's moving zone): once landed the card's place is locked
	// (only its 1-2 degree pendulum moves); a resize unlocks it
	let cardLock = $state<null | { width: number; x: number; y: number; captionY: number; cw: number }>(null);
	const canvasWNow = $derived(context.stateLayoutDerived.canvasSizes().width);
	$effect(() => {
		if (landed && !cardLock) cardLock = { ...card, cw: canvasWNow };
	});
	const cardAt = $derived(cardLock && cardLock.cw === canvasWNow ? cardLock : card);
	// the title / amount block is sized for the nominal card: scale it with the card
	const textScale = $derived(cardAt.width / nominalW);
	// the card's inner width in that block's units (title and amount stay inside)
	const cardInnerW = $derived(nominalW * 0.62);
	const tierData = $derived(tier >= 0 ? TIERS[tier] : undefined);
	// the amount on the card as a multiple of the bet (book amounts are per 1x)
	const betX = $derived(bigAmount / BOOK_AMOUNT_MULTIPLIER);
	// round 1 (judges A/B: the caption ran under Pip and his tripod): it stays
	// right of Pip's camera, in its own band under the card
	const captionX = $derived.by(() => {
		const p = stateBigWin.pipFeet;
		return cardAt.x;
	});
	// round 3 (judges: Pip and his camera stood over the finale's words, the
	// caption ran under them): on THE GRAND FINALE the words move right, clear
	// of Pip and his camera (landscape), the caption hangs under them
	const finShift = $derived.by(() => {
		if (!finale || tier < TIERS.length - 1 || portrait) return 0;
		const p = stateBigWin.pipFeet;
		if (!(p.height > 0) || !Number.isFinite(p.y)) return 0;
		return Math.max(0, p.x + p.height * 0.62 + 330 - cardAt.x);
	});
	// round 3b (920: PRESS ANYWHERE ran into the finale card's right frame): the
	// caption is set to fit between its centre and the painted frame's inner edge
	const finCaptionW = $derived.by(() => {
		if (!finale || portrait) return undefined;
		const mainL = context.stateLayoutDerived.mainLayout();
		const cvs = context.stateLayoutDerived.canvasSizes();
		const innerRight = mainL.width / 2 + (cvs.width * 0.405) / mainL.scale;
		return Math.max(260, 2 * (innerRight - (captionX + finShift)));
	});
	// round 4: THE GRAND FINALE on a phone is its own portrait painting
	// (1080x1920, blank panel centred at 0.5 / 0.535, inner width 0.40): it
	// covers the canvas, the words sit in its panel
	const finMax = $derived(finale && tier >= TIERS.length - 1);
	const pfinA = new Tween(0, { duration: 200, easing: cubicOut });
	$effect(() => {
		const on = portrait && finMax;
		if (on && pfinA.target < 1) pfinA.set(1, { duration: prefersReducedMotion() ? 0 : 200 });
		else if (!on && pfinA.target > 0) pfinA.set(0, { duration: 0 });
	});
	const pfin = $derived.by(() => {
		const mainL = context.stateLayoutDerived.mainLayout();
		const cvs = context.stateLayoutDerived.canvasSizes();
		const cw = cvs.width / mainL.scale;
		const ch = cvs.height / mainL.scale;
		const W = 1.02 * Math.max(cw, (ch * 1080) / 1920);
		const H = (W * 1920) / 1080;
		const x = mainL.width / 2;
		const y = mainL.height / 2 + (0.535 - 0.5) * H;
		return { on: portrait && finMax, x, y, W, H, // round 5 (P1c): larger lettering in the upper half, Pip dances under it (Game.svelte pipPlacement)
		width: (1.12 * (0.4 * W * 0.68)) / (0.62 * 1.35), captionY: y - 0.352 * H, textDy: -0.176 * H, // round 11 (B2: MAX WIN letters showed round the prompt): the prompt hangs on its plate over the panel's crown, clear of MAX WIN and of the crowd's raised hands
		// round 11 (B2): the panel's top corners in canvas px, where the finale confetti bursts from
		burst: {
			l: { x: cvs.width / 2 + (x - 0.3 * W - mainL.width / 2) * mainL.scale, y: cvs.height / 2 + (y - 0.285 * H - mainL.height / 2) * mainL.scale },
			r: { x: cvs.width / 2 + (x + 0.3 * W - mainL.width / 2) * mainL.scale, y: cvs.height / 2 + (y - 0.285 * H - mainL.height / 2) * mainL.scale },
		} }; // round 9 (Q4): the prompt 40 px higher, inside its plate // round 8 (P5): words and amount 1.12x // round 6 (M7): the digits keep ~12 px inside the bulbs
	});
	// the finale plate's width: covers the visible canvas around the card panel
	const gfW = $derived.by(() => {
		const mainL = context.stateLayoutDerived.mainLayout();
		const cvs = context.stateLayoutDerived.canvasSizes();
		const vl = mainL.width / 2 - cvs.width / 2 / mainL.scale;
		const vt = mainL.height / 2 - cvs.height / 2 / mainL.scale;
		const vr = vl + cvs.width / mainL.scale;
		const vb = vt + cvs.height / mainL.scale;
		return 1.03 * Math.max((cardAt.width * 0.86) / 0.39, (cardAt.x - vl) / 0.505, (vr - cardAt.x) / 0.495, ((cardAt.y - vt) / 0.52) * (1920 / 1080), ((vb - cardAt.y) / 0.48) * (1920 / 1080));
	});
	if (import.meta.env.DEV) $effect(() => void ((globalThis as any).__card = { ...card, nominalW, canvasW: context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayout().scale, board: context.stateGameDerived.boardLayout(), pip: stateBigWin.pipFeet, zone: stateBigWin.zone, wide }));
</script>

<FadeContainer {show} duration={180}>
	{#if winLevelData && isBig}
		<!-- the house darkens a little more with every tier -->
		<!-- judge round 8: in the bonus wide shot the dim is lighter and thins over
		     the bottom third, so the house's ovation shows (not on THE GRAND FINALE) -->
		{#if wide || portrait}
			<BaseSprite
				texture={getHouseDimTexture()}
				width={context.stateLayoutDerived.canvasSizes().width}
				height={context.stateLayoutDerived.canvasSizes().height}
				alpha={(finale ? 0.62 + finVig : (portrait ? 0.42 : 0.35) + Math.max(0, tier) * 0.04) * (1 - Math.max(0, exit.current))}
			/>
		{:else}
			<!-- round 1 (judge A: a hard-edged dark slab behind the card): a soft
			     full-screen vignette dim, darker with each tier -->
			<BaseSprite
				texture={getHouseDimTexture()}
				width={context.stateLayoutDerived.canvasSizes().width}
				height={context.stateLayoutDerived.canvasSizes().height}
				alpha={Math.min(0.95, (finale ? 0.85 + finVig : 0.6 + Math.max(0, tier) * 0.06)) * (1 - Math.max(0, exit.current))}
			/>
		{/if}
		<!-- the cinema shower falls behind the card, never over the amount -->
		<WinCoins emit={!bigDone} levelAlias={tierData?.alias ?? 'big'} />
		<Confetti mode="card" emit={!bigDone || finale} tier={Math.max(0, tier) + (finale ? 1 : 0)} burstKey={confettiBurst} />

		<MainContainer>
			{#if portrait && !wide}
				<PortraitBoardShade alpha={0.8 * (1 - Math.max(0, exit.current))} />
			{/if}
			<!-- round 2 art: THE GRAND FINALE is one complete painting (proscenium,
			     drapes, valance and the marquee card), its card panel centred on the
			     card and the plate always covering the whole screen. Always mounted
			     (a late {#if} mount went on TOP of the card: an empty finale card) -->
			<!-- round 8 (P2): the whole GRAND FINALE (plate, bulbs, words) sways as one, around the card -->
			{@const exitY = exit.current * (context.stateLayoutDerived.canvasSizes().height / context.stateLayoutDerived.mainLayout().scale)}
			{@const gx = pfin.on ? pfin.x : cardAt.x}
			{@const gy = (pfin.on ? pfin.y : cardAt.y) - exitY}
			<Container x={gx} y={gy} rotation={finMax ? finSway : 0} scale={(finMax && finSway !== 0 ? 1.05 : 1) * finPush}>
				<Sprite key="card_grandfinale_portrait" anchor={{ x: 0.5, y: 0.535 }} width={pfin.W} height={pfin.H} visible={pfin.on} alpha={pfinA.current} />
				<Sprite key="card_grandfinale" anchor={{ x: 0.505, y: 0.52 }} width={gfW} height={gfW * (1080 / 1920)} visible={finMax && !portrait} />
				<!-- round 4 (#5): THE GRAND FINALE's own painted bulbs chase round the card (lights cut from the painting) -->
				<Container x={-0.005 * gfW} y={-0.02 * gfW * (1080 / 1920)} visible={finMax && !portrait}>
					<MarqueeBulbs set="card" item="grandfinale" base={false} width={gfW} mode={finMax && !portrait ? 'spin' : 'off'} seed={0.1} />
				</Container>
				<Container y={-0.035 * pfin.H} visible={pfin.on} alpha={pfinA.current}>
					<MarqueeBulbs set="card" item="grandfinale_portrait" base={false} width={pfin.W} mode={pfin.on ? 'spin' : 'off'} seed={0.1} />
				</Container>
			<Container x={pfin.on ? 0 : finShift} y={pfin.on ? pfin.textDy : 0} alpha={1} scale={finale ? cardSlam.current : 1}>
				<WinAnimation animationMap={winLevelData.animation} {tier} wide={wide || portrait} finale={finale && tier >= TIERS.length - 1} width={cardAt.width} onlanded={() => { if (landed && !cardSettled) cardSettled = true; }}>
					<Container scale={pfin.on ? pfin.width / nominalW : textScale}>
					{#key tier}
						{#if tierData}
							<PopIn y={-SYMBOL_SIZE * (tierData.alias === 'max' ? 1.2 : 0.92)} fade={false} amp={0.28}>
								<!-- round 2 art (art director: typed tier words): the lettered
								     tier word painted for each tier, sized inside the card -->
								{@const asp = TITLE_ASPECT[tierData.alias] ?? 6}
								{@const th = tierData.alias === 'max' ? Math.min(SYMBOL_SIZE * 1.45, (cardInnerW * 1.25) / asp) : Math.min(SYMBOL_SIZE * (0.5 + tier * 0.03), (cardInnerW * (finale ? 0.9 : 0.96)) / asp)}
								<Sprite anchor={0.5} key={`title_${tierData.alias}`} width={th * asp} height={th} />
							</PopIn>
						{/if}
					{/key}
					<Container y={SYMBOL_SIZE * 0.2} scale={amtPunch.current * holdPulse * (finale && tier >= TIERS.length - 1 ? 1.35 : 1)}>
						<ResponsiveText
							anchor={0.5}
							alpha={amountShown ? 1 : 0}
							maxWidth={cardInnerW}
							text={bookEventAmountToCurrencyString(Math.round(bigAmount))}
							style={silverText(SYMBOL_SIZE * 1.05)}
						/>
					</Container>
					<!-- round 1 (judge C: the win lost its "x bet" context) -->
					{#if tierData?.alias !== 'max' && betX >= 1}
						<Text
							anchor={0.5}
							y={SYMBOL_SIZE * 0.86}
							text={`${betX >= 100 ? Math.floor(betX).toLocaleString('en-US') : betX.toFixed(1).replace(/\.0$/, '')}× ${t('BET')}`}
							style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.26, fill: 0xd2d2d2, letterSpacing: 3 }}
						/>
					{/if}
					{#if tierData?.alias === 'max' && sweep >= 0}
						<BaseSprite texture={getHaloTexture()} anchor={0.5} x={(sweep - 0.5) * cardInnerW * 1.5} y={-SYMBOL_SIZE * 1.2} width={SYMBOL_SIZE * 1.1} height={SYMBOL_SIZE * 2.2} alpha={0.5 * Math.sin(sweep * Math.PI)} blendMode="add" />
					{/if}
					{#if tierData?.alias === 'max' && !pfin.on}
						<PopIn y={SYMBOL_SIZE * 0.95}>
							<Text
								anchor={0.5}
								text={`${t('MAX WIN')} ${MAX_WIN_X.toLocaleString('en-US')}×`}
								style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.3, fill: 0xffffff, letterSpacing: 3 }}
							/>
						</PopIn>
					{/if}
					</Container>
				</WinAnimation>
			</Container>
			{#if pfin.on && bigDone}
				<!-- round 8 (P5: a hairline "MAX WIN 5,000x" over Pip's hat): a proper caption on the ticket plate, at the panel's foot -->
				<PopIn y={0.168 * pfin.H}>
					<MarqueeBulbs item="ticket" width={pfin.W * 0.44} mode="gala" seed={0.45} />
					<Text anchor={0.5} y={2} text={`${t('MAX WIN')} ${MAX_WIN_X.toLocaleString('en-US')}×`} style={{ fontFamily: 'Limelight, serif', fontSize: pfin.W * 0.043, fill: 0xffffff, letterSpacing: 3 }} />
				</PopIn>
			{/if}
			</Container>
		</MainContainer>
		{#if finale}
			<!-- round 9 (A4: the second burst fell behind the finale plate): a confetti layer over the plate -->
			<Confetti mode="card" emit={false} tier={4} burstKey={finaleBurst} origin={pfin.on ? pfin.burst : undefined} />
		{/if}

		{#if exit.current <= 0 && exit.target <= 0}
			<!-- judge round 9: the caption waits for the card to land (the bar is still
			     stepping aside during the first 0.4 s, it faded in over it) -->
			<PressToContinue plate centre={pfin.on} text={bigDone ? undefined : 'TAP TO SKIP'} maxWidth={pfin.on ? pfin.W * 0.62 : finCaptionW} showText={landed && cardSettled && (finale ? bigDone : !bigDone)} at={pfin.on ? { x: pfin.x, y: pfin.captionY } : { x: captionX + finShift, y: finMax && !portrait ? cardAt.y + cardAt.width * 0.4 - 40 : cardAt.captionY }} onpress={() => (bigDone ? close() : skip())} />
		{/if}
		{#if flash.current > 0.01}
			<!-- round 1 (judge B: the finale opened on a white flash over a ghost of the
			     bar): a blackout that opens on the card, like an iris -->
			<CanvasSizeRectangle backgroundColor={finale ? 0x050505 : 0xfafafa} backgroundAlpha={flash.current} />
		{/if}
	{:else if winLevelData && !smallGone}
		<!-- judge round 15 (a frameless "$2.00" floating over the symbols): the
		     spin's amount hangs on the board's bottom moulding, on the same painted
		     ticket as the line plaques, off the cells -->
		<MainContainer>
			<Container x={smallAt.x} y={smallAt.y} scale={smallAt.s}>
				{#key smallKey}
					<PopIn>
						<MarqueeBulbs item="ticket" width={SMALL_W} mode="gala" seed={0.35} />
						<ResponsiveText
							anchor={0.5}
							y={2}
							maxWidth={SMALL_W * 0.74}
							text={bookEventAmountToCurrencyString(Math.round(smallAmount))}
							style={silverText(SYMBOL_SIZE * 0.36)}
						/>
					</PopIn>
				{/key}
			</Container>
		</MainContainer>

		<PressToContinue showText={false} onpress={() => smallSkip()} />
	{/if}
</FadeContainer>
