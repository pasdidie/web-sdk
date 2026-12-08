<script lang="ts">
	/**
	 * The painted frame_screen drawn as a nine-slice (pass D): corners and
	 * border strips keep the painting, scaled by `texScale` (texture px ->
	 * parent units), while the middle stretches to the requested size. Lets
	 * the frame keep its painted ornaments with thinner borders around a
	 * bigger opening.
	 */
	import * as PIXI from 'pixi.js';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	type Props = {
		key: string;
		x: number;
		y: number;
		width: number;
		height: number;
		texScale: number;
		slice: number;
		filters?: PIXI.Filter[];
	};

	const props: Props = $props();
	const app = getContextApp();
	const parentContext = getContextParent();

	const sprite = new PIXI.NineSliceSprite({
		texture: PIXI.Texture.EMPTY,
		leftWidth: props.slice,
		rightWidth: props.slice,
		topHeight: props.slice,
		bottomHeight: props.slice,
	});
	sprite.eventMode = 'none';

	$effect(() => {
		const texture = app.stateApp.loadedAssets?.[props.key] as PIXI.Texture | undefined;
		if (texture && sprite.texture !== texture) sprite.texture = texture;
		sprite.visible = sprite.texture !== PIXI.Texture.EMPTY;
		const k = Math.max(1e-4, props.texScale);
		sprite.scale.set(k);
		sprite.width = props.width / k;
		sprite.height = props.height / k;
		// width/height setters on a nine-slice set its geometry size; reapply scale
		sprite.scale.set(k);
		sprite.position.set(props.x - props.width / 2, props.y - props.height / 2);
		sprite.filters = props.filters ?? [];
	});

	parentContext.addToParent(sprite);
	$effect(() => () => sprite.destroy());
</script>
