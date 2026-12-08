<script lang="ts">
	/**
	 * SLAPSTICK phone-landscape bar: a short screen, so the controls stand in two
	 * columns at the sides, straight on the stage (the console plate is a
	 * horizontal nine-slice and cannot stand upright), leaving the screen free:
	 *   left: menu · BUY BONUS sign · sound · balance ticket
	 *   right: autoplay · big SPIN reel · turbo · − bet +
	 *   bottom centre: the WIN plaque
	 * Touch targets ~60 px on a 390 px tall phone.
	 * Guideline 24 (Stake popouts S 400x225 / L 640x360): below a ~365 px tall
	 * canvas the main layout scale drops under 0.34 and the regular sizes give ~5 px
	 * text and 25 px buttons, so a COMPACT arrangement takes over: everything
	 * bigger (tickets ~1.9x, BUY BONUS sign 1.7x, buttons ~1.15x), spin reel,
	 * autoplay / turbo and - bet + packed in the free strip right of the
	 * frame, menu / sound / sign / balance left, win under the board.
	 */
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import BuyBonusSign from './BuyBonusSign.svelte';
	import FsHide from './FsHide.svelte';

	const props: LayoutUiProps = $props();
	const context = getContext();

	const W = 1920;
	const H = $derived(context.stateLayoutDerived.mainLayoutStandard().height);
	const BTN = 1.05;
	const LABEL = 0.62;
	const LX = 125;
	const RX = W - 170;

	const compact = $derived(context.stateLayoutDerived.mainLayoutStandard().scale < 0.34);
	// compact (popout S) positions, main units; ticket y = top of the panel
	const C = {
		menu: { x: 110, y: 250, s: 1.15 },
		sound: { x: 295, y: 250, s: 1.0 },
		sign: { x: 235, y: 450, s: 1.65 },
		balance: { x: 235, y: 860, s: 1.2 },
		auto: { x: 1545, y: 120, s: 1.15 },
		turbo: { x: 1805, y: 120, s: 1.15 },
		spin: { x: 1675, y: 390, s: 1.85 },
		bet: { x: 1675, y: 590, s: 1.2 },
		dec: { x: 1540, y: 900, s: 1.2 },
		inc: { x: 1810, y: 900, s: 1.2 },
		win: { x: W / 2, y: 875, s: 1.2 },
	};
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
{#if compact}
	<Container x={C.menu.x} y={C.menu.y} scale={C.menu.s}>
		{@render props.buttonMenu({ anchor: 0.5 })}
	</Container>
	<Container x={C.sound.x} y={C.sound.y} scale={C.sound.s}>
		{@render props.buttonSoundSwitch({ anchor: 0.5 })}
	</Container>
	<Container x={C.sign.x} y={C.sign.y} scale={C.sign.s}>
		<BuyBonusSign anchor={0.5} />
	</Container>
	<Container x={C.balance.x} y={C.balance.y} scale={C.balance.s}>
		{@render props.amountBalance({ stacked: true })}
	</Container>

	<Container x={C.auto.x} y={C.auto.y} scale={C.auto.s}>
		{@render props.buttonAutoSpin({ anchor: 0.5 })}
	</Container>
	<Container x={C.turbo.x} y={C.turbo.y} scale={C.turbo.s}>
		{@render props.buttonTurbo({ anchor: 0.5 })}
	</Container>
	<Container x={C.spin.x} y={C.spin.y} scale={C.spin.s}>
		{@render props.buttonBet({ anchor: 0.5 })}
	</Container>
	<Container x={C.bet.x} y={C.bet.y} scale={C.bet.s}>
		{@render props.amountBet({ stacked: true })}
	</Container>
	<FsHide x={C.dec.x} y={C.dec.y} scale={C.dec.s}>
		{@render props.buttonDecrease({ anchor: 0.5 })}
	</FsHide>
	<FsHide x={C.inc.x} y={C.inc.y} scale={C.inc.s}>
		{@render props.buttonIncrease({ anchor: 0.5 })}
	</FsHide>

	<Container x={C.win.x} y={C.win.y} scale={C.win.s}>
		{@render props.amountWin({ stacked: true })}
	</Container>
{:else}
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
	<FsHide x={RX - 80} y={H - 100} scale={BTN * 0.75}>
		{@render props.buttonDecrease({ anchor: 0.5 })}
	</FsHide>
	<FsHide x={RX + 80} y={H - 100} scale={BTN * 0.75}>
		{@render props.buttonIncrease({ anchor: 0.5 })}
	</FsHide>

	<!-- the win, bottom centre -->
	<Container x={W / 2} y={H - 135} scale={0.75}>
		{@render props.amountWin({ stacked: true })}
	</Container>
{/if}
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
		<Container x={compact ? C.menu.x + 230 : LX + 230} y={compact ? 250 : H - 900}>
			{#each [props.buttonPayTable, props.buttonGameRules, props.buttonSettings, props.buttonSoundSwitch, props.buttonMenuClose] as btn, i (i)}
				<Container scale={compact ? 1.15 : BTN} y={i * (compact ? 175 : 170)}>
					{@render btn({ anchor: 0.5 })}
				</Container>
			{/each}
		</Container>
	</MainContainer>
{/if}
