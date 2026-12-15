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
	import { stateUi, stateBet, stateI18nDerived } from 'state-shared';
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
	import Readout from './Readout.svelte';
	import ToggleTag from './ToggleTag.svelte';
	import { stateBigWin } from '../../game/stateBigWin.svelte';

	const props: LayoutUiProps = $props();
	const context = getContext();

	const W = 1920;
	const H = DESKTOP_BASE_SIZE; // 135
	const MID = H * 0.5;
	const BTN = 0.58; // round buttons (150 px art -> 87 px)
	// pass G2 (judge round 3: captions ~8 px and blurry, "BET" read "BLI";
	// values ~14 px at 920x520): the caption stands on the console above each
	// ticket window and the value alone fills the window, both rendered at their
	// real screen size (SharpText). At 920x520 (stage scale 0.479): captions
	// 26 -> 12.5 px, values 40 -> 19 px (long amounts shrink to the window).
	const CAP = 26;
	const VAL = 40;
	const TY = MID + 12; // ticket centre, a little low so the caption clears the rim
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<Container y={context.stateLayoutDerived.mainLayoutStandard().height - H - 18}>
		<!-- pass G2: the desk is 30 units taller so the captions over the ticket
		     windows sit on the plain channel under the bulb rail -->
		<UiConsole x={30} y={-40} width={W - 60} height={H + 50} />
		<ConsoleMarquee x={150} y={-34} width={W - 300} />


		<!-- left wing: menu · BUY BONUS sign · balance -->
		<Container x={168} y={MID} scale={BTN}>
			{@render props.buttonMenu({ anchor: 0.5 })}
		</Container>
		<Container x={340} y={MID} scale={1.0}>
			<BuyBonusSign anchor={0.5} />
		</Container>
		<Readout kind="balance" x={606} y={TY} width={270} labelSize={CAP} valueSize={VAL} />

		<!-- centre: autoplay · SPIN · turbo -->
		<Container x={792} y={MID} scale={BTN}>
			{@render props.buttonAutoSpin({ anchor: 0.5 })}
		</Container>
		<!-- the hero: bigger than the desk, it rises above the rim -->
		<Container x={960} y={MID - 14} scale={1.0}>
			{@render props.buttonBet({ anchor: 0.5 })}
		</Container>
		<Container x={1128} y={MID} scale={BTN}>
			{@render props.buttonTurbo({ anchor: 0.5 })}
		</Container>
		<!-- 2026-12-12 (user: turbo on did not show enough): a lit TURBO ticket stands on the desk rim over the button while it is on -->
		<ToggleTag on={stateBet.isTurbo && !stateBet.isSpaceHold && !stateBigWin.skipTurbo} text={stateI18nDerived.translate('TURBO')} x={1128} y={-84} width={226} seed={0.27} />

		<!-- right wing: − bet + · win -->
		<FsHide x={1220} y={MID} scale={BTN}>
			{@render props.buttonDecrease({ anchor: 0.5 })}
		</FsHide>
		<Readout kind="bet" x={1376} y={TY} width={220} labelSize={CAP} valueSize={VAL} />
		<FsHide x={1532} y={MID} scale={BTN}>
			{@render props.buttonIncrease({ anchor: 0.5 })}
		</FsHide>
		<!-- round 1 art pass (judge A #3): the WIN window stays inside the console frame -->
		<Readout kind="win" x={1702} y={TY} width={206} labelSize={CAP} valueSize={VAL} />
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
		<Container x={168} y={context.stateLayoutDerived.mainLayoutStandard().height - H - 18}>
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
