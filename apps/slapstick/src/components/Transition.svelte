<script lang="ts" module>
	import type { CurtainCallOptions } from './TransitionCurtain.svelte';
	// Scene change. The caller awaits the whole curtain call; the state switch
	// itself goes in onClosed, which runs while the main curtain is shut.
	export type EmitterEventTransition = { type: 'transition' } & CurtainCallOptions;
</script>

<script lang="ts">
	import { waitForResolve } from 'utils-shared/wait';
	import { Container } from 'pixi-svelte';

	import TransitionCurtain from './TransitionCurtain.svelte';
	import { getContext } from '../game/context';

	const context = getContext();

	let call = $state<(CurtainCallOptions & { id: number }) | null>(null);
	let oncomplete = $state(() => {});
	let id = 0;

	context.eventEmitter.subscribeOnMount({
		transition: async ({ title, sub, countdown, onClosed, onOpening, fade }) => {
			call = { title, sub, countdown, onClosed, onOpening, fade, id: ++id };
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});
	// dev only: window.__curtain({ title, sub, countdown }) plays a curtain call
	if (import.meta.env.DEV)
		(window as any).__curtain = (o: CurtainCallOptions = { title: '8 FREE SPINS', sub: 'WILD MULTIPLIERS ×2 ×3 ×5', countdown: true }) =>
			context.eventEmitter.broadcastAsync({ type: 'transition', ...o });
</script>

<!-- a stable slot in the stage order (between the board and Pip, Game.svelte):
     the cloth's PIXI root attaches to this container, not to the stage -->
<Container>
	<TransitionCurtain
		{call}
		onfinish={() => {
			call = null;
			oncomplete();
		}}
	/>
</Container>
