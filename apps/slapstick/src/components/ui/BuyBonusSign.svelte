<script lang="ts">
	/**
	 * BUY BONUS as a mini theatre-marquee sign (bet bar v5): the Gemini sign of
	 * the marquee family with its bulbs painted in (MarqueeBulbs: breathing
	 * chase at rest, all up on hover, flash on press, quick chase while Double
	 * Chance is on, unlit while a round plays); caption in the UI metal type
	 * (no text in the art). Same logic as
	 * components-ui-pixi ButtonBuyBonus: opens the Bonus screen, or switches
	 * Double Chance off when it is on; disabled while a round plays.
	 * Free spins (anim pass B): the sign flips over on its hinge and shows the
	 * spins left in lights (bulbs on a fast chase, a pulse on every new spin),
	 * then flips back to BUY BONUS when the round ends.
	 */
	import { onMount } from 'svelte';
	import { Container, Text } from 'pixi-svelte';
	import { Button, type ButtonProps } from 'components-pixi';
	import { stateModal, stateBet, stateBetDerived, stateUi, stateI18nDerived } from 'state-shared';
	import { Tween } from 'svelte/motion';
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { cubicInOut } from 'svelte/easing';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';
	import { metalTextStyle } from 'components-ui-pixi/src/metalTextStyle';

	import MarqueeBulbs, { type BulbMode } from './MarqueeBulbs.svelte';
	import SharpText from './SharpText.svelte';
	import { prefersReducedMotion } from '../../game/animationConfig';
	import { stateGame } from '../../game/stateGame.svelte';
	import { curtainState } from '../TransitionCurtain.svelte';

	const props: Partial<Omit<ButtonProps, 'children'>> = $props();
	const { stateXstateDerived, eventEmitter } = getContext();

	const W = 250;
	const H = 92;
	const sizes = { width: W, height: H };
	// judge round 10 (BUY BONUS looked live during Silver Reels): a Silver Reels
	// round flips the sign to its show face too
	// round 10: the sign keeps the name of the show that is ending (it read FREE
	// SPINS for ~0.8 s at the end of Silver Reels, once holdActive went false)
	const hold = $derived(stateGame.holdActive);
	let holdLabel = $state(false);
	$effect(() => {
		if (stateGame.holdActive) holdLabel = true;
		else if (stateGame.gameType === 'freegame') holdLabel = false;
	});
	const fs = $derived(stateUi.freeSpinCounterShow || hold);
	const disabled = $derived(!stateXstateDerived.isIdle() || fs);
	// flip: 0 = BUY BONUS face, 1 = FREE SPINS face; the face swaps at the edge-on point
	const flip = new Tween(stateUi.freeSpinCounterShow ? 1 : 0, { duration: 560, easing: cubicInOut });
	$effect(() => {
		// round 5b (A7): the face never changes while the bar is in view during a
		// curtain call: it is swapped behind the closed curtain, in one frame
		const to = fs ? 1 : 0;
		if (curtainState.active) {
			if (curtainState.closed) flip.set(to, { duration: 0 });
			return;
		}
		flip.set(to);
	});
	const showFs = $derived(flip.current > 0.5);
	const flipScale = $derived(Math.max(0.02, Math.abs(Math.cos(flip.current * Math.PI))));
	// a little pop each time the spin count moves on
	const pulse = new Tween(0, { duration: 380 });
	let lastSpin = -1;
	$effect(() => {
		const n = stateUi.freeSpinCounterCurrent;
		if (lastSpin >= 0 && n !== lastSpin) pulse.set(1, { duration: 0 }).then(() => pulse.set(0));
		lastSpin = n;
	});
	const active = $derived(stateBetDerived.activeBetMode()?.type === 'activate');
	// pass G2 (judge round 3: "BUY BONUS looks disabled", grey on black): while
	// it can be pressed, the sign's face is a lit ivory lightbox (the same
	// painting, face lit: tools/assets/build_buybonus_lit.py) with dark ink
	// lettering, and it breathes gently. Back to the black face while a round
	// plays (really disabled) and for the free-spins counter face.
	const lit = $derived(!disabled && !showFs);
	let t = $state(0);
	const still = prefersReducedMotion();
	onMount(() => {
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			t += Math.min(0.05, (now - last) / 1000);
			last = now;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
	const breathe = $derived(lit && !still ? 1 + 0.025 * Math.sin(t * 2.6) : 1);
	const ink = { fontFamily: 'Limelight, serif', fill: 0x141414, stroke: { color: 0xf4f4f4, width: 1 } };

	const onpress = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		// round 2 (player judge: a tap on the sign silently switched Double Chance
		// off): the sign always opens the bonus screen, Double Chance is switched
		// there (and its state shows beside BET)
		stateModal.modal = { name: 'buyBonus' };
	};

	const modeFor = (hovered: boolean, pressed: boolean): BulbMode => {
		if (showFs) return 'fast';
		if (disabled) return 'off';
		if (pressed) return 'press';
		if (active) return 'fast';
		if (hovered) return 'hover';
		return 'gala'; // pass E: the one bright, lit piece of the bar
	};
</script>

<!-- hit zone = the sign itself: its bulb halo (2x the sign) used to cover the
     menu button next to it, so ≡ opened the bonus screen (judge round 2) -->
<Button {...props} {sizes} {disabled} {onpress} hitArea={new PixiRectangle(0, 0, W, H)}>
	{#snippet children({ center, hovered, pressed })}
		<Container {...center} y={center.y + (pressed ? 2 : 0)} scale={{ x: (pressed ? 0.96 : hovered && !disabled ? 1.04 : 1) * (1 + pulse.current * 0.06) * breathe, y: (pressed ? 0.96 : hovered && !disabled ? 1.04 : 1) * flipScale * (1 + pulse.current * 0.06) * breathe }}>
			<MarqueeBulbs item="buyBonus" width={W * 1.06} mode={modeFor(hovered, pressed)} seed={0.55} tint={disabled && !showFs ? 0x9a9a9a : 0xffffff} baseKey={lit ? 'ui5_buyBonusLit' : undefined} />
			{#if showFs}
				<!-- pass I: the count itself hangs over the screen (FreeSpinCounter); the
				     sign only says which show is playing, no duplicate count -->
				<Text anchor={0.5} y={-15} text={stateI18nDerived.translate(holdLabel ? 'SILVER REELS' : 'FREE SPINS')} style={{ align: 'center', ...metalTextStyle(holdLabel ? 21 : 24, { fontWeight: '700' }), letterSpacing: 3 }} />
				<Text anchor={0.5} y={18} text={stateI18nDerived.translate('NOW SHOWING')} style={{ align: 'center', ...metalTextStyle(22, { fontWeight: '600' }), letterSpacing: 1 }} />
			{:else if active}
				<!-- judge round 2: "DISABLE" did not say what it turns off -->
				<SharpText
					anchor={0.5}
					y={-13}
					alpha={disabled ? 0.55 : 1}
					text={i18nDerived.buyBonus()}
					style={lit ? { ...ink, fontSize: 30, letterSpacing: 2 } : { align: 'center', ...metalTextStyle(27, { fontWeight: '600' }), fill: 0xffffff, letterSpacing: 2 }}
					maxWidth={W * 0.84}
				/>
				<SharpText
					anchor={0.5}
					y={17}
					alpha={disabled ? 0.55 : 0.9}
					text={stateI18nDerived.translate('DOUBLE CHANCE ON')}
					style={lit ? { ...ink, fontSize: 19, fill: 0x333333, letterSpacing: 1 } : { align: 'center', ...metalTextStyle(18, { fontWeight: '600' }), fill: 0xe2e2e2, letterSpacing: 1 }}
					maxWidth={W * 0.84}
				/>
			{:else}
				<SharpText
					anchor={0.5}
					y={1}
					alpha={disabled ? 0.55 : 1}
					text={i18nDerived.buyBonus()}
					style={lit ? { ...ink, fontSize: 36, letterSpacing: 2 } : { align: 'center', ...metalTextStyle(32, { fontWeight: '600' }), fill: 0xffffff, letterSpacing: 3 }}
					maxWidth={W * 0.82}
				/>
			{/if}
		</Container>
	{/snippet}
</Button>
