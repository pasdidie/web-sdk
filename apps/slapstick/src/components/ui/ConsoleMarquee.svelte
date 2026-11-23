<script lang="ts">
	/**
	 * A row of small theatre-marquee bulbs along the top rim of the control desk
	 * (bet bar v4): a slow chase when idle, a fast bright chase while a bet
	 * plays. Lights only (drawn in code like the win-line bulbs), the desk art
	 * itself is the Gemini console plate.
	 */
	import { onMount } from 'svelte';
	import { Graphics } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';

	type Props = { x: number; y: number; width: number; gap?: number; r?: number };
	const props: Props = $props();
	const context = getContext();
	const playing = $derived(!context.stateXstateDerived.isIdle());

	let phase = $state(0);
	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			phase += dt * (playing ? 14 : 3);
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const draw = (g: import('pixi.js').Graphics) => {
		const gap = props.gap ?? 26;
		const r = props.r ?? 3.4;
		const n = Math.floor(props.width / gap);
		const step = Math.floor(phase);
		for (let i = 0; i <= n; i++) {
			const x = props.x + i * gap;
			const lit = (i + step) % 4 === 0;
			const glow = lit ? (playing ? 1 : 0.8) : 0.32;
			g.circle(x, props.y, r * 2.6).fill({ color: 0xfff6dc, alpha: 0.12 * glow });
			g.circle(x, props.y, r * 1.35).fill({ color: 0x1a1814, alpha: 0.9 });
			g.circle(x, props.y, r).fill({ color: lit ? 0xfffbea : 0xbdb6a5, alpha: 0.55 + 0.45 * glow });
		}
	};
</script>

<Graphics draw={(g) => draw(g)} />
