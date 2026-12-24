<script lang="ts">
	/** Azure Anvil tablet bar: the two-row desk, scaled up on the 1920-wide square stage. */
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';
	import DeskTwoRow from './DeskTwoRow.svelte';

	const props: LayoutUiProps = $props();
</script>

<DeskTwoRow ui={props} W={1920} K={1.45} />
