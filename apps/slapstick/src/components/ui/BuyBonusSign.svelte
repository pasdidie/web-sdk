<script lang="ts">
	/**
	 * BUY BONUS as a box-office marquee sign (user review: the round button
	 * read as a bare minimum). The ticket art (ui_ticket, Gemini) framed by a
	 * chase of small theatre bulbs, caption in the UI metal type. Same logic as
	 * components-ui-pixi ButtonBuyBonus: opens the Bonus screen, or switches
	 * Double Chance off when it is on; disabled while a round plays.
	 */
	import { onMount } from 'svelte';
	import { Container, Graphics, Sprite, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { stateModal, stateBet, stateBetDerived } from 'state-shared';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';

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

	let time = $state(0);
	onMount(() => {
		let frame = requestAnimationFrame(function tick(now) {
			time = now / 1000;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// bulbs evenly spaced on the rim of the ticket
	const BULBS = (() => {
		const pts: { x: number; y: number }[] = [];
		const inset = 9;
		const w = W - inset * 2;
		const h = H - inset * 2;
		const perimeter = 2 * (w + h);
		const n = 26;
		for (let i = 0; i < n; i++) {
			let d = (i / n) * perimeter;
			if (d < w) pts.push({ x: -w / 2 + d, y: -h / 2 });
			else if ((d -= w) < h) pts.push({ x: w / 2, y: -h / 2 + d });
			else if ((d -= h) < w) pts.push({ x: w / 2 - d, y: h / 2 });
			else pts.push({ x: -w / 2, y: h / 2 - (d - w) });
		}
		return pts;
	})();

	const drawBulbs = (g: import('pixi.js').Graphics, hovered: boolean) => {
		const step = Math.floor(time * (hovered ? 12 : 6));
		BULBS.forEach((p, i) => {
			const lit = disabled ? 0.25 : (i + step) % 3 === 0 ? 1 : 0.45;
			g.circle(p.x, p.y, 7).fill({ color: 0xfff6dc, alpha: 0.12 * lit });
			g.circle(p.x, p.y, 3.6).fill({ color: lit > 0.9 ? 0xfffbea : 0xcfc8b6, alpha: 0.5 + 0.5 * lit });
		});
	};
</script>

<Button {...props} {sizes} {disabled} {onpress}>
	{#snippet children({ center, hovered, pressed })}
		<Container {...center} scale={pressed ? 0.97 : hovered && !disabled ? 1.03 : 1} alpha={disabled ? 0.6 : 1}>
			<Sprite key="ui_ticket" anchor={0.5} width={W} height={H} />
			<Graphics draw={(g) => drawBulbs(g, hovered)} />
			<Text
				anchor={0.5}
				y={-2}
				text={active ? i18nDerived.disable() : i18nDerived.buyBonus()}
				style={{ align: 'center', ...metalTextStyle(30, { fontWeight: '600' }), letterSpacing: 3 }}
			/>
		</Container>
	{/snippet}
</Button>
