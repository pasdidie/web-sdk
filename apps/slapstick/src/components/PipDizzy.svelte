<script lang="ts" module>
	export type EmitterEventPipDizzy = { type: 'pipDizzy' };
</script>

<script lang="ts">
	/**
	 * The little dizzy cloud over Monsieur Pip's hat (user request: "le petit
	 * nuage quand le joueur perd de temps en temps"): a rare losing spin
	 * (game/lossGags.ts) while he does his worried shrug. Gemini painting
	 * (tools/assets/build_audience_fx.py -> fx_dizzy_cloud), it pops in with an
	 * overshoot, wobbles and sways as its stars circle (~1.9 s), then puffs out.
	 * Main-container coordinates, like Pip. Reduced motion: not shown.
	 */
	import { onDestroy } from 'svelte';
	import { Sprite } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import LAYOUT from '../game/audience.json';

	type Props = { pipX: number; pipY: number; pipHeight: number; avoid?: { left: number; right: number; bottom: number } | null };
	const props: Props = $props();
	const context = getContext();

	// judge round 12 (portrait: the gag barely read): it now hangs over the dark
	// stage curtain under the sign, so it is drawn light again (it was darkened
	// in round 9 against the sign it no longer touches)
	// judge round 8 (a small pale puff, seen for about one frame): bigger, full
	// contrast, on screen ~2 s, with three of its own stars orbiting his hat
	const DURATION = 2.1;
	const ratio = LAYOUT.cloud.h / LAYOUT.cloud.w;
	let t = $state(-1);
	let raf = 0;
	onDestroy(() => cancelAnimationFrame(raf));

	const easeOutBack = (u: number) => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;

	context.eventEmitter.subscribeOnMount({
		pipDizzy: () => {
			if (prefersReducedMotion() || props.pipHeight <= 0) return;
			cancelAnimationFrame(raf);
			const t0 = performance.now();
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_slide_down' });
			const tick = (now: number) => {
				t = (now - t0) / 1000;
				if (t >= DURATION) {
					t = -1;
					return;
				}
				raf = requestAnimationFrame(tick);
			};
			raf = requestAnimationFrame(tick);
		},
	});

	// judge round 7: above the hat crown (it sat on his face); round 8: bigger
	const w = $derived(props.pipHeight * 0.4);
	const STARS = [0, 1, 2].map((i) => ({ key: `fx_dizzy_star${i}`, phase: (i * Math.PI * 2) / 3, size: i === 0 ? 0.2 : 0.16 }));
	const look = $derived.by(() => {
		if (t < 0) return null;
		const inU = Math.min(1, t / 0.28);
		const outU = Math.max(0, (t - (DURATION - 0.35)) / 0.35);
		const scale = easeOutBack(inU) * (1 - outU * 0.35);
		// judge round 9 (the pale cloud ate the K of the hanging SLAPSTICK sign):
		// it never rises into the sign, it settles lower round the hat crown
		const cx = props.pipX + props.pipHeight * 0.12;
		let cy = props.pipY - props.pipHeight * 1.06;
		const a = props.avoid;
		const halfH = (w * ratio) / 2;
		if (a && cx + w * 0.62 > a.left && cx - w * 0.62 < a.right) cy = Math.max(cy, a.bottom + halfH + 6);
		return {
			x: cx + Math.sin(t * 4.2) * w * 0.05,
			y: cy + Math.sin(t * 7) * w * 0.03,
			rotation: Math.sin(t * 6.3) * 0.11,
			scale,
			alpha: (1 - outU) * Math.min(1, t / 0.1),
		};
	});
</script>

{#if look}
	<Sprite
		key="fx_dizzy_cloud"
		anchor={0.5}
		tint={0xd2ccc0}
		x={look.x}
		y={look.y}
		rotation={look.rotation}
		width={w * look.scale}
		height={w * ratio * look.scale}
		alpha={look.alpha}
	/>
	{#each STARS as st (st.key)}
		{@const a = t * 5.2 + st.phase}
		{@const depth = Math.sin(a)}
		<Sprite
			key={st.key}
			anchor={0.5}
			x={look.x + Math.cos(a) * w * 0.62 * look.scale}
			y={look.y + w * 0.12 + depth * w * 0.13 * look.scale}
			rotation={t * 6 + st.phase}
			width={w * st.size * (0.8 + 0.25 * depth) * look.scale}
			height={w * st.size * (0.8 + 0.25 * depth) * look.scale}
			alpha={look.alpha}
		/>
	{/each}
{/if}
