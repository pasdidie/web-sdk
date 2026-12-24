<script lang="ts">
	/**
	 * Bar readout (BALANCE / BET / WIN) on the worn steel pill of the UI kit.
	 * Review lessons from SLAPSTICK / WYRMGOLD: caption ABOVE the window in
	 * bronze, the value alone fills it in white (never gold on gold), shrinking
	 * only when long. Life: the pill rim breathes ember (AnvilPill), the WIN
	 * value counts up and its window flares on every rise; tap BET while idle
	 * opens the bet menu (like the shared LabelBet).
	 */
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { Rectangle as PixiRectangle } from 'pixi.js';
	import { Container, Sprite } from 'pixi-svelte';
	import { stateBet, stateBetDerived, stateModal, stateUi } from 'state-shared';
	import { bookEventAmountToCurrencyString, numberToCurrencyString } from 'utils-shared/amount';
	import { getContext } from 'components-ui-pixi/src/context';
	import { i18nDerived } from 'components-ui-pixi/src/i18n/i18nDerived';

	import AnvilPill from './AnvilPill.svelte';
	import SharpText from './SharpText.svelte';

	type Props = {
		kind: 'balance' | 'bet' | 'win';
		/** pill width in stage px; the height follows the art (778 x 227) */
		width: number;
		labelSize: number;
		valueSize: number;
		x?: number;
		y?: number;
	};
	const props: Props = $props();
	const context = getContext();
	const H = $derived(props.width * (227 / 778));
	const playing = $derived(!context.stateXstateDerived.isIdle());

	const balance = new Tween(stateBet.balanceAmount);
	$effect(() => {
		balance.set(stateBet.balanceAmount);
	});
	const win = new Tween(stateBet.winBookEventAmount, { duration: 600, easing: cubicOut });
	const flare = new Tween(0);
	$effect(() => {
		const v = stateBet.winBookEventAmount;
		if (v < win.current) {
			win.set(v, { duration: 0 });
			return;
		}
		if (v > win.current && props.kind === 'win') {
			flare.set(1, { duration: 0 });
			flare.set(0, { duration: 700, easing: cubicOut });
		}
		win.set(v);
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
	const tappable = $derived(props.kind === 'bet' && !playing && !stateUi.freeSpinCounterShow);
	const onpress = () => {
		if (!tappable) return;
		context.eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateModal.modal = { name: 'betAmountMenu' };
	};

	const captionStyle = $derived({
		fontFamily: 'Barlow Condensed, sans-serif',
		fontWeight: '700' as const,
		fontSize: props.labelSize,
		fill: 0xe0a95c,
		letterSpacing: Math.round(props.labelSize * 0.16),
		stroke: { color: 0x0b0806, width: Math.max(2, props.labelSize * 0.18) },
	});
	const valueStyle = $derived({
		fontFamily: 'Barlow Condensed, sans-serif',
		fontWeight: '700' as const,
		fontSize: props.valueSize,
		fill: 0xffffff,
		stroke: { color: 0x0b0806, width: Math.max(2, props.valueSize * 0.08) },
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
	<AnvilPill width={props.width} height={H} />
	{#if flare.current > 0.01}
		<Sprite anchor={0.5} key="ui_pill_1" width={props.width} height={H} tint={0xffb04a} blendMode="add" alpha={flare.current * 0.45} />
	{/if}
	<Container y={-H / 2 - props.labelSize * 0.1}>
		<SharpText anchor={{ x: 0.5, y: 1 }} text={label} style={captionStyle} maxWidth={props.width * 1.05} />
	</Container>
	<Container y={H * 0.01} scale={1 + flare.current * 0.08}>
		<SharpText anchor={0.5} text={value} style={valueStyle} maxWidth={props.width * 0.78} />
	</Container>
</Container>
