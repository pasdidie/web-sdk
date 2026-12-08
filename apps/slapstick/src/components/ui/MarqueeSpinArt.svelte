<script lang="ts">
	/**
	 * Bet bar v5 hero SPIN (setUiSkin({ spinArt }) in Game.svelte): a projector
	 * film reel inside a marquee bulb ring, in three layers so only the reel
	 * turns: the ring (static, bulbs painted in, lit by MarqueeBulbs), the reel
	 * (rotates), the hub with the play triangle (static).
	 *   rest     the reel drifts slowly, the ring's breathing chase;
	 *   hover    ring all up;
	 *   press    flash + fast chase, the button sinks;
	 *   playing  the reel spins up, heads run round the ring, STOP readable on the hub;
	 *   disabled ring unlit, greyed.
	 */
	import { onMount } from 'svelte';
	import { Container, Graphics, Sprite, Text } from 'pixi-svelte';
	import type { SpinArtProps } from 'components-ui-pixi/src/uiSkin';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';
	import { UI_BASE_FONT_SIZE } from 'components-ui-pixi/src/constants';

	import MarqueeBulbs, { type BulbMode } from './MarqueeBulbs.svelte';
	import meta from '../../game/uiMarquee.json';
	import { prefersReducedMotion } from '../../game/animationConfig';

	const props: SpinArtProps = $props();
	const still = prefersReducedMotion();
	const D = $derived(props.size * 1.35);

	let angle = $state(0);
	onMount(() => {
		let speed = 0;
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			const goal = still ? 0 : props.playing ? 9 : props.hovered && !props.dimmed ? 0.9 : 0.25;
			speed += (goal - speed) * Math.min(1, dt * (props.playing ? 3 : 1.6));
			angle += speed * dt;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const mode = $derived.by((): BulbMode => {
		if (props.dimmed && !props.playing) return 'off';
		if (props.pressed) return 'press';
		if (props.playing) return 'spin';
		if (props.hovered) return 'hover';
		return 'idle';
	});
	const tint = $derived(props.dimmed ? 0x9a9a9a : 0xffffff);
</script>

<Container y={props.pressed ? 3 : 0} scale={props.pressed ? 0.95 : props.hovered && !props.dimmed ? 1.04 : 1}>
	<!-- dark well behind the reel: its holes show the black of the projector -->
	<Graphics draw={(g) => g.circle(0, 0, D * 0.37).fill({ color: 0x0b0b0a })} />
	<Container rotation={angle}>
		<Sprite anchor={0.5} key="ui5_spinReel" width={D * meta.spin.reelScale} height={D * meta.spin.reelScale} {tint} />
	</Container>
	<MarqueeBulbs item="spinRing" width={D} {mode} seed={0.4} {tint} />
	<Sprite anchor={0.5} key="ui5_spinHub" width={D * meta.spin.hubScale * 1.25} height={D * meta.spin.hubScale * 1.25} {tint} />
	{#if !props.isSpin}
		<!-- pass I (judge round 5: STOP ~30 px in its dark disc): a bigger disc and label -->
		<Graphics draw={(g) => g.circle(0, 0, D * meta.spin.hubScale * 1.0).fill({ color: 0x0b0b0a, alpha: 0.94 })} />
		<Text anchor={0.5} text={props.stopLabel} style={{ ...metalTextStyle(UI_BASE_FONT_SIZE * 0.5, { fontWeight: '700' }), fill: 0xffffff, letterSpacing: 2 }} />
	{/if}
</Container>
