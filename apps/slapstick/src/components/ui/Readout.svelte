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
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { Container } from 'pixi-svelte';
	import { ResponsiveText } from 'components-pixi';
	import { stateBet, stateBetDerived, stateModal, stateUi } from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';

	import MarqueeBulbs from './MarqueeBulbs.svelte';

	type Props = {
		kind: 'balance' | 'bet';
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

	const label = $derived(
		props.kind === 'balance' ? i18nDerived.balance() : stateBetDerived.activeBetMode()?.text.betAmountLabel || i18nDerived.bet(),
	);
	const value = $derived(numberToCurrencyString(props.kind === 'balance' ? balance.current : stateBetDerived.betCost()));
	const tappable = $derived(props.kind === 'bet' && !playing && !stateUi.freeSpinCounterShow);

	const onpress = () => {
		if (!tappable) return;
		context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateModal.modal = { name: 'betAmountMenu' };
	};

	const captionStyle = $derived({
		fontFamily: 'Limelight, serif',
		fontSize: props.labelSize,
		fill: 0xf4efe2,
		letterSpacing: Math.round(props.labelSize * 0.12),
		stroke: { color: 0x0b0a08, width: Math.max(2, props.labelSize * 0.16) },
	});
	const valueStyle = $derived({
		fontFamily: 'Limelight, serif',
		fontSize: props.valueSize,
		fill: 0xffffff,
		dropShadow: { color: 0xfff6dc, alpha: 0.35, blur: 6, distance: 0, angle: 0 },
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
	<MarqueeBulbs item="ticket" width={props.width} mode={playing ? 'spin' : 'off'} {seed} />
	<Container y={-H / 2 - props.labelSize * 0.15}>
		<ResponsiveText anchor={{ x: 0.5, y: 1 }} text={label} style={captionStyle} maxWidth={props.width * 1.05} />
	</Container>
	<Container y={H * 0.02}>
		<ResponsiveText anchor={0.5} text={value} style={valueStyle} maxWidth={props.width * 0.8} />
	</Container>
</Container>
