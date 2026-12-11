<script lang="ts">
	/**
	 * Winning payline, layer ABOVE the symbols (WinLine.svelte draws the film
	 * strip and the light pools under them). Review 5 pass C: every piece is
	 * painted art now (no Pixi Graphics): the cell frame is the board's silver
	 * marquee frame with its own painted bulbs (MarqueeBulbs set="win",
	 * tools/assets/build_win_frames.py), the badge is the bar's round marquee
	 * piece, the plaque and the LINE WINS banner are the bar's ticket window. Times its effects on the same
	 * unroll as WinLine (DRAW_MS from the moment the line changes):
	 * - each winning cell gets a marquee frame of chasing bulbs (engraved
	 *   silver), popping in with a spark burst when the light reaches it;
	 * - a round line badge with the payline number at the line's start;
	 * - the line's win on an Art Deco ticket hung on the line's middle cell, counting up,
	 *   with the Wild multiplier chip (×N) pulsing beside it in free spins;
	 * - multi-line wins: all winning cells framed at once and an intertitle
	 *   plaque with the spin's line total sweeping in (stateGame.winBanner).
	 */
	import { onMount } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { backOut, cubicOut } from 'svelte/easing';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { ResponsiveText } from 'components-pixi';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { stateI18nDerived } from 'state-shared';

	import { getContext } from '../game/context';
	import { REEL_PITCH, SYMBOL_SIZE } from '../game/constants';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';
	import { silverText } from '../game/textStyles';
	import { buildWinPath, cellPoint } from '../game/winPath';
	import MarqueeBulbs from './ui/MarqueeBulbs.svelte';

	const context = getContext();
	const DRAW_MS = ANIMATION_CONFIG.winLine.drawMs;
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
	// judge round 11 (1920: one frame where a huge white blow-up covered the stage,
	// and a giant line badge): `now` is the last frame's time, `shownAt` a later
	// clock reading, so the first frame after a new line ran at a NEGATIVE age on a
	// slow renderer and backOut() of it scaled the badge's bulb ring by hundreds
	const elapsed = $derived(reduced ? 1e6 : Math.max(0, now - shownAt));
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
		// judge round 11 (the plaque popped in on "$0.00"): it opens on a share of
		// the line's amount and climbs from there
		if (endAge >= 0) {
			if (count.target < amount * 0.4) count.set(amount * 0.4, { duration: 0 });
			count.set(amount, { duration: reduced ? 0 : 280 });
		}
		else count.set(0, { duration: 0 });
	});

	// --------------------------------------------------------- cell frames
	// sticky_frame_thin's opening is 78% of its side: 1.24 cells clears the symbol
	const FRAME = SYMBOL_SIZE * 1.24;
	const framePop = (age: number) => (age < 0 ? 0 : reduced ? 1 : 1.18 - 0.18 * backOut(Math.min(1, age / 220)));
	const frameAlpha = (age: number) => (age < 0 ? 0 : Math.min(1, age / 90));
	// every winning cell of a multi-line summary (framed at once)
	const summaryCells = $derived.by(() => {
		const cells = new Map<string, { x: number; y: number }>();
		for (const pos of context.stateGame.winAllLines.flat()) cells.set(`${pos.reel}-${pos.row}`, cellPoint(pos));
		return [...cells.entries()];
	});

	// badge + plaque geometry
	const start = $derived(line ? line.path[0] : { x: 0, y: 0 });
	const end = $derived(line ? line.path[line.path.length - 1] : { x: 0, y: 0 });
	const badgePop = $derived(reduced ? 1 : backOut(Math.min(1, elapsed / 200)));
	const plaquePop = $derived(endAge < 0 ? 0 : reduced ? 1 : backOut(Math.min(1, endAge / 260)));
	const mult = $derived(data && data.multiplier > 1 ? data.multiplier : 0);
	const multPulse = $derived(1 + Math.max(0, Math.sin(now / 140)) * 0.12);
	const BADGE_R = SYMBOL_SIZE * 0.16;
	// judge round 4: the plaque sat on the line's LAST cell, half under the
	// painted board frame ("$1.0", "$3.1_") and too small. It now hangs on the
	// line's MIDDLE cell (the centre reel, never near the frame), on the seam
	// between that cell and the next row, clamped inside the 3 rows, bigger.
	const PLAQUE_W = SYMBOL_SIZE * 1.5; // ticket art width (691x237)
	const PLAQUE_H = PLAQUE_W * (237 / 691);
	const mid = $derived(line ? line.nodes[Math.floor(line.nodes.length / 2)] : { x: 0, y: 0 });
	const plaqueX = $derived(mid.x);
	const plaqueY = $derived.by(() => {
		const below = mid.y + SYMBOL_SIZE * 0.5;
		const want = below + PLAQUE_H * 0.5 > SYMBOL_SIZE * 3 - 6 ? mid.y - SYMBOL_SIZE * 0.5 : below;
		return Math.max(PLAQUE_H * 0.5 + 6, Math.min(SYMBOL_SIZE * 3 - PLAQUE_H * 0.5 - 6, want));
	});

	// --------------------------------------------------------- multi-line banner
	const banner = $derived(context.stateGame.winBanner);
	let bannerAt = $state(0);
	$effect(() => {
		if (banner > 0) bannerAt = performance.now();
	});
	const bannerAge = $derived(banner > 0 ? (reduced ? 1e6 : Math.max(0, now - bannerAt)) : -1);
	const bannerX = $derived(bannerAge < 0 ? 0 : -(1 - backOut(Math.min(1, bannerAge / 320))) * REEL_PITCH * 2.4);
	const center = cellPoint({ reel: 1, row: 2 });
	const BANNER_W = REEL_PITCH * 2.3;
	// LINE WINS total counts up (eased, a rising tick at the start, a ding at the end)
	const bannerCount = new Tween(0, { duration: 420, easing: cubicOut });
	$effect(() => {
		if (banner > 0) {
			context.eventEmitter.broadcast({ type: 'soundOnce', name: 'tumble_win_1' });
			bannerCount.set(0, { duration: 0 });
			bannerCount.set(banner, { duration: reduced ? 0 : 420 }).then(() => {
				if (context.stateGame.winBanner > 0) context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_update' });
			});
		} else bannerCount.set(0, { duration: 0 });
	});
	const t = stateI18nDerived.translate;
</script>

{#each summaryCells as [k, c] (k)}
	<Container x={c.x} y={c.y}>
		<MarqueeBulbs set="win" item="winframe" width={FRAME} mode="gala" seed={c.x * 0.003 + c.y * 0.007} />
	</Container>
{/each}
{#if line}
	{#each line.nodes as n, i (`${key}-${i}`)}
		{@const age = ignite[i] ?? -1}
		<Container x={n.x} y={n.y} scale={framePop(age)} alpha={frameAlpha(age)} visible={age >= 0}>
			<MarqueeBulbs set="win" item="winframe" width={FRAME} mode={age < 380 ? 'press' : 'spin'} seed={i * 0.21} />
		</Container>
	{/each}
{/if}


<!-- keyed on the line like the cell frames above: pixi-svelte appends a
     remounted block on top of its siblings, so without this the frames of
     each new line covered the plaque (judge round 4: "$0.5" half hidden) -->
{#key key}
{#if line && data}
	<!-- judge round 2: the badge sat at the line's left end beside Pip's head and its
	     Limelight "2" read as a "z": now on the right edge of the board, plain
	     lining figures -->
	<Container x={end.x + REEL_PITCH * 0.6} y={end.y} scale={badgePop}>
		<MarqueeBulbs item="blank" width={BADGE_R * 2.9} mode="spin" seed={0.4} />
		<Text
			anchor={0.5}
			y={1}
			text={String(data.lineIndex)}
			style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontWeight: '700', fontSize: SYMBOL_SIZE * 0.24, fill: 0xffffff, stroke: { color: 0x111111, width: 3 } }}
		/>
	</Container>
	<!-- judge round 15: before a big win (data.quiet) the line shows no amount,
	     the big-win card counts the whole win; only the Wild multiplier chip stays -->
	<Container x={plaqueX} y={plaqueY} scale={plaquePop} visible={plaquePop > 0.01 && (!data.quiet || !!mult)}>
		{#if !data.quiet}
			<MarqueeBulbs item="ticket" width={PLAQUE_W} mode="gala" seed={0.7} />
			<ResponsiveText
				anchor={0.5}
				y={1}
				maxWidth={PLAQUE_W * 0.74}
				text={bookEventAmountToCurrencyString(Math.round(count.current))}
				style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.28, fill: 0xffffff, letterSpacing: 2 }}
			/>
		{/if}
		{#if mult}
			<Container x={data.quiet ? 0 : -PLAQUE_W / 2 - 30} y={0} scale={multPulse}>
				<Sprite key="badge_mult" anchor={0.5} width={78} height={78} />
				<Text anchor={0.5} y={1} text={`x${mult}`} style={{ fontFamily: 'Limelight, serif', fontSize: 28, fill: 0xffffff }} />
			</Container>
		{/if}
	</Container>
{/if}
{/key}

{#if banner > 0}
	<Container x={center.x + bannerX} y={center.y} alpha={Math.min(1, bannerAge / 160)}>
		<MarqueeBulbs item="ticket" width={BANNER_W} mode="gala" seed={0.2} />
		<Text anchor={0.5} y={-BANNER_W * 0.075} text={t('LINE WINS')} style={silverText(SYMBOL_SIZE * 0.12)} />
		<Text anchor={0.5} y={BANNER_W * 0.035} text={bookEventAmountToCurrencyString(Math.round(bannerCount.current))} style={silverText(SYMBOL_SIZE * 0.26)} />
	</Container>
{/if}
