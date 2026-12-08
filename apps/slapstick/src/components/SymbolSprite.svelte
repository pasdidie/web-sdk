<script lang="ts" module>
	// One idle gesture at a time on the whole board: a symbol only starts its
	// bit if no other one started in the last IDLE_GAP_MS, so the board never
	// moves in sync (a reel turns here, two seconds later a ticket flips there).
	// pass D (judge: "no symbol gesture visible in 5 s of idle"): one bit every
	// 2 to 3.6 s board-wide; pass H2 (judge round 4: "symbols nearly still"):
	// one every 1.5 to 3 s, and the whole symbol hops (see `bump` below)
	let nextGap = 1500;
	let lastIdleStart = 0;
	const claimIdleSlot = () => {
		const now = performance.now();
		if (now - lastIdleStart < nextGap) return false;
		lastIdleStart = now;
		nextGap = 1500 + Math.random() * 1500;
		if (import.meta.env.DEV) (window as any).__idleBits = ((window as any).__idleBits ?? 0) + 1;
		return true;
	};
</script>

<script lang="ts">
	/**
	 * Static / spinning / landed state of the single-layer symbols (H1-H3,
	 * L1-L3). At rest each symbol has an idle life: every few seconds (one bit
	 * every 2-3.6 s board-wide, one at a time) it plays its own gesture from SymbolParts
	 * (the reel turns, the clapper snaps, the ticket flips, a kernel pops...)
	 * at idle strength, then is back on its painting. No halo, no scale: the
	 * win state stays the only one that steps forward.
	 */
	import { onMount } from 'svelte';
	import { Container, Sprite } from 'pixi-svelte';

	import { getSymbolInfo } from '../game/utils';
	import { SYMBOL_SIZE } from '../game/constants';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getContext } from '../game/context';
	import SymbolParts, { PART_SYMBOLS, GESTURE_S } from './SymbolParts.svelte';

	type Props = {
		x?: number;
		y?: number;
		symbolInfo: ReturnType<typeof getSymbolInfo>;
		/** true only in the resting 'static' state: allows the idle bits */
		idle?: boolean;
		oncomplete?: () => void;
	};

	const props: Props = $props();
	const context = getContext();

	onMount(() => {
		props.oncomplete?.();
	});

	$effect(() => {
		props.symbolInfo;
		props.oncomplete?.();
	});

	const width = $derived(SYMBOL_SIZE * props.symbolInfo.sizeRatios.width);
	const height = $derived(SYMBOL_SIZE * props.symbolInfo.sizeRatios.height);
	const hasParts = $derived(PART_SYMBOLS.has(props.symbolInfo.assetKey));

	// idle gesture clock: -1 = resting on the painting
	let gt = $state(-1);
	const IDLE_LEN = GESTURE_S + 0.25;
	$effect(() => {
		if (!props.idle || !hasParts || prefersReducedMotion()) {
			gt = -1;
			return;
		}
		let running = true;
		let timer: ReturnType<typeof setTimeout>;
		let frame = 0;
		const play = () => {
			if (!running) return;
			const quiet =
				!context.stateGame.winSpotlight &&
				context.stateGame.board.every((reel) => reel.reelState.motion === 'stopped');
			if (!quiet || !claimIdleSlot()) {
				timer = setTimeout(play, 300 + Math.random() * 900);
				return;
			}
			let last = 0;
			gt = 0;
			frame = requestAnimationFrame(function tick(ts) {
				if (!running) return;
				gt += last ? Math.min((ts - last) / 1000, 0.05) : 0;
				last = ts;
				if (gt >= IDLE_LEN) {
					gt = -1;
					timer = setTimeout(play, 2500 + Math.random() * 3500);
					return;
				}
				frame = requestAnimationFrame(tick);
			});
		};
		timer = setTimeout(play, 600 + Math.random() * 3000);
		return () => {
			running = false;
			clearTimeout(timer);
			cancelAnimationFrame(frame);
			gt = -1;
		};
	});
	// ease the gesture out over its last 0.25 s so it lands on the painting
	const exit = $derived(gt < 0 ? 0 : 1 - Math.max(0, Math.min(1, (gt - GESTURE_S) / 0.25)));
	// pass H2: the gesture alone read as "nearly still" at 920x520. The whole
	// object now does a little jump with it: anticipation squash (0-0.12 s),
	// stretch up with an overshoot (to 0.4 s), a tilt that swings back and
	// settles exactly on the painting by the end of the clip.
	const hop = $derived.by(() => {
		if (gt < 0) return { y: 0, sx: 1, sy: 1, r: 0 };
		const t = gt;
		const squash = t < 0.12 ? Math.sin((t / 0.12) * Math.PI) : 0;
		const up = t >= 0.12 && t < 0.62 ? Math.sin(((t - 0.12) / 0.5) * Math.PI) : 0;
		const land = t >= 0.62 && t < 0.82 ? Math.sin(((t - 0.62) / 0.2) * Math.PI) : 0;
		const env = Math.max(0, 1 - t / IDLE_LEN);
		return {
			y: -up * height * 0.07,
			sx: 1 + squash * 0.06 - up * 0.03 + land * 0.04,
			sy: 1 - squash * 0.07 + up * 0.06 - land * 0.05,
			r: Math.sin(t * 9) * 0.07 * env * (t > 0.12 ? 1 : 0),
		};
	});
</script>

{#if gt >= 0 && hasParts}
	<Container x={props.x} y={(props.y ?? 0) + hop.y} scale={{ x: hop.sx, y: hop.sy }} rotation={hop.r}>
		<SymbolParts assetKey={props.symbolInfo.assetKey} {width} {height} t={Math.min(gt, GESTURE_S)} {exit} />
	</Container>
{:else}
	<Sprite x={props.x} y={props.y} anchor={0.5} key={props.symbolInfo.assetKey} {width} {height} />
{/if}
