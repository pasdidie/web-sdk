<script lang="ts">
	/** Azure Anvil portrait phone bar: the two-row desk on the 1080-wide stage. */
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';
	import DeskTwoRow from './DeskTwoRow.svelte';

	const props: LayoutUiProps = $props();
</script>

<DeskTwoRow ui={props} W={1080} K={1} />
