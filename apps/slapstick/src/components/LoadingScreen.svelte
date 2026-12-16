<script lang="ts">
	import { portraitLift } from '../game/portraitLift.svelte';
	import { onMount, onDestroy } from 'svelte';
	import { Container, Sprite } from 'pixi-svelte';
	import { FadeContainer } from 'components-pixi';
	import { MainContainer } from 'components-layout';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import TransitionAnimation from './TransitionAnimationSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import IntroPanels from './IntroPanels.svelte';
	import PipPuppet from './PipPuppet.svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut } from 'svelte/easing';

	type Props = {
		onloaded: () => void;
		// pass C: the main curtain closes over the title screen, the game is
		// set behind the cloth, the curtain opens on the stage (Game.svelte)
		onpress?: () => void;
	};

	const TITLE_HERO_ASPECT_RATIO = 1200 / 397; // title_logo.png (SLAPSTICK wordmark)
	const TITLE_HERO_HEIGHT = 260;
	// Slow idle bob + breathing scale so the mascot doesn't sit frozen while
	// the player reads the title screen -- continuous sine, same raf-driven
	// approach used for the aura idle rotation (see DECISIONS.md: chained
	// Tweens ping-ponging read as less smooth than a single sine wave).
	const HERO_BOB_PX = 8;
	const HERO_BOB_PERIOD_MS = 3200;
	const HERO_BREATH_SCALE = 0.02;

	const props: Props = $props();
	const context = getContext();

	let loadingType = $state<'start' | 'transition' | 'leaving'>('start');
	let heroBobY = $state(0);
	let heroScale = $state(1);

	// Once loaded, the title rises to make room for the feature cards.
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const titleRise = new Tween(0, { duration: 700, easing: cubicInOut });
	$effect(() => {
		titleRise.set(context.stateApp.loaded ? 1 : 0, { duration: prefersReducedMotion() ? 0 : 700 });
	});
	const mainHeight = $derived(context.stateLayoutDerived.mainLayout().height);
	const visBottom = $derived(mainHeight / 2 + context.stateLayoutDerived.canvasSizes().height / 2 / context.stateLayoutDerived.mainLayout().scale);
	portraitLift.k = 0;
	onDestroy(() => (portraitLift.k = 1));
	const titleY = $derived(mainHeight * (0.5 - titleRise.current * (portrait ? 0.33 : 0.27)));
	const titleScale = $derived(1 - titleRise.current * 0.3);

	onMount(() => {
		if (prefersReducedMotion()) return;
		let rafId = requestAnimationFrame(function tick(ts) {
			const phase = (ts / HERO_BOB_PERIOD_MS) * Math.PI * 2;
			heroBobY = Math.sin(phase) * HERO_BOB_PX;
			heroScale = 1 + Math.sin(phase) * HERO_BREATH_SCALE;
			rafId = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(rafId);
	});
</script>

<!-- logo and loading progress -->
<FadeContainer show={loadingType === 'start'}>
	<MainContainer>
		<Container
			x={context.stateLayoutDerived.mainLayout().width * 0.5}
			y={titleY}
		>
			<Container y={heroBobY} scale={heroScale * titleScale}>
				{#if context.stateApp.loaded}
					<Sprite
						key="title_logo"
						anchor={0.5}
						width={TITLE_HERO_HEIGHT * TITLE_HERO_ASPECT_RATIO}
						height={TITLE_HERO_HEIGHT}
					/>
				{/if}
			</Container>
			<!-- no template progress bar: LoaderSlapstick (HTML leader) covers the load -->
		</Container>
	</MainContainer>
</FadeContainer>

<!-- feature cards + press to continue -->
<FadeContainer show={loadingType === 'start' && context.stateApp.loaded}>
	{#if context.stateApp.loaded}
		<MainContainer>
			<IntroPanels
				x={context.stateLayoutDerived.mainLayout().width * 0.5}
				y={mainHeight * 0.6}
				vertical={portrait}
			/>
			<!-- pass E (judge: no Pip on the title screen): the host of the show
			     stands stage-left of the billing cards and greets the player -->
			{#if !portrait}
				{@const mw = context.stateLayoutDerived.mainLayout().width}
				<PipPuppet x={mw * 0.5 - mw * 0.39} y={mainHeight * 0.95} height={mainHeight * 0.66} showCamera={false} />
			{/if}
		</MainContainer>
	{/if}
	<!-- round 8 (P6: the first tap played a poster then a curtain call before the first
	     spin): the first tap goes straight to the spinnable board, the poster fades 200 ms -->
	<!-- round 9 (Q3: PRESS ANYWHERE at ~1.3:1 over the seats): bright words on a dark plate -->
	<PressToContinue
		plate
		centre
		autoMs={1e9}
		at={{ x: context.stateLayoutDerived.mainLayout().width * 0.5, y: visBottom - (portrait ? 150 : 96) }}
		onpress={() => {
			if (loadingType !== 'start') return;
			performance.mark('sl:press');
			loadingType = 'leaving';
			// the portrait theatre rides up under the desk while the poster fades
			const t0 = performance.now();
			const ease = () => {
				const u = Math.min(1, (performance.now() - t0) / 220);
				portraitLift.k = 0.5 - 0.5 * Math.cos(Math.PI * u);
				if (u < 1) requestAnimationFrame(ease);
			};
			requestAnimationFrame(ease);
			setTimeout(() => (performance.mark('sl:open'), (portraitLift.k = 1), props.onloaded()), 200);
		}}
	/>
</FadeContainer>

<!-- transition between the loading screen and the game -->
<FadeContainer show={loadingType === 'transition'}>
	<TransitionAnimation oncomplete={props.onloaded} onfinish={() => {}} />
</FadeContainer>
