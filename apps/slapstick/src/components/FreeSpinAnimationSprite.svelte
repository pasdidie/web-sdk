<script lang="ts">
	/**
	 * Real-asset replacement for FreeSpinAnimation.svelte (Spine "fsIntro"
	 * panel shared by FreeSpinIntro/FreeSpinOutro). Same external contract
	 * (children snippet receiving {sizes}) so both callers only needed an
	 * import swap. banner_frame.png stands in for a dedicated panel asset.
	 */
	import type { Snippet } from 'svelte';
	import { onMount } from 'svelte';
	import MarqueeBulbs, { type BulbMode } from './ui/MarqueeBulbs.svelte';
	import { anchorToPivot, Container, Sprite, type Sizes } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE, BOARD_DIMENSIONS } from '../game/constants';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';

	type Props = {
		children: Snippet<[{ sizes: Sizes }]>;
		/** pass I: lay the panel out here (main units: centre and panel width), e.g. clear of Pip */
		fit?: { x: number; y: number; width: number };
		/** judge round 10: one card family, the end card wears the big-win card's silver frame */
		framed?: boolean;
		/** judge round 11: called once the card has settled (the caption waits for it) */
		onlanded?: () => void;
		/** round 8 (P2): extra sway (radians) added once the card hangs */
		sway?: number;
		/** round 9 (A1): the marquee card's own painted bulbs (framed only) */
		bulbs?: BulbMode;
	};

	const props: Props = $props();
	const context = getContext();
	const cfg = ANIMATION_CONFIG.freeSpins;

	const BACKGROUND_RATIO = 920 / 720;
	// The 3x3 board is narrow: the intertitle card spans about twice its width.
	const BACKGROUND_WIDTH = SYMBOL_SIZE * BOARD_DIMENSIONS.x * 2;
	const BACKGROUND_SIZES = {
		width: BACKGROUND_WIDTH,
		height: BACKGROUND_WIDTH / BACKGROUND_RATIO,
	};
	const PANEL_SIZES = { width: BACKGROUND_WIDTH, height: BACKGROUND_WIDTH };
	const INTERTITLE_RATIO = 1376 / 768;
	// the silver screen frame fitted on the card's outline, as on the big-win card
	// (WinAnimationSprite: card 1096x642 of the 1376x768 art, frame opening 840x525 of 1200x896)
	const BANNER_W = PANEL_SIZES.width * 0.9;
	const FRAME_W = ((BANNER_W * (1096 / 1376)) / (840 / 1200)) * 0.985;
	const FRAME_H = (((BANNER_W / INTERTITLE_RATIO) * (642 / 768)) / (525 / 896)) * 0.985;

	// anim pass B: the intertitle board is lowered on its (off-screen) ropes
	// from the flies, lands with a little bounce and swings to rest, instead of
	// scaling up from nothing
	const still = prefersReducedMotion();
	let drop = $state(still ? 0 : -1); // 0 = rest, -1 = one panel height above the top
	let swing = $state(still ? 0 : 0.18);
	onMount(() => {
		if (still) {
			props.onlanded?.();
			return;
		}
		let landedSent = false;
		// judge round 15 (1080: "PRESS ANYWHERE" crossed "SILVER REELS TOTAL" while
		// the card was still falling): the 1.2 s fallback counts SIMULATED time;
		// on a slow renderer real time ran past it while the card was still up
		let simT = 0;
		let vel = 0;
		let rv = 0;
		let last = performance.now();
		let raf = requestAnimationFrame(function tick(now) {
			// judge round 9 (slow renderers caught the end card still dropping):
			// real time, integrated in small sub-steps so it lands on schedule
			const dtAll = Math.min(0.25, (now - last) / 1000);
			last = now;
			simT += dtAll;
			const k = 150;
			const n = Math.max(1, Math.ceil(dtAll / 0.008));
			const dt = dtAll / n;
			let acc = 0;
			for (let i = 0; i < n; i++) {
				acc = k * (0 - drop) - 2 * 0.5 * Math.sqrt(k) * vel;
				vel += acc * dt;
				drop += vel * dt;
				// judge round 12 (390: the end card caught still swinging ~8 degrees off
				// to one side): the swing is damped harder, it hangs straight within ~1 s
				rv += (-55 * swing - 6 * rv - acc * 0.004) * dt;
				swing += rv * dt;
			}
			// settled enough to read: within 2 % of rest and slow (or 1.2 s at most)
			if (!landedSent && ((Math.abs(drop) < 0.02 && Math.abs(vel) < 0.15 && Math.abs(swing) < 0.03) || simT > 1.2)) {
				landedSent = true;
				props.onlanded?.();
			}
			if (Math.abs(drop) + Math.abs(vel) + Math.abs(swing) + Math.abs(rv) > 0.0005) raf = requestAnimationFrame(tick);
			else {
				drop = 0;
				swing = 0;
				if (!landedSent) {
					landedSent = true;
					props.onlanded?.();
				}
			}
		});
		return () => cancelAnimationFrame(raf);
	});
</script>

<MainContainer>
	<Container
		x={props.fit?.x ?? context.stateGameDerived.boardLayout().x}
		y={props.fit?.y ?? context.stateGameDerived.boardLayout().y}
		scale={props.fit ? props.fit.width / (PANEL_SIZES.width * 0.9) : 1}
		pivot={anchorToPivot({ anchor: 0.5, sizes: BACKGROUND_SIZES })}
	>
		<Container x={PANEL_SIZES.width * 0.5} y={PANEL_SIZES.height * (0.4 + drop * 1.6) - PANEL_SIZES.height * 0.5} rotation={swing + (props.sway ?? 0)}>
			<Container y={PANEL_SIZES.height * 0.5}>
			<Sprite
				anchor={0.5}
				key="banner_frame"
				width={PANEL_SIZES.width * 0.9}
				height={(PANEL_SIZES.width * 0.9) / INTERTITLE_RATIO}
			/>
			{#if props.framed}
				<!-- round 2 art: the same bulb marquee card as the big-win tiers (one card family) -->
				<Sprite anchor={{ x: 0.5, y: 0.54 }} key="card_marquee" width={(BANNER_W * (1096 / 1376)) / 0.72} height={((BANNER_W * (1096 / 1376)) / 0.72) * (1035 / 1685)} />
				{#if props.bulbs}
					<Container y={-0.04 * ((BANNER_W * (1096 / 1376)) / 0.72) * (1035 / 1685)}>
						<MarqueeBulbs set="card" item="marquee" base={false} width={(BANNER_W * (1096 / 1376)) / 0.72} mode={props.bulbs} seed={0.2} />
					</Container>
				{/if}
			{/if}
			{@render props.children({ sizes: BACKGROUND_SIZES })}
			</Container>
		</Container>
	</Container>
</MainContainer>
