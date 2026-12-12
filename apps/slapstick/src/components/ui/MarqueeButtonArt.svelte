<script lang="ts">
	/**
	 * Bet bar v5 round button (setUiSkin({ buttonArt }) in Game.svelte): a little
	 * theatre-marquee piece, black lacquer in an engraved silver bezel with its
	 * bulbs painted in (MarqueeBulbs). The bulbs carry the state: a slow
	 * breathing chase at rest (out of step from one button to the next), all up
	 * on hover, a flash and a fast chase on press, unlit when disabled, a quick
	 * chase while turbo is on, heads running round while autoplay runs.
	 */
	import { Container, Sprite } from 'pixi-svelte';
	import type { ButtonArtProps } from 'components-ui-pixi/src/uiSkin';

	import MarqueeBulbs, { type BulbMode } from './MarqueeBulbs.svelte';

	const props: ButtonArtProps = $props();

	// pay table / close have no painted twin: blank lacquer + their own icon
	const OWN: Record<string, string> = {
		menu: 'menu',
		autoSpin: 'autoSpin',
		turbo: 'turbo',
		decrease: 'decrease',
		increase: 'increase',
		soundOn: 'soundOn',
		soundOff: 'soundOff',
		info: 'info',
		settings: 'settings',
	};
	const SEED: Record<string, number> = {
		menu: 0.05, autoSpin: 0.61, turbo: 0.27, decrease: 0.83, increase: 0.39,
		soundOn: 0.71, soundOff: 0.71, info: 0.17, settings: 0.49, payTable: 0.93, menuExit: 0.33,
	};
	const item = $derived(OWN[props.icon] ?? 'blank');

	const mode = $derived.by((): BulbMode => {
		if (props.disabled) return 'off';
		if (props.pressed) return 'press';
		if (props.active && props.icon === 'turbo') return 'fast';
		if (props.active && props.icon === 'autoSpin') return 'spin';
		if (props.hovered || props.active) return 'hover';
		return 'idle';
	});
	const s = $derived(props.size);
	// 2026-12-12 (user: turbo on did not show enough): the lit turbo piece stands a size up
	const turboOn = $derived(!!props.active && props.icon === 'turbo' && !props.disabled);
</script>

<Container
	y={props.pressed ? 3 : 0}
	scale={props.pressed ? 0.93 : (props.hovered && !props.disabled ? 1.05 : 1) * (turboOn ? 1.1 : 1)}
>
	<MarqueeBulbs {item} width={s * 0.98} {mode} seed={SEED[props.icon] ?? 0} tint={props.disabled ? 0x9a9a9a : 0xffffff} />
	{#if item === 'blank'}
		<Sprite
			anchor={0.5}
			key={`icon_${props.icon}`}
			width={s * 0.4}
			height={s * 0.4}
			alpha={props.disabled ? 0.5 : 1}
		/>
	{/if}
</Container>
