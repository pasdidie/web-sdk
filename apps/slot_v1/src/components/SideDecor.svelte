<script lang="ts">
	/**
	 * Persistent decor around the reels, top-provider style:
	 *   - "WIN UP TO <max>×" plaque (value read from config, never hard-coded)
	 *   - the dwarf smith mascot beside the grid: breathing idle, switches to
	 *     Torvik, the rigged forge master (Torvik.svelte), reacting to the game
	 *     trigger, wild/scatter wins).
	 * Desktop/landscape: plaque left of the reel frame, mascot right of it.
	 * Portrait: no side room -> plaque above the frame, a smaller Torvik under the frame's right corner.
 * During free spins the plaque turns into the FREE SPINS "current / total"
 * counter (replaces the template's FreeSpinCounter, which sat on top of it).
	 * Rendered in a MainContainer *before* BoardFrame so it sits behind it.
	 */
	import { onMount } from 'svelte';
	import { Container, Graphics, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';

	import Torvik from './Torvik.svelte';
	import { getContext } from '../game/context';
	import config from '../game/config';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { part?: 'plaque' | 'mascot' };
	const props: Props = $props();
	const context = getContext();
	const reduced = prefersReducedMotion();

	// Same frame maths as BoardFrame.svelte (opening ratio + margin).
	const layout = $derived(context.stateGameDerived.boardLayout());
	const main = $derived(context.stateLayoutDerived.mainLayout());
	const frameW = $derived((layout.width * 1.04) / 0.727);
	const frameH = $derived((layout.height * 1.07) / 0.635);
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const sideRoom = $derived(Math.max(0, (main.width - frameW) / 2));

	const maxWinText = `${config.betModes.base.max_win.toLocaleString('en-US')}×`;

	// ---- plaque geometry ---------------------------------------------------
	const PANEL_RATIO = 967 / 713; // panel_frame.png h/w
	const plaqueW = $derived(Math.min(240, sideRoom * 0.82));
	const plaqueH = $derived(plaqueW * PANEL_RATIO);
	const plaqueX = $derived(layout.x - frameW / 2 - sideRoom / 2);

	// ---- mascot geometry -----------------------------------------------------
	const MASCOT_RATIO = 0.62; // Torvik body width / height (arms swing past it)
	// desktop / landscape: beside the frame, kept fully on screen (the hammer arm swings left of him)
	const sideH = $derived(Math.min(main.height * 0.64, frameH * 1.02));
	const sideX = $derived(
		Math.min(layout.x + frameW / 2 + Math.max(sideH * MASCOT_RATIO * 0.42, sideRoom * 0.45), main.width - sideH * MASCOT_RATIO * 0.42),
	);
	// portrait: smaller, standing under the frame's right corner, above the buy plate row
	const portraitH = $derived(main.height * 0.24);
	const mascotH = $derived(portrait ? portraitH : sideH);
	const mascotW = $derived(mascotH * MASCOT_RATIO);
	const mascotX = $derived(portrait ? layout.x + frameW * 0.3 : sideX);
	const mascotBottom = $derived(portrait ? layout.y + frameH / 2 + main.height * 0.13 : layout.y + frameH * 0.5);
	const showMascot = $derived(portrait || sideRoom > mascotW * 0.32);

	// ---- free spins counter (same plaque) ------------------------------------
	let fsActive = $state(false);
	let fsCurrent = $state(0);
	let fsTotal = $state(0);
	context.eventEmitter.subscribeOnMount({
		freeSpinCounterShow: () => (fsActive = true),
		freeSpinCounterHide: () => (fsActive = false),
		freeSpinCounterUpdate: (e) => {
			if (e.current !== undefined) fsCurrent = e.current;
			if (e.total !== undefined) fsTotal = e.total;
		},
	});
	const tr = stateI18nDerived.translate;
	const plaqueTop = $derived(fsActive ? tr('FREE SPINS') : tr('WIN UP TO'));
	const plaqueMain = $derived(fsActive ? `${fsCurrent} / ${fsTotal}` : maxWinText);
	const plaqueBottom = $derived(fsActive ? '' : tr('MAX WIN'));

	let t = $state(0);
	onMount(() => {
		let raf = 0;
		if (!reduced) {
			let last = performance.now();
			raf = requestAnimationFrame(function loop(ts) {
				t += Math.min(ts - last, 50);
				last = ts;
				raf = requestAnimationFrame(loop);
			});
		}
		return () => cancelAnimationFrame(raf);
	});

	const glowPulse = $derived(0.5 + 0.5 * Math.sin(t / 650));
</script>

{#if props.part !== 'mascot' && !portrait && sideRoom > 140}
	<!-- WIN UP TO plaque, left of the frame -->
	<Container x={plaqueX} y={layout.y - frameH * 0.08}>
		<Graphics
			draw={(g) => {
				g.clear();
				g.rect(-plaqueW * 0.34, -plaqueH * 0.38, plaqueW * 0.68, plaqueH * 0.76).fill({
					color: 0x070a10,
					alpha: 0.88,
				});
				g.rect(-plaqueW * 0.34, -plaqueH * 0.38, plaqueW * 0.68, plaqueH * 0.76).fill({
					color: 0x1b4f7a,
					alpha: 0.12 + 0.14 * glowPulse,
				});
			}}
		/>
		<Sprite key="panel_frame" anchor={0.5} width={plaqueW} height={plaqueH} />
		<Text
			anchor={0.5}
			y={-plaqueH * 0.17}
			text={plaqueTop}
			style={{
				fontFamily: 'Barlow Condensed, sans-serif',
				fontWeight: '600',
				fontSize: plaqueW * 0.1,
				fill: 0xcfe9ff,
				letterSpacing: 2,
				align: 'center',
				stroke: { color: 0x05080e, width: 4 },
			}}
		/>
		<Text
			anchor={0.5}
			y={plaqueH * 0.03}
			scale={1 + 0.03 * glowPulse}
			text={plaqueMain}
			style={{
				fontFamily: 'Barlow Condensed, sans-serif',
				fontWeight: '700',
				fontSize: plaqueW * 0.2,
				fill: 0xffe2a0,
				letterSpacing: 1,
				stroke: { color: 0x120a04, width: 5 },
				dropShadow: { color: 0x3fb6ff, blur: 10 + 8 * glowPulse, distance: 0, alpha: 1, angle: 0 },
			}}
		/>
		<Text
			anchor={0.5}
			y={plaqueH * 0.2}
			text={plaqueBottom}
			style={{
				fontFamily: 'Barlow Condensed, sans-serif',
				fontWeight: '600',
				fontSize: plaqueW * 0.085,
				fill: 0xcfe9ff,
				letterSpacing: 3,
				stroke: { color: 0x05080e, width: 4 },
			}}
		/>
	</Container>
{:else if props.part !== 'mascot'}
	<!-- portrait / tablet (no side room): compact plaque above the frame -->
	<Container x={layout.x} y={layout.y - frameH / 2 - 62}>
		<Sprite key="bigwin_frame" anchor={0.5} width={frameW * 0.5} height={frameW * 0.5 * 0.36} />
		<Text
			anchor={0.5}
			text={`${plaqueTop} ${plaqueMain}`}
			style={{
				fontFamily: 'Barlow Condensed, sans-serif',
				fontWeight: '600',
				fontSize: 30,
				fill: 0xffe2a0,
				letterSpacing: 2,
				stroke: { color: 0x120a04, width: 5 },
				dropShadow: { color: 0x3fb6ff, blur: 10 + 8 * glowPulse, distance: 0, alpha: 1, angle: 0 },
			}}
		/>
	</Container>
{/if}

{#if props.part !== 'plaque' && showMascot}
	<Torvik x={mascotX} y={mascotBottom} height={mascotH} />
{/if}
