<script lang="ts">
	/**
	 * SLAPSTICK desktop bar (setUiSkin({ layouts: { desktop } }) in Game.svelte).
	 * User review: the old bar was mostly empty black with a row of identical
	 * round buttons, and three plaques floating above it. Now the projection-
	 * booth console is laid out like a real control desk, symmetrical around
	 * the reel-shaped spin button:
	 *   menu · sound · BUY BONUS marquee sign · BALANCE ticket window
	 *   autoplay · SPIN · turbo
	 *   − BET ticket window + · WIN ticket window
	 * Only labels and buttons of the shared UI are reused (same behaviour,
	 * replay / social wording untouched); the menu column is the shared one.
	 */
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import { DESKTOP_BASE_SIZE } from 'components-ui-pixi/src/constants';
	import UiConsole from 'components-ui-pixi/src/components/UiConsole.svelte';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import BuyBonusSign from './BuyBonusSign.svelte';
	import FsHide from './FsHide.svelte';
	import ConsoleMarquee from './ConsoleMarquee.svelte';

	const props: LayoutUiProps = $props();
	const context = getContext();

	const W = 1920;
	const H = DESKTOP_BASE_SIZE; // 135
	const MID = H * 0.5;
	const BTN = 0.62; // round buttons (150 px art -> 93 px)
	const LABEL = 0.6; // ticket windows (stacked labels); pass E: 0.5 -> 0.6, readable values
	const LABEL_Y = MID - 38; // stacked label top so the ticket sits centred in the desk
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<Container y={context.stateLayoutDerived.mainLayoutStandard().height - H - 18}>
		<UiConsole x={30} y={-10} width={W - 60} height={H + 20} />
		<ConsoleMarquee x={150} y={-4} width={W - 300} />


		<!-- left wing: menu · BUY BONUS sign · balance -->
		<Container x={176} y={MID} scale={BTN}>
			{@render props.buttonMenu({ anchor: 0.5 })}
		</Container>
		<Container x={369} y={MID} scale={1.1}>
			<BuyBonusSign anchor={0.5} />
		</Container>
		<Container x={624} y={LABEL_Y} scale={LABEL}>
			{@render props.amountBalance({ stacked: true })}
		</Container>

		<!-- centre: autoplay · SPIN · turbo -->
		<Container x={800} y={MID} scale={BTN}>
			{@render props.buttonAutoSpin({ anchor: 0.5 })}
		</Container>
		<!-- the hero: bigger than the desk, it rises above the rim -->
		<Container x={960} y={MID - 14} scale={1.0}>
			{@render props.buttonBet({ anchor: 0.5 })}
		</Container>
		<Container x={1120} y={MID} scale={BTN}>
			{@render props.buttonTurbo({ anchor: 0.5 })}
		</Container>

		<!-- right wing: − bet + · win (the win plaque used to float above the spin
		     button and covered the bottom row once the board sat on the screen;
		     sound stays in the menu column) -->
		<FsHide x={1214} y={MID} scale={BTN}>
			{@render props.buttonDecrease({ anchor: 0.5 })}
		</FsHide>
		<Container x={1380} y={LABEL_Y} scale={LABEL}>
			{@render props.amountBet({ stacked: true })}
		</Container>
		<FsHide x={1546} y={MID} scale={BTN}>
			{@render props.buttonIncrease({ anchor: 0.5 })}
		</FsHide>
		<Container x={1716} y={LABEL_Y} scale={LABEL}>
			{@render props.amountWin({ stacked: true })}
		</Container>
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
		<Container x={176} y={context.stateLayoutDerived.mainLayoutStandard().height - H - 18}>
			<Container scale={BTN} y={MID - 130 * 4}>
				{@render props.buttonPayTable({ anchor: 0.5 })}
			</Container>
			<Container scale={BTN} y={MID - 130 * 3}>
				{@render props.buttonGameRules({ anchor: 0.5 })}
			</Container>
			<Container scale={BTN} y={MID - 130 * 2}>
				{@render props.buttonSettings({ anchor: 0.5 })}
			</Container>
			<Container scale={BTN} y={MID - 130}>
				{@render props.buttonSoundSwitch({ anchor: 0.5 })}
			</Container>
			<Container scale={BTN} y={MID}>
				{@render props.buttonMenuClose({ anchor: 0.5 })}
			</Container>
		</Container>
	</MainContainer>
{/if}
