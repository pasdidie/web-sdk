<script lang="ts">
	/**
	 * Azure Anvil readout plate (setUiSkin({ labelArt })): a worn steel pill
	 * inset in a bronze rim (Gemini UI kit, ui_pill_1). Ambient life: the rim
	 * warms with a slow ember breath; while a bet plays it glows a little
	 * hotter. The SDK draws the label and value on top.
	 */
	import { Sprite } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import { uiClock } from './uiClock.svelte';

	type Props = { width: number; height: number };
	const props: Props = $props();
	const context = getContext();
	const playing = $derived(!context.stateXstateDerived.isIdle());
	const seed = Math.random() * 6;
	const still = prefersReducedMotion();
	const warm = $derived(still ? 0 : 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(uiClock.t * 0.9 + seed)) + (playing ? 0.07 : 0));
</script>

<Sprite anchor={0.5} key="ui_pill_1" width={props.width} height={props.height} />
<Sprite anchor={0.5} key="ui_pill_1" width={props.width} height={props.height} tint={0xff8a3a} blendMode="add" alpha={warm} />
