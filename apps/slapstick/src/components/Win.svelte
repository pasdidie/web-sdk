<script lang="ts" module>
	import type { WinLevelData, WinLevelAlias } from '../game/winLevelMap';

	export type EmitterEventWin =
		| { type: 'winShow' }
		| { type: 'winHide' }
		| { type: 'winUpdate'; amount: number; winLevelData: WinLevelData }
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
	import { FadeContainer, WinCountUpProvider, ResponsiveText } from 'components-pixi';
	import { silverText } from '../game/textStyles';
	import { waitForResolve, waitForTimeout } from 'utils-shared/wait';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
	import { CanvasSizeRectangle, MainContainer } from 'components-layout';
	import { OnMount } from 'components-shared';

	import WinCoins from './WinCoins.svelte';
	import WinAnimation from './WinAnimationSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import PopIn from './PopIn.svelte';
	import { SYMBOL_SIZE } from '../game/constants';
	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateBigWin } from '../game/stateBigWin.svelte';

	const context = getContext();
	const t = stateI18nDerived.translate;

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
	let oncomplete = $state(() => {});

	// ---------------------------------------------------------------- big win state
	let bigAmount = $state(0); // book amount shown
	let tier = $state(-1); // index into TIERS currently shown
	let bigDone = $state(false);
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

	const runBig = async (total: number, finalAlias: WinLevelAlias) => {
		const finalIdx = Math.max(0, TIERS.findIndex((x) => x.alias === finalAlias));
		const x = total / BOOK_AMOUNT_MULTIPLIER; // win as a multiple of the bet
		// the climb: 0 -> start of each tier reached -> final amount
		const marks = [0, ...TIERS.slice(1, finalIdx + 1).map((tr) => Math.min(tr.from, x)), x];
		const segs = marks.length - 1; // one segment per tier shown
		const segMs = ((TOTAL_S[finalAlias] ?? 3) * 1000) / segs;
		bigDone = false;
		bigAmount = 0;
		stateBigWin.active = true;
		let skipped = false;
		skip = () => (skipped = true);
		enterTier(0);
		if (prefersReducedMotion()) skipped = true;
		for (let s = 0; s < segs && !skipped; s++) {
			const a = marks[s] * BOOK_AMOUNT_MULTIPLIER;
			const b = marks[s + 1] * BOOK_AMOUNT_MULTIPLIER;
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
			if (!skipped && s + 1 <= finalIdx) enterTier(s + 1);
		}
		cancelAnimationFrame(rafId);
		if (tier !== finalIdx) enterTier(finalIdx);
		bigAmount = total;
		bigDone = true;
		context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_end' });
		// hold the final card; a press closes it now
		await Promise.race([sleep(HOLD_MS), new Promise<void>((r) => (close = r))]);
		close = () => {};
		skip = () => {};
		stateBigWin.active = false;
		stateBigWin.tier = -1;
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
				await runBig(emitterEvent.amount, emitterEvent.winLevelData.alias);
				return;
			}
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});

	const isBig = $derived(winLevelData?.type === 'big');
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
								<Text
									anchor={0.5}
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
						maxWidth={context.stateGameDerived.boardLayout().height * 1.7}
						text={bookEventAmountToCurrencyString(bigAmount)}
						style={silverText(SYMBOL_SIZE * 1.05)}
					/>
				</WinAnimation>
			</Container>
		</MainContainer>

		<PressToContinue showText={true} onpress={() => (bigDone ? close() : skip())} />
	{:else if winLevelData}
		{@const duration = winLevelData.presentDuration}
		<WinCountUpProvider {amount} {duration} oncomplete={() => {}}>
			{#snippet children({ countUpAmount, startCountUp, finishCountUp, countUpCompleted })}
				<OnMount
					onmount={async () => {
						await startCountUp();
						await waitForTimeout(300);
						oncomplete();
					}}
				/>

				<MainContainer>
					<Container
						x={context.stateGameDerived.boardLayout().x}
						y={context.stateGameDerived.boardLayout().y}
					>
						<PopIn>
							<ResponsiveText
								anchor={0.5}
								maxWidth={context.stateLayoutDerived.canvasSizes().width /
									context.stateLayoutDerived.mainLayout().scale}
								text={bookEventAmountToCurrencyString(countUpAmount)}
								style={silverText(SYMBOL_SIZE * 0.6)}
							/>
						</PopIn>
					</Container>
				</MainContainer>

				<PressToContinue
					showText={false}
					onpress={() => (countUpCompleted ? oncomplete() : finishCountUp())}
				/>
			{/snippet}
		</WinCountUpProvider>
	{/if}
</FadeContainer>
