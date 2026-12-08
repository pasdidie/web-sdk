<script lang="ts">
	/**
	 * SLAPSTICK control desk for tall screens (portrait phone, tablet): the same
	 * projection-booth console as the desktop bar, folded on two rows so every
	 * touch target stays large.
	 *   row A: menu · autoplay · SPIN reel · turbo · sound
	 *   row B: BUY BONUS marquee sign · BALANCE ticket · − BET ticket +
	 *   above: the WIN plaque
	 * Positions are laid out for a 1080-wide stage at K = 1 and scaled by K
	 * around the centre of a W-wide stage (tablet: W 1920, K 1.5).
	 */
	import { stateUi } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import UiConsole from 'components-ui-pixi/src/components/UiConsole.svelte';
	import ConsoleMarquee from './ConsoleMarquee.svelte';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import BuyBonusSign from './BuyBonusSign.svelte';
	import FsHide from './FsHide.svelte';

	type Props = { ui: LayoutUiProps; W: number; K: number };
	const props: Props = $props();
	const context = getContext();

	const H = $derived(context.stateLayoutDerived.mainLayoutStandard().height);
	const X = (x1080: number) => props.W / 2 + (x1080 - 540) * props.K;
	const yA = $derived(H - 360 * props.K);
	const yB = $derived(H - 150 * props.K);
	const BTN = $derived(0.82 * props.K);
	const LABEL = $derived(0.6 * props.K);
	const labelTop = (rowY: number, s: number) => rowY - (135 * s) / 2;
</script>

<Container x={20}>
	{@render props.ui.gameName()}
</Container>

<Container x={context.stateLayoutDerived.canvasSizes().width - 20}>
	{@render props.ui.logo()}
</Container>

<MainContainer standard alignVertical="bottom">
	<!-- one console per row (a single tall plate would blow its end caps up to
	     ~240 px); the plates run past the stage edges so the caps stay mostly off
	     screen on phones and the buttons sit on the plain channel -->
	<UiConsole x={X(-80)} y={yA - 105 * props.K} width={1240 * props.K} height={210 * props.K} />
	<ConsoleMarquee x={X(60)} y={yA - 98 * props.K} width={960 * props.K} gap={26 * props.K} r={3.4 * props.K} />
	<UiConsole x={X(-80)} y={yB - 95 * props.K} width={1240 * props.K} height={190 * props.K} />

	<!-- the win, on its plaque above the desk -->
	<Container x={X(540)} y={H - 640 * props.K} scale={0.8 * props.K}>
		{@render props.ui.amountWin({ stacked: true })}
	</Container>

	<!-- row A: menu · autoplay · SPIN · turbo · sound -->
	<Container x={X(110)} y={yA} scale={BTN}>
		{@render props.ui.buttonMenu({ anchor: 0.5 })}
	</Container>
	<Container x={X(310)} y={yA} scale={BTN}>
		{@render props.ui.buttonAutoSpin({ anchor: 0.5 })}
	</Container>
	<Container x={X(540)} y={yA} scale={1.15 * props.K}>
		{@render props.ui.buttonBet({ anchor: 0.5 })}
	</Container>
	<Container x={X(770)} y={yA} scale={BTN}>
		{@render props.ui.buttonTurbo({ anchor: 0.5 })}
	</Container>
	<Container x={X(970)} y={yA} scale={BTN * 0.9}>
		{@render props.ui.buttonSoundSwitch({ anchor: 0.5 })}
	</Container>

	<!-- row B: BUY BONUS sign · balance · − bet + -->
	<Container x={X(195)} y={yB} scale={1.0 * props.K}>
		<BuyBonusSign anchor={0.5} />
	</Container>
	<Container x={X(468)} y={labelTop(yB, LABEL)} scale={LABEL}>
		{@render props.ui.amountBalance({ stacked: true })}
	</Container>
	<FsHide x={X(655)} y={yB} scale={BTN * 0.85}>
		{@render props.ui.buttonDecrease({ anchor: 0.5 })}
	</FsHide>
	<Container x={X(808)} y={labelTop(yB, LABEL * 0.9)} scale={LABEL * 0.9}>
		{@render props.ui.amountBet({ stacked: true })}
	</Container>
	<FsHide x={X(975)} y={yB} scale={BTN * 0.85}>
		{@render props.ui.buttonIncrease({ anchor: 0.5 })}
	</FsHide>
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
		<Container x={X(110)} y={yA}>
			{#each [props.ui.buttonPayTable, props.ui.buttonGameRules, props.ui.buttonSettings, props.ui.buttonSoundSwitch] as btn, i (i)}
				<Container scale={BTN} y={-(4 - i) * 150 * props.K}>
					{@render btn({ anchor: 0.5 })}
				</Container>
			{/each}
			<Container scale={BTN}>
				{@render props.ui.buttonMenuClose({ anchor: 0.5 })}
			</Container>
		</Container>
	</MainContainer>
{/if}
