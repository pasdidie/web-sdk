<script lang="ts">
	/**
	 * One painted background plane with living lights: the OFF edit of the painting is
	 * the base, and every light (fire, torch, lava, brazier) is a piece of the LIT painting
	 * drawn on top with its own flicker (tools/assets/bg_lights.py). With all pieces at
	 * full alpha the plane is exactly the original painting. A forge flare (spins, reel
	 * landings, big wins) pushes every light past its painted brightness for a moment.
	 * Without the OFF edit the plain painting is drawn and nothing flickers.
	 */
	import { Container, Sprite } from 'pixi-svelte';

	import LIGHTS from '../game/bgLights.json';
	import { getContext } from '../game/context';
	import { uiClock } from './ui/uiClock.svelte';

	type Props = { plane: string; x: number; y: number; width: number; height: number; flare: number };
	const props: Props = $props();
	const context = getContext();
	const has = (k: string) => !!context.stateApp?.loadedAssets?.[k];

	const meta = $derived((LIGHTS as Record<string, { size: [number, number]; off: string; lights: { key: string; box: number[]; kind: string }[] }>)[props.plane]);
	const lit = $derived(!!meta && has(meta.off));
	const sx = $derived(meta ? props.width / meta.size[0] : 1);
	const sy = $derived(meta ? props.height / meta.size[1] : 1);
	const ox = $derived(props.x - props.width / 2);
	const oy = $derived(props.y - props.height / 2);

	// cheap smooth noise: sum of three detuned sines, per light seed
	const noise = (t: number, s: number) =>
		(Math.sin(t * 1.7 + s * 12.9) + Math.sin(t * 4.3 + s * 7.1) * 0.6 + Math.sin(t * 9.1 + s * 3.3) * 0.35) / 1.95;
	const level = (kind: string, i: number, t: number) => {
		if (kind === 'lava') return 0.82 + 0.18 * Math.sin(t * 0.6 + i * 1.3);
		// torches and forges: a flicker with an occasional gutter
		const n = noise(t * (kind === 'azure' ? 0.8 : 1.15), i + 1);
		const gutter = Math.max(0, Math.sin(t * 0.23 + i * 2.1) - 0.93) * 6;
		return Math.max(0.35, 0.8 + 0.2 * n - gutter * 0.4);
	};
</script>

{#if meta && lit}
		<Sprite key={meta.off} anchor={0.5} x={props.x} y={props.y} width={props.width} height={props.height} />
		<Container x={ox} y={oy} scale={{ x: sx, y: sy }}>
			{#each meta.lights as l, i (l.key)}
				{#if has(l.key)}
					{@const a = level(l.kind, i, uiClock.t)}
					<Sprite key={l.key} x={l.box[0]} y={l.box[1]} width={l.box[2]} height={l.box[3]} alpha={a} />
					{#if props.flare > 0.02}
						<Sprite key={l.key} x={l.box[0]} y={l.box[1]} width={l.box[2]} height={l.box[3]} alpha={props.flare * 0.55 * a} blendMode="add" />
					{/if}
				{/if}
			{/each}
		</Container>
{:else if has(props.plane)}
	<Sprite key={props.plane} anchor={0.5} x={props.x} y={props.y} width={props.width} height={props.height} />
{/if}
