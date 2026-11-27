<script lang="ts">
	/**
	 * Engine guideline 42: once a replay has finished, the player can watch it
	 * again without reloading. Appears only after the round played at least
	 * once and the game is back to idle; restarts the same book from event 0.
	 */
	import { Container, Rectangle, Text } from 'pixi-svelte';
	import { stateI18nDerived, stateUi } from 'state-shared';

	import { getContext } from '../context';
	import { metalTextStyle } from '../metalTextStyle';

	const context = getContext();
	const W = 420;
	const H = 110;

	let played = $state(false);
	let hovered = $state(false);
	const idle = $derived(context.stateXstateDerived.isIdle());
	$effect(() => {
		if (!idle) played = true;
	});
	const show = $derived(played && idle && !!stateUi.replayRestart);

	const onpress = () => {
		if (!show) return;
		context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateUi.replayRestart?.();
		// @ts-ignore resumeBet is a game event, handled by the app's actor
		context.eventEmitter.broadcast({ type: 'resumeBet' });
	};
</script>

{#if show}
	<Container
		eventMode="static"
		cursor="pointer"
		onpointerup={onpress}
		onpointerover={() => (hovered = true)}
		onpointerout={() => (hovered = false)}
		scale={hovered ? 1.04 : 1}
	>
		<Rectangle
			anchor={0.5}
			width={W}
			height={H}
			borderRadius={H / 2}
			backgroundColor={hovered ? 0xf2e6c4 : 0xe8d9ae}
		/>
		<Text
			anchor={0.5}
			text={stateI18nDerived.translate('PLAY AGAIN')}
			style={{ align: 'center', ...metalTextStyle(46, { fontWeight: '700' }), fill: 0x1a1612 }}
		/>
	</Container>
{/if}
