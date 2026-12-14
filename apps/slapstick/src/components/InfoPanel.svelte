<script lang="ts">
	/**
	 * Framed "intertitle" panel for the info screens (rules, paytable): the
	 * Gemini Art Deco silver frame (panel_frame.png, nine-slice border-image),
	 * a title bar in Limelight, and a body that scrolls on its own (wheel,
	 * touch, silver scrollbar), so long content is never cut by the fixed
	 * shared popup (the old rules screen could not scroll).
	 * Styles: menus.css (.sk-panel*).
	 */
	import type { Snippet } from 'svelte';
	import { panelArt } from '../game/menuArt';

	type Props = { title: string; children: Snippet };
	const props: Props = $props();
</script>

<div class="sk-panel" role="dialog" aria-label={props.title} style="--sk-frame: url({panelArt.frame}); --sk-cartouche: url({panelArt.cartouche})">
	<header class="sk-panel-head">
		<span class="sk-rule" aria-hidden="true"></span>
		<h1>{props.title}</h1>
		<span class="sk-rule sk-rule-r" aria-hidden="true"></span>
	</header>
	<div class="sk-panel-body">
		{@render props.children()}
	</div>
</div>
