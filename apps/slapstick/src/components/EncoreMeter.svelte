<script lang="ts" module>
	export type EmitterEventEncore = {
		type: 'encoreAdd';
		// padded board positions of the Wilds that feed the meter this spin
		wilds: { reel: number; row: number }[];
		value: number;
	};
</script>

<script lang="ts">
	/**
	 * math v4, Matinee free spins: the ENCORE multiplier. Every Wild that
	 * lands adds +1; it applies to every win for the rest of the feature and
	 * starts again at x1 next feature (nothing carries over between bets).
	 * A painted ticket (the bar's ui5_ticket window, like the FREE SPINS
	 * counter) hangs on the frame's top moulding beside the spin count; each
	 * landing top hat throws a small copy of itself into it, and the figure
	 * punches up when it arrives.
	 * stateGame.encore drives it (0 = hidden: base game, Premiere, Silver Reels).
	 */
	import { onMount } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { stateI18nDerived, stateUi, stateBet } from 'state-shared';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { FRAME_GEOM, stateGame } from '../game/stateGame.svelte';
	import { getSymbolX } from '../game/utils';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import { shakeCamera } from '../game/camera.svelte';
	import { getHaloTexture } from '../game/lightTextures';
	import { BaseSprite } from 'pixi-svelte';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';

	const halo = getHaloTexture();

	const context = getContext();
	const still = prefersReducedMotion();
	const t_ = stateI18nDerived.translate;

	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	// same ticket window as the FREE SPINS counter (691x237), a little smaller
	const FS_TW = $derived(SYMBOL_SIZE * (portrait ? 2.7 : 3.4));
	const TW = $derived(SYMBOL_SIZE * (portrait ? 2.5 : 2.8)); // round 4: bigger (was 1.9 / 2.3)
	const TH = $derived(TW * (457 / 1095)); // plaque_medium (round 2 plaque family)

	const board = $derived(context.stateGameDerived.boardLayout());
	const frameTop = $derived(board.y - FRAME_GEOM.visibleH * 0.5 * board.scale);
	const frameBottom = $derived(board.y + FRAME_GEOM.visibleH * 0.5 * board.scale);
	// never above the visible canvas top (the wide house puts the frame near the top)
	const visTop = $derived(context.stateLayoutDerived.mainLayout().height / 2 - context.stateLayoutDerived.canvasSizes().height / 2 / context.stateLayoutDerived.mainLayout().scale);
	// landscape: on the top moulding, right of the FREE SPINS ticket.
	// portrait: Pip stands right of the FREE SPINS ticket, so ENCORE hangs
	// under that ticket, on the stage floor
	// round 4: in the wide house both plaques stand in the wings, stage right of
	// the frame (FreeSpinCounter), ENCORE under FREE SPINS
	const main = $derived(context.stateLayoutDerived.mainLayout());
	const frameRight = $derived(board.x + FRAME_GEOM.visibleW * 0.5 * board.scale);
	const visRight = $derived(main.width / 2 + context.stateLayoutDerived.canvasSizes().width / 2 / main.scale);
	const side = $derived(!portrait && !roomAbove);
	const sideScale = $derived(side ? Math.min(1, ((visRight - frameRight) * 0.8) / FS_TW) : 1);
	const x = $derived(portrait ? (main.width / 2 - context.stateLayoutDerived.canvasSizes().width / 2 / main.scale) + 16 / main.scale + FS_TW + TW * 0.5 : side ? frameRight + (visRight - frameRight) * 0.48 : board.x + FS_TW * 0.5 + TW * 0.56);
	const FS_TH = $derived(FS_TW * (416 / 1217));
	// same row as the FREE SPINS plaque: above the frame, or on the stage under it
	const roomAbove = $derived(frameTop - visTop >= FS_TH * 0.95);
	const y = $derived(portrait ? frameBottom + SYMBOL_SIZE * 0.98 * board.scale + FS_TH * 0.5 : roomAbove ? frameTop - FS_TH * 0.4 : board.y + TH * sideScale * 0.72);

	// board cell centre -> main coordinates
	const cellMain = (reel: number, row: number) => ({
		x: board.x + (getSymbolX(reel) - board.pivot.x) * board.scale,
		y: board.y + ((row - 0.5) * SYMBOL_SIZE - board.pivot.y) * board.scale,
	});

	let t = $state(0);
	let shownAt = $state(-1);
	let punchAt = $state(-1);
	let shownValue = $state(1);
	type Fly = { id: number; x0: number; y0: number; t0: number; dur: number };
	let flies = $state<Fly[]>([]);
	let nextId = 0;

	let acc = 0;
	let skip = 0;
	onMount(() => {
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			// round 3 (perf): no clock while the meter is off screen (base game)
			// round 4 (perf): at rest the reactive clock steps every 3rd frame
			if (stateGame.encore > 0 || flies.length || t - shownAt < 1.5) {
				acc += last ? Math.min((ts - last) / 1000, 0.05) : 0;
				const busy = flies.length > 0 || t - shownAt < 1.5 || (punchAt >= 0 && t - punchAt < 1) || (stepAt >= 0 && t - stepAt < 1);
				if (busy || ++skip >= 3) {
					t += acc;
					acc = 0;
					skip = 0;
				}
			}
			last = ts;
			if (flies.length && flies.every((f) => t > f.t0 + f.dur)) flies = [];
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const shown = $derived(stateGame.encore > 0);
	let wasShown = false;
	$effect(() => {
		const on = shown;
		if (on && !wasShown) {
			shownAt = t;
			shownValue = stateGame.encore;
		}
		if (!on) shownValue = 1;
		wasShown = on;
	});

	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

	context.eventEmitter.subscribeOnMount({
		encoreAdd: async ({ wilds, value }) => {
			if (still || !wilds.length) {
				shownValue = value;
				punchAt = t;
				return;
			}
			// round 5b (A5): one readable step per hat (x1 > x2 > x3 in 130 ms read as a glitch)
			const STAGGER = stateBet.isTurbo ? 0.14 : 0.27;
			const DUR = 0.45;
			wilds.forEach((w, i) => {
				const p = cellMain(w.reel, w.row);
				flies.push({ id: nextId++, x0: p.x, y0: p.y, t0: t + i * STAGGER, dur: DUR });
			});
			// the figure ticks up as each hat arrives
			const start = shownValue;
			for (let i = 0; i < wilds.length; i++) {
				await wait(((i ? STAGGER : 0) + (i ? 0 : DUR)) * 1000);
				const before = shownValue;
				shownValue = Math.min(value, start + i + 1);
				punchAt = t;
				context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_update' } as any);
				// round 2 (lead animator): Pip points at the meter on every impact; the
				// meter steps up at x5 / x10 / x20 (bulbs on, a knock, bigger)
				context.eventEmitter.broadcast({ type: 'pipMood', mood: 'point' } as any);
				if ([5, 10, 20].some((m) => before < m && shownValue >= m)) {
					stepAt = t;
					shakeCamera(7, 380);
				}
			}
			shownValue = value;
			await wait(260);
		},
	});

	let stepAt = $state(-1);
	const level = $derived(shownValue >= 20 ? 3 : shownValue >= 10 ? 2 : shownValue >= 5 ? 1 : 0);
	const levelScale = $derived(1 + level * 0.1);
	const st = $derived(stepAt < 0 ? 10 : t - stepAt);
	const stepKick = $derived(st > 0.8 ? 0 : 0.18 * Math.exp(-st * 6) * Math.cos(st * 18));
	const ds = $derived(shownAt < 0 ? 10 : t - shownAt);
	const drop = $derived(still ? 0 : Math.max(-0.08, Math.exp(-ds * 6) * Math.cos(ds * 13)));
	const ps = $derived(punchAt < 0 ? 10 : t - punchAt);
	// round 4: the whole plaque punches 1.35 (300 ms), not only the figure
	const punch = $derived(ps > 0.4 ? 1 : 1 + 0.35 * Math.exp(-ps * 12) * Math.cos(ps * 16));
	const inkFlash = $derived(ps > 0.12 ? 0 : 1 - ps / 0.12);
	const swing = $derived(still ? 0 : 0.05 * Math.exp(-Math.min(ds, ps) * 2.6) * Math.sin(Math.min(ds, ps) * 8) + 0.008 * Math.sin(t * 1.4 + 1));
	// steps out with the FREE SPINS ticket (end card) and under a big-win card
	const alpha = $derived(shown && stateUi.freeSpinCounterShow && !stateBigWin.cardUp ? Math.min(1, ds / 0.15) : 0);

	// a thrown hat: arc from its cell to the ticket, shrinking as it flies
	const flyPos = (f: Fly) => {
		const u = Math.max(0, Math.min(1, (t - f.t0) / f.dur));
		// round 2 (lead animator: a thumbnail hat flew in 0.3 s): the full-size
		// hat leaves its cell, arcs (ease-out across, ease-in down) and spins
		const ex = 1 - (1 - u) * (1 - u);
		const ey = u * u;
		const lift = Math.sin(u * Math.PI) * SYMBOL_SIZE * 1.1;
		return {
			x: f.x0 + (x - f.x0) * ex,
			y: f.y0 + (y - f.y0) * ey - lift,
			s: SYMBOL_SIZE * board.scale * (1.7 - 0.7 * u),
			a: u <= 0 ? 0 : u >= 1 ? 0 : 1,
			r: u * Math.PI * 2,
		};
	};
</script>

<MainContainer>
	<Container {x} y={y - drop * TH * 3} rotation={swing + stepKick * 0.3} scale={sideScale * levelScale * (1 + stepKick) * (1 + (punch - 1) * 0.55)} visible={shown} {alpha}>
		<!-- always mounted (pixi-svelte appends a late mount on top of the figure) -->
		<!-- round 5 (P5): one black enamel plate at every level (the lit ticket's bulbs ran under the larger lettering) -->
		<Sprite key="enamel_plate_dark" anchor={0.5} width={TW} height={TH * 1.12} />
		
		<BaseSprite texture={halo} anchor={0.5} width={TW * 1.3} height={TH * 2.2} alpha={inkFlash * 0.7} blendMode="add" />
		<Text
			anchor={0.5}
			y={-TH * 0.2}
			text={t_('ENCORE')}
			style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.32, fill: 0xe2e2e2, letterSpacing: 2 }}
		/>
		<Container y={TH * 0.13} scale={punch}>
			<Text
				anchor={0.5}
				text={`×${shownValue}`}
				style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.5, fill: 0xffffff, letterSpacing: 2 }}
			/>
		</Container>
	</Container>
	{#each flies as f (f.id)}
		{@const p = flyPos(f)}
		<Sprite key="sym_W_body" anchor={0.5} x={p.x} y={p.y} width={p.s} height={p.s} rotation={p.r} alpha={p.a} />
	{/each}
</MainContainer>
