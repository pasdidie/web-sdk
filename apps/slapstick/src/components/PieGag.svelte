<script lang="ts" module>
	import type { Position } from '../game/types';

	export type EmitterEventPieGag = { type: 'pieGagPlay'; positions: Position[] };
</script>

<script lang="ts">
	/**
	 * Base game random feature (math v2 "pieGag"): Monsieur Pip throws a cream
	 * pie per splattered cell. Each pie leaves his hand on a ballistic arc
	 * (quadratic Bezier, spinning, growing as it flies "towards" the screen),
	 * hits the cell with a squash, the splat pops with an elastic overshoot,
	 * the cell turns into a Wild underneath, then the cream slides down and
	 * fades. Main-container coordinates (Pip and the board live there).
	 */
	import { pipHand } from '../game/stateBigWin.svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { stateBet } from 'state-shared';

	import { getContext } from '../game/context';
	import { shakeCamera } from '../game/camera.svelte';
	import { SYMBOL_SIZE } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { pipX: number; pipY: number; pipHeight: number };
	const props: Props = $props();
	const context = getContext();

	type Pie = {
		id: number;
		x: number;
		y: number;
		rotation: number;
		scale: number;
		splat: number; // 0 = flying, >0 = splat phase progress (0..1]
		splatScale: number;
		splatAlpha: number;
		splatDrop: number;
		cellX: number;
		cellY: number;
		cellScale: number;
	};
	let pies = $state<Pie[]>([]);
	let nextId = 0;

	// round 5b (A2): wind-up 150 ms, the arm snaps, the pie leaves the hand 80 ms into the snap
	const RELEASE_DELAY_MS = 230; // math v6: 1 spin in 9, the win must show well under 1 s after the reels stop // Pip's wind-up (PipPuppet 'throwPie')
	const STAGGER_MS = 110;
	const FLIGHT_MS = 260; // round 7 (T7)
	const SPLAT_MS = 460; // round 11 (C8): the pie-to-Wild beat is snappier (was 700)

	const easeOutElastic = (t: number) =>
		t === 0 || t === 1 ? t : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;

	// Board cell (padded row) -> main-container point.
	const cellPoint = (p: Position) => {
		const b = context.stateGameDerived.boardLayout();
		const bx = getSymbolX(p.reel);
		const by = (p.row - 0.5) * SYMBOL_SIZE; // reel at rest sits one cell up (padding row)
		return { x: b.x + (bx - b.pivot.x) * b.scale, y: b.y + (by - b.pivot.y) * b.scale, scale: b.scale };
	};

	const swapToWild = (p: Position) => {
		const reelSymbol = context.stateGame.board[p.reel]?.reelState.symbols[p.row];
		if (!reelSymbol) return;
		reelSymbol.rawSymbol = { name: 'W', wild: true };
		reelSymbol.symbolState = 'land';
	};

	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

	const throwOne = (p: Position) =>
		new Promise<void>((resolve) => {
			const turbo = stateBet.isTurbo ? 0.4 : 1;
			// spawned at the hand joint, on the frame the arm is thrown out
			const from = Number.isFinite(pipHand.x) ? { x: pipHand.x, y: pipHand.y } : { x: props.pipX + props.pipHeight * 0.12, y: props.pipY - props.pipHeight * 0.78 };
			const to = cellPoint(p);
			// round 5 (P3, judge: "flies with little arc"): a high lob, apex well above both ends
			const apex = { x: from.x + (to.x - from.x) * 0.42, y: Math.min(from.y, to.y) - 420 };
			const pie: Pie = $state({
				id: nextId++,
				...from,
				rotation: 0,
				scale: 0.45,
				splat: 0,
				splatScale: 0,
				splatAlpha: 1,
				splatDrop: 0,
				cellX: to.x,
				cellY: to.y,
				cellScale: to.scale,
			});
			pies.push(pie);
			const flight = FLIGHT_MS * turbo;
			const splatMs = SPLAT_MS * turbo;
			const start = performance.now();
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_pie_throw' });
			let hit = false;
			const tick = (now: number) => {
				const t = Math.min((now - start) / flight, 1);
				if (t < 1) {
					const u = 1 - t;
					pie.x = u * u * from.x + 2 * u * t * apex.x + t * t * to.x;
					pie.y = u * u * from.y + 2 * u * t * apex.y + t * t * to.y;
					pie.rotation = t * Math.PI * 2.2;
					pie.scale = (0.4 + t * t * 0.85) * to.scale;
					requestAnimationFrame(tick);
					return;
				}
				if (!hit) {
					hit = true;
					pie.x = to.x;
					pie.y = to.y;
					shakeCamera(7, 320);
					context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_pie_splat' });
					swapToWild(p);
					// math v6: the pie always wins: the win presentation starts on the
					// impact, the cream slides off while the line lights up
					resolve();
				}
				const s = Math.min((now - start - flight) / splatMs, 1);
				pie.splat = Math.max(s, 0.001);
				// starts at about the pie's own size so the hit reads as the pie
				// flattening into cream, not a sprite swap from nothing
				pie.splatScale = (0.7 + 0.3 * easeOutElastic(Math.min(s * 2.2, 1))) * 1.15 * to.scale;
				// hold, then the cream slides down the screen and fades
				pie.splatDrop = s < 0.45 ? 0 : ((s - 0.45) / 0.55) ** 2 * SYMBOL_SIZE * 0.55 * to.scale;
				pie.splatAlpha = s < 0.45 ? 1 : 1 - (s - 0.45) / 0.55;
				if (s < 1) {
					requestAnimationFrame(tick);
					return;
				}
				pies = pies.filter((x) => x.id !== pie.id);
			};
			requestAnimationFrame(tick);
		});

	context.eventEmitter.subscribeOnMount({
		pieGagPlay: async ({ positions, lead = 0 }: any) => {
			if (prefersReducedMotion()) {
				positions.forEach(swapToWild);
				await wait(300);
				return;
			}
			// round 6 (M4/N5): the wind-up already ran `lead` ms on the last reel's deceleration
			await wait(Math.max(0, RELEASE_DELAY_MS * (stateBet.isTurbo ? 0.5 : 1) - lead));
			performance.mark('sl:release');
			const turbo = stateBet.isTurbo ? 0.4 : 1;
			await Promise.all(
				positions.map(async (p, i) => {
					await wait(i * STAGGER_MS * (stateBet.isTurbo ? 0.7 : 1));
					if (i > 0) {
						context.eventEmitter.broadcast({ type: 'pipRethrow' } as any);
						await wait(110);
					}
					await throwOne(p);
				}),
			);
		},
	});
</script>

{#each pies as pie (pie.id)}
	{#if pie.splat === 0}
		<Sprite key="prop_pie" anchor={0.5} x={pie.x} y={pie.y} rotation={pie.rotation} width={SYMBOL_SIZE * pie.scale} height={SYMBOL_SIZE * pie.scale} />
	{:else}
		<Container x={pie.x} y={pie.y + pie.splatDrop} alpha={pie.splatAlpha}>
			<Sprite key="fx_splat" anchor={0.5} width={SYMBOL_SIZE * 1.25 * pie.splatScale} height={SYMBOL_SIZE * 1.25 * pie.splatScale} />
		</Container>
		<!-- round 3 (art director: the splat hid the WILD ribbon): the new Wild's
		     ribbon is drawn again above the cream, so WILD stays readable -->
		<Container x={pie.cellX} y={pie.cellY + SYMBOL_SIZE * 0.4 * pie.cellScale} scale={pie.cellScale}>
			<Sprite anchor={0.5} key="sym_ribbon" width={SYMBOL_SIZE * 1.1} height={SYMBOL_SIZE * 0.3} />
			<Text anchor={0.5} text={stateI18nDerived.translate('WILD')} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.15, fill: 0xeeeeee, letterSpacing: 2 }} />
		</Container>
	{/if}
{/each}
