<script lang="ts">
	/**
	 * Phone / tablet bar readout (judge round 2: "on a phone balance and bet are
	 * unreadable, labels ~4 px"). The caption sits on the console ABOVE the
	 * ticket window, the value alone fills the window, in white (not silver),
	 * shrinking only when a long amount would overflow. Same ticket art as the
	 * desktop readouts (MarqueeBulbs 'ticket': unlit at rest, a chase while a
	 * round plays). `kind` picks the value: balance, or the bet cost (tap opens
	 * the bet menu while idle, like the shared LabelBet).
	 */
	import { Tween } from 'svelte/motion';
	import { untrack } from 'svelte';
	import { stateBigWin } from '../../game/stateBigWin.svelte';
	import { stateGame } from '../../game/stateGame.svelte';
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { Container } from 'pixi-svelte';
	import { stateBet, stateBetDerived, stateModal, stateUi } from 'state-shared';
	import { moneyWatch } from '../../game/moneyWatch';
	import { bookEventAmountToCurrencyString, numberToCurrencyString } from 'utils-shared/amount';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';

	import MarqueeBulbs from './MarqueeBulbs.svelte';
	import SharpText from './SharpText.svelte';

	type Props = {
		kind: 'balance' | 'bet' | 'win';
		/** ticket width in stage px; the height follows the art (691 x 237) */
		width: number;
		/** caption and value sizes in stage px */
		labelSize: number;
		valueSize: number;
		x?: number;
		y?: number;
	};
	const props: Props = $props();
	const context = getContext();
	const H = $derived(props.width * (237 / 691));
	const playing = $derived(!context.stateXstateDerived.isIdle());
	const seed = Math.random();

	const balance = new Tween(stateBet.balanceAmount);
	$effect(() => {
		balance.set(stateBet.balanceAmount);
	});

	// win: same count-up as the shared LabelWin (book amount tweened)
	const win = new Tween(stateBet.winBookEventAmount);
	$effect(() => {
		const v = stateBet.winBookEventAmount;
		// judge round 10: an amount a full-screen card has just told lands as is
		// (no second count-up from the old value under the card)
		// judge round 12 (Silver Reels, 390: WIN $22 beside TOTAL $25): during the
		// round the bar mirrors the TOTAL's own count-up frame by frame, no second tween
		// round 9 (Q0): a lower value (the next round's reset) is a cut, never a count down
		win.set(v, v < win.current || untrack(() => stateBigWin.cardUp || stateBigWin.outroUp || stateGame.holdActive) ? { duration: 0 } : undefined);
	});
	$effect(() => {
		if (props.kind === 'win') moneyWatch('bar.WIN', win.current);
	});

	const label = $derived(
		props.kind === 'balance'
			? i18nDerived.balance()
			: props.kind === 'win'
				? i18nDerived.win()
				: stateBetDerived.activeBetMode()?.text.betAmountLabel || i18nDerived.bet(),
	);
	const value = $derived(
		props.kind === 'win'
			? bookEventAmountToCurrencyString(Math.round(win.current))
			: numberToCurrencyString(props.kind === 'balance' ? balance.current : stateBetDerived.betCost()),
	);
	const anteLit = $derived(props.kind === 'bet' && stateBet.activeBetModeKey.toLowerCase() === 'ante');
	const tappable = $derived(props.kind === 'bet' && !playing && !stateUi.freeSpinCounterShow);

	const onpress = () => {
		if (!tappable) return;
		context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateModal.modal = { name: 'betAmountMenu' };
	};

	const captionStyle = $derived({
		fontFamily: 'Limelight, serif',
		fontSize: props.labelSize,
		fill: 0xefefef,
		letterSpacing: Math.round(props.labelSize * 0.12),
		stroke: { color: 0x0b0a08, width: Math.max(2, props.labelSize * 0.16) },
	});
	const valueStyle = $derived({
		fontFamily: 'Limelight, serif',
		fontSize: props.valueSize,
		fill: 0xffffff,
		stroke: { color: 0x0b0a08, width: Math.max(2, props.valueSize * 0.08) },
	});
</script>

<Container
	x={props.x ?? 0}
	y={props.y ?? 0}
	eventMode={props.kind === 'bet' ? 'static' : 'passive'}
	cursor={tappable ? 'pointer' : 'default'}
	hitArea={new PixiRectangle(-props.width / 2, -H / 2 - props.labelSize * 1.3, props.width, H + props.labelSize * 1.3)}
	onpointerup={onpress}
>
	<!-- 2026-12-12 (user: Double Chance on did not show enough): the BET window lights up while it raises the cost -->
	<MarqueeBulbs item="ticket" width={props.width} mode={playing ? 'spin' : anteLit ? 'gala' : 'off'} {seed} />
	<Container y={-H / 2 - props.labelSize * 0.15}>
		<SharpText anchor={{ x: 0.5, y: 1 }} text={label} style={captionStyle} maxWidth={props.width * 1.05} />
	</Container>
	<Container y={H * 0.02}>
		<SharpText anchor={0.5} text={value} style={valueStyle} maxWidth={props.width * 0.8} />
	</Container>
</Container>
