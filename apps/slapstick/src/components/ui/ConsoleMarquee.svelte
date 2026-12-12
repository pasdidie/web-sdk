<script lang="ts">
	/**
	 * A row of theatre-marquee bulbs along the top rim of the control desk, the
	 * same painted bulb as the bet-bar pieces (bet bar v5: tools/assets/
	 * build_ui_buttons.py cuts one socketed bulb out of the ticket window, and
	 * its ON - OFF light patch is the glow). A slow breathing chase when idle,
	 * a fast bright chase while a bet plays; smoothed like a filament.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { BaseSprite, Container, Sprite, getContextApp } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import { stateBet } from 'state-shared';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import meta from '../../game/uiMarquee.json';

	type Props = { x: number; y: number; width: number; gap?: number; r?: number };
	const props: Props = $props();
	const context = getContext();
	const app = getContextApp();
	const still = prefersReducedMotion();
	const playing = $derived(!context.stateXstateDerived.isIdle());

	const gap = $derived(props.gap ?? 26);
	const r = $derived(props.r ?? 3.4);
	const n = $derived(Math.floor(props.width / gap) + 1);
	// bulb sprite diameter on screen (the painted bulb is 26 px with its socket)
	const D = $derived(r * 4);
	const src = meta.items.ticket.bulbs[meta.railBulb.index];
	const k = $derived(D / meta.railBulb.size);

	const glowTex = $derived.by(() => {
		const atlas = app.stateApp.loadedAssets?.ui5_lights as PIXI.Texture | undefined;
		if (!atlas) return undefined;
		return new PIXI.Texture({ source: atlas.source, frame: new PIXI.Rectangle(src.frame[0], src.frame[1], src.frame[2], src.frame[3]) });
	});

	let level = $state<number[]>([]);
	onMount(() => {
		let time = 0;
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			time += dt;
			const p = playing;
			level = Array.from({ length: n }, (_, i) => {
				let t: number;
				if (still) t = 0.55;
				// 2026-12-12 (user: turbo on did not show enough): in turbo the whole rail
				// races (double speed while a spin plays), so the desk itself says it
				else if (stateBet.isTurbo) t = (Math.floor(time * (p ? 28 : 10)) + i) % 3 === 0 ? 1.15 : 0.32;
				else if (p) t = (Math.floor(time * 14) + i) % 4 === 0 ? 1.1 : 0.25;
				else {
					const breathe = 0.5 + 0.5 * Math.sin(time * 1.3);
					t = (Math.floor(time * 3) + i) % 4 === 0 ? 0.85 : 0.12 + 0.08 * breathe;
				}
				const cur = level[i] ?? t;
				return cur + (t - cur) * (1 - Math.exp(-(t > cur ? 28 : 9) * dt));
			});
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<Container x={props.x} y={props.y}>
	{#each level as l, i (i)}
		<Sprite key="ui5_bulb" anchor={0.5} x={i * gap} y={0} width={D} height={D} />
		{#if glowTex}
			<!-- patch is centred on the bulb at (c - at) inside its frame -->
			<BaseSprite
				texture={glowTex}
				x={i * gap - (src.c[0] - src.at[0]) * k}
				y={-(src.c[1] - src.at[1]) * k}
				width={src.frame[2] * k}
				height={src.frame[3] * k}
				alpha={Math.min(1, l * 2.2)}
				blendMode="add"
			/>
			<BaseSprite
				texture={glowTex}
				x={i * gap - (src.c[0] - src.at[0]) * k}
				y={-(src.c[1] - src.at[1]) * k}
				width={src.frame[2] * k}
				height={src.frame[3] * k}
				alpha={Math.max(0, Math.min(1, l * 2.2 - 1))}
				blendMode="add"
			/>
		{/if}
	{/each}
</Container>
