<script lang="ts">
	/**
	 * Azure Anvil desktop bar (setUiSkin({ layouts: { desktop } })).
	 * One slim strip of oiled iron (ui_bar nine-slice), symmetrical around the
	 * anvil medallion SPIN, which rises above the strip:
	 *   menu · BUY BONUS brazier plate · BALANCE
	 *   autoplay · SPIN · turbo
	 *   − BET + · WIN
	 * Only the shared buttons are reused (same behaviour, replay and social
	 * wording untouched); bet − / + fold away during free spins (FsHide).
	 */
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import { DESKTOP_BASE_SIZE } from 'components-ui-pixi/src/constants';
	import UiConsole from 'components-ui-pixi/src/components/UiConsole.svelte';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import AnvilBuyPlate from './AnvilBuyPlate.svelte';
	import AnvilReadout from './AnvilReadout.svelte';
	import FsHide from './FsHide.svelte';

	const props: LayoutUiProps = $props();
	const context = getContext();

	const W = 1920;
	const H = DESKTOP_BASE_SIZE;
	const BAR_H = 96; // the strip itself: slim, the readouts stand on it
	const MID = H * 0.5;
	const BTN = 0.56;
	const CAP = 24;
	const VAL = 40;
	const TY = MID + 10;
	const BUY_W = 268;
</script>

<Container x={20}>
	{@render props.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<Container y={context.stateLayoutDerived.mainLayoutStandard().height - H - 14}>
		<UiConsole x={40} y={MID - BAR_H / 2 + 8} width={W - 80} height={BAR_H} />

		<Container x={150} y={MID + 6} scale={BTN}>
			{@render props.buttonMenu({ anchor: 0.5 })}
		</Container>
		<Container x={366} y={MID - 26}>
			<AnvilBuyPlate width={BUY_W} anchor={0.5} />
		</Container>
		<AnvilReadout kind="balance" x={620} y={TY} width={250} labelSize={CAP} valueSize={VAL} />

		<Container x={800} y={MID + 6} scale={BTN}>
			{@render props.buttonAutoSpin({ anchor: 0.5 })}
		</Container>
		<Container x={960} y={MID - 18} scale={1.0}>
			{@render props.buttonBet({ anchor: 0.5 })}
		</Container>
		<Container x={1120} y={MID + 6} scale={BTN}>
			{@render props.buttonTurbo({ anchor: 0.5 })}
		</Container>

		<FsHide x={1230} y={MID + 6} scale={BTN}>
			{@render props.buttonDecrease({ anchor: 0.5 })}
		</FsHide>
		<AnvilReadout kind="bet" x={1385} y={TY} width={210} labelSize={CAP} valueSize={VAL} />
		<FsHide x={1540} y={MID + 6} scale={BTN}>
			{@render props.buttonIncrease({ anchor: 0.5 })}
		</FsHide>
		<AnvilReadout kind="win" x={1735} y={TY} width={240} labelSize={CAP} valueSize={VAL} />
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
		<Container x={150} y={context.stateLayoutDerived.mainLayoutStandard().height - H - 14}>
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
