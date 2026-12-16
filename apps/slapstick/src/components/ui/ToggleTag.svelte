<script lang="ts">
	/**
	 * 2026-12-12 (user: "on remarque pas assez quand le bouton speed est
	 * activé"): a small lit ticket window of the bar's marquee family (the same
	 * painted ticket and bulbs as BALANCE / BET) that says what is switched on,
	 * e.g. TURBO over the turbo button. It drops in on its pin with a little
	 * bounce when the toggle goes on, its bulbs race round the whole time it is
	 * on, and it folds away when the toggle goes off. Lights only come from the
	 * painting (MarqueeBulbs); the text is the UI's Limelight caption.
	 */
	import { onMount, untrack } from 'svelte';
	import { Container } from 'pixi-svelte';

	import MarqueeBulbs from './MarqueeBulbs.svelte';
	import SharpText from './SharpText.svelte';
	import { prefersReducedMotion } from '../../game/animationConfig';

	type Props = { on: boolean; text: string; width: number; x?: number; y?: number; seed?: number };
	const props: Props = $props();
	const still = prefersReducedMotion();
	const H = $derived(props.width * (237 / 691));

	let t = $state(0);
	let onAt = $state(-10);
	let offAt = $state(-10);
	let shown = $state(props.on);
	$effect(() => {
		const on = props.on;
		untrack(() => {
			if (on && !shown) onAt = t;
			if (!on && shown) offAt = t;
			shown = on;
		});
	});
	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			// round 3 (perf): no clock while folded away
			if (shown || t - offAt < 0.5) t += Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// on: drops from above with a damped bounce; off: folds up in 0.18 s
	const ds = $derived(t - onAt);
	const drop = $derived(still || !shown ? 0 : Math.max(-0.1, Math.exp(-ds * 7) * Math.cos(ds * 15)));
	const fold = $derived(shown ? 1 : still ? 0 : Math.max(0, 1 - (t - offAt) / 0.18));
	const pop = $derived(still ? 1 : 1 + 0.12 * Math.exp(-ds * 5) * Math.sin(ds * 18) + 0.03 * Math.sin(t * 5));
</script>

<Container x={props.x ?? 0} y={(props.y ?? 0) - drop * H * 1.6} visible={fold > 0.01} alpha={Math.min(1, fold * 1.5)}>
	<Container scale={{ x: pop, y: pop * fold }}>
		<MarqueeBulbs item="ticket" width={props.width} mode="fast" seed={props.seed ?? 0.4} />
		<SharpText
			anchor={0.5}
			y={H * 0.02}
			text={props.text}
			style={{
				fontFamily: 'Limelight, serif',
				fontSize: H * 0.5,
				fill: 0xf2f2f2,
				letterSpacing: Math.round(H * 0.06),
				stroke: { color: 0x0b0a08, width: Math.max(2, H * 0.05) },
			}}
			maxWidth={props.width * 0.78}
		/>
	</Container>
</Container>
