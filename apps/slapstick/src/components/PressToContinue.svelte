<script lang="ts">
	import { MainContainer, OnPressFullScreen } from 'components-layout';
	import { OnHotkey } from 'components-shared';
	import { Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { onMount } from 'svelte';

	import { prefersReducedMotion } from '../game/animationConfig';
	import { silverText } from '../game/textStyles';

	import { getContext } from '../game/context';

	type Props = {
		onpress: () => void;
		/** false: tap / Space still skip, but no caption (small wins end on their own) */
		showText?: boolean;
	};

	const props: Props = $props();
	const context = getContext();

	// Theme-font caption (was the SDK's baked western-font image), gently
	// breathing like a lamp so the prompt reads as alive.
	let pulse = $state(1);
	onMount(() => {
		if (prefersReducedMotion()) return;
		let frame = requestAnimationFrame(function tick(ts) {
			pulse = 0.82 + Math.sin(ts / 450) * 0.18;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

{#if props.showText ?? true}
<MainContainer alignVertical="bottom">
	<Text
		anchor={{ x: 0.5, y: 1 }}
		x={context.stateLayoutDerived.mainLayout().width * 0.5}
		y={context.stateLayoutDerived.mainLayout().height - 40}
		alpha={pulse}
		text={stateI18nDerived.translate('PRESS ANYWHERE TO CONTINUE')}
		style={silverText(44, { stroke: { color: 0x000000, width: 7, join: 'round' }, dropShadow: { color: 0x000000, alpha: 0.95, blur: 10, distance: 0, angle: 0 } })}
	/>
</MainContainer>
{/if}
<OnHotkey hotkey="Space" onpress={() => props.onpress()} />
<OnPressFullScreen onpress={() => props.onpress()} />
