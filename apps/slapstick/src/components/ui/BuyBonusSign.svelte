<script lang="ts">
	/**
	 * BUY BONUS as a mini theatre-marquee sign (bet bar v5): the Gemini sign of
	 * the marquee family with its bulbs painted in (MarqueeBulbs: breathing
	 * chase at rest, all up on hover, flash on press, quick chase while Double
	 * Chance is on, unlit while a round plays); caption in the UI metal type
	 * (no text in the art). Same logic as
	 * components-ui-pixi ButtonBuyBonus: opens the Bonus screen, or switches
	 * Double Chance off when it is on; disabled while a round plays.
	 */
	import { Container, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { stateModal, stateBet, stateBetDerived } from 'state-shared';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';

	import MarqueeBulbs, { type BulbMode } from './MarqueeBulbs.svelte';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const { stateXstateDerived, eventEmitter } = getContext();

	const W = 250;
	const H = 92;
	const sizes = { width: W, height: H };
	const disabled = $derived(!stateXstateDerived.isIdle());
	const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');

	const onpress = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		if (active) stateBet.activeBetModeKey = 'BASE';
		else stateModal.modal = { name: 'buyBonus' };
	};

	const modeFor = (hovered: boolean, pressed: boolean): BulbMode => {
		if (disabled) return 'off';
		if (pressed) return 'press';
		if (active) return 'fast';
		if (hovered) return 'hover';
		return 'idle';
	};
</script>

<Button {...props} {sizes} {disabled} {onpress}>
	{#snippet children({ center, hovered, pressed })}
		<Container {...center} y={center.y + (pressed ? 2 : 0)} scale={pressed ? 0.96 : hovered && !disabled ? 1.04 : 1}>
			<MarqueeBulbs item="buyBonus" width={W * 1.06} mode={modeFor(hovered, pressed)} seed={0.55} tint={disabled ? 0x9a9a9a : 0xffffff} />
			<Text
				anchor={0.5}
				y={0}
				alpha={disabled ? 0.55 : 1}
				text={active ? i18nDerived.disable() : i18nDerived.buyBonus()}
				style={{ align: 'center', ...metalTextStyle(28, { fontWeight: '600' }), letterSpacing: 3 }}
			/>
		</Container>
	{/snippet}
</Button>
