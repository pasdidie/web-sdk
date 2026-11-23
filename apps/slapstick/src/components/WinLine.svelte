<script lang="ts">
	/**
	 * The winning payline as a string of theatre-marquee bulbs (user review:
	 * the old wide glowing stroke + rings looked off-theme, short and heavy).
	 * - path from the board's left edge to its right edge through each winning
	 *   symbol (stateGame.winLine), corners rounded so diagonals read as one;
	 * - a thin dark wire carries small bulbs in brass sockets; they switch on
	 *   one after another as the line is drawn (a little flash each), then a
	 *   classic marquee chase runs along them. No strokes or rings over the
	 *   symbols themselves.
	 * Sits in the animated board layer: above the dimmed symbols, below the
	 * winners stepping into the spotlight.
	 */
	import { onMount, untrack } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { Container, Graphics } from 'pixi-svelte';
	import type { Position } from '../game/types';

	import { getContext } from '../game/context';
	import { REEL_PITCH, SYMBOL_SIZE } from '../game/constants';
	import { getSymbolX } from '../game/utils';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';

	const context = getContext();
	// dev only: window.__winline([{reel:0,row:1},{reel:1,row:2},{reel:2,row:3}]) to inspect the line
	if (import.meta.env.DEV) (window as any).__winline = (p: Position[]) => (context.stateGame.winLine = p);
	const cfg = ANIMATION_CONFIG.winLine;

	type Point = { x: number; y: number };

	// The line on screen lags stateGame.winLine by a short fade: the old line
	// fades out before the next one is drawn on, and the last one fades away
	// instead of vanishing on a hard cut.
	const FADE_MS = 160;
	let shown = $state<Position[]>([]);
	const fade = new Tween(1, { easing: cubicOut });
	let swapToken = 0;
	$effect(() => {
		const next = [...context.stateGame.winLine];
		const token = ++swapToken;
		const reduced = prefersReducedMotion();
		if (!untrack(() => shown.length) || reduced) {
			shown = next;
			fade.set(1, { duration: 0 });
			return;
		}
		fade.set(0, { duration: FADE_MS }).then(() => {
			if (token !== swapToken) return;
			shown = next;
			fade.set(1, { duration: 0 });
		});
	});

	// Reel symbols are padded with one hidden row on top (reelY rests at -SYMBOL_SIZE).
	const nodes = $derived(
		[...shown]
			.sort((a, b) => a.reel - b.reel)
			.map((position) => ({ x: getSymbolX(position.reel), y: (position.row - 0.5) * SYMBOL_SIZE })),
	);

	// Corner points, then each inner corner replaced by a short quadratic arc.
	const CORNER = SYMBOL_SIZE * 0.22;
	const STEPS = 10;
	const path = $derived.by(() => {
		if (!nodes.length) return [] as Point[];
		const corners: Point[] = [
			{ x: nodes[0].x - REEL_PITCH * 0.5, y: nodes[0].y },
			...nodes,
			{ x: nodes[nodes.length - 1].x + REEL_PITCH * 0.5, y: nodes[nodes.length - 1].y },
		];
		const out: Point[] = [corners[0]];
		for (let i = 1; i < corners.length - 1; i++) {
			const [a, b, c] = [corners[i - 1], corners[i], corners[i + 1]];
			const toward = (p: Point, q: Point, d: number) => {
				const len = Math.hypot(q.x - p.x, q.y - p.y) || 1;
				const k = Math.min(d, len / 2) / len;
				return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k };
			};
			const p0 = toward(b, a, CORNER);
			const p2 = toward(b, c, CORNER);
			for (let s = 0; s <= STEPS; s++) {
				const t = s / STEPS;
				const u = 1 - t;
				out.push({ x: u * u * p0.x + 2 * u * t * b.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * b.y + t * t * p2.y });
			}
		}
		out.push(corners[corners.length - 1]);
		return out;
	});

	const segLengths = $derived(path.slice(1).map((p, i) => Math.hypot(p.x - path[i].x, p.y - path[i].y)));
	const totalLength = $derived(segLengths.reduce((s, l) => s + l, 0));

	// point at distance d along the path
	const pointAt = (d: number): Point => {
		let rest = Math.max(0, d);
		for (let i = 0; i < segLengths.length; i++) {
			if (rest <= segLengths[i]) {
				const k = segLengths[i] ? rest / segLengths[i] : 0;
				return { x: path[i].x + (path[i + 1].x - path[i].x) * k, y: path[i].y + (path[i + 1].y - path[i].y) * k };
			}
			rest -= segLengths[i];
		}
		return path[path.length - 1];
	};

	const progress = new Tween(0, { easing: cubicOut });
	let shownAt = 0;
	$effect(() => {
		if (!path.length) return;
		progress.set(0, { duration: 0 });
		progress.set(1, { duration: prefersReducedMotion() ? 0 : cfg.drawMs });
		shownAt = performance.now();
	});

	let time = $state(0);
	onMount(() => {
		if (prefersReducedMotion()) return;
		let frame = 0;
		const tick = (now: number) => {
			time = now / 1000;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	const BULB_GAP = SYMBOL_SIZE * 0.18;
	const BULB_R = SYMBOL_SIZE * 0.034;
	const CHASE_HZ = 7; // marquee steps per second

	const draw = (g: import('pixi.js').Graphics) => {
		if (path.length < 2) return;
		const reached = totalLength * progress.current;
		const since = (performance.now() - shownAt) / 1000;
		const drawS = Math.max(0.001, cfg.drawMs / 1000);

		// thin wire along the drawn part
		const visible: Point[] = [path[0]];
		let remaining = reached;
		for (let i = 1; i < path.length && remaining > 0; i++) {
			const step = Math.min(1, remaining / (segLengths[i - 1] || 1));
			const from = path[i - 1];
			visible.push({ x: from.x + (path[i].x - from.x) * step, y: from.y + (path[i].y - from.y) * step });
			remaining -= segLengths[i - 1];
		}
		g.moveTo(visible[0].x, visible[0].y);
		visible.slice(1).forEach((point) => g.lineTo(point.x, point.y));
		g.stroke({ width: 4, color: 0x0d0d0d, alpha: 0.75, cap: 'round', join: 'round' });
		g.moveTo(visible[0].x, visible[0].y);
		visible.slice(1).forEach((point) => g.lineTo(point.x, point.y));
		g.stroke({ width: 1.5, color: 0x8a857b, alpha: 0.9, cap: 'round', join: 'round' });

		const count = Math.floor(totalLength / BULB_GAP);
		const gap = totalLength / Math.max(1, count);
		const step = Math.floor(time * CHASE_HZ);
		for (let k = 0; k <= count; k++) {
			const d = k * gap;
			if (d > reached + 0.5) break;
			const p = pointAt(d);
			// switched on when the drawing passes it: a short flash, then settles
			const onAt = (d / Math.max(1, totalLength)) * drawS;
			const age = since - onAt;
			const flash = age < 0 ? 0 : Math.max(0, 1 - age / 0.25);
			const chase = (k + step) % 3 === 0 ? 1 : 0.55;
			const glow = Math.min(1, chase + flash * 0.6);
			// brass socket
			g.circle(p.x, p.y, BULB_R * 1.55).fill({ color: 0x1a1814, alpha: 0.95 });
			g.circle(p.x, p.y, BULB_R * 1.55).stroke({ width: 1.2, color: 0x9a958a, alpha: 0.9 });
			// halo + bulb
			g.circle(p.x, p.y, BULB_R * (2.6 + flash * 1.4)).fill({ color: 0xfff6dc, alpha: 0.1 * glow + 0.12 * flash });
			g.circle(p.x, p.y, BULB_R).fill({ color: glow > 0.9 ? 0xfffbea : 0xd8d1bf, alpha: 0.65 + 0.35 * glow });
			g.circle(p.x - BULB_R * 0.3, p.y - BULB_R * 0.3, BULB_R * 0.35).fill({ color: 0xffffff, alpha: 0.6 * glow });
		}
	};
</script>

{#if path.length}
	<Container alpha={fade.current}>
		<Graphics draw={(g) => draw(g)} />
	</Container>
{/if}
