<script lang="ts">
	/**
	 * SLAPSTICK phone-landscape bar: a short screen, so the controls stand in two
	 * columns at the sides, straight on the stage (the console plate is a
	 * horizontal nine-slice and cannot stand upright), leaving the screen free:
	 *   left: menu · BUY BONUS sign · sound · balance ticket
	 *   right: autoplay · big SPIN reel · turbo · − bet +
	 *   bottom centre: the WIN plaque
	 * Touch targets ~60 px on a 390 px tall phone.
	 */
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import BuyBonusSign from './BuyBonusSign.svelte';

	const props: LayoutUiProps = $props();
	const context = getContext();

	const W = 1920;
	const H = $derived(context.stateLayoutDerived.mainLayoutStandard().height);
	const BTN = 1.05;
	const LABEL = 0.62;
	const LX = 125;
	const RX = W - 170;
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<!-- left console -->
	<Container x={LX} y={H - 900} scale={BTN}>
		{@render props.buttonMenu({ anchor: 0.5 })}
	</Container>
	<Container x={LX} y={H - 690} scale={0.95} rotation={0}>
		<BuyBonusSign anchor={0.5} />
	</Container>
	<Container x={LX} y={H - 480} scale={BTN * 0.9}>
		{@render props.buttonSoundSwitch({ anchor: 0.5 })}
	</Container>
	<Container x={LX} y={H - 200 - (135 * LABEL) / 2} scale={LABEL}>
		{@render props.amountBalance({ stacked: true })}
	</Container>

	<!-- right console -->
	<Container x={RX} y={H - 880} scale={BTN}>
		{@render props.buttonAutoSpin({ anchor: 0.5 })}
	</Container>
	<Container x={RX} y={H - 640} scale={1.45}>
		{@render props.buttonBet({ anchor: 0.5 })}
	</Container>
	<Container x={RX} y={H - 400} scale={BTN}>
		{@render props.buttonTurbo({ anchor: 0.5 })}
	</Container>
	<Container x={RX} y={H - 230 - (135 * LABEL * 0.9) / 2} scale={LABEL * 0.9}>
		{@render props.amountBet({ stacked: true })}
	</Container>
	<Container x={RX - 80} y={H - 100} scale={BTN * 0.75}>
		{@render props.buttonDecrease({ anchor: 0.5 })}
	</Container>
	<Container x={RX + 80} y={H - 100} scale={BTN * 0.75}>
		{@render props.buttonIncrease({ anchor: 0.5 })}
	</Container>

	<!-- the win, bottom centre -->
	<Container x={W / 2} y={H - 135} scale={0.75}>
		{@render props.amountWin({ stacked: true })}
	</Container>
</MainContainer>

{#if stateUi.menuOpen}
	<Rectangle
		eventMode="static"
		cursor="pointer"
		alpha={0.5}
		anchor={0.5}
		backgroundColor={BLACK}
		width={context.stateLayoutDerived.canvasSizes().width}
		height={context.stateLayoutDerived.canvasSizes().height}
		x={context.stateLayoutDerived.canvasSizes().width * 0.5}
		y={context.stateLayoutDerived.canvasSizes().height * 0.5}
		onpointerup={() => (stateUi.menuOpen = false)}
	/>
	<MainContainer standard alignVertical="bottom">
		<Container x={LX + 230} y={H - 900}>
			{#each [props.buttonPayTable, props.buttonGameRules, props.buttonSettings, props.buttonSoundSwitch, props.buttonMenuClose] as btn, i (i)}
				<Container scale={BTN} y={i * 170}>
					{@render btn({ anchor: 0.5 })}
				</Container>
			{/each}
		</Container>
	</MainContainer>
{/if}
