<script lang="ts">
	/**
	 * Symbols grouped per reel. Each reel is a ReelColumn: the strip uses the
	 * pre-blurred sym_*_blur art while spinning, the column smears in
	 * proportion to its measured speed, dips against the spin before it runs
	 * and lands with a short damped squash (ported from SLAPSTICK).
	 */
	import ReelSymbol from './ReelSymbol.svelte';
	import ReelColumn from './ReelColumn.svelte';
	import { getContext } from '../game/context';

	const context = getContext();
</script>

{#each context.stateGame.board as reel, reelIndex (reelIndex)}
	<ReelColumn {reel} {reelIndex}>
		{#each reel.reelState.symbols as reelSymbol, rowIndex}
			<ReelSymbol {reelIndex} {rowIndex} {reelSymbol} />
		{/each}
	</ReelColumn>
{/each}
