<script lang="ts">
	import { Container, Text } from 'pixi-svelte';
	import { ResponsiveText } from 'components-pixi';

	import UiSprite from './UiSprite.svelte';
	import { UI_BASE_FONT_SIZE } from '../constants';
	import { metalTextStyle } from '../metalTextStyle';
	import { getUiSkin } from '../uiSkin';

	const skin = getUiSkin();
	const panelKey = skin.labelKey ?? 'base_ticker';
	const panelRatio = skin.labelRatio ?? 326 / 73;
	const LabelArt = skin.labelArt;
	const PW = UI_BASE_FONT_SIZE * 3 * panelRatio;
	const PH = UI_BASE_FONT_SIZE * 3;

	type Props = {
		label: string;
		value: string;
		tiled?: boolean;
		stacked?: boolean;
	};

	const props: Props = $props();

	// The panel art has a gem bump + thicker border at the top than the
	// bottom, so the actual safe interior isn't vertically centered in the
	// sprite's bounding box -- nudged down and sized down a bit from the
	// flat-rectangle-era values to keep clear of it. Needs eyeballing against
	// a live render to fine-tune further.
	const lt = getUiSkin().labelText;
	const labelStyle = metalTextStyle(UI_BASE_FONT_SIZE * 0.7 * (lt?.label ?? 1), { fontWeight: '600' });
	const valueStyle = lt?.valueFill !== undefined
		? { ...metalTextStyle(UI_BASE_FONT_SIZE * 0.92 * (lt?.value ?? 1)), fill: lt.valueFill }
		: metalTextStyle(UI_BASE_FONT_SIZE * 0.92 * (lt?.value ?? 1));
</script>

{#if props.stacked}
	{#if props.tiled && LabelArt}
		<Container y={-20 + PH / 2}>
			<LabelArt width={PW} height={PH} />
		</Container>
	{:else if props.tiled}
		<UiSprite
			y={-20}
			anchor={{ x: 0.5, y: 0 }}
			key={panelKey}
			width={UI_BASE_FONT_SIZE * 3 * panelRatio}
			height={UI_BASE_FONT_SIZE * 3}
			borderRadius={35}
		/>
	{/if}
	<Text anchor={{ x: 0.5, y: 0 }} text={props.label} style={labelStyle} y={lt?.labelY ?? 8} />
	{#if lt?.valueMaxWidth}
		<Container y={lt?.valueY ?? UI_BASE_FONT_SIZE * 0.8}>
			<ResponsiveText anchor={{ x: 0.5, y: 0 }} text={props.value} style={valueStyle} maxWidth={PW * lt.valueMaxWidth} />
		</Container>
	{:else}
		<Text
			anchor={{ x: 0.5, y: 0 }}
			text={props.value}
			style={valueStyle}
			y={lt?.valueY ?? UI_BASE_FONT_SIZE * 0.8}
		/>
	{/if}
{:else}
	{#if props.tiled && LabelArt}
		<Container x={-90 + PW / 2}>
			<LabelArt width={PW} height={PH} />
		</Container>
	{:else if props.tiled}
		<UiSprite
			x={-90}
			anchor={{ x: 0, y: 0.5 }}
			key={panelKey}
			width={UI_BASE_FONT_SIZE * 3 * panelRatio}
			height={UI_BASE_FONT_SIZE * 3}
			borderRadius={35}
		/>
	{/if}
	<Text anchor={{ x: 0, y: 0.5 }} text={props.label} style={labelStyle} />
	<Text
		anchor={{ x: 1, y: 0.5 }}
		text={props.value}
		style={valueStyle}
		x={UI_BASE_FONT_SIZE * 10}
	/>
{/if}
