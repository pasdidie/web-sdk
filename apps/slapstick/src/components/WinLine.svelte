<script lang="ts">
	/**
	 * Winning payline, layer UNDER the symbols (Stake review 4: "the line win
	 * animations are too simple"). WinLineOverlay.svelte draws the layer above
	 * the symbols (marquee frames, sparks, line badge, win plaque, banner).
	 * - a strip of film unrolls along the payline (game/winPath.ts) from the
	 *   board's left edge: dark celluloid with sprocket holes on both edges,
	 *   running behind the winning pictures like film behind a projector gate;
	 * - a beam of light runs along it while it unrolls, then keeps travelling
	 *   along the strip (projector running);
	 * - each winning cell gets a soft pool of light under it the moment the
	 *   light reaches it;
	 * - multi-line wins: every line shows at once as a thinner strip
	 *   (stateGame.winAllLines) before the lines are cycled one by one.
	 * The old line fades out (160 ms) before the next one unrolls.
	 */
	import { onMount, untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { BaseSprite, Container, Graphics } from 'pixi-svelte';
	import type { Position } from '../game/types';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';
	import { getHaloTexture } from '../game/lightTextures';
	import { buildWinPath, type WinPath } from '../game/winPath';

	const context = getContext();
	const DRAW_MS = ANIMATION_CONFIG.winLine.drawMs; // unroll time
	const FADE_MS = 160;
	const halo = getHaloTexture();

	// dev only: window.__winline([{reel:0,row:1},{reel:1,row:2},{reel:2,row:3}]) to inspect the line
	if (import.meta.env.DEV)
		(window as any).__winline = (p: Position[], amount = 150, lineIndex = 4, multiplier = 1) => {
			context.stateGame.winLineData = p.length ? { lineIndex, amount, multiplier } : null;
			context.stateGame.winLine = p;
		};
	// dev only: window.__winall([[...],[...]], 400) shows the multi-line summary
	if (import.meta.env.DEV)
		(window as any).__winall = (lines: Position[][], total = 400) => {
			context.stateGame.winAllLines = lines;
			context.stateGame.winBanner = lines.length ? total : 0;
		};

	let shown = $state<Position[]>([]);
	const fade = new Tween(1, { easing: cubicOut });
	let swapToken = 0;
	let shownAt = $state(0);
	$effect(() => {
		const next = [...context.stateGame.winLine];
		const token = ++swapToken;
		const reduced = prefersReducedMotion();
		if (!untrack(() => shown.length) || reduced) {
			shown = next;
			shownAt = performance.now();
			fade.set(1, { duration: 0 });
			return;
		}
		fade.set(0, { duration: FADE_MS }).then(() => {
			if (token !== swapToken) return;
			shown = next;
			shownAt = performance.now();
			fade.set(1, { duration: 0 });
		});
	});

	const line = $derived(buildWinPath(shown));

	let now = $state(performance.now());
	onMount(() => {
		let frame = requestAnimationFrame(function tick(t) {
			now = t;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
	const elapsed = $derived(prefersReducedMotion() ? 1e6 : now - shownAt);
	const progress = $derived(Math.min(1, elapsed / DRAW_MS));
	const ease = (u: number) => 1 - (1 - u) ** 3;

	const STRIP = SYMBOL_SIZE * 0.2; // film width
	const HOLE_GAP = SYMBOL_SIZE * 0.085;

	const drawStrip = (g: import('pixi.js').Graphics, wp: WinPath, reached: number, width: number, alpha: number, lightAt: number | null) => {
		if (reached <= 0.5) return;
		const steps = Math.max(2, Math.ceil(reached / 4));
		const pts = Array.from({ length: steps + 1 }, (_, i) => wp.pointAt((reached * i) / steps));
		const clear = SYMBOL_SIZE * 0.46;
		const inCell = (p: { x: number; y: number }) => wp.nodes.some((n) => Math.abs(p.x - n.x) < clear && Math.abs(p.y - n.y) < clear);
		const trace = (w: number, color: number, a: number) => {
			let open = false;
			for (let i = 0; i < pts.length; i++) {
				if (inCell(pts[i])) {
					open = false;
					continue;
				}
				if (!open) g.moveTo(pts[i].x, pts[i].y);
				else g.lineTo(pts[i].x, pts[i].y);
				open = true;
			}
			g.stroke({ width: w, color, alpha: a * alpha, cap: 'butt', join: 'round' });
		};
		trace(width + 6, 0x000000, 0.55); // drop shadow
		trace(width + 2, 0x8a8a8a, 0.95); // silver film edge
		trace(width - 2, 0x131313, 0.98); // celluloid
		trace(width * 0.42, 0x282828, 1); // frame window (slightly lighter)
		// sprocket holes on both edges
		const off = width * 0.34;
		const hw = width * 0.09;
		for (let d = HOLE_GAP * 0.5; d < reached; d += HOLE_GAP) {
			const p = wp.pointAt(d);
			if (inCell(p)) continue;
			const t = wp.tangentAt(d);
			const n = { x: -t.y, y: t.x };
			for (const side of [-1, 1]) {
				const cx = p.x + n.x * off * side;
				const cy = p.y + n.y * off * side;
				g.poly([
					cx - t.x * hw - n.x * hw * 0.8, cy - t.y * hw - n.y * hw * 0.8,
					cx + t.x * hw - n.x * hw * 0.8, cy + t.y * hw - n.y * hw * 0.8,
					cx + t.x * hw + n.x * hw * 0.8, cy + t.y * hw + n.y * hw * 0.8,
					cx - t.x * hw + n.x * hw * 0.8, cy - t.y * hw + n.y * hw * 0.8,
				]).fill({ color: 0xd3d3d3, alpha: 0.85 * alpha });
			}
		}
		// projector light running through the frame window
		if (lightAt !== null) {
			for (let k = 0; k < 14; k++) {
				const d = lightAt - k * 3.2;
				if (d < 0 || d > reached) continue;
				const p = wp.pointAt(d);
				if (inCell(p)) continue;
				const a = (1 - k / 14) ** 1.6;
				g.circle(p.x, p.y, width * (0.55 - k * 0.012)).fill({ color: 0xf6f6f6, alpha: 0.12 * a * alpha });
				g.circle(p.x, p.y, width * 0.2).fill({ color: 0xfafafa, alpha: 0.55 * a * alpha });
			}
		}
	};

	const draw = (g: import('pixi.js').Graphics) => {
		// multi-line summary: no strips (pass D, judge: crossing strips made the
		// winners unreadable); the painted cell frames and the banner carry it
		if (!line) return;
		const reached = line.total * ease(progress);
		// after unrolling the light loops along the strip every ~0.9 s
		const loop = progress < 1 ? reached : ((elapsed - DRAW_MS) / 900) % 1 * line.total;
		// round 2 (lead animator: the strip and its sprocket disc ran across every
		// winner's centre): the film only shows in the gutters between the cells,
		// at 40 %, the winning pictures stay clear
		drawStrip(g, line, reached, STRIP, 0.62, loop); // round 4: 0.4 was invisible at 920
	};

	// light pools under the winning cells, lit when the light reaches them
	const pools = $derived.by(() => {
		if (!line) return [] as { x: number; y: number; a: number }[];
		const reached = line.total * ease(progress);
		return line.nodes.map((n, i) => {
			const since = reached >= line.nodeAt[i] ? 1 : 0;
			return { x: n.x, y: n.y, a: since };
		});
	});
	const breathe = $derived(0.85 + Math.sin(now / 260) * 0.15);
</script>

{#if line}
	<Container alpha={fade.current}>
		{#each pools as p, i (i)}
			<BaseSprite
				texture={halo}
				anchor={0.5}
				x={p.x}
				y={p.y}
				width={SYMBOL_SIZE * 1.55}
				height={SYMBOL_SIZE * 1.55}
				alpha={p.a * 0.22 * breathe}
				blendMode="add"
			/>
		{/each}
		<Graphics draw={(g) => draw(g)} />
	</Container>
{/if}
