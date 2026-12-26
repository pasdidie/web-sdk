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
		/** round 6 (M6): let itself out after this long (default 9 s) */
		autoMs?: number;
		/** round 4: another caption (TAP TO SKIP while a count runs) */
		text?: string;
		/** round 11: called instead of onpress when the card lets itself out (not a player tap) */
		onauto?: () => void;
	};

	const props: Props = $props();
	const context = getContext();

	// round 5 (P7b: a card ignored a tap on a slow phone): a "press anywhere"
	// card never traps the player, it lets itself out after 9 s
	const AUTO_DISMISS_MS = 9000;
	$effect(() => {
		if (!props.plate || !(props.showText ?? true) || props.text) return;
		const id = setTimeout(() => (props.onauto ?? props.onpress)(), props.autoMs ?? AUTO_DISMISS_MS);
		return () => clearTimeout(id);
	});

	const tall = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	// the visible width on a phone, less Pip's column on the right
	const tallRoom = $derived((context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayout().scale) * 0.64);
	const tallX = $derived(context.stateLayoutDerived.mainLayout().width / 2 - (context.stateLayoutDerived.canvasSizes().width / context.stateLayoutDerived.mainLayout().scale) * 0.15);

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

{#if (props.showText ?? true) && props.at}
<!-- pass I (judge round 5: the caption sat on the card's moulding): under the card -->
<MainContainer>
	{@const label = stateI18nDerived.translate(props.text ?? 'PRESS ANYWHERE TO CONTINUE')}
	<!-- round 4: on a plate the words always fit inside it, with a margin -->
	<!-- round 5 (P1b): on a phone too it is one line on its plate, right under the
	     card and left of Pip's hat (it used to hang in two lines over the crowd) -->
	{@const onPlate = props.plate || tall}
	{@const maxW = tall && !props.centre ? Math.min(props.maxWidth ?? 1e9, tallRoom) : (props.maxWidth ?? 1e9)}
	<!-- round 6 (M10): a short caption (TAP TO SKIP) is set larger -->
	{@const size = onPlate ? Math.min(label.length < 14 ? 42 : Math.min(fitSize, 30), maxW / (label.length * 0.62 + 3.2)) : fitSize}
	{@const pw = Math.min(maxW, label.length * size * 0.62 + size * 3)}
	<Container x={tall && !props.centre ? tallX : props.at.x} y={props.at.y + (onPlate ? 6 : 0) - (tall && !props.centre ? 70 : 0)}>
		{#if onPlate}
			<Sprite key="plaque_long" anchor={{ x: 0.5, y: 0 }} width={pw} height={size * 2.1} />
		{/if}
		<Text
			anchor={{ x: 0.5, y: onPlate ? 0.5 : 0 }}
			y={onPlate ? size * 1.05 : 0}
			alpha={onPlate ? 0.75 + pulse * 0.25 : pulse}
			text={label}
			style={silverText(size, onPlate ? {} : { stroke: { color: 0x000000, width: 7, join: 'round' }, dropShadow: { color: 0x000000, alpha: 0.95, blur: 10, distance: 0, angle: 0 } })}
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
		style={silverText(tall ? 40 : 30, { letterSpacing: 4, stroke: { color: 0x000000, width: 4, join: 'round' }, dropShadow: { color: 0x000000, alpha: 0.95, blur: 8, distance: 0, angle: 0 } })}
	/>
</MainContainer>
{/if}
<OnHotkey hotkey="Space" onpress={() => props.onpress()} />
<OnPressFullScreen onpress={() => props.onpress()} />
