<script lang="ts">
	/**
	 * perf: mounts a Pixi object built imperatively (hot per-frame paths mutate it
	 * directly instead of going through reactive props) at this spot of the tree.
	 */
	import * as PIXI from 'pixi.js';
	import { onDestroy } from 'svelte';
	import { getContextParent } from 'pixi-svelte';

	const props: { object: PIXI.Container } = $props();
	const parent = getContextParent();
	parent.addToParent(props.object);
	onDestroy(() => props.object.removeFromParent());
</script>
