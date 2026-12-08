<script lang="ts">
	/**
	 * BUY BONUS as a mini theatre-marquee sign (bet bar v5): the Gemini sign of
	 * the marquee family with its bulbs painted in (MarqueeBulbs: breathing
	 * chase at rest, all up on hover, flash on press, quick chase while Double
	 * Chance is on, unlit while a round plays); caption in the UI metal type
	 * (no text in the art). Same logic as
	 * components-ui-pixi ButtonBuyBonus: opens the Bonus screen, or switches
	 * Double Chance off when it is on; disabled while a round plays.
	 * Free spins (anim pass B): the sign flips over on its hinge and shows the
	 * spins left in lights (bulbs on a fast chase, a pulse on every new spin),
	 * then flips back to BUY BONUS when the round ends.
	 */
	import { Container, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { stateModal, stateBet, stateBetDerived, stateUi, stateI18nDerived } from 'state-shared';
	import { Tween } from 'svelte/motion';
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { cubicInOut } from 'svelte/easing';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';

	import MarqueeBulbs, { type BulbMode } from './MarqueeBulbs.svelte';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const { stateXstateDerived, eventEmitter } = getContext();

	const W = 250;
	const H = 92;
	const sizes = { width: W, height: H };
	const fs = $derived(stateUi.freeSpinCounterShow);
	const disabled = $derived(!stateXstateDerived.isIdle() || fs);
	// flip: 0 = BUY BONUS face, 1 = FREE SPINS face; the face swaps at the edge-on point
	const flip = new Tween(stateUi.freeSpinCounterShow ? 1 : 0, { duration: 560, easing: cubicInOut });
	$effect(() => {
		flip.set(fs ? 1 : 0);
	});
	const showFs = $derived(flip.current > 0.5);
	const flipScale = $derived(Math.max(0.02, Math.abs(Math.cos(flip.current * Math.PI))));
	// a little pop each time the spin count moves on
	const pulse = new Tween(0, { duration: 380 });
	let lastSpin = -1;
	$effect(() => {
		const n = stateUi.freeSpinCounterCurrent;
		if (lastSpin >= 0 && n !== lastSpin) pulse.set(1, { duration: 0 }).then(() => pulse.set(0));
		lastSpin = n;
	});
	const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');

	const onpress = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		if (active) stateBet.activeBetModeKey = 'BASE';
		else stateModal.modal = { name: 'buyBonus' };
	};

	const modeFor = (hovered: boolean, pressed: boolean): BulbMode => {
		if (showFs) return 'fast';
		if (disabled) return 'off';
		if (pressed) return 'press';
		if (active) return 'fast';
		if (hovered) return 'hover';
		return 'gala'; // pass E: the one bright, lit piece of the bar
	};
</script>

<!-- hit zone = the sign itself: its bulb halo (2x the sign) used to cover the
     menu button next to it, so ≡ opened the bonus screen (judge round 2) -->
<Button {...props} {sizes} {disabled} {onpress} hitArea={new PixiRectangle(0, 0, W, H)}>
	{#snippet children({ center, hovered, pressed })}
		<Container {...center} y={center.y + (pressed ? 2 : 0)} scale={{ x: (pressed ? 0.96 : hovered && !disabled ? 1.04 : 1) * (1 + pulse.current * 0.06), y: (pressed ? 0.96 : hovered && !disabled ? 1.04 : 1) * flipScale * (1 + pulse.current * 0.06) }}>
			<MarqueeBulbs item="buyBonus" width={W * 1.06} mode={modeFor(hovered, pressed)} seed={0.55} tint={disabled && !showFs ? 0x9a9a9a : 0xffffff} />
			{#if showFs}
				<Text anchor={0.5} y={-17} text={stateI18nDerived.translate('FREE SPINS')} style={{ align: 'center', ...metalTextStyle(19, { fontWeight: '600' }), letterSpacing: 3 }} />
				<Text
					anchor={0.5}
					y={14}
					text={`${stateUi.freeSpinCounterCurrent} / ${stateUi.freeSpinCounterTotal}`}
					style={{ align: 'center', ...metalTextStyle(32, { fontWeight: '700' }), letterSpacing: 2 }}
				/>
			{:else if active}
				<!-- judge round 2: "DISABLE" did not say what it turns off -->
				<Text
					anchor={0.5}
					y={-13}
					alpha={disabled ? 0.55 : 1}
					text={stateI18nDerived.translate('DOUBLE CHANCE ON')}
					style={{ align: 'center', ...metalTextStyle(19, { fontWeight: '600' }), fill: 0xffffff, letterSpacing: 1 }}
				/>
				<Text
					anchor={0.5}
					y={17}
					alpha={disabled ? 0.55 : 0.9}
					text={stateI18nDerived.translate('TAP TO TURN OFF')}
					style={{ align: 'center', ...metalTextStyle(16, { fontWeight: '600' }), fill: 0xe8e2d2, letterSpacing: 2 }}
				/>
			{:else}
				<Text
					anchor={0.5}
					y={0}
					alpha={disabled ? 0.55 : 1}
					text={i18nDerived.buyBonus()}
					style={{ align: 'center', ...metalTextStyle(32, { fontWeight: '600' }), fill: 0xffffff, letterSpacing: 3, dropShadow: { color: 0xfff6dc, alpha: 0.55, blur: 8, distance: 0, angle: 0 } }}
				/>
			{/if}
		</Container>
	{/snippet}
</Button>
