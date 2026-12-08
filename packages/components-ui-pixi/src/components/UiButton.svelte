<script lang="ts">
	import { Container, Graphics, Sprite, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { Rectangle as PixiRectangle } from 'pixi.js';

	import UiSprite from './UiSprite.svelte';
	import type { ButtonIcon } from '../types';
	import type { Snippet } from 'svelte';
	import { i18nDerived } from '../i18n/i18nDerived';
	import { UI_BASE_FONT_SIZE } from '../constants';
	import { getMetalTextTheme, metalTextStyle } from '../metalTextStyle';
	import { getUiSkin } from '../uiSkin';

	type Props = Omit<ButtonProps, 'children'> & {
		icon: ButtonIcon;
		sizes: { width: number; height: number };
		active?: boolean;
		children?: Snippet;
		variant?: 'dark' | 'light';
	};

	const {
		icon,
		active,
		variant = 'dark',
		children: childrenFromParent,
		...buttonProps
	}: Props = $props();

	const theme = getMetalTextTheme();
	const label = $derived(i18nDerived[icon]());
	const fontScale = $derived(label.length <= 1 ? theme.buttonGlyphScale : 1);
	const iconKey = $derived(getUiSkin().iconKeys[icon]);
	const artKey = $derived(getUiSkin().buttonKeys?.[icon]);
	const ButtonArt = getUiSkin().buttonArt;
</script>

<Button
	{...buttonProps}
	hitArea={getUiSkin().tightHitArea ? new PixiRectangle(0, 0, buttonProps.sizes.width, buttonProps.sizes.height) : undefined}
>
	{#snippet children({ center, hovered, pressed })}
		{#if ButtonArt}
			<Container {...center}>
				<ButtonArt
					{icon}
					size={buttonProps.sizes.width}
					{hovered}
					{pressed}
					disabled={!!buttonProps.disabled}
					active={!!active}
				/>
			</Container>
		{:else if artKey}
			<!-- skinned artwork: soft glow on hover / active, press depresses, disabled greys out -->
			{@const w = buttonProps.sizes.width}
			{@const lit = !buttonProps.disabled && (hovered || active)}
			<Graphics
				{...center}
				draw={(g) => {
					if (!lit) return;
					g.circle(0, 0, w * 0.62).fill({ color: 0xfff6dc, alpha: active ? 0.2 : 0.12 });
					g.circle(0, 0, w * 0.53).stroke({ width: 3, color: 0xfffbea, alpha: active ? 0.85 : 0.35 });
				}}
			/>
			<Container {...center} y={center.y + (pressed ? 3 : 0)} scale={pressed ? 0.92 : hovered && !buttonProps.disabled ? 1.05 : 1}>
				<Sprite
					anchor={0.5}
					key={artKey}
					width={w * 1.02}
					height={w * 1.02}
					tint={buttonProps.disabled ? 0x8a8a8a : 0xffffff}
					alpha={buttonProps.disabled ? 0.55 : 1}
				/>
				{#if icon === 'soundOff'}
					<Graphics draw={(g) => g.moveTo(-w * 0.3, -w * 0.3).lineTo(w * 0.3, w * 0.3).stroke({ width: w * 0.07, color: 0xe8e2d2 })} />
				{/if}
			</Container>
		{:else}
		<UiSprite
			{...center}
			key="ui_button"
			anchor={0.5}
			width={buttonProps.sizes.width}
			height={buttonProps.sizes.height}
			backgroundColor={variant === 'dark' ? 0x000000 : 0xffffff}
			{...buttonProps.disabled
				? {
						backgroundColor: 0xaaaaaa,
					}
				: {}}
			{...active
				? {
						borderWidth: 10,
						borderColor: variant === 'dark' ? 0xffffff : 0x000000,
					}
				: {}}
		/>

		{#if iconKey}
			<Container {...center} scale={pressed ? 0.9 : hovered ? 1.08 : 1}>
				<Sprite
					anchor={0.5}
					key={iconKey}
					width={buttonProps.sizes.width * 0.5}
					height={buttonProps.sizes.height * 0.5}
					alpha={buttonProps.disabled ? 0.5 : 1}
				/>
			</Container>
		{:else}
		<Text
			{...center}
			anchor={0.5}
			text={label}
			style={{
				align: 'center',
				wordWrap: true,
				wordWrapWidth: buttonProps.sizes.width * theme.buttonTextWidth,
				...metalTextStyle(UI_BASE_FONT_SIZE * 0.6 * fontScale, { fontWeight: '600' }),
			}}
		/>
		{/if}
		{/if}

		{@render childrenFromParent?.()}
	{/snippet}
</Button>
