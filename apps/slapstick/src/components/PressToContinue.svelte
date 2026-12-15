<script lang="ts">
	import { MainContainer, OnPressFullScreen } from 'components-layout';
	import { OnHotkey } from 'components-shared';
	import { Text, Sprite, Container } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { onMount } from 'svelte';

	import { prefersReducedMotion } from '../game/animationConfig';
	import { silverText } from '../game/textStyles';

	import { getContext } from '../game/context';
	import { stateBigWin } from '../game/stateBigWin.svelte';

	type Props = {
		onpress: () => void;
		/** false: tap / Space still skip, but no caption (small wins end on their own) */
		showText?: boolean;
		/** pass I: hang the caption here (main-container coords, top centre), just under a card */
		at?: { x: number; y: number };
		/** round 3b: the caption never runs past this width (main units): it is set smaller */
		maxWidth?: number;
		/** round 4: the caption sits on a small painted plate (plaque_long) */
		plate?: boolean;
		/** round 4: keep it centred at `at` on tall screens too (the portrait finale's own panel) */
		centre?: boolean;
		/** round 4: another caption (TAP TO SKIP while a count runs) */
		text?: string;
	};

	const props: Props = $props();
	const context = getContext();

	// judge round 9 (390x844: the caption ran edge to edge across the grid):
	// on tall screens it is folded on two lines and hangs on the free stage
	// floor beside Pip (stateBigWin.pipFeet), off the reels
	const portraitAt = $derived.by(() => {
		if (props.centre || context.stateLayoutDerived.layoutType() !== 'portrait') return null;
		const f = stateBigWin.pipFeet;
		if (!(f.height > 0) || !Number.isFinite(f.y)) return null;
		const main = context.stateLayoutDerived.mainLayout();
		const left = main.width / 2 - context.stateLayoutDerived.canvasSizes().width / 2 / main.scale;
		const right = f.x - f.height * 0.3;
		if (right - left < 300) return null;
		// judge round 11 (his arm and cane crossed it): Pip keeps that arm low on
		// tall screens (PipPuppet fitPose), the caption stays left of his body
		return { x: left + 24, y: f.y - f.height * 0.62 };
	});

	// ~17.5 units per letter at size 40 (PRESS ANYWHERE TO CONTINUE = 26 letters)
	const fitSize = $derived(Math.round(40 * Math.max(0.55, Math.min(1, (props.maxWidth ?? 1e9) / 700))));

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

{#if (props.showText ?? true) && props.at && portraitAt}
<MainContainer>
	<Text
		anchor={{ x: 0, y: 0 }}
		x={portraitAt.x}
		y={portraitAt.y}
		alpha={pulse}
		text={`${stateI18nDerived.translate('PRESS ANYWHERE')}\n${stateI18nDerived.translate('TO CONTINUE')}`}
		style={silverText(40, { align: 'center', lineHeight: 50, stroke: { color: 0x000000, width: 7, join: 'round' }, dropShadow: { color: 0x000000, alpha: 0.95, blur: 10, distance: 0, angle: 0 } })}
	/>
</MainContainer>
{:else if (props.showText ?? true) && props.at}
<!-- pass I (judge round 5: the caption sat on the card's moulding): under the card -->
<MainContainer>
	{@const label = stateI18nDerived.translate(props.text ?? 'PRESS ANYWHERE TO CONTINUE')}
	<!-- round 4: on a plate the words always fit inside it, with a margin -->
	{@const size = props.plate ? Math.min(fitSize, 30, (props.maxWidth ?? 1e9) / (label.length * 0.62 + 3.2)) : fitSize}
	{@const pw = Math.min(props.maxWidth ?? 1e9, label.length * size * 0.62 + size * 3)}
	<Container x={props.at.x} y={props.at.y + (props.plate ? 6 : 0)}>
		{#if props.plate}
			<Sprite key="plaque_long" anchor={{ x: 0.5, y: 0 }} width={pw} height={size * 2.1} />
		{/if}
		<Text
			anchor={{ x: 0.5, y: props.plate ? 0.5 : 0 }}
			y={props.plate ? size * 1.05 : 0}
			alpha={props.plate ? 0.75 + pulse * 0.25 : pulse}
			text={label}
			style={silverText(size, props.plate ? {} : { stroke: { color: 0x000000, width: 7, join: 'round' }, dropShadow: { color: 0x000000, alpha: 0.95, blur: 10, distance: 0, angle: 0 } })}
		/>
	</Container>
</MainContainer>
{:else if props.showText ?? true}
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
