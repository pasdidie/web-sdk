<script lang="ts">
	/**
	 * Azure Anvil SPIN (setUiSkin({ spinArt })): the anvil-face medallion of the
	 * UI kit (Gemini ui_kit_sheet), split by tools in two layers so only the rune
	 * ring turns (ui_spin_ring) around the static disc and its ember gem
	 * (ui_spin_disc).
	 *   rest     the ring drifts, its runes breathe azure (additive copy of the ring art);
	 *   hover    the runes come up, the medallion rises a touch;
	 *   press    it sinks (0.96, 120 ms) and the painted impact flash strikes the anvil face;
	 *   playing  the ring spins up hard and blazes, STOP on the face when stopping is allowed;
	 *   dimmed   greyed, runes out.
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { Container, Sprite, Text, getContextApp } from 'pixi-svelte';
	import type { SpinArtProps } from 'components-ui-pixi/src/uiSkin';
	import { UI_BASE_FONT_SIZE } from 'components-ui-pixi/src/constants';

	import { prefersReducedMotion } from '../../game/animationConfig';
	import { uiClock } from './uiClock.svelte';

	const props: SpinArtProps = $props();
	const app = getContextApp();
	const has = (key: string) => !!app.stateApp.loadedAssets?.[key];
	const still = prefersReducedMotion();
	const D = $derived(props.size * 1.3);

	let angle = $state(0);
	let blaze = $state(0);
	onMount(() => {
		let speed = 0;
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			const goal = still ? 0 : props.playing ? 7.5 : props.hovered && !props.dimmed ? 0.7 : 0.18;
			speed += (goal - speed) * Math.min(1, dt * (props.playing ? 2.6 : 1.4));
			angle += speed * dt;
			const b = props.dimmed && !props.playing ? 0 : props.playing ? 1 : props.hovered ? 0.6 : 0;
			blaze += (b - blaze) * Math.min(1, dt * 5);
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const scale = new Tween(1, { duration: 130, easing: cubicOut });
	$effect(() => {
		scale.target = props.pressed ? 0.96 : props.hovered && !props.dimmed ? 1.03 : 1;
	});

	// impact flash on each press
	const flash = new Tween(0, { duration: 0 });
	let wasPressed = false;
	$effect(() => {
		if (props.pressed && !wasPressed && !still) {
			flash.set(1, { duration: 0 });
			flash.set(0, { duration: 380, easing: cubicOut });
		}
		wasPressed = props.pressed;
	});

	const breathe = $derived(still ? 0.15 : 0.12 + 0.1 * (0.5 + 0.5 * Math.sin(uiClock.t * 1.7)));
	const runeGlow = $derived(props.dimmed && !props.playing ? 0 : Math.min(0.85, breathe + blaze * 0.6));
	const tint = $derived(props.dimmed ? 0x8a8a8a : 0xffffff);
</script>

<Container y={props.pressed ? 2 : 0} scale={scale.current}>
	<Container rotation={angle}>
		<Sprite anchor={0.5} key="ui_spin_ring" width={D} height={D} {tint} />
		<Sprite anchor={0.5} key="ui_spin_ring" width={D} height={D} tint={0x58c8ff} blendMode="add" alpha={runeGlow} />
	</Container>
	<Sprite anchor={0.5} key="ui_spin_disc" width={D} height={D} {tint} />
	{#if flash.current > 0.01 && has('fx_impact')}
		<Sprite
			anchor={0.5}
			key="fx_impact"
			width={D * (0.55 + 0.5 * (1 - flash.current))}
			height={D * (0.55 + 0.5 * (1 - flash.current))}
			blendMode="add"
			alpha={flash.current}
		/>
	{/if}
	{#if props.isSpin && has('icon_autoSpin')}
		<!-- the spin glyph: the engraved twin arrows, turning with the ring's energy -->
		<Container rotation={-angle * 0.35}>
			<Sprite anchor={0.5} key="icon_autoSpin" width={D * 0.42} height={D * 0.42} {tint} />
			<Sprite anchor={0.5} key="icon_autoSpin" width={D * 0.42} height={D * 0.42} tint={0x7fd6ff} blendMode="add" alpha={runeGlow * 0.8} />
		</Container>
	{/if}
	{#if !props.isSpin}
		<Text
			anchor={0.5}
			text={props.stopLabel}
			style={{
				fontFamily: 'Barlow Condensed, sans-serif',
				fontWeight: '700',
				fontSize: UI_BASE_FONT_SIZE * 0.62,
				fill: 0xffffff,
				letterSpacing: 2,
				stroke: { color: 0x0b0806, width: 5 },
			}}
		/>
	{/if}
</Container>
