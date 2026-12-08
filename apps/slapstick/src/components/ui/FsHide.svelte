<script lang="ts">
	/**
	 * Bar state switch for the free spins (anim pass B): controls that make no
	 * sense during the round (bet − / +) fold away with an eased squash and
	 * fade, and come back with a small overshoot when the round ends.
	 * Wraps a bar slot in every SLAPSTICK layout.
	 */
	import type { Snippet } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { backOut, cubicIn } from 'svelte/easing';
	import { Container } from 'pixi-svelte';
	import { stateUi, stateBetDerived } from 'state-shared';
	import { getContext } from 'components-ui-pixi/src/context';

	type Props = { x?: number; y?: number; scale?: number; children: Snippet };
	const props: Props = $props();

	const { stateXstateDerived } = getContext();
	// pass E: hidden during ANY feature, triggered or bought (a bought round
	// plays without the free-spin counter in Silver Reels)
	const inFeature = $derived(
		stateUi.freeSpinCounterShow || (!stateXstateDerived.isIdle() && stateBetDerived.activeBetMode()?.type === 'buy'),
	);
	const shown = new Tween(inFeature ? 0 : 1, { duration: 320 });
	$effect(() => {
		const fs = inFeature;
		shown.set(fs ? 0 : 1, { duration: fs ? 260 : 420, easing: fs ? cubicIn : backOut });
	});
	const s = $derived(props.scale ?? 1);
</script>

<Container
	x={props.x ?? 0}
	y={props.y ?? 0}
	scale={{ x: s * (0.6 + 0.4 * shown.current), y: s * shown.current }}
	alpha={Math.min(1, shown.current * 1.4)}
	visible={shown.current > 0.01}
>
	{@render props.children()}
</Container>
