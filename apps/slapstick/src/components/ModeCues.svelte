<script lang="ts">
	/**
	 * 2026-12-12 (user: "on remarque pas assez quand le bouton speed est activé
	 * ou bouton bonus double chance"). Two cues drawn over the stage:
	 *  - a short intertitle on every switch, in the game's title card
	 *    (intertitle_frame + silver Limelight): TURBO ON / OFF, DOUBLE CHANCE
	 *    ON / OFF, ~1.3 s, centred on the screen, never over a big-win card;
	 *  - while Double Chance is on, its own lit ticket hangs on the frame's top
	 *    moulding (where the free spins count hangs in the bonus), bulbs lit,
	 *    so the board itself says the bet is raised. The bar's BET window and
	 *    BUY BONUS sign light up too (Readout / BuyBonusSign), Pip reacts
	 *    (PipPuppet), and a second projector beam joins the first (Game.svelte).
	 */
	import { winCut } from '../game/winCut';
	import { onMount, untrack } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { stateBet, stateI18nDerived } from 'state-shared';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import { houseCam } from '../game/houseCam.svelte';
	import { silverText } from '../game/textStyles';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { curtainState } from './TransitionCurtain.svelte';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';
	import SharpText from './ui/SharpText.svelte';

	type Props = { layer: 'board' | 'toast' };
	const props: Props = $props();
	const context = getContext();
	const still = prefersReducedMotion();
	const tr = stateI18nDerived.translate;

	let t = $state(0);
	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			// round 3 (perf): no clock when nothing of it is on screen
			if (anteOn || (toast && t - toast.at < 4)) t += Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const board = $derived(context.stateGameDerived.boardLayout());
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const anteOn = $derived(stateBet.activeBetModeKey.toLowerCase() === 'ante');
	const quietStage = $derived(!stateBigWin.cardUp && !stateBigWin.active && !stateBigWin.outroUp && !curtainState.active && houseCam.t <= 0);

	// ------------------------------------------------------------ the intertitle
	let toast = $state<{ title: string; sub: string; at: number } | null>(null);
	let lastTurbo: boolean | undefined;
	let turboBorrowed = false;
	let lastKey: string | undefined;
	const show = (title: string, sub: string) => {
		if (!quietStage) return;
		// round 4: never a toast over a feature or its curtain (a held Space flipped turbo mid-transition)
		if (context.stateGame.holdActive || context.stateGame.gameType !== 'basegame') return;
		toast = { title, sub, at: t };
	};
	context.eventEmitter.subscribeOnMount({
		stopButtonClick: () => {
			winCut.fn?.();
			if (!lastTurbo) stateBigWin.skipTurbo = true;
		},
		stopButtonEnable: () => (stateBigWin.skipTurbo = false),
	});
	$effect(() => {
		const on = stateBet.isTurbo;
		untrack(() => {
			// round 5 (P7a): holding Space borrows turbo and gives it back on release
			// (EnableSpaceHold); neither edge is a toggle the player made
			const borrowed = stateBet.isSpaceHold || stateBigWin.skipTurbo;
			if (on && borrowed) turboBorrowed = true;
			const quiet = borrowed || (!on && turboBorrowed);
			if (!on) turboBorrowed = false;
			// round 6 (M5): no card over the reels for turbo: the lit TURBO ticket in the bar
			// (ToggleTag, beside the button) is the cue
			void quiet;
			lastTurbo = on;
		});
	});
	$effect(() => {
		const key = stateBet.activeBetModeKey.toLowerCase();
		untrack(() => {
			// only a real switch (a bought round leaving or entering its mode is not one)
			const plain = (k?: string) => k === 'ante' || k === 'base';
			if (lastKey !== undefined && key !== lastKey && plain(key) && plain(lastKey))
				show(key === 'ante' ? tr('DOUBLE CHANCE ON') : tr('DOUBLE CHANCE OFF'), key === 'ante' ? tr('FREE SPINS TWICE AS LIKELY') : tr('STANDARD PLAY'));
			lastKey = key;
		});
	});
	const ts = $derived(toast ? t - toast.at : 99);
	const HOLD = 1.1;
	$effect(() => {
		if (toast && ts > HOLD + 0.3) toast = null;
	});
	// in: 0.2 s pop (overshoot), hold, out: 0.25 s rising on its wires
	const tIn = $derived(Math.min(1, ts / 0.2));
	const tOut = $derived(Math.max(0, Math.min(1, (ts - HOLD) / 0.25)));
	const toastScale = $derived(still ? 1 : 0.7 + 0.3 * tIn + 0.08 * Math.sin(Math.min(1, ts / 0.45) * Math.PI) * (1 - tOut));
	const toastAlpha = $derived(Math.min(tIn * 1.4, 1) * (1 - tOut));
	const TOAST_W = $derived(SYMBOL_SIZE * (portrait ? 4.4 : 4.3));
	const TOAST_H = $derived(TOAST_W * (768 / 1376));

	// ------------------------------------------------------------ the ante ticket
	const TW = $derived(SYMBOL_SIZE * (portrait ? 2.5 : 2.9));
	const TH = $derived(TW * (237 / 691));
	const frameTop = $derived(board.y - FRAME_GEOM.visibleH * 0.5 * board.scale);
	const frameBottom = $derived(board.y + FRAME_GEOM.visibleH * 0.5 * board.scale);
	const ax = $derived(portrait ? board.x - SYMBOL_SIZE * 0.55 : board.x);
	const ay = $derived(portrait ? frameBottom + TH * 0.6 : frameTop - TH * 0.1);
	const anteShown = $derived(anteOn && quietStage && context.stateGame.gameType !== 'freegame');
	let anteAt = $state(-10);
	let anteWas = false;
	$effect(() => {
		const s = anteShown;
		untrack(() => {
			if (s && !anteWas) anteAt = t;
			anteWas = s;
		});
	});
	const ads = $derived(t - anteAt);
	const drop = $derived(still ? 0 : Math.max(-0.08, Math.exp(-ads * 6) * Math.cos(ads * 13)));
	const swing = $derived(still ? 0 : 0.05 * Math.exp(-ads * 2.6) * Math.sin(ads * 8) + 0.01 * Math.sin(t * 1.5));
</script>

<MainContainer>
	{#if props.layer === 'board'}
		<Container x={ax} y={ay - drop * TH * 3} rotation={swing} visible={anteShown} alpha={anteShown ? Math.min(1, ads / 0.15) : 0}>
			<MarqueeBulbs item="ticket" width={TW} mode="gala" seed={0.55} />
			<SharpText
				anchor={0.5}
				y={-TH * 0.17}
				text={tr('DOUBLE CHANCE')}
				style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.2, fill: 0xe6e6e6, letterSpacing: 2, stroke: { color: 0x0b0a08, width: 2 } }}
				maxWidth={TW * 0.8}
			/>
			<SharpText
				anchor={0.5}
				y={TH * 0.13}
				text={tr('FREE SPINS 2× AS OFTEN')}
				style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.3, fill: 0xffe7a3, letterSpacing: 2, stroke: { color: 0x0b0a08, width: 2 } }}
				maxWidth={TW * 0.8}
			/>
		</Container>
	{:else if toast}
		<Container x={board.x} y={board.y - tOut * TOAST_H * 0.35} scale={toastScale} alpha={toastAlpha}>
			<Sprite key="intertitle_frame" anchor={0.5} width={TOAST_W} height={TOAST_H} />
			<Text anchor={0.5} y={-TOAST_H * 0.08} text={toast.title} style={silverText(TOAST_W * 0.07)} />
			<Text anchor={0.5} y={TOAST_H * 0.15} text={toast.sub} style={silverText(TOAST_W * 0.04)} />
		</Container>
	{/if}
</MainContainer>
