<script lang="ts">
	/**
	 * BUY BONUS as the azure-brazier plate of the UI kit: the one bright, cold
	 * piece of the bar. Its painted brazier burns (the Gemini azure flame, fx_azure,
	 * flickering on the painted bowl, additive), the plate breathes while it can
	 * be pressed, hover 1.02 / press 0.97. Same logic as the shared
	 * ButtonBuyBonus: opens the bonus screen, or switches an active mode off;
	 * disabled while a round plays. Free spins: the plate flips on its axis and
	 * shows FREE SPINS with the spins left, pulsing on each new spin, then flips
	 * back when the round ends.
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicInOut, cubicOut } from 'svelte/easing';
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { Container, Sprite, getContextApp } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { stateModal, stateBet, stateBetDerived, stateUi, stateI18nDerived } from 'state-shared';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';

	import SharpText from './SharpText.svelte';
	import { prefersReducedMotion } from '../../game/animationConfig';

	type Props = Partial<Omit<ButtonProps, 'children'>> & { width?: number };
	const props: Props = $props();
	const { stateXstateDerived, eventEmitter } = getContext();
	const app = getContextApp();
	const still = prefersReducedMotion();

	const W = $derived(props.width ?? 250);
	// ui_buy_plate (lot R3): anvil medallion left, stone text window right
	const H = $derived(W * 0.4952);
	const TX = 0.166; // text window centre, fraction of W from the plate centre
	const TW = 0.4; // text window width, fraction of W
	const sizes = $derived({ width: W, height: H });

	const fs = $derived(stateUi.freeSpinCounterShow);
	const disabled = $derived(!stateXstateDerived.isIdle() || fs);
	const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');

	const flip = new Tween(fs ? 1 : 0, { duration: 560, easing: cubicInOut });
	$effect(() => {
		flip.target = fs ? 1 : 0;
	});
	const showFs = $derived(flip.current > 0.5);
	const flipScale = $derived(Math.max(0.02, Math.abs(Math.cos(flip.current * Math.PI))));

	const pulse = new Tween(0, { duration: 380, easing: cubicOut });
	let lastSpin = -1;
	$effect(() => {
		const n = stateUi.freeSpinCounterCurrent;
		if (lastSpin >= 0 && n !== lastSpin) pulse.set(1, { duration: 0 }).then(() => pulse.set(0));
		lastSpin = n;
	});

	let t = $state(0);
	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			t += Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
	const lit = $derived(!disabled || showFs);
	const breathe = $derived(lit && !still ? 1 + 0.018 * Math.sin(t * 2.4) : 1);
	// flame flicker: two incommensurate sines, never a loop you can see
	const flick = $derived(still ? 1 : 0.86 + 0.09 * Math.sin(t * 11.3) + 0.06 * Math.sin(t * 7.1 + 1.3));
	const hasFlame = $derived(!!app.stateApp.loadedAssets?.['fx_azure']);

	const scaleFor = (hovered: boolean, pressed: boolean) => (pressed ? 0.97 : hovered && !disabled ? 1.02 : 1);

	const onpress = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		if (active) stateBet.activeBetModeKey = 'BASE';
		else stateModal.modal = { name: 'buyBonus' };
	};

	const title = { fontFamily: 'Metamorphous, serif', fill: 0xffffff, stroke: { color: 0x07131f, width: 5 }, letterSpacing: 2 };
	const sub = { fontFamily: 'Barlow Condensed, sans-serif', fontWeight: '700' as const, fill: 0xbfe8ff, stroke: { color: 0x07131f, width: 4 }, letterSpacing: 2 };
</script>

<Button {...props} {sizes} {disabled} {onpress} hitArea={new PixiRectangle(0, 0, W, H)}>
	{#snippet children({ center, hovered, pressed })}
		{@const k = scaleFor(hovered, pressed) * (1 + pulse.current * 0.06) * breathe}
		<Container {...center} y={center.y + (pressed ? 2 : 0)} scale={{ x: k, y: k * flipScale }}>
			<Sprite anchor={0.5} key="ui_buy_plate" width={W} height={H} tint={disabled && !showFs ? 0x8a8a8a : 0xffffff} />
			{#if lit}
				<!-- its painted azure lights (anvil fire, gems, rune border) breathe and flicker -->
				<Sprite anchor={0.5} key="ui_buy_plate_light" width={W} height={H} blendMode="add" alpha={still ? 0.5 : 0.35 + 0.3 * (0.5 + 0.5 * Math.sin(t * 2.4)) + 0.2 * (flick - 0.86)} />
				{#if hasFlame}
					<!-- the anvil's fire burns: the painted azure flame licking up from the medallion -->
					<Sprite
						anchor={{ x: 0.5, y: 0.92 }}
						key="fx_azure"
						x={-W * 0.3}
						y={-H * 0.02}
						width={W * 0.15 * (0.95 + 0.08 * flick)}
						height={W * 0.2 * flick}
						blendMode="add"
						alpha={0.6 * flick}
					/>
				{/if}
			{/if}
			{#if showFs}
				<SharpText anchor={0.5} x={W * TX} y={-H * 0.13} text={stateI18nDerived.translate('FREE SPINS')} style={{ ...title, fontSize: H * 0.2 }} maxWidth={W * TW} />
				<SharpText
					anchor={0.5}
					x={W * TX}
					y={H * 0.17}
					text={`${stateUi.freeSpinCounterCurrent} / ${stateUi.freeSpinCounterTotal}`}
					style={{ ...sub, fontSize: H * 0.26 }}
					maxWidth={W * TW}
				/>
			{:else}
				<SharpText
					anchor={0.5}
					x={W * TX}
					y={active ? -H * 0.1 : 0}
					alpha={disabled ? 0.55 : 1}
					text={active ? i18nDerived.buyBonus() : i18nDerived.buyBonus().replace(' ', '\n')}
					style={{ ...title, fontSize: H * (active ? 0.17 : 0.2), align: 'center', lineHeight: H * 0.22 }}
					maxWidth={W * TW}
				/>
				{#if active}
					<SharpText anchor={0.5} x={W * TX} y={H * 0.17} text={i18nDerived.disable()} style={{ ...sub, fontSize: H * 0.16 }} maxWidth={W * TW} />
				{/if}
			{/if}
		</Container>
	{/snippet}
</Button>
