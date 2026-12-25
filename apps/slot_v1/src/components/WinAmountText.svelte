<script lang="ts">
	/**
	 * Win counter text: living forged lettering (LivelyText: running light,
	 * wave, pop on every count-up tick). Shrinks to fit `maxWidth` so long
	 * amounts never spill out of the big-win plaque or over its title.
	 */
	import LivelyText from './LivelyText.svelte';

	type Props = { text: string; fontSize: number; maxWidth: number };
	const props: Props = $props();
</script>

<LivelyText text={props.text} fontSize={props.fontSize} maxWidth={props.maxWidth} />
