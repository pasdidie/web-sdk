<script lang="ts">
	/**
	 * Static symbol on the reels. Between spins every symbol has its own idle
	 * life, scheduled at random so they never move together: now and then it plays
	 * a small version of its own motion (game/symbolMotion.ts, about a third of the
	 * win amplitude) and it breathes very slightly. Blurred spin strips stay still.
	 */
	import { Container, Sprite } from 'pixi-svelte';
	import { onMount } from 'svelte';

	import { getSymbolInfo } from '../game/utils';
	import { SYMBOL_SIZE } from '../game/constants';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { MOTIONS, REST, type Pose } from '../game/symbolMotion';

	type Props = {
		x?: number;
		y?: number;
		symbolInfo: ReturnType<typeof getSymbolInfo>;
		oncomplete?: () => void;
	};

	const props: Props = $props();

	onMount(() => {
		props.oncomplete?.();
	});

	$effect(() => {
		props.symbolInfo;
		props.oncomplete?.();
	});

	const key = $derived(props.symbolInfo.assetKey as string);
	const id = $derived(key.replace(/^sym_/, '').replace(/_.*$/, ''));
	const alive = $derived(!key.endsWith('_blur') && !!MOTIONS[id] && !prefersReducedMotion());
	const width = $derived(SYMBOL_SIZE * props.symbolInfo.sizeRatios.width);
	const height = $derived(SYMBOL_SIZE * props.symbolInfo.sizeRatios.height);

	const AMP = 0.35;
	const DUR = 1000;
	let pose = $state<Pose>(REST);
	let breath = $state(0);
	$effect(() => {
		if (!alive) {
			pose = REST;
			return;
		}
		const motion = MOTIONS[id];
		const seed = Math.random() * 10;
		let next = performance.now() + 1500 + Math.random() * 7000;
		let playing = -1;
		let raf = 0;
		const loop = (now: number) => {
			breath = Math.sin(now / 1300 + seed);
			if (playing < 0 && now >= next) playing = now;
			if (playing >= 0) {
				const p = (now - playing) / DUR;
				if (p >= 1) {
					playing = -1;
					pose = REST;
					next = now + 5000 + Math.random() * 7000;
				} else {
					const m = { ...REST, ...motion(p) };
					pose = {
						x: m.x * AMP,
						y: m.y * AMP,
						r: m.r * AMP,
						sx: 1 + (m.sx - 1) * AMP,
						sy: 1 + (m.sy - 1) * AMP,
						flare: m.flare * AMP,
						ax: m.ax,
						ay: m.ay,
					};
				}
			}
			raf = requestAnimationFrame(loop);
		};
		raf = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(raf);
	});
	const px = $derived((pose.ax - 0.5) * width);
	const py = $derived((pose.ay - 0.5) * height);
	const b = $derived(alive ? 1 + 0.012 * breath : 1);
</script>

{#if alive}
	<Container x={(props.x ?? 0) + px + pose.x * SYMBOL_SIZE} y={(props.y ?? 0) + py + pose.y * SYMBOL_SIZE} rotation={pose.r} scale={{ x: pose.sx * b, y: pose.sy * b }}>
		<Sprite anchor={{ x: pose.ax, y: pose.ay }} {key} {width} {height} />
		{#if pose.flare > 0.02}
			<Sprite anchor={{ x: pose.ax, y: pose.ay }} {key} {width} {height} blendMode="add" alpha={pose.flare * 0.5} />
		{/if}
	</Container>
{:else}
	<Sprite x={props.x} y={props.y} anchor={0.5} {key} {width} {height} />
{/if}
