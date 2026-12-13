<script lang="ts" module>
	import parts from '../game/symbolParts.json';

	// symbols whose win gesture is drawn here (cut from their own painting, or
	// code effects on it): see tools/assets/build_symbol_parts.py
	export const PART_SYMBOLS = new Set(['sym_H1', 'sym_H2', 'sym_H3', 'sym_L1', 'sym_L2', 'sym_L3', 'sym_S_body']);
	export const GESTURE_S = 0.85;
</script>

<script lang="ts">
	/**
	 * Bespoke win gesture of one symbol, < 1 s, eased back to rest by `exit`
	 * (1 -> 0, from the parent's exit envelope) so the hand-over to the static
	 * art is invisible:
	 *   L1 film reel / S projector: spoked faces turn one full revolution inside
	 *     their painted rims (static lighting re-applied with multiply);
	 *   H2 clapperboard: the stick slams shut on its hinge, bounces, reopens;
	 *   L2 popcorn: four kernels pop up and fall back into the cone;
	 *   L3 ticket: flips over in perspective (darker back);
	 *   H3 megaphone: recoils, three sound rings leave the mouth;
	 *   H1 camera: a glint crosses the lens, the body judders.
	 * All layers stay mounted (pixi-svelte appends late mounts on top).
	 */
	import { BaseSprite, Container, Sprite } from 'pixi-svelte';
	import { getHaloTexture } from '../game/lightTextures';

	type Props = { assetKey: string; width: number; height: number; t: number; exit: number };
	const rawProps: Props = $props();
	// dev only: window.__symT = 0.2 freezes every gesture at that time for inspection
	// (the whole branch is dropped from production builds)
	const pp = $derived(
		import.meta.env.DEV && typeof (window as any).__symT === 'number' && rawProps.t >= 0
			? { ...rawProps, t: (window as any).__symT, exit: 1 }
			: rawProps,
	);
	const name = $derived(pp.assetKey.replace(/^sym_/, ''));
	const P = $derived((parts as any)[name] as any);
	const k = $derived(pp.width / 512);
	const at = (p: number[]) => ({ x: (p[0] - 256) * k, y: (p[1] - 256) * k });
	const halo = getHaloTexture();

	const clamp = (v: number) => Math.max(0, Math.min(1, v));
	const easeOutCubic = (u: number) => 1 - (1 - u) ** 3;
	const u = $derived(clamp(pp.t / GESTURE_S));
	// one full turn, eased out: ends exactly where it started (spokes match)
	const spin = $derived(Math.PI * 2 * easeOutCubic(u));

	// clapper: slam (0-0.12 s), bounce, hold, reopen by 0.8 s
	const clap = $derived.by(() => {
		const t = pp.t;
		const close = P?.hinge?.close ?? 0;
		if (t < 0.12) return close * (t / 0.12) ** 2;
		if (t < 0.3) return close * (1 - Math.sin(((t - 0.12) / 0.18) * Math.PI) * 0.12);
		if (t < 0.45) return close;
		return close * (1 - easeOutCubic(clamp((t - 0.45) / 0.35)));
	});
	const slamSquash = $derived(pp.t > 0.11 && pp.t < 0.3 ? Math.sin(((pp.t - 0.11) / 0.19) * Math.PI) * 0.06 : 0);

	// ticket flip: scale.x = cos(2 pi u), darker back side
	// round 1 (judge B: flip collapsed to a sliver): a turn that never drops below 35% width
	// round 2 (lead animator): the ticket gets a box-office stamp punch: it is
	// pressed flat (0..0.12 s), snaps back with a flap of its stub side, settles
	const flip = 1;
	const punchSq = $derived(name !== 'L3' ? 0 : pp.t < 0.12 ? Math.sin((pp.t / 0.12) * (Math.PI / 2)) * 0.18 : 0.18 * Math.exp(-(pp.t - 0.12) * 10) * Math.cos((pp.t - 0.12) * 26));
	const punchRot = $derived(name !== 'L3' || pp.t < 0.12 ? 0 : 0.16 * Math.exp(-(pp.t - 0.12) * 6) * Math.sin((pp.t - 0.12) * 20) * pp.exit);

	// megaphone recoil + rings
	const recoil = $derived(name === 'H3' ? (pp.t < 0.08 ? -(pp.t / 0.08) * 14 * k : Math.exp(-(pp.t - 0.08) * 6) * Math.cos((pp.t - 0.08) * 18) * 34 * k) * pp.exit : 0);
	// camera: glint sweep over the lens + judder
	const glint = $derived(name === 'H1' ? Math.sin(clamp((pp.t - 0.08) / 0.5) * Math.PI) * pp.exit : 0);
	const judder = $derived(name === 'H1' && pp.t < 0.6 ? Math.sin(pp.t * 70) * 4 * k * (1 - pp.t / 0.6) : 0);

	// popcorn kernels: parabolic hops, staggered, landing back in place
	const kernelState = (i: number) => {
		const p = clamp((pp.t - i * 0.07) / 0.6);
		const h = (85 + ((i * 37) % 50)) * k;
		return { y: -h * 4 * p * (1 - p), x: (i % 2 ? 1 : -1) * 6 * k * Math.sin(p * Math.PI), rot: (i % 2 ? 1 : -1) * p * Math.PI * 1.5 };
	};
</script>

<Container x={judder} y={0}>
	{#if P?.spins}
		<Sprite key={P.base} anchor={0.5} width={pp.width} height={pp.height} />
		{#each P.spins as sp, i (sp.key)}
			{@const c = at(sp.c)}
			<Container x={c.x} y={c.y} scale={{ x: (sp.sx ?? 1) * k, y: k }}>
				<Sprite key={sp.key} anchor={0.5} rotation={spin * (i % 2 ? 1.15 : 1)} />
			</Container>
			<Sprite key={sp.light} anchor={0.5} width={pp.width} height={pp.height} blendMode="multiply" />
		{/each}
		{#if P.over}<Sprite key={P.over} anchor={0.5} width={pp.width} height={pp.height} />{/if}
	{:else if P?.hinge}
		{@const pv = at(P.hinge.pivot)}
		<Container scale={{ x: 1 + slamSquash * 0.6, y: 1 - slamSquash }}>
			<Sprite key={P.base} anchor={0.5} width={pp.width} height={pp.height} />
			<Container x={pv.x} y={pv.y} rotation={clap}>
				<Sprite key={P.hinge.key} anchor={0.5} x={-pv.x} y={-pv.y} width={pp.width} height={pp.height} />
			</Container>
		</Container>
	{:else}
		<Container x={recoil} rotation={punchRot} scale={{ x: flip * (1 + punchSq * 0.6), y: 1 - punchSq }}>
			<Sprite key={pp.assetKey} anchor={0.5} width={pp.width} height={pp.height} />
		</Container>
		{#if P?.kernels}
			{#each P.kernels as kn, i (kn.key)}
				{@const c = at(kn.c)}
				{@const s = kernelState(i)}
				<Sprite key={kn.key} anchor={0.5} x={c.x + s.x} y={c.y + s.y} rotation={s.rot} width={kn.size * k} height={kn.size * k} />
			{/each}
		{/if}
	{/if}
	{#if name === 'H3'}
		{@const mouth = at([118, 196])}
		{#each [0, 1, 2] as i (i)}
			{@const p = clamp((pp.t - i * 0.12) / 0.55)}
			<Sprite key="sym_S_aura" anchor={0.5} x={mouth.x - p * 40 * k} y={mouth.y} width={(60 + p * 300) * k} height={(60 + p * 300) * k} alpha={p > 0 && p < 1 ? (1 - p) * 0.7 * pp.exit : 0} blendMode="add" />
		{/each}
	{/if}
	{#if name === 'H1'}
		{@const lens = at([414, 282])}
		<BaseSprite texture={halo} anchor={0.5} x={lens.x} y={lens.y} width={pp.width * 0.5} height={pp.width * 0.5} alpha={glint * 0.9} blendMode="add" />
	{/if}
</Container>
