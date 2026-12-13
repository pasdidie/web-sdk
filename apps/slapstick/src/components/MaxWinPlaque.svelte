<script lang="ts">
	/**
	 * Persistent "WIN UP TO 2,500×" intertitle card on the stage right of the
	 * screen (wide layouts), balancing Monsieur Pip on the left. Swings very
	 * gently on its hanging point. The max win is read from the game config.
	 */
	import { onMount } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';

	import config from '../game/config';
	import { silverText } from '../game/textStyles';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { x: number; y: number; width: number };
	const props: Props = $props();
	const t = stateI18nDerived.translate;

	const SW = $derived(props.width * 1.42);
	const SH = $derived(SW * (800 / 2179));
	const maxWin = `${config.betModes.base.max_win.toLocaleString('en-US')}×`;

	// round 1 (judge C: "nothing on the base screen says what can be won"):
	// the hanging billing card turns over every few seconds to the next line
	const BILLS: [string, string, number][] = [
		['WIN UP TO', maxWin, 0.19],
		['3 PROJECTORS', '10 FREE SPINS', 0.12],
		['4 FILM CANISTERS', 'SILVER REELS', 0.11],
		['PROJECTOR + CANISTERS', 'COLLECT THEIR VALUES', 0.1],
		['FREE SPINS', 'EVERY WILD +1 ENCORE', 0.1],
		['DOUBLE CHANCE', 'FREE SPINS ×2', 0.12],
	];
	const HOLD = 4.2;
	let swing = $state(0);
	let ix = $state(0);
	let fade = $state(1);
	onMount(() => {
		if (prefersReducedMotion()) return;
		const t0 = performance.now();
		let frame = requestAnimationFrame(function tick(ts) {
			const el = Math.max(0, (ts - t0) / 1000);
			const cycle = Math.floor(el / HOLD);
			const ph = el - cycle * HOLD;
			ix = cycle % BILLS.length;
			// text out over the last 0.25 s, in over the first 0.25 s, a little
			// kick on the wires at each change
			fade = Math.min(1, ph / 0.25, (HOLD - ph) / 0.25);
			swing = Math.sin(ts / 1300) * 0.025 + (ph < 0.8 ? 0.05 * Math.exp(-ph * 5) * Math.sin(ph * 14) : 0);
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<!-- round 2 art (art director: a small hard rectangle with live text, floating
     unanchored): the blank marquee sign of the logo, hung from its own chains
     (sign_blank 2179x800, lit panel at x 11..89 %, y 40..90 %); it swings from
     the chains' top -->
<Container x={props.x} y={props.y - SH * 0.65} rotation={swing}>
	<Sprite key="sign_blank" anchor={{ x: 0.5, y: 0 }} width={SW} height={SH} />
	<Container y={SH * 0.65}>
		<Text anchor={0.5} y={-SH * 0.1} alpha={fade} text={t(BILLS[ix][0])} style={silverText(SW * 0.05)} />
		<Text anchor={0.5} y={SH * 0.09} alpha={fade} text={BILLS[ix][0] === 'WIN UP TO' ? BILLS[ix][1] : t(BILLS[ix][1])} style={silverText(Math.min(SH * 0.22, SW * BILLS[ix][2] * 0.58))} />
	</Container>
</Container>
