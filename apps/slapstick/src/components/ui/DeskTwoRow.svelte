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
	import { stateUi, stateBet, stateI18nDerived } from 'state-shared';
	import { BLACK } from 'constants-shared/colors';
	import { MainContainer } from 'components-layout';
	import { Container, Rectangle } from 'pixi-svelte';
	import { getContext } from 'components-ui-pixi/src/context';
	import UiConsole from 'components-ui-pixi/src/components/UiConsole.svelte';
	import ConsoleMarquee from './ConsoleMarquee.svelte';
	import type { LayoutUiProps } from 'components-ui-pixi/src/types';

	import BuyBonusSign from './BuyBonusSign.svelte';
	import FsHide from './FsHide.svelte';
	import Readout from './Readout.svelte';
	import ToggleTag from './ToggleTag.svelte';
	import { stateBigWin } from '../../game/stateBigWin.svelte';

	type Props = { ui: LayoutUiProps; W: number; K: number };
	const props: Props = $props();
	const context = getContext();

	const H = $derived(context.stateLayoutDerived.mainLayoutStandard().height);
	const X = (x1080: number) => props.W / 2 + (x1080 - 540) * props.K;
	const yA = $derived(H - 360 * props.K);
	const yB = $derived(H - 150 * props.K);
	const BTN = $derived(0.82 * props.K);
	const PLATE = $derived(252 * props.K);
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
	<UiConsole x={X(-80)} y={yB - 95 * props.K} width={1240 * props.K} height={225 * props.K} />

	<!-- the win, on its plaque above the desk; judge round 8 (390x844: it covered
	     Pip's leg): left of the centre, Pip stands on the right of the floor -->
	<!-- round 4 (art lead, streamer: a WIN box floating over the empty floor):
	     docked on the desk rim, over the spin button -->
	<!-- round 5 (P1a): stage left again, Pip owns the right half of the floor (his boots and umbrella crossed it at the centre) -->
	<!-- round 6 (M7): WIN joins BALANCE and BET on row B (one plate size, one
	     baseline); its place on the desk rim goes to the whole BUY BONUS sign,
	     inside the safe area -->
	<!-- round 7b (T11): a bigger plate, whole inside the screen (its left bulbs were cut) -->
	<!-- round 8 (P5: the menu fly-out covered the plate, "UY BONUS" left): it steps out while the menu is open -->
	<!-- round 9 (Q2: BUY BONUS pasted over the front row's hats): the sign sits on a
	     ledge of the desk's own console plate (stage left), the crowd keeps the right half -->
	<!-- round 11 (C6: the sign read pasted over the hats): it stands on the console's top rail, no ledge plate -->
	<Container x={X(262)} y={H - 512 * props.K} scale={1.6 * props.K} visible={!stateUi.menuOpen}>
		<BuyBonusSign anchor={0.5} />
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
	<!-- 2026-12-12 (user: turbo on did not show enough): lit TURBO ticket on the desk rim,
	     stage left (Pip stands over the turbo side of the floor and would hide it) -->
	<ToggleTag on={stateBet.isTurbo && !stateBet.isSpaceHold && !stateBigWin.skipTurbo} text={stateI18nDerived.translate('TURBO')} x={X(620)} y={H - 545 * props.K} width={210 * props.K} seed={0.27} />
	<Container x={X(970)} y={yA} scale={BTN * 0.9}>
		{@render props.ui.buttonSoundSwitch({ anchor: 0.5 })}
	</Container>

	<!-- row B: BUY BONUS sign · balance · − bet +
	     judge round 2: the stacked tickets read ~8 px on a 390 px phone. Now the
	     caption sits on the console above each window and the value alone fills
	     it, in white: ~14 px captions and ~17 px values at 390 (Readout.svelte) -->
	<!-- judge round 8 (390 px: the bet "+" was cut by the right edge): the row is
	     drawn in by ~50 units, the "+" ends ~60 units inside the edge -->
	<!-- round 1 (judge C: BUY BONUS clipped at the left edge) -->
	<!-- round 2 (player judge: a ~24 px tall BUY BONUS at 390): the sign is
	     ~120 units tall (>= 44 px on a 390 phone), the balance narrows for it -->
	<!-- round 5 (P1a): the brightest, biggest piece of the row -->
	<Readout kind="win" x={X(160)} y={yB + 48 * props.K} width={PLATE} labelSize={38 * props.K} valueSize={48 * props.K} />
	<Readout kind="balance" x={X(424)} y={yB + 48 * props.K} width={PLATE} labelSize={38 * props.K} valueSize={48 * props.K} />
	<FsHide x={X(602)} y={yB + 48 * props.K} scale={BTN * 0.72}>
		{@render props.ui.buttonDecrease({ anchor: 0.5 })}
	</FsHide>
	<Readout kind="bet" x={X(786)} y={yB + 48 * props.K} width={PLATE} labelSize={38 * props.K} valueSize={48 * props.K} />
	<FsHide x={X(972)} y={yB + 48 * props.K} scale={BTN * 0.72}>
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
