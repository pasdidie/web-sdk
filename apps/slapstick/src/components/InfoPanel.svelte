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
	// round 9 (Q5: the last rules block clipped under the Wild icon): a cue at the
	// foot while there is more to read, gone once the end is in view
	let body: HTMLDivElement | undefined = $state();
	let more = $state(false);
	const check = () => {
		if (!body) return;
		more = body.scrollHeight - body.clientHeight - body.scrollTop > 12;
	};
	$effect(() => {
		if (!body) return;
		check();
		const ro = new ResizeObserver(check);
		ro.observe(body);
		const t = setTimeout(check, 300);
		return () => (ro.disconnect(), clearTimeout(t));
	});
</script>

<div class="sk-panel" role="dialog" aria-label={props.title} style="--sk-frame: url({panelArt.frame}); --sk-cartouche: url({panelArt.cartouche})">
	<header class="sk-panel-head">
		<span class="sk-rule" aria-hidden="true"></span>
		<h1>{props.title}</h1>
		<span class="sk-rule sk-rule-r" aria-hidden="true"></span>
	</header>
	<div class="sk-panel-body" bind:this={body} onscroll={check}>
		{@render props.children()}
		<div class="sk-panel-end" aria-hidden="true"></div>
	</div>
	<button type="button" class="sk-more" class:sk-more-on={more} aria-label="Scroll down" tabindex={more ? 0 : -1} onclick={() => body?.scrollBy({ top: body.clientHeight * 0.8, behavior: 'smooth' })}>MORE</button>
</div>
