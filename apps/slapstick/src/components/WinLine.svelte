<script lang="ts">
	/**
	 * The winning payline as a projector beam with marquee bulbs.
	 * - drawn on from the left edge of the screen through each winning symbol
	 *   (stateGame.winLine), corners rounded so the diagonals read as one path;
	 * - layered strokes: a wide soft halo, a silver body and a hot cream core
	 *   (additive), instead of a flat cream pen stroke;
	 * - once drawn, a chain of small bulbs runs along it like a theatre
	 *   marquee chase, and each winning cell gets a ring that pops then breathes.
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
			{ x: nodes[0].x - REEL_PITCH * 0.55, y: nodes[0].y },
			...nodes,
			{ x: nodes[nodes.length - 1].x + REEL_PITCH * 0.55, y: nodes[nodes.length - 1].y },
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

	const BULB_GAP = 34;
	const CHASE_SPEED = 120; // px per second

	const draw = (g: import('pixi.js').Graphics) => {
		if (path.length < 2) return;
		const reached = totalLength * progress.current;
		const visible: Point[] = [path[0]];
		let remaining = reached;
		for (let i = 1; i < path.length && remaining > 0; i++) {
			const step = Math.min(1, remaining / (segLengths[i - 1] || 1));
			const from = path[i - 1];
			visible.push({ x: from.x + (path[i].x - from.x) * step, y: from.y + (path[i].y - from.y) * step });
			remaining -= segLengths[i - 1];
		}
		const stroke = (width: number, color: number, alpha: number) => {
			g.moveTo(visible[0].x, visible[0].y);
			visible.slice(1).forEach((point) => g.lineTo(point.x, point.y));
			g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
		};
		const shimmer = 0.85 + Math.sin(time * 5) * 0.15;
		stroke(cfg.width * 7, 0xffffff, 0.06 * shimmer); // halo
		stroke(cfg.width * 4, 0xffffff, 0.1 * shimmer);
		stroke(cfg.shadowWidth, 0x0d0d0d, 0.6); // contrast underlay
		stroke(cfg.width + 2, 0x9a958a, 0.95); // silver body
		stroke(cfg.width * 0.45, 0xfffdf6, 1); // hot core

		// marquee chase: bulbs travel along the drawn part
		const offset = (time * CHASE_SPEED) % BULB_GAP;
		for (let d = offset; d < reached; d += BULB_GAP) {
			const p = pointAt(d);
			const lit = (Math.floor((d - offset) / BULB_GAP) + Math.floor(time * 6)) % 3 === 0;
			g.circle(p.x, p.y, lit ? cfg.width * 1.25 : cfg.width * 0.8).fill({ color: lit ? 0xfffbe8 : 0xcfcabf, alpha: lit ? 1 : 0.7 });
			if (lit) g.circle(p.x, p.y, cfg.width * 2.6).fill({ color: 0xffffff, alpha: 0.14 });
		}

		// a ring pops on each winning cell the beam has reached, then breathes
		const since = (performance.now() - shownAt) / 1000;
		nodes.forEach((node, i) => {
			if (!visible.some((point) => point.x >= node.x - 0.5)) return;
			const pop = Math.min(1, Math.max(0, since * 3 - i * 0.35));
			const r = SYMBOL_SIZE * (0.12 + 0.05 * (1 - pop)) * (1 + Math.sin(time * 4 + i) * 0.06);
			g.circle(node.x, node.y, r + 6).fill({ color: 0xffffff, alpha: 0.08 * pop });
			g.circle(node.x, node.y, r).stroke({ width: 3, color: 0xf2eee4, alpha: 0.9 * pop });
			g.circle(node.x, node.y, cfg.width * 1.4).fill({ color: 0xfffdf6, alpha: pop });
		});
	};
</script>

{#if path.length}
	<Container alpha={fade.current}>
		<Graphics draw={(g) => draw(g)} />
	</Container>
{/if}
