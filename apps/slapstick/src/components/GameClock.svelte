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

<Text text={clock} style={{ ...metalTextStyle(REM * 1.5, { fontWeight: '600' }), lineHeight: REM * 2 }} />
