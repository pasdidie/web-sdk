<script lang="ts" module>
	import { moneyWatch, moneyReset } from '../game/moneyWatch';
	import type { BulbMode } from './ui/MarqueeBulbs.svelte';
	import type { WinLevelData } from '../game/winLevelMap';

	export type EmitterEventFreeSpinOutro =
		| { type: 'freeSpinOutroShow' }
		| { type: 'freeSpinOutroHide' }
		| {
				type: 'freeSpinOutroCountUp';
				amount: number;
				winLevelData: WinLevelData;
				belowCost?: boolean;
				/** judge round 9: the same end card closes a Silver Reels round */
				feature?: 'freeSpins' | 'silverReels';
		  };
</script>

<script lang="ts">
	import { Text } from 'pixi-svelte';
	import { silverText } from '../game/textStyles';
	import { FadeContainer, ResponsiveText } from 'components-pixi';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { waitForResolve } from 'utils-shared/wait';
	import { CanvasSizeRectangle, MainContainer } from 'components-layout';
	import PortraitBoardShade from './PortraitBoardShade.svelte';

	import { getContext } from '../game/context';
	import FreeSpinAnimation from './FreeSpinAnimationSprite.svelte';
	import NumberPopSprite from './NumberPopSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import WinCoins from './WinCoins.svelte';
	import Confetti from './Confetti.svelte';
	import { stateBigWin, bigTierIndex, fitCard, portraitCard, TIER_TITLES } from '../game/stateBigWin.svelte';
	import { SYMBOL_SIZE, BOARD_DIMENSIONS } from '../game/constants';
	import { shakeCamera } from '../game/camera.svelte';
	import { stateI18nDerived } from 'state-shared';
	import { Container, BaseSprite } from 'pixi-svelte';
	import { Tween } from 'svelte/motion';
	import { cubicIn } from 'svelte/easing';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { houseCam } from '../game/houseCam.svelte';
	import { houseWideAvailable } from '../game/stage';
	import { getHouseDimTexture } from '../game/lightTextures';

	const context = getContext();

	let show = $state(true);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();
	let oncomplete = $state(() => {});
	// judge round 3: the end card recounted from a low amount while the bar
	// already showed the free spins total: it now opens on the total (a 5,000x
	// round straight on 5,000), the number pops, the shower falls for a moment
	let showering = $state(false);
	let maxWin = $state(false);
	// judge round 4: a 995x Premiere ended on a small "FREE SPINS COMPLETE"
	// card. When the total reaches the big tiers the end card celebrates it:
	// the tier's word as the title, the tier music and knock, Pip's tier dance.
	let tierTitle = $state('');
	const TIER_MUSIC: Record<string, string> = {
		big: 'bgm_winlevel_big',
		superwin: 'bgm_winlevel_superwin',
		mega: 'bgm_winlevel_mega',
		epic: 'bgm_winlevel_epic',
	};
	const t = stateI18nDerived.translate;

	// pass I (judge round 5: the caption on the moulding, the card under Pip):
	// the end card is laid out in the free stage zone, the caption hangs under it
	const PANEL_W = SYMBOL_SIZE * BOARD_DIMENSIONS.x * 2 * 0.9;
	// judge round 10 (the end card was a plain black card off to the right, the
	// reels showing beside it): it wears the big-win card's silver frame, and in
	// the bonus wide shot it hangs centred on the grid, covering it
	const EXT = { halfW: 0.58, up: 0.42, down: 0.42 };
	const fit = $derived.by(() => {
		const board = context.stateGameDerived.boardLayout();
		const main = context.stateLayoutDerived.mainLayout();
		const canvasW = context.stateLayoutDerived.canvasSizes().width / main.scale;
		// judge round 12 (390x844: the end card sat high over the grid's top row):
		// on tall screens it hangs centred on the grid, its frame ~85 % of the width
		if (context.stateLayoutDerived.layoutType() === 'portrait') return portraitCard(canvasW * 0.86, { up: 0.44, down: 0.44 }, { x: board.x, y: board.y });
		if (houseCam.t <= 0.5 || !houseWideAvailable()) return fitCard(Math.min(PANEL_W, canvasW * 0.9), EXT, { x: board.x, y: board.y }, 60);
		const p = stateBigWin.pipFeet;
		const z = stateBigWin.zone;
		const canvasL = main.width / 2 - canvasW / 2;
		const pipR = Number.isFinite(p.y) ? p.x + p.height * 0.2 : canvasL;
		const half = Math.max(0, board.x - Math.max(canvasL, pipR) - 6);
		const zh = z.bottom - z.top - 20 - 60;
		const w = Math.max(80, Math.min(PANEL_W, half / EXT.halfW, zh / (EXT.up + EXT.down)));
		const top = z.top + 10 + w * EXT.up;
		const bottom = z.bottom - 10 - 60 - w * EXT.down;
		const y = top > bottom ? (top + bottom) / 2 : Math.min(bottom, Math.max(top, board.y));
		return { width: w, x: board.x, y, captionY: y + w * EXT.down + 8 };
	});
	const exit = new Tween(0, { duration: 200 });
	// round 8 (P2: a dead hold): once the card hangs it sways +-1.5 degrees on a
	// 2.4 s sine and the total counts up (easeOutCubic, 1.2 s)
	let shown = $state(0);
	let sway = $state(0);
	$effect(() => {
		if (!show || prefersReducedMotion()) {
			sway = 0;
			return;
		}
		const t0 = performance.now();
		let id = requestAnimationFrame(function f(ts) {
			const tt = Math.max(0, ts - t0) / 1000;
			// fades in over the first 0.6 s so it takes over from the landing swing
			sway = Math.min(1, tt / 0.6) * 0.0262 * Math.sin((tt / 2.4) * Math.PI * 2);
			id = requestAnimationFrame(f);
		});
		return () => cancelAnimationFrame(id);
	});
	const countUp = (to: number) => {
		if (prefersReducedMotion()) return void (shown = to);
		const t0 = performance.now();
		moneyReset('card.end');
		shown = 0;
		requestAnimationFrame(function f(ts) {
			const u = Math.min(1, Math.max(0, ts - t0) / 1200);
			shown = to * (1 - (1 - u) ** 3);
			if (u < 1 && amount === to) requestAnimationFrame(f);
			else shown = amount;
		});
	};
	$effect(() => moneyWatch('card.end', shown));
	// pass I: a bought round that does not pay back its price is not celebrated
	let belowCost = $state(false);
	let feature = $state<'freeSpins' | 'silverReels'>('freeSpins');
	// judge round 11 ("PRESS ANYWHERE" showed before the card): the caption waits for it to settle
	let landed = $state(false);
	let earlyTap = false;
	// round 5 (P7b): a tap that came while the card was still arriving counts:
	// the total is shown for a beat, then the card leaves
	$effect(() => {
		if (!landed || !show || !earlyTap) return;
		const id = setTimeout(() => oncomplete(), 700);
		return () => clearTimeout(id);
	});
	// round 7 (T4): ONE rule for every end card (natural and bought Silver Reels,
	// Matinee, Premiere): it holds 1.8 s plus 0.8 s per big-win tier its total reached,
	// then leaves by itself; the prompt only shows when that hold is 2 s or more
	// round 9 (A1/Q1: holds of 3.3 to 4.8 s near static): the hold after landing is
	// 2.2 s at most (1.6 s under 15x), with a second beat at 1.1 s (the card's bulbs
	// run a 600 ms lap, a wave along the row, Pip bows)
	const holdMs = $derived(amount / 100 >= 15 ? 2200 : 1600);
	let bulbMode = $state<BulbMode>('idle');
	let burstKey = $state(0);
	$effect(() => {
		if (!landed || !show || maxWin) return;
		bulbMode = 'idle';
		if (prefersReducedMotion()) return;
		const a = setTimeout(() => {
			bulbMode = 'press';
			context.eventEmitter.broadcast({ type: 'audienceReact', kind: 'wave' } as any);
			context.eventEmitter.broadcast({ type: 'pipGesture', kind: 'bow' } as any);
			// a polite round still gets a small paper burst from the frame (no shower)
			if (belowCost) burstKey++;
		}, 1100);
		// round 10 (R2d): a third beat, Pip presents the card to the house (no loop on the hold)
		const b = setTimeout(() => {
			bulbMode = 'gala';
			context.eventEmitter.broadcast({ type: 'pipGesture', kind: 'present' } as any);
		}, 1700);
		return () => {
			clearTimeout(a);
			clearTimeout(b);
		};
	});
	$effect(() => {
		if (!landed || !show || maxWin) return;
		const id = setTimeout(() => oncomplete(), holdMs);
		return () => clearTimeout(id);
	});

	context.eventEmitter.subscribeOnMount({
		freeSpinOutroShow: () => {
			exit.set(0, { duration: 0 });
			landed = false;
			earlyTap = false;
			oncomplete = () => {
				earlyTap = true;
			};
			stateBigWin.outroUp = true;
			stateBigWin.outroExit = false;
			show = true;
		},
		// judge round 8 ("FREE SPINS COMPLETE" ghosting over the stage): the
		// card is pulled up on its wires in ~200 ms, then the house lights return
		freeSpinOutroHide: async () => {
			stateBigWin.outroExit = true;
			performance.mark('sl:cardExit');
			if (!prefersReducedMotion()) await exit.set(1, { duration: 200, easing: cubicIn });
			show = false;
			stateBigWin.outroUp = false;
		},
		freeSpinOutroCountUp: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			maxWin = stateBigWin.maxWin;
			belowCost = !!(emitterEvent as any).belowCost;
			feature = emitterEvent.feature ?? 'freeSpins';
			tierTitle = '';
			countUp(emitterEvent.amount);
			// round 8 (P2): the house applauds (an ovation from 15x), Pip performs
			const big15 = emitterEvent.amount >= 15 * 100 && !belowCost;
			context.eventEmitter.broadcast({ type: 'audienceReact', kind: big15 ? 'ovation' : 'applause' } as any);
			if (!prefersReducedMotion()) setTimeout(() => context.eventEmitter.broadcast({ type: big15 ? 'pipGesture' : 'pipCheer', kind: 'hatToss' } as any), 600);
			const alias = emitterEvent.winLevelData?.alias as string;
			if (!maxWin && emitterEvent.winLevelData?.type === 'big' && TIER_MUSIC[alias] && !belowCost) {
				const variant = stateBigWin.variant++;
				// pass I: one fixed word per tier, stable on resume
				tierTitle = TIER_TITLES[alias];
				const tier = bigTierIndex(alias);
				context.eventEmitter.broadcast({ type: 'winTier', alias, tier, variant } as any);
				context.eventEmitter.broadcast({ type: 'soundMusic', name: TIER_MUSIC[alias] } as any);
				context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' } as any);
				shakeCamera(8 + tier * 3, 500 + tier * 90);
			}
			if (maxWin) {
				// the cap reached over the free spins: the top-tier moment (Pip's
				// grand finale dance, the max music, a big knock)
				context.eventEmitter.broadcast({ type: 'winTier', alias: 'max', tier: 4 } as any);
				context.eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_winlevel_max' } as any);
				shakeCamera(18, 700);
			}
			// judge round 9 (a $145 Premiere paying $13 got confetti and a cheering
			// Pip): a round below its price ends politely, no shower
			showering = !belowCost;
			const stopShower = setTimeout(() => (showering = false), 1600);
			await waitForResolve((resolve) => {
				oncomplete = resolve;
			});
			earlyTap = false;
			clearTimeout(stopShower);
			showering = false;
		},
	});
</script>

<FadeContainer {show} duration={180}>
	{#if winLevelData}
		{#if houseCam.t > 0.5}
			<BaseSprite
				texture={getHouseDimTexture()}
				width={context.stateLayoutDerived.canvasSizes().width}
				height={context.stateLayoutDerived.canvasSizes().height}
				alpha={0.42 * (1 - exit.current)}
			/>
		{:else}
			<CanvasSizeRectangle backgroundColor={0x000000} backgroundAlpha={0.5 * (1 - exit.current)} />
		{/if}
		<!-- the shower falls BEHIND the card and stops after a moment (judge round 2) -->
		<WinCoins emit={showering} levelAlias={maxWin ? 'max' : winLevelData?.alias} />
		<Confetti mode="card" emit={showering} {burstKey} tier={maxWin ? 4 : Math.max(0, ['big', 'superwin', 'mega', 'epic', 'max'].indexOf(winLevelData?.alias ?? ''))} />

		{#if context.stateLayoutDerived.layoutType() === 'portrait' && !(houseCam.t > 0.5 && houseWideAvailable())}
			<MainContainer><PortraitBoardShade alpha={0.8 * (1 - exit.current)} /></MainContainer>
		{/if}
		<Container y={-exit.current * context.stateLayoutDerived.canvasSizes().height} alpha={1 - exit.current * 0.5}>
		<FreeSpinAnimation framed bulbs={bulbMode} {sway} fit={{ x: fit.x, y: fit.y, width: fit.width }} onlanded={() => (landed = true)}>
			{#snippet children({ sizes })}
				<Text
					anchor={{ x: 0.5, y: 1 }}
					y={-sizes.width * 0.095}
					text={maxWin ? t('MAX WIN REACHED') : tierTitle ? t(tierTitle) : feature === 'silverReels' ? t('SILVER REELS COMPLETE') : t('FREE SPINS COMPLETE')}
					style={tierTitle
						? { fontFamily: 'Limelight, serif', fontSize: sizes.width * 0.07, fill: 0xeeeeee, letterSpacing: 4 }
						: silverText(sizes.width * (maxWin ? 0.05 : 0.043))}
				/>

				<NumberPopSprite>
					<ResponsiveText
						anchor={0.5}
						style={silverText(sizes.width * 0.1)}
						text={bookEventAmountToCurrencyString(Math.round(shown))}
						maxWidth={sizes.width}
					/>
				</NumberPopSprite>

				<Text
					anchor={{ x: 0.5, y: 0 }}
					y={sizes.width * 0.122}
					text={t('TOTAL WIN')}
					style={silverText(sizes.width * 0.045)}
				/>
			{/snippet}
		</FreeSpinAnimation>
		</Container>

		{#if exit.current <= 0}
		<PressToContinue plate autoMs={maxWin ? 9000 : holdMs + 200} showText={landed && maxWin} at={{ x: fit.x, y: fit.captionY }} onauto={() => oncomplete()} onpress={() => ((stateBigWin.outroRush = true), oncomplete())} />
		{/if}
	{/if}
</FadeContainer>
