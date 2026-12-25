<script lang="ts">
	/**
	 * Azure Anvil round button (setUiSkin({ buttonArt })): a hammered iron plate
	 * in a riveted bronze bezel (Gemini UI kit, ui_btn_*) with its engraved
	 * glyph (icon_* from the icon sheet; a plain glyph until that art is loaded).
	 * Ambient life: the bezel catches a slow ember glint, out of step from one
	 * button to the next (additive copy of the plate art, never a mask).
	 *   hover 1.02, press 0.97 (130 ms eased), disabled greyed;
	 *   active turbo: the glyph burns azure; active autoplay: the glyph turns.
	 */
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { Container, Sprite, Text, getContextApp } from 'pixi-svelte';
	import type { ButtonArtProps } from 'components-ui-pixi/src/uiSkin';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import { uiClock } from './uiClock.svelte';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';

	const props: ButtonArtProps = $props();
	const app = getContextApp();
	const still = prefersReducedMotion();

	const PLATE: Record<string, string> = {
		increase: 'ui_btn_1', decrease: 'ui_btn_1', menu: 'ui_btn_2', menuExit: 'ui_btn_2',
		turbo: 'ui_btn_3', autoSpin: 'ui_btn_3', soundOn: 'ui_btn_4', soundOff: 'ui_btn_4',
		info: 'ui_btn_4', settings: 'ui_btn_4', payTable: 'ui_btn_4',
	};
	const GLYPH: Record<string, string> = {
		increase: '+', decrease: '−', menu: '≡', menuExit: '×', turbo: '⚡', autoSpin: '⟳',
		soundOn: '♪', soundOff: '–', info: 'i', settings: '⚙', payTable: '¶',
	};
	const SEED: Record<string, number> = {
		menu: 0.05, autoSpin: 0.61, turbo: 0.27, decrease: 0.83, increase: 0.39,
		soundOn: 0.71, soundOff: 0.71, info: 0.17, settings: 0.49, payTable: 0.93, menuExit: 0.33,
	};

	const iconKey = $derived(`icon_${props.icon}`);
	const hasIcon = $derived(!!app.stateApp.loadedAssets?.[iconKey]);
	const s = $derived(props.size);
	// fit the glyph in a square box without squashing it (the minus is a wide bar)
	const iconTex = $derived(app.stateApp.loadedAssets?.[iconKey] as { width: number; height: number } | undefined);
	const ik = $derived(iconTex ? (s * 0.56) / Math.max(iconTex.width, iconTex.height) : 1);
	const iw = $derived(iconTex ? iconTex.width * ik : s * 0.56);
	const ih = $derived(iconTex ? iconTex.height * ik : s * 0.56);

	const scale = new Tween(1, { duration: 130, easing: cubicOut });
	$effect(() => {
		scale.target = props.pressed ? 0.97 : props.hovered && !props.disabled ? 1.02 : 1;
	});
	const hover = new Tween(0, { duration: 180, easing: cubicOut });
	$effect(() => {
		hover.target = props.hovered && !props.disabled ? 1 : 0;
	});

	// one soft ember glint every ~7 s per button, phase by seed
	const glint = $derived.by(() => {
		if (still || props.disabled) return 0;
		const p = (uiClock.t / 7 + (SEED[props.icon] ?? 0)) % 1;
		return p < 0.12 ? Math.sin((p / 0.12) * Math.PI) : 0;
	});
	const on = $derived(!!props.active && !props.disabled);
	const spinAngle = $derived(on && props.icon === 'autoSpin' && !still ? uiClock.t * 2.4 : 0);
	// turbo on must read at a glance (user 2026-12-25): a turning azure fire halo
	// behind the plate, the glyph throbs, and a lit TURBO tag hangs under the button
	const turboOn = $derived(on && props.icon === 'turbo');
	const tOn = new Tween(0, { duration: 220, easing: cubicOut });
	$effect(() => {
		tOn.target = turboOn ? 1 : 0;
	});
	const throb = $derived(turboOn && !still ? 1 + 0.07 * Math.sin(uiClock.t * 9) : 1);
	const tint = $derived(props.disabled ? 0x7c7c7c : 0xffffff);
	const glyphTint = $derived(props.disabled ? 0x8f8f8f : on ? 0x7fd6ff : 0xf2dcb0);
</script>

<Container y={props.pressed ? 2 : 0} scale={scale.current}>
	{#if tOn.current > 0.01}
		<Sprite anchor={0.5} key="fx_azure" width={s * 1.7} height={s * 1.7} blendMode="add" rotation={still ? 0 : uiClock.t * 1.6} alpha={tOn.current * (0.75 + 0.25 * Math.sin(uiClock.t * 7))} />
		<Sprite anchor={0.5} key="fx_azure" width={s * 1.45} height={s * 1.45} blendMode="add" rotation={still ? 0 : -uiClock.t * 2.3} alpha={tOn.current * 0.6} />
	{/if}
	<Sprite anchor={0.5} key={PLATE[props.icon] ?? 'ui_btn_1'} width={s} height={s} {tint} />
	<Sprite
		anchor={0.5}
		key={PLATE[props.icon] ?? 'ui_btn_1'}
		width={s}
		height={s}
		tint={on ? 0x3fb8ff : 0xff8a3a}
		blendMode="add"
		alpha={Math.min(0.5, glint * 0.22 + hover.current * 0.16 + (on ? 0.22 + 0.08 * Math.sin(uiClock.t * 3) : 0))}
	/>
	<Container rotation={spinAngle} scale={throb}>
		{#if hasIcon}
			<Sprite anchor={0.5} key={iconKey} width={iw} height={ih} tint={props.disabled ? 0x8f8f8f : 0xffffff} />
			<!-- the glyph's runes glow: warm at rest, azure when the toggle is on -->
			<Sprite anchor={0.5} key={iconKey} width={iw} height={ih} tint={on ? 0x3fb8ff : 0x9fdcff} blendMode="add" alpha={on ? 0.65 : 0.18 + hover.current * 0.25} />
		{:else}
			<Text
				anchor={0.5}
				text={GLYPH[props.icon] ?? '•'}
				style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: '700', fontSize: s * 0.44, fill: glyphTint, stroke: { color: 0x0b0806, width: 4 } }}
			/>
		{/if}
	</Container>
	{#if tOn.current > 0.01}
		<Text
			anchor={0.5}
			y={s * 0.66}
			alpha={tOn.current}
			text={i18nDerived.turbo()}
			style={{ fontFamily: 'Barlow Condensed, sans-serif', fontWeight: '700', fontSize: s * 0.24, letterSpacing: 2, fill: 0xbfeaff, stroke: { color: 0x06121e, width: 4 }, dropShadow: { color: 0x3fb8ff, blur: 8, distance: 0, alpha: 0.9 } }}
		/>
	{/if}
</Container>
