<script lang="ts">
	/**
	 * round 8 (P5, art judge: on a phone Pip floated with his boots on the crowd's
	 * hats): a forestage strip under him, cut from the portrait theatre painting's
	 * own apron (planks, footlights and the carved front, bg_theatre_portrait_plate),
	 * drawn behind the front row. Main-container units. `feetY` is the line his
	 * soles stand on; the strip spans the visible width.
	 */
	import * as PIXI from 'pixi.js';
	import { BaseSprite } from 'pixi-svelte';
	import { getContextApp } from 'pixi-svelte';

	type Props = { left: number; width: number; feetY: number; visible?: boolean };
	const props: Props = $props();
	const app = getContextApp();

	// crop in the 1152x2064 painting: planks 1450..1555 (footlights ~1530), carved front 1555..1730
	const CROP = { x: 160, y: 1450, w: 830, h: 280 };
	const FEET = (1512 - CROP.y) / CROP.h; // the plank line his soles stand on
	let texture = $state<PIXI.Texture | null>(null);
	$effect(() => {
		const base = app.stateApp.loadedAssets?.['bg_theatre_portrait_plate'] as PIXI.Texture | undefined;
		if (!base || texture) return;
		const k = base.source.width / 1152;
		texture = new PIXI.Texture({ source: base.source, frame: new PIXI.Rectangle(CROP.x * k, CROP.y * k, CROP.w * k, CROP.h * k) });
	});
	const height = $derived((props.width * CROP.h) / CROP.w);
</script>

{#if texture}
	<BaseSprite {texture} x={props.left} y={props.feetY - FEET * height} width={props.width} {height} visible={props.visible ?? true} />
{/if}
