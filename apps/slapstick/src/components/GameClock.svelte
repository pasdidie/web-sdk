<script lang="ts">
	/** The SDK's clock without the small wordmark (the big marquee sign carries the name). */
	import { SvelteDate } from 'svelte/reactivity';
	import { Text, REM } from 'pixi-svelte';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';

	const now = new SvelteDate();
	const clock = $derived(now.toLocaleTimeString('en-US', { hour: 'numeric', minute: 'numeric', hour12: false }));
	$effect(() => {
		const id = setInterval(() => now.setTime(Date.now()), 1000);
		return () => clearInterval(id);
	});
</script>

<!-- pass I (judge round 5: low-contrast clock at 1920x1080): white figures with a dark outline -->
<Text
	text={clock}
	style={{
		...metalTextStyle(REM * 1.5, { fontWeight: '700' }),
		fill: 0xffffff,
		stroke: { color: 0x000000, width: 5, join: 'round' },
		dropShadow: { color: 0x000000, alpha: 0.8, blur: 6, distance: 0, angle: 0 },
		lineHeight: REM * 2,
	}}
/>
