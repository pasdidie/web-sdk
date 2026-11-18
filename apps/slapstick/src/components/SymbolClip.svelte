<script lang="ts" module>
	import * as PIXI from 'pixi.js';
	import anims from '../game/anims.json';

	export type ClipMeta = {
		frames: number;
		cols: number;
		cell: number;
		fps: number;
		/** subject box of frame 0 inside a cell (px) */
		ref: [number, number, number, number];
		/** subject box of the static symbol png (0..1) */
		target: [number, number, number, number];
	};

	const CLIPS = anims as Record<string, ClipMeta>;

	/** Authored win clip of a symbol (Veo video -> keyed sheet), if there is one. */
	export const symbolClip = (name: string): ClipMeta | undefined => CLIPS[`anim_${name}_win`];
	export const clipDuration = (meta: ClipMeta) => meta.frames / meta.fps;

	const frameCache = new Map<PIXI.Texture, PIXI.Texture[]>();
	const framesOf = (sheet: PIXI.Texture, meta: ClipMeta) => {
		let list = frameCache.get(sheet);
		if (!list) {
			list = Array.from({ length: meta.frames }, (_, i) => {
				const r = Math.floor(i / meta.cols);
				const c = i % meta.cols;
				return new PIXI.Texture({
					source: sheet.source,
					frame: new PIXI.Rectangle(c * meta.cell, r * meta.cell, meta.cell, meta.cell),
				});
			});
			frameCache.set(sheet, list);
		}
		return list;
	};
</script>

<script lang="ts">
	/**
	 * Plays a symbol's authored win clip (sprite sheet from tools/assets/video_sprites.py).
	 * Frame 0 is registered on the static art: the clip's first-frame subject box (ref) is
	 * mapped onto the static png's subject box (target), so swapping static -> clip -> static
	 * never jumps. The parent drives the clock (t, seconds) and the alpha.
	 */
	import { BaseSprite } from 'pixi-svelte';
	import { getContext } from '../game/context';

	type Props = {
		name: string;
		meta: ClipMeta;
		/** display size of the static symbol sprite (anchor 0.5) */
		width: number;
		height: number;
		t: number;
		loop?: boolean;
		alpha?: number;
	};

	const props: Props = $props();
	const context = getContext();

	const sheet = $derived(context.stateApp.loadedAssets?.[`anim_${props.name}_win`] as PIXI.Texture | undefined);
	const frames = $derived(sheet ? framesOf(sheet, props.meta) : []);
	const index = $derived.by(() => {
		const n = props.meta.frames;
		const i = Math.floor(props.t * props.meta.fps);
		return props.loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i));
	});

	// ref (cell px) -> target (static display px, origin at the sprite centre)
	const geo = $derived.by(() => {
		const [rx, ry, rw, rh] = props.meta.ref;
		const [tx, ty, tw, th] = props.meta.target;
		const s = ((tw * props.width) / rw + (th * props.height) / rh) / 2;
		const x = (tx - 0.5) * props.width - rx * s;
		const y = (ty - 0.5) * props.height - ry * s;
		return { x, y, size: props.meta.cell * s };
	});
</script>

{#if frames.length}
	<BaseSprite
		texture={frames[index]}
		x={geo.x}
		y={geo.y}
		width={geo.size}
		height={geo.size}
		alpha={props.alpha ?? 1}
	/>
{/if}
