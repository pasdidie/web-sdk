<script lang="ts">
	/**
	 * Picture-palace backdrop: bg_theatre (base game) and bg_free (gala night,
	 * free spins), cover-fitted to the canvas so the art keeps its ratio.
	 * Portrait layouts use bg_theatre_portrait for the base game. A very slow
	 * push-in keeps the still image alive without competing with the reels.
	 */
	import { Tween } from 'svelte/motion';
	import { sineInOut } from 'svelte/easing';
	import { Rectangle } from 'pixi-svelte';
	import BackdropMesh from './BackdropMesh.svelte';
	import StageLife from './StageLife.svelte';
	import { FadeContainer } from 'components-pixi';
	import { SECOND } from 'constants-shared/time';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';

	const context = getContext();
	const showBase = $derived(context.stateGame.gameType === 'basegame');
	const showFree = $derived(context.stateGame.gameType === 'freegame');
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');

	const LANDSCAPE_RATIO = 1376 / 768;
	const PORTRAIT_RATIO = 768 / 1376;

	const cover = (ratio: number) => {
		const byWidth = { width: canvas.width, height: canvas.width / ratio };
		return byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
	};

	const zoom = new Tween(1, { easing: sineInOut, duration: 20 * SECOND });
	let running = true;
	$effect(() => {
		running = true;
		// no slow zoom: the board, Pip and the camera are fitted onto the
		// painting (game/stage.ts), a zoom would slide it under them
		if (false && !prefersReducedMotion()) {
			(async () => {
				while (running) {
					await zoom.set(1.04);
					if (!running) break;
					await zoom.set(1);
				}
			})();
		}
		return () => {
			running = false;
		};
	});

	const baseKey = $derived(portrait ? 'bg_theatre_portrait' : 'bg_theatre');
	const baseSize = $derived(cover(portrait ? PORTRAIT_RATIO : LANDSCAPE_RATIO));
	const freeSize = $derived(cover(LANDSCAPE_RATIO));

	// curtain regions (art px) that breathe in BackdropMesh, per painting
	// (kept clear of the painted bulbs of build_stage_lights: a breathing region
	// over a bulb would slide it away from its own light patch)
	const CURTAINS = {
		base: [
			{ x0: 55, y0: 15, x1: 268, y1: 612, rodY: 20, amp: 4, phase: 0 },
			{ x0: 1108, y0: 15, x1: 1321, y1: 612, rodY: 20, amp: 4, phase: 1.7 },
		],
		free: [
			{ x0: 112, y0: 300, x1: 338, y1: 690, rodY: 300, amp: 4, phase: 0.4 },
			{ x0: 1038, y0: 300, x1: 1264, y1: 690, rodY: 300, amp: 4, phase: 2.1 },
		],
		portrait: [
			{ x0: 0, y0: 0, x1: 46, y1: 1180, rodY: 0, amp: 3, phase: 0 },
			{ x0: 722, y0: 0, x1: 768, y1: 1180, rodY: 0, amp: 3, phase: 1.7 },
		],
	};
	const rectOf = (size: { width: number; height: number }, artW: number, artH: number) => ({
		x: canvas.width / 2 - size.width / 2,
		y: canvas.height / 2 - size.height / 2,
		w: size.width,
		h: size.height,
		artW,
		artH,
	});
</script>

<Rectangle {...canvas} backgroundColor={0x0d0d0d} zIndex={-3} />

<!-- textures arrive with the main bundle: no sprite before that (no console noise) -->
{#if context.stateApp.loaded}
<FadeContainer show={showBase} duration={SECOND} zIndex={-2}>
	{#key baseKey}
		<BackdropMesh
			key={baseKey}
			x={canvas.width / 2}
			y={canvas.height / 2}
			width={baseSize.width}
			height={baseSize.height}
			artW={portrait ? 768 : 1376}
			artH={portrait ? 1376 : 768}
			regions={portrait ? CURTAINS.portrait : CURTAINS.base}
		/>
		<StageLife theatre={portrait ? 'portrait' : 'base'} rect={rectOf(baseSize, portrait ? 768 : 1376, portrait ? 1376 : 768)} />
	{/key}
</FadeContainer>

<FadeContainer show={showFree} duration={SECOND} zIndex={-1}>
	<BackdropMesh key="bg_free" x={canvas.width / 2} y={canvas.height / 2} width={freeSize.width} height={freeSize.height} artW={1376} artH={768} regions={CURTAINS.free} />
	<StageLife theatre="free" rect={rectOf(freeSize, 1376, 768)} />
</FadeContainer>
{/if}
