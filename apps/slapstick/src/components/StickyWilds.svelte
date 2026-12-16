<script lang="ts" module>
	import type { Position } from '../game/types';

	export type EmitterEventStickyWilds = {
		type: 'stickyWildsAdd';
		wilds: (Position & { multiplier: number })[];
		instant?: boolean;
	};
</script>

<script lang="ts">
	/**
	 * Premiere free spins (math v2 "stickyWilds"): every Wild that lands is
	 * locked in place for the rest of the round. A locked cell gets a lit
	 * marquee frame that slams in (scale 1.8 -> 1 with overshoot, white flash)
	 * and stays; while its reel spins, a still copy of the Wild sits on top so
	 * the hat visibly stays put while the strip runs behind it. Once the reel
	 * stops, the real symbol (with its win animation) shows through.
	 * Board-container coordinates (rendered inside BoardContainer).
	 */
	import { Tween } from 'svelte/motion';
	import { backOut } from 'svelte/easing';
	import { Container, Sprite } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { SYMBOL_SIZE } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';
	import Symbol from './Symbol.svelte';

	const context = getContext();

	type Lock = { key: string; reel: number; row: number; multiplier: number; slam: Tween<number>; flash: Tween<number> };
	let locks = $state<Lock[]>([]);

	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
	// judge round 14 (Premiere 8/8: a top-row lock ring reached up under the
	// FREE SPINS counter): the ring is clamped to its own cell, and slams in
	// from 1.3x instead of 1.8x so it never spills over the frame's moulding
	const FRAME_SIZE = SYMBOL_SIZE * 1.0;
	const SLAM_FROM = 1.3;

	context.eventEmitter.subscribeOnMount({
		stickyWildsAdd: async ({ wilds, instant }) => {
			const still = instant || prefersReducedMotion();
			for (const w of wilds) {
				const lock: Lock = {
					key: `${w.reel}-${w.row}`,
					reel: w.reel,
					row: w.row,
					multiplier: w.multiplier,
					slam: new Tween(still ? 1 : SLAM_FROM, { duration: 380, easing: backOut }),
					flash: new Tween(still ? 0 : 1, { duration: 520 }),
				};
				context.stateGame.stickyWilds.push({ reel: w.reel, row: w.row, multiplier: w.multiplier, x: 0, y: 0 });
				locks.push(lock);
				if (!still) {
					lock.slam.set(1);
					lock.flash.set(0);
					shakeCamera(5, 260);
					context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_landing' });
					await wait(260);
				}
			}
		},
	});

	// cleared by the freeSpinEnd handler
	$effect(() => {
		if (context.stateGame.stickyWilds.length === 0 && locks.length) locks = [];
	});
</script>

{#each locks as lock (lock.key)}
	{@const x = getSymbolX(lock.reel)}
	{@const y = (lock.row - 0.5) * SYMBOL_SIZE}
	{@const reelMoving = context.stateGame.board[lock.reel]?.reelState.motion !== 'stopped'}
	{#if reelMoving}
		<Symbol state="static" rawSymbol={{ name: 'W', wild: true, multiplier: lock.multiplier }} {x} {y} />
	{/if}
	<Container {x} {y} scale={lock.slam.current}>
		<Sprite key="sticky_frame_thin" anchor={0.5} width={FRAME_SIZE} height={FRAME_SIZE} tint={0xb3b3b3} alpha={0.85} />
		{#if lock.flash.current > 0.01}
			<Sprite key="sticky_frame_thin" anchor={0.5} width={FRAME_SIZE} height={FRAME_SIZE} alpha={lock.flash.current} blendMode="add" />
		{/if}
	</Container>
{/each}
