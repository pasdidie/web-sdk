<script lang="ts" module>
	export type EmitterEventCanisterCollect = {
		type: 'canisterCollect';
		// padded board positions (rows 1..3 visible), values in bet multiples
		scatters: { reel: number; row: number }[];
		coins: { reel: number; row: number; value: number }[];
		fast?: boolean;
	};
</script>

<script lang="ts">
	/**
	 * math v5: the projector collects the film canisters. A projector scatter
	 * landing with 1-3 canisters (no feature) pays their sum: its lamp throws a
	 * beam onto each canister, the canister's value plate leaves its cell and
	 * is pulled into the projector (staggered), and a plaque over the projector
	 * counts the haul. The setWin that follows shows the combined win.
	 * One painting: the beam is the game's own halo light texture, the plate is
	 * the canister's painted plate, the counter the round 2 plaque.
	 */
	import { onMount } from 'svelte';
	import { Container, Sprite, Text, BaseSprite } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { stateBet } from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { getHaloTexture } from '../game/lightTextures';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { shakeCamera } from '../game/camera.svelte';

	const context = getContext();
	const still = prefersReducedMotion();
	const halo = getHaloTexture();
	const board = $derived(context.stateGameDerived.boardLayout());
	const cellMain = (reel: number, row: number) => ({
		x: board.x + (getSymbolX(reel) - board.pivot.x) * board.scale,
		y: board.y + ((row - 0.5) * SYMBOL_SIZE - board.pivot.y) * board.scale,
	});
	const cell = $derived(SYMBOL_SIZE * board.scale);
	const money = (x: number) => numberToCurrencyString(stateBet.betAmount * x).replace(/\.00(?=\D*$)/, '');

	let t = $state(0);
	onMount(() => {
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			// round 3 (perf): the clock only runs while the collect plays
			if (active) t += last ? Math.min((ts - last) / 1000, 0.05) : 0;
			last = ts;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	type Fly = { id: number; x0: number; y0: number; t0: number; dur: number; text: string };
	let active = $state(false);
	let t0 = $state(0);
	let endAt = $state(0);
	let target = $state({ x: 0, y: 0 });
	let beams = $state<{ x: number; y: number; t0: number }[]>([]);
	let flies = $state<Fly[]>([]);
	let total = $state(0);
	let punchAt = $state(-1);
	let nextId = 0;
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

	context.eventEmitter.subscribeOnMount({
		canisterCollect: async ({ scatters, coins, fast }) => {
			if (!coins.length) return;
			const quick = fast || still;
			// round 3 (player judge: 6-8 s for a 3.6x average): a small haul (< 5x) is compressed to ~1.2 s
			const small = !quick && coins.reduce((a, c) => a + c.value, 0) < 5;
			const s = scatters[0] ?? { reel: 1, row: 2 };
			target = cellMain(s.reel, s.row);
			active = true;
			t0 = t;
			endAt = Infinity;
			total = 0;
			punchAt = -1;
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'point' } as any);
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_stop_3' } as any);
			// 1) the lamp throws a beam on every canister (0.25 s)
			// round 5b (A3): 60 ms apart, 350 ms eased arcs, large figures
			const STAGGER = quick ? 0 : 0.06;
			const DUR = quick ? 0.25 : 0.35;
			beams = coins.map((c, i) => ({ ...cellMain(c.reel, c.row), t0: t + i * STAGGER }));
			await wait(quick ? 120 : small ? 160 : 260);
			// 2) each value plate is pulled into the projector, the plaque counts
			const start = t;
			coins.forEach((c, i) => {
				const p = cellMain(c.reel, c.row);
				flies.push({ id: nextId++, x0: p.x, y0: p.y + cell * 0.22, t0: start + i * STAGGER, dur: DUR, text: money(c.value) });
			});
			for (let i = 0; i < coins.length; i++) {
				await wait(((i ? STAGGER : DUR)) * 1000);
				total += coins[i].value;
				punchAt = t;
				context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_update' } as any);
			}
			if (!quick) shakeCamera(5, 260);
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' } as any);
			context.eventEmitter.broadcast({ type: 'pipMood', mood: 'winSmall' } as any);
			await wait(quick ? 200 : small ? 320 : 520);
			endAt = t;
			flies = [];
			beams = [];
			await wait(180);
			active = false;
		},
	});

	const fadeOut = $derived(endAt === Infinity ? 1 : Math.max(0, 1 - (t - endAt) / 0.18));
	const intro = $derived(Math.min(1, (t - t0) / 0.15));
	const ps = $derived(punchAt < 0 ? 10 : t - punchAt);
	const punch = $derived(ps > 0.4 ? 1 : 1 + 0.25 * Math.exp(-ps * 14) * Math.cos(ps * 20));

	// plaque_short 833x486, floats over the projector
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const PW = $derived(cell * (portrait ? 1.6 : 1.25));
	const PH = $derived(PW * (486 / 833));

	const beamOf = (b: { x: number; y: number; t0: number }) => {
		const u = Math.max(0, Math.min(1, (t - b.t0) / 0.2));
		const dx = b.x - target.x;
		const dy = b.y - target.y;
		const len = Math.hypot(dx, dy) || 1;
		return {
			x: target.x + dx * 0.5 * u,
			y: target.y + dy * 0.5 * u,
			w: len * u + cell * 0.6,
			h: cell * 0.7,
			r: Math.atan2(dy, dx),
			a: u * 0.85 * fadeOut,
		};
	};
	const flyPos = (f: Fly) => {
		const u = Math.max(0, Math.min(1, (t - f.t0) / f.dur));
		const e = u * u * (3 - 2 * u);
		const lift = Math.sin(u * Math.PI) * cell * 0.35;
		return {
			x: f.x0 + (target.x - f.x0) * e,
			y: f.y0 + (target.y - f.y0) * e - lift,
			s: 1 - 0.3 * u,
			a: u <= 0 || u >= 1 ? 0 : 1,
		};
	};
</script>

<MainContainer>
	{#if active}
		{#each beams as b, i (i)}
			{@const q = beamOf(b)}
			<BaseSprite texture={halo} anchor={0.5} x={q.x} y={q.y} width={q.w} height={q.h} rotation={q.r} alpha={q.a} blendMode="add" />
		{/each}
		<BaseSprite texture={halo} anchor={0.5} x={target.x} y={target.y} width={cell * 1.6} height={cell * 1.6} alpha={0.5 * fadeOut} blendMode="add" />
		{#each flies as f (f.id)}
			{@const p = flyPos(f)}
			<Container x={p.x} y={p.y} scale={p.s} alpha={p.a}>
				<Text anchor={0.5} text={f.text} style={{ fontFamily: 'Limelight, serif', fontSize: cell * 0.46, fill: 0xffffff, stroke: { color: 0x000000, width: 8, join: 'round' } }} />
			</Container>
		{/each}
		<Container x={target.x} y={target.y - cell * 0.62} alpha={total > 0 ? intro * fadeOut : 0} scale={punch * (0.85 + 0.15 * intro)}>
			<Sprite key="plaque_short" anchor={0.5} width={PW} height={PH} />
			<Text anchor={0.5} y={-PH * 0.15} text="COLLECT" style={{ fontFamily: 'Limelight, serif', fontSize: PH * 0.2, fill: 0xd2d2d2, letterSpacing: 2 }} />
			<Text anchor={0.5} y={PH * 0.14} text={numberToCurrencyString(stateBet.betAmount * total)} style={{ fontFamily: 'Limelight, serif', fontSize: PH * 0.3, fill: 0xffffff }} />
		</Container>
	{/if}
</MainContainer>
