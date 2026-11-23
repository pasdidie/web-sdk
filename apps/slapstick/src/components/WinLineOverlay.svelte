<script lang="ts">
	/**
	 * Winning payline, layer ABOVE the symbols (WinLine.svelte draws the film
	 * strip and the light pools under them). Times its effects on the same
	 * unroll as WinLine (DRAW_MS from the moment the line changes):
	 * - each winning cell gets a marquee frame of chasing bulbs (engraved
	 *   silver), popping in with a spark burst when the light reaches it;
	 * - a round line badge with the payline number at the line's start;
	 * - the line's win on an Art Deco ticket at the line's end, counting up,
	 *   with the Wild multiplier chip (×N) pulsing beside it in free spins;
	 * - multi-line wins: all winning cells framed at once and an intertitle
	 *   plaque with the spin's line total sweeping in (stateGame.winBanner).
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { backOut, cubicOut } from 'svelte/easing';
	import { Container, Graphics, Text } from 'pixi-svelte';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { stateI18nDerived } from 'state-shared';

	import { getContext } from '../game/context';
	import { REEL_PITCH, SYMBOL_SIZE } from '../game/constants';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';
	import { silverText } from '../game/textStyles';
	import { buildWinPath, cellPoint } from '../game/winPath';

	const context = getContext();
	const DRAW_MS = ANIMATION_CONFIG.winLine.drawMs + 120;
	const reduced = prefersReducedMotion();

	let now = $state(performance.now());
	onMount(() => {
		let frame = requestAnimationFrame(function tick(t) {
			now = t;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// --------------------------------------------------------- current line
	let shownAt = $state(0);
	let key = $state('');
	const line = $derived(buildWinPath(context.stateGame.winLine));
	const data = $derived(context.stateGame.winLineData);
	$effect(() => {
		const k = JSON.stringify(context.stateGame.winLine);
		if (k !== key) {
			key = k;
			shownAt = performance.now();
		}
	});
	const elapsed = $derived(reduced ? 1e6 : now - shownAt);
	const ease = (u: number) => 1 - (1 - u) ** 3;
	const reached = $derived(line ? line.total * ease(Math.min(1, elapsed / DRAW_MS)) : 0);
	// time (ms after the line appeared) when the light reached distance d
	const timeAt = (d: number) => {
		if (!line || line.total <= 0) return 0;
		const u = Math.min(1, d / line.total);
		return (1 - Math.cbrt(1 - u)) * DRAW_MS;
	};
	const ignite = $derived(line ? line.nodeAt.map((d) => (reached >= d - 0.5 ? elapsed - timeAt(d) : -1)) : []);
	const endAge = $derived(line && reached >= line.total - 0.5 ? elapsed - DRAW_MS : -1);

	// count-up of the line win once the light reaches the end
	const count = new Tween(0, { duration: 450, easing: cubicOut });
	$effect(() => {
		const amount = data?.amount ?? 0;
		if (endAge >= 0) count.set(amount, { duration: reduced ? 0 : 450 });
		else count.set(0, { duration: 0 });
	});

	// --------------------------------------------------------- drawing helpers
	const CELL = SYMBOL_SIZE * 0.98;
	const BULB_N = 18;
	const drawFrame = (g: import('pixi.js').Graphics, x: number, y: number, age: number, step: number) => {
		if (age < 0) return;
		const pop = reduced ? 1 : Math.min(1, age / 220);
		const s = CELL * (1.22 - 0.22 * backOut(pop));
		const h = s / 2;
		const a = Math.min(1, age / 90);
		// engraved silver frame: dark outline, silver band, thin inner line
		g.roundRect(x - h, y - h, s, s, 8).stroke({ width: 7, color: 0x0b0b0a, alpha: 0.7 * a });
		g.roundRect(x - h, y - h, s, s, 8).stroke({ width: 3.5, color: 0xcfcabf, alpha: 0.95 * a });
		g.roundRect(x - h + 5, y - h + 5, s - 10, s - 10, 5).stroke({ width: 1, color: 0x8f8a7f, alpha: 0.8 * a });
		// chasing bulbs around the perimeter
		const per = 4 * s;
		for (let i = 0; i < BULB_N; i++) {
			let d = (i / BULB_N) * per;
			let bx: number;
			let by: number;
			if (d < s) [bx, by] = [x - h + d, y - h];
			else if ((d -= s) < s) [bx, by] = [x + h, y - h + d];
			else if ((d -= s) < s) [bx, by] = [x + h - d, y + h];
			else [bx, by] = [x - h, y + h - (d - s)];
			const lit = (i + step) % 3 === 0;
			g.circle(bx, by, lit ? 4.2 : 3).fill({ color: lit ? 0xfffbea : 0xbdb6a5, alpha: a * (lit ? 1 : 0.75) });
			if (lit) g.circle(bx, by, 9).fill({ color: 0xfff6dc, alpha: 0.16 * a });
		}
		// spark burst on ignition
		if (!reduced && age < 320) {
			const u = age / 320;
			const r0 = s * 0.35 + u * s * 0.45;
			for (let k = 0; k < 10; k++) {
				const ang = (k / 10) * Math.PI * 2 + 0.3;
				const r1 = r0 + 10 * (1 - u);
				g.moveTo(x + Math.cos(ang) * r0, y + Math.sin(ang) * r0)
					.lineTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1)
					.stroke({ width: 2.2, color: 0xfffbea, alpha: (1 - u) * 0.9 });
			}
			g.circle(x, y, s * 0.55 * (0.6 + u)).fill({ color: 0xffffff, alpha: 0.18 * (1 - u) });
		}
	};

	const draw = (g: import('pixi.js').Graphics) => {
		const step = Math.floor(now / 140);
		// multi-line summary: every winning cell framed at once
		const cells = new Map<string, { x: number; y: number }>();
		for (const pos of context.stateGame.winAllLines.flat()) cells.set(`${pos.reel}-${pos.row}`, cellPoint(pos));
		for (const c of cells.values()) drawFrame(g, c.x, c.y, 400, step);
		if (!line) return;
		line.nodes.forEach((n, i) => drawFrame(g, n.x, n.y, ignite[i] ?? -1, step));
	};

	// badge + plaque geometry
	const start = $derived(line ? line.path[0] : { x: 0, y: 0 });
	const end = $derived(line ? line.path[line.path.length - 1] : { x: 0, y: 0 });
	const badgePop = $derived(reduced ? 1 : backOut(Math.min(1, elapsed / 200)));
	const plaquePop = $derived(endAge < 0 ? 0 : reduced ? 1 : backOut(Math.min(1, endAge / 260)));
	const mult = $derived(data && data.multiplier > 1 ? data.multiplier : 0);
	const multPulse = $derived(1 + Math.max(0, Math.sin(now / 140)) * 0.12);
	const BADGE_R = SYMBOL_SIZE * 0.16;
	const PLAQUE = { w: SYMBOL_SIZE * 1.05, h: SYMBOL_SIZE * 0.36 };
	// keep the plaque inside the board column at the right edge
	const plaqueX = $derived(end.x - PLAQUE.w * 0.5 + REEL_PITCH * 0.08);
	const plaqueY = $derived(Math.max(SYMBOL_SIZE * 0.5 + PLAQUE.h * 0.5, Math.min(SYMBOL_SIZE * 3.5 - PLAQUE.h * 0.5, end.y + SYMBOL_SIZE * 0.36)));

	const drawBadge = (g: import('pixi.js').Graphics) => {
		g.circle(0, 0, BADGE_R + 3).fill({ color: 0x0b0b0a, alpha: 0.8 });
		g.circle(0, 0, BADGE_R).fill({ color: 0x141310 }).stroke({ width: 3, color: 0xcfcabf });
		g.circle(0, 0, BADGE_R - 5).stroke({ width: 1, color: 0x8f8a7f });
	};
	const drawPlaque = (g: import('pixi.js').Graphics) => {
		const { w, h } = PLAQUE;
		g.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 6).fill({ color: 0x000000, alpha: 0.55 });
		g.roundRect(-w / 2, -h / 2, w, h, 5).fill({ color: 0x141310 }).stroke({ width: 3, color: 0xcfcabf });
		g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, 3).stroke({ width: 1, color: 0x8f8a7f });
		// ticket notches
		g.circle(-w / 2, 0, h * 0.18).fill({ color: 0x0b0b0a });
		g.circle(w / 2, 0, h * 0.18).fill({ color: 0x0b0b0a });
	};
	const drawChip = (g: import('pixi.js').Graphics) => {
		g.roundRect(-30, -17, 60, 34, 17).fill({ color: 0xf2eee4 }).stroke({ width: 2, color: 0x0b0b0a });
	};

	// --------------------------------------------------------- multi-line banner
	const banner = $derived(context.stateGame.winBanner);
	let bannerAt = $state(0);
	$effect(() => {
		if (banner > 0) bannerAt = performance.now();
	});
	const bannerAge = $derived(banner > 0 ? (reduced ? 1e6 : now - bannerAt) : -1);
	const bannerX = $derived(bannerAge < 0 ? 0 : -(1 - backOut(Math.min(1, bannerAge / 320))) * REEL_PITCH * 2.4);
	const center = cellPoint({ reel: 1, row: 2 });
	const drawBanner = (g: import('pixi.js').Graphics) => {
		const w = REEL_PITCH * 2.2;
		const h = SYMBOL_SIZE * 0.9;
		g.rect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8).fill({ color: 0x000000, alpha: 0.6 });
		g.rect(-w / 2, -h / 2, w, h).fill({ color: 0x0b0b0a, alpha: 0.96 }).stroke({ width: 3, color: 0xcfcabf });
		g.rect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14).stroke({ width: 1, color: 0x8f8a7f });
	};
	const t = stateI18nDerived.translate;
</script>

<Graphics draw={(g) => draw(g)} />

{#if line && data}
	<Container x={start.x} y={start.y} scale={badgePop}>
		<Graphics draw={drawBadge} />
		<Text anchor={0.5} y={1} text={String(data.lineIndex)} style={silverText(SYMBOL_SIZE * 0.2)} />
	</Container>
	<Container x={plaqueX} y={plaqueY} scale={plaquePop} visible={plaquePop > 0.01}>
		<Graphics draw={drawPlaque} />
		<Text anchor={0.5} y={1} text={bookEventAmountToCurrencyString(count.current)} style={silverText(SYMBOL_SIZE * 0.19)} />
		{#if mult}
			<Container x={-PLAQUE.w / 2 - 36} y={0} scale={multPulse}>
				<Graphics draw={drawChip} />
				<Text anchor={0.5} y={1} text={`×${mult}`} style={{ fontFamily: 'Limelight, serif', fontSize: 22, fill: 0x0b0b0a }} />
			</Container>
		{/if}
	</Container>
{/if}

{#if banner > 0}
	<Container x={center.x + bannerX} y={center.y} alpha={Math.min(1, bannerAge / 160)}>
		<Graphics draw={drawBanner} />
		<Text anchor={0.5} y={-SYMBOL_SIZE * 0.2} text={t('LINE WINS')} style={silverText(SYMBOL_SIZE * 0.14)} />
		<Text anchor={0.5} y={SYMBOL_SIZE * 0.12} text={bookEventAmountToCurrencyString(banner)} style={silverText(SYMBOL_SIZE * 0.32)} />
	</Container>
{/if}
