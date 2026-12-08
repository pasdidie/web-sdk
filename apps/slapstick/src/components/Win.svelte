<script lang="ts" module>
	import type { WinLevelData, WinLevelAlias } from '../game/winLevelMap';

	export type EmitterEventWin =
		| { type: 'winShow' }
		| { type: 'winHide' }
		| { type: 'winUpdate'; amount: number; winLevelData: WinLevelData; grandFinale?: boolean }
		/** free spins: a big win that does not climb above the round's top tier, as a short on-board banner */
		| { type: 'winBanner'; amount: number; alias: WinLevelAlias; from?: number }
		/** big wins: fired each time the count-up climbs into a new tier (0 = big ... 4 = max) */
		| { type: 'winTier'; alias: WinLevelAlias; tier: number };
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
	 */
	import { onDestroy } from 'svelte';
	import { Container, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { FadeContainer, ResponsiveText } from 'components-pixi';
	import { Tween } from 'svelte/motion';
	import { backOut, cubicOut } from 'svelte/easing';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';
	import { silverText } from '../game/textStyles';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
	import { CanvasSizeRectangle, MainContainer } from 'components-layout';

	import WinCoins from './WinCoins.svelte';
	import WinAnimation from './WinAnimationSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import PopIn from './PopIn.svelte';
	import { SYMBOL_SIZE, REEL_PITCH } from '../game/constants';
	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import config from '../game/config';

	const context = getContext();
	const t = stateI18nDerived.translate;
	const MAX_WIN_X = (config.betModes as any).base?.max_win ?? 5000;

	// The big tiers, in order, with the multiple of the bet where each starts
	// (math src/config/config.py get_win_level "standard": 15 / 30 / 50 / 100 / wincap).
	const TIERS: { alias: WinLevelAlias; from: number; title: string; music: string }[] = [
		{ alias: 'big', from: 15, title: 'BRAVO!', music: 'bgm_winlevel_big' },
		{ alias: 'superwin', from: 30, title: 'WHAT LUCK!', music: 'bgm_winlevel_superwin' },
		{ alias: 'mega', from: 50, title: 'MARVELLOUS!', music: 'bgm_winlevel_mega' },
		{ alias: 'epic', from: 100, title: 'SENSATIONAL!', music: 'bgm_winlevel_epic' },
		{ alias: 'max', from: 5000, title: 'THE GRAND FINALE!', music: 'bgm_winlevel_max' },
	];
	// whole count-up per final tier (s)
	const TOTAL_S: Record<string, number> = { big: 3, superwin: 4.5, mega: 5.5, epic: 6.5, max: 8 };
	const HOLD_MS = 1600; // final amount on screen before the card leaves on its own

	let show = $state(false);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();

	// ---------------------------------------------------------------- big win state
	let bigAmount = $state(0); // book amount shown
	let tier = $state(-1); // index into TIERS currently shown
	let bigDone = $state(false);
	let amountShown = $state(false);
	let skip = () => {};
	let close = () => {};

	const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
	const easeInOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);

	const enterTier = (i: number) => {
		tier = i;
		stateBigWin.tier = i;
		const tr = TIERS[i];
		context.eventEmitter.broadcast({ type: 'winTier', alias: tr.alias, tier: i });
		context.eventEmitter.broadcast({ type: 'soundMusic', name: tr.music as any });
		if (i > 0) context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' });
		shakeCamera(6 + i * 3, 380 + i * 90);
	};

	let rafId = 0;
	onDestroy(() => cancelAnimationFrame(rafId));

	// grand finale (wincap): a white flash as the card drops
	const flash = new Tween(0, { duration: 450, easing: cubicOut });

	const runBig = async (total: number, finalAliasIn: WinLevelAlias, grandFinale = false) => {
		// the cap was hit this round: the climb ends on the top tier
		const finalAlias: WinLevelAlias = grandFinale || stateBigWin.maxWin ? 'max' : finalAliasIn;
		const finalIdx = Math.max(0, TIERS.findIndex((x) => x.alias === finalAlias));
		const x = total / BOOK_AMOUNT_MULTIPLIER; // win as a multiple of the bet
		// never below what the player just saw (a line plaque), never above the total
		const from = Math.min(total, Math.max(0, stateBigWin.from || 0));
		const fx = from / BOOK_AMOUNT_MULTIPLIER;
		stateBigWin.from = 0;
		// the card opens on the tier the starting amount is already in
		let startIdx = 0;
		for (let i = 1; i <= finalIdx; i++) if (TIERS[i].from <= fx) startIdx = i;
		// judge round 3: the cap gets a moment of its own, straight on the top
		// card (no BRAVO... climb again), counting up from the round total the
		// bar already showed
		if (grandFinale) {
			startIdx = finalIdx;
			if (!prefersReducedMotion()) {
				flash.set(0.92, { duration: 0 });
				flash.set(0, { duration: 520 });
			}
			shakeCamera(18, 700);
		}
		// the climb: start -> start of each further tier reached -> final amount
		const marks = [fx, ...TIERS.slice(startIdx + 1, finalIdx + 1).map((tr) => Math.min(tr.from, x)), x];
		const segs = marks.length - 1; // one segment per tier shown
		const segMs = grandFinale
			? 2600
			: ((TOTAL_S[finalAlias] ?? 3) * 1000 * Math.max(0.45, (finalIdx - startIdx + 1) / (finalIdx + 1))) / segs;
		bigDone = false;
		bigAmount = from;
		amountShown = false;
		stateBigWin.active = true;
		let skipped = false;
		enterTier(startIdx);
		if (prefersReducedMotion()) skipped = true;
		// the card lands empty, the amount appears once it has settled
		await Promise.race([sleep(420), new Promise<void>((r) => (skip = () => ((skipped = true), r())))]);
		skip = () => (skipped = true);
		amountShown = true;
		for (let s = 0; s < segs && !skipped; s++) {
			const a = marks[s] * BOOK_AMOUNT_MULTIPLIER;
			const b = Math.max(a, marks[s + 1] * BOOK_AMOUNT_MULTIPLIER);
			await new Promise<void>((resolve) => {
				const t0 = performance.now();
				const tick = (ts: number) => {
					const u = Math.min(1, (ts - t0) / segMs);
					bigAmount = a + (b - a) * easeInOut(u);
					if (u >= 1 || skipped) return resolve();
					rafId = requestAnimationFrame(tick);
				};
				rafId = requestAnimationFrame(tick);
			});
			if (!skipped && startIdx + s + 1 <= finalIdx) enterTier(startIdx + s + 1);
		}
		cancelAnimationFrame(rafId);
		if (tier !== finalIdx) enterTier(finalIdx);
		bigAmount = total;
		amountShown = true;
		bigDone = true;
		context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_end' });
		// hold the final card; a press closes it now
		await Promise.race([sleep(HOLD_MS), new Promise<void>((r) => (close = r))]);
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
	let smallSkip = () => {};
	const runSmall = async (total: number, durationMs: number) => {
		const from = Math.min(total, Math.max(0, stateBigWin.from || 0));
		stateBigWin.from = 0;
		smallKey += 1;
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
		await Promise.race([sleep(from >= total ? 520 : 300), new Promise<void>((r) => (smallSkip = r))]);
		smallSkip = () => {};
	};

	// ---------------------------------------------------------------- free spins banner
	const BANNER_MS = 1200;
	let bannerOn = $state(false);
	let bannerAmount = $state(0);
	let bannerTitle = $state('');
	const bannerPop = new Tween(0, { duration: 260, easing: backOut });
	const bannerFade = new Tween(1, { duration: 240 });
	const runBanner = async (total: number, alias: WinLevelAlias, fromIn = 0) => {
		const from = Math.min(total, Math.max(0, fromIn));
		bannerTitle = TIERS.find((x) => x.alias === alias)?.title ?? 'BRAVO!';
		bannerAmount = from;
		bannerFade.set(1, { duration: 0 });
		bannerPop.set(0, { duration: 0 });
		bannerOn = true;
		bannerPop.set(1);
		const t0 = performance.now();
		await new Promise<void>((resolve) => {
			const tick = (ts: number) => {
				const u = Math.min(1, (ts - t0) / 420);
				bannerAmount = from + (total - from) * cubicOut(u);
				if (u >= 1) return resolve();
				rafId = requestAnimationFrame(tick);
			};
			rafId = requestAnimationFrame(tick);
		});
		bannerAmount = total;
		await sleep(BANNER_MS - 420 - 240);
		await bannerFade.set(0);
		bannerOn = false;
	};

	context.eventEmitter.subscribeOnMount({
		winShow: () => (show = true),
		winHide: () => {
			show = false;
			tier = -1;
			stateBigWin.active = false;
			stateBigWin.tier = -1;
		},
		winUpdate: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			if (emitterEvent.winLevelData?.type === 'big') {
				await runBig(emitterEvent.amount, emitterEvent.winLevelData.alias, !!emitterEvent.grandFinale);
				return;
			}
			await runSmall(emitterEvent.amount, emitterEvent.winLevelData?.presentDuration ?? 600);
		},
		winBanner: async ({ amount: total, alias, from }) => {
			await runBanner(total, alias, from ?? 0);
		},
	});

	const isBig = $derived(winLevelData?.type === 'big');
	// the card's inner width (same sizing as WinAnimationSprite): title and amount stay inside
	const cardInnerW = $derived(
		Math.min(
			context.stateGameDerived.boardLayout().height * 2.1,
			(context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayout().scale) * 0.72,
		) * 0.66,
	);
	const tierData = $derived(tier >= 0 ? TIERS[tier] : undefined);
</script>

<FadeContainer {show}>
	{#if winLevelData && isBig}
		<!-- the house darkens a little more with every tier -->
		<CanvasSizeRectangle backgroundColor={0x000000} backgroundAlpha={0.45 + Math.max(0, tier) * 0.07} />
		<!-- the cinema shower falls behind the card, never over the amount -->
		<WinCoins emit={!bigDone} levelAlias={tierData?.alias ?? 'big'} />

		<MainContainer>
			<Container x={context.stateGameDerived.boardLayout().x} y={context.stateGameDerived.boardLayout().y}>
				<WinAnimation animationMap={winLevelData.animation} {tier}>
					{#key tier}
						{#if tierData}
							<PopIn y={-SYMBOL_SIZE * 0.92}>
								<ResponsiveText
									anchor={0.5}
									maxWidth={cardInnerW * 1.03}
									text={t(tierData.title)}
									style={{
										fontFamily: 'Limelight, serif',
										fontSize: SYMBOL_SIZE * (0.4 + tier * 0.025),
										fill: 0xf2eee4,
										letterSpacing: 4,
									}}
								/>
							</PopIn>
						{/if}
					{/key}
					<ResponsiveText
						anchor={0.5}
						y={SYMBOL_SIZE * 0.2}
						alpha={amountShown ? 1 : 0}
						maxWidth={cardInnerW}
						text={bookEventAmountToCurrencyString(bigAmount)}
						style={silverText(SYMBOL_SIZE * 1.05)}
					/>
					{#if tierData?.alias === 'max'}
						<PopIn y={SYMBOL_SIZE * 0.95}>
							<Text
								anchor={0.5}
								text={`${t('MAX WIN')} ${MAX_WIN_X.toLocaleString('en-US')}×`}
								style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.3, fill: 0xffffff, letterSpacing: 3 }}
							/>
						</PopIn>
					{/if}
				</WinAnimation>
			</Container>
		</MainContainer>

		<PressToContinue showText={true} onpress={() => (bigDone ? close() : skip())} />
		{#if flash.current > 0.01}
			<CanvasSizeRectangle backgroundColor={0xfffaf0} backgroundAlpha={flash.current} />
		{/if}
	{:else if winLevelData}
		<MainContainer>
			<Container x={context.stateGameDerived.boardLayout().x} y={context.stateGameDerived.boardLayout().y}>
				{#key smallKey}
					<PopIn>
						<ResponsiveText
							anchor={0.5}
							maxWidth={context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayout().scale}
							text={bookEventAmountToCurrencyString(smallAmount)}
							style={silverText(SYMBOL_SIZE * 0.6)}
						/>
					</PopIn>
				{/key}
			</Container>
		</MainContainer>

		<PressToContinue showText={false} onpress={() => smallSkip()} />
	{/if}
</FadeContainer>

<!-- free spins: a big win that does not top the round's best tier, on the board -->
{#if bannerOn}
	<MainContainer>
		<Container
			x={context.stateGameDerived.boardLayout().x}
			y={context.stateGameDerived.boardLayout().y}
			scale={bannerPop.current}
			alpha={bannerFade.current}
		>
			<MarqueeBulbs item="ticket" width={REEL_PITCH * 2.4} mode="gala" seed={0.4} />
			<Text
				anchor={0.5}
				y={-REEL_PITCH * 2.4 * 0.075}
				text={t(bannerTitle)}
				style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.17, fill: 0xf2eee4, letterSpacing: 3 }}
			/>
			<Text
				anchor={0.5}
				y={REEL_PITCH * 2.4 * 0.04}
				text={bookEventAmountToCurrencyString(bannerAmount)}
				style={silverText(SYMBOL_SIZE * 0.3)}
			/>
		</Container>
	</MainContainer>
{/if}
