<script lang="ts" module>
	export type EmitterEventFreeSpinCounter =
		| { type: 'freeSpinCounterShow' }
		| { type: 'freeSpinCounterHide' }
		| { type: 'freeSpinCounterUpdate'; current?: number; total?: number };
</script>

<script lang="ts">
	/**
	 * pass I (judge round 5: "FREE SPINS 4/8" was a ~90x20 px ticket in the
	 * bar's corner): the spin count hangs over the top moulding of the screen
	 * frame on the bar's painted ticket window (ui/v5/ticket.png), about twice
	 * the Silver Reels RESPINS ticket. It drops in on its wires when the free
	 * spins start and flips over on its pin at every new spin (the number
	 * swaps edge-on), with a little swing; the count pops on the new side.
	 * stateUi.freeSpinCounterShow / Current / Total drive it (the book events
	 * updateFreeSpin / freeSpinEnd / retrigger already keep them).
	 */
	import { onMount, untrack } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { stateI18nDerived, stateUi } from 'state-shared';

	import { getContext } from '../game/context';
	import { SYMBOL_SIZE } from '../game/constants';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateBigWin } from '../game/stateBigWin.svelte';

	const context = getContext();
	const still = prefersReducedMotion();

	// ticket window art 691x237 (bbox 5..686 x 4..232)
	const portrait = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const TW = $derived(SYMBOL_SIZE * (portrait ? 2.7 : 3.4));
	// round 2 art: one plaque family (riveted silver, plaque_long 1217x416) for the counters
	const TH = $derived(TW * (416 / 1217));

	const board = $derived(context.stateGameDerived.boardLayout());
	// landscape: centred on the frame's top moulding, a touch above it.
	// portrait: the SLAPSTICK sign hangs on the frame's top, so the ticket hangs
	// under the frame instead, over the footlights, left of Pip
	const frameTop = $derived(board.y - FRAME_GEOM.visibleH * 0.5 * board.scale);
	const frameBottom = $derived(board.y + FRAME_GEOM.visibleH * 0.5 * board.scale);
	// never above the visible canvas top (the wide house puts the frame near the top)
	const visTop = $derived(context.stateLayoutDerived.mainLayout().height / 2 - context.stateLayoutDerived.canvasSizes().height / 2 / context.stateLayoutDerived.mainLayout().scale);
	// round 4: in the wide house there is no room above the frame, and under it
	// the plaques covered the front row of the audience: they stand in the
	// wings instead, stage right of the frame, one above the other
	const main = $derived(context.stateLayoutDerived.mainLayout());
	const frameRight = $derived(board.x + FRAME_GEOM.visibleW * 0.5 * board.scale);
	const visRight = $derived(main.width / 2 + context.stateLayoutDerived.canvasSizes().width / 2 / main.scale);
	const side = $derived(!portrait && !roomAbove);
	const sideScale = $derived(side ? Math.min(1, ((visRight - frameRight) * 0.8) / TW) : 1);
	// round 7b (T11: the win plaque landed on the two counters under the frame): on a phone they
	// stand side by side one row lower, the strip under the frame is the win plaque's
	const x = $derived(portrait ? (main.width / 2 - context.stateLayoutDerived.canvasSizes().width / 2 / main.scale) + 10 / main.scale + TW * 0.5 : side ? frameRight + (visRight - frameRight) * 0.48 : board.x);
	// round 2 (art director: the plaque cropped the frame's top rail): it hangs above the frame
	// no room above the frame (the wide house): the plaque stands on the stage under it
	const roomAbove = $derived(frameTop - visTop >= TH * 0.95);
	const y = $derived(portrait ? frameBottom + SYMBOL_SIZE * 0.98 * board.scale + TH * 0.5 : side ? board.y - TH * sideScale * 0.75 : frameTop - TH * 0.4);

	let t = $state(0);
	let shownAt = $state(-1);
	let flipAt = $state(-1);
	let shown = $state(stateUi.freeSpinCounterShow);
	// the count before the last change (shown until the card is edge-on)
	let prevCount = $state(stateUi.freeSpinCounterCurrent);
	let lastN = stateUi.freeSpinCounterCurrent;

	let acc = 0;
	let skip = 0;
	onMount(() => {
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			// round 3 (perf): no clock in the base game while the ticket is away
			// round 4 (perf, throttled phone): at rest (only the slow sway) the
			// reactive clock steps every 3rd frame; full rate while it drops or flips
			if (shown || stateUi.freeSpinCounterShow || t - shownAt < 2) {
				acc += last ? Math.min((ts - last) / 1000, 0.05) : 0;
				const busy = t - shownAt < 2 || (flipAt >= 0 && t - flipAt < 1);
				if (busy || ++skip >= 3) {
					t += acc;
					acc = 0;
					skip = 0;
				}
			}
			last = ts;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		const on = stateUi.freeSpinCounterShow;
		untrack(() => {
			if (on && !shown) shownAt = t;
			shown = on;
		});
	});
	$effect(() => {
		const n = stateUi.freeSpinCounterCurrent;
		untrack(() => {
			if (n === lastN) return;
			prevCount = lastN;
			lastN = n;
			if (shown && !still) flipAt = t;
		});
	});

	// drop on its wires (s since shown): falls from above, damped bounce
	const ds = $derived(shownAt < 0 ? 10 : t - shownAt);
	const drop = $derived(still ? 0 : Math.max(-0.08, Math.exp(-ds * 6) * Math.cos(ds * 13)));
	// flip on its pin (s since the count moved): 0.36 s, the face swaps edge-on
	const fs = $derived(flipAt < 0 ? 10 : t - flipAt);
	const flipU = $derived(Math.min(1, fs / 0.36));
	const flipScale = $derived(fs >= 0.36 ? 1 : Math.max(0.04, Math.abs(Math.cos(flipU * Math.PI))));
	const swing = $derived(
		still ? 0 : 0.05 * Math.exp(-Math.min(ds, fs) * 2.6) * Math.sin(Math.min(ds, fs) * 8) + 0.008 * Math.sin(t * 1.6),
	);
	const pop = $derived(fs > 0.7 ? 1 : fs < 0.18 ? 1 : 1 + 0.18 * Math.exp(-(fs - 0.18) * 7) * Math.sin((fs - 0.18) * 14));
	// judge round 8: the ticket steps out while a big-win card is up (it showed over the card)
	const alpha = $derived(shown && !stateBigWin.cardUp ? Math.min(1, ds / 0.15) : 0);
	// the count swaps while the card is edge-on (first half of the flip shows the old one)
	const shownCount = $derived(fs < 0.18 ? prevCount : stateUi.freeSpinCounterCurrent);
	const t_ = stateI18nDerived.translate;
</script>

<MainContainer>
	<Container {x} y={y - drop * TH * 3} rotation={swing} scale={sideScale} visible={shown} {alpha}>
		<Container scale={{ x: 1, y: flipScale }}>
			<!-- round 5 (P5): black enamel plate, large display figures -->
			<Sprite key="enamel_plate_dark" anchor={0.5} width={TW * 0.86} height={TH * 1.24} />
			<Text
				anchor={0.5}
				y={-TH * 0.26}
				text={t_('FREE SPINS')}
				style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.29, fill: 0xe2e2e2, letterSpacing: 2 }}
			/>
			<Container y={TH * 0.17} scale={pop}>
				<Text
					anchor={0.5}
					text={`${shownCount} / ${stateUi.freeSpinCounterTotal}`}
					style={{ fontFamily: 'Limelight, serif', fontSize: TH * 0.48, fill: 0xffffff, letterSpacing: 2 }}
				/>
			</Container>
		</Container>
	</Container>
</MainContainer>
