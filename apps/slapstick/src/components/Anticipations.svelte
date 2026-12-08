<script lang="ts">
	import { OnMount } from 'components-shared';
	import { SECOND } from 'constants-shared/time';

	import { getContext } from '../game/context';
	import Anticipation from './AnticipationSprite.svelte';

	const context = getContext();
	const hasAnticipation = $derived(
		context.stateGame.board.some((reel) => reel.reelState.anticipating),
	);
</script>

{#if hasAnticipation}
	<OnMount
		onmount={() => {
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'anticipation' });
			// pass F2 (judge round 2: "anticipation molle"): a sting as the
			// suspense starts, then the tension loop swells for as long as the
			// deciding reel keeps turning, and fades out (not cut) when it stops
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_anticipation_start' });
			context.eventEmitter.broadcast({ type: 'soundLoop', name: 'sfx_anticipation' });
			context.eventEmitter.broadcast({
				type: 'soundFade',
				name: 'sfx_anticipation',
				from: 0.3,
				to: 1,
				duration: 2.4 * SECOND,
			});

			return () => {
				context.eventEmitter.broadcast({ type: 'soundFade', name: 'sfx_anticipation', from: 1, to: 0, duration: 0.25 * SECOND });
				setTimeout(() => context.eventEmitter.broadcast({ type: 'soundStop', name: 'sfx_anticipation' }), 260);
			};
		}}
	/>
{/if}

{#each context.stateGame.board as reel}
	{#if reel.reelState.anticipating}
		<Anticipation {reel} oncomplete={() => (reel.reelState.anticipating = false)} />
	{/if}
{/each}
