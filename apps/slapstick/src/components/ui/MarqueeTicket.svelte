<script lang="ts">
	/**
	 * Bet bar v5 readout panel (setUiSkin({ labelArt }) in Game.svelte): the
	 * ticket window of the marquee family, silver frame with painted bulbs and
	 * a black window for the amounts. Its bulbs breathe slowly at rest and run
	 * round while a bet plays. pass E: unlit at rest, so BUY BONUS is the one
	 * bright piece of the bar.
	 */
	import { getContext } from 'components-ui-pixi/src/context';
	import MarqueeBulbs from './MarqueeBulbs.svelte';

	type Props = { width: number; height: number };
	const props: Props = $props();
	const context = getContext();
	const playing = $derived(!context.stateXstateDerived.isIdle());
	const seed = Math.random();
</script>

<MarqueeBulbs item="ticket" width={props.width} mode={playing ? 'spin' : 'off'} {seed} />
