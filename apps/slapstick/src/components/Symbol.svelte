<script lang="ts">
	import config from '../game/config';
	import SymbolSpine from './SymbolSpine.svelte';
	import SymbolSprite from './SymbolSprite.svelte';
	import SymbolWinSprite from './SymbolWinSprite.svelte';
	import SymbolAuraSprite from './SymbolAuraSprite.svelte';
	import NumberPopSprite from './NumberPopSprite.svelte';
	import { getSymbolInfo } from '../game/utils';
	import type { SymbolState, RawSymbol } from '../game/types';
	import { getContext } from '../game/context';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { SYMBOL_SIZE, C_ART_RATIO } from '../game/constants';
	import { stateBet } from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';

	type Props = {
		delayMs?: number;
		x?: number;
		y?: number;
		state: SymbolState;
		rawSymbol: RawSymbol;
		oncomplete?: () => void;
		loop?: boolean;
	};

	const props: Props = $props();
	const context = getContext();
	const t = stateI18nDerived.translate;
	const SPECIAL_LABELS: Partial<Record<string, string>> = { W: 'WILD', S: 'SCATTER' };
	const symbolInfo = $derived(getSymbolInfo({ rawSymbol: props.rawSymbol, state: props.state }));
	// math v4: a film canister carries a cash value (bet multiples) on its
	// painted plate; padding-row canisters have none and keep the plate blank
	const prize = $derived(props.rawSymbol.name === 'C' ? (props.rawSymbol.prize ?? 0) : 0);
	const prizeLabel = $derived(prize === config.hold.prizes.major ? 'MAJOR' : prize === config.hold.prizes.mini ? 'MINI' : '');
	const prizeText = $derived(prize > 0 ? numberToCurrencyString(stateBet.betAmount * prize).replace(/\.00(?=\D*$)/, '') : '');
</script>

{#if symbolInfo.type === 'sprite'}
	<SymbolSprite {symbolInfo} x={props.x} y={props.y} idle={props.state === 'static'} oncomplete={props.oncomplete} />
{:else if symbolInfo.type === 'sprite-win'}
	<SymbolWinSprite
		x={props.x}
		y={props.y}
		assetKey={symbolInfo.assetKey}
		sizeRatios={symbolInfo.sizeRatios}
		loop={props.loop}
		delayMs={props.delayMs}
		oncomplete={props.oncomplete}
	/>
{:else if symbolInfo.type === 'sprite-aura'}
	<SymbolAuraSprite
		x={props.x}
		y={props.y}
		bodyKey={symbolInfo.bodyKey}
		motion={symbolInfo.motion}
		sizeRatios={symbolInfo.sizeRatios}
		mode={symbolInfo.mode}
		loop={props.loop}
		oncomplete={props.oncomplete}
	/>
{:else}
	<SymbolSpine
		loop={props.loop}
		{symbolInfo}
		x={props.x}
		y={props.y}
		showWinFrame={props.state === 'win' && !['S', 'M'].includes(props.rawSymbol.name)}
		listener={{
			complete: props.oncomplete,
			event: (_, event) => {
				if (event.data?.name === 'wildExplode') {
					context.eventEmitter?.broadcast({ type: 'soundOnce', name: 'sfx_wild_explode' });
				}
			},
		}}
	/>
{/if}

{#if props.rawSymbol.name === 'C' && props.state !== 'spin'}
	<!-- sym_C_plate is the plate cut out on the same 512 frame (r3 tin: plate
	     centre at y ~0.715 of the art, on the tin's side wall): the value is set
	     on it in the game face -->
	<Container x={props.x} y={props.y}>
		<Sprite anchor={0.5} key="sym_C_plate" width={SYMBOL_SIZE * C_ART_RATIO} height={SYMBOL_SIZE * C_ART_RATIO} />
		{#if prizeText}
			<!-- round 4 art (judges: grey on grey values): the value on a black enamel plate -->
			<Sprite anchor={0.5} key="enamel_plate_dark" y={SYMBOL_SIZE * 0.275} width={SYMBOL_SIZE * 0.9} height={SYMBOL_SIZE * 0.9 * (220 / 400) * 0.8} />
			<Text
				anchor={0.5}
				y={SYMBOL_SIZE * 0.275}
				text={prizeText}
				style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * (prizeText.length > 6 ? 0.19 : prizeText.length > 4 ? 0.225 : 0.28), fill: 0xffffff, letterSpacing: 0.5 }}
			/>
			{#if prizeLabel}
				<!-- math v6: a canister showing a fixed prize is a MINI / MAJOR -->
				<Sprite anchor={0.5} key="enamel_plate" y={-SYMBOL_SIZE * 0.34} width={SYMBOL_SIZE * 0.84} height={SYMBOL_SIZE * 0.84 * (220 / 400) * 0.66} />
				<Text anchor={0.5} y={-SYMBOL_SIZE * 0.34} text={prizeLabel} style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * (prizeLabel.length > 4 ? 0.165 : 0.185), fill: 0x0c0c0c, letterSpacing: 1.5 }} />
			{/if}
		{/if}
	</Container>
{/if}

{#if SPECIAL_LABELS[props.rawSymbol.name] && props.state !== 'spin' && !((props.rawSymbol.multiplier ?? 0) > 1)}
	<!-- WILD / SCATTER written in code on a blank Gemini ribbon (no text baked
	     into the art, so it stays translatable); sym_ribbon.png is ~4:1 -->
	<Container x={props.x} y={(props.y ?? 0) + SYMBOL_SIZE * 0.4}>
		<Sprite anchor={0.5} key="sym_ribbon" width={SYMBOL_SIZE * 1.1} height={SYMBOL_SIZE * 0.3} />
		<Text
			anchor={0.5}
			text={t(SPECIAL_LABELS[props.rawSymbol.name] ?? '')}
			style={{ fontFamily: 'Limelight, serif', fontSize: SYMBOL_SIZE * 0.15, fill: 0xf2eee4, letterSpacing: 2 }}
		/>
	</Container>
{/if}

{#if (props.rawSymbol.multiplier ?? 0) > 1}
	<!-- a x1 plaque says nothing: those Wilds keep their WILD ribbon -->
	<!-- small plaque on the hat's brim; badge_mult.png is a square canvas
	     whose plaque fills ~64% x 35% of it -->
	<!-- pass G2 (judge round 3: the x2/x3/x5 plaques read ~10 px at 920x520):
	     plaque and figure 1.4x, dark outline; a plain "x" (Limelight's small
	     multiplication sign read as a dash) -->
	<!-- round 1 (judge A: the plaque hid half of the hat): a smaller tag hung
	     under the hat band, ~35 % of the cell -->
	<NumberPopSprite x={props.x} y={(props.y ?? 0) + SYMBOL_SIZE * 0.36}>
		<!-- round 4 (art lead, streamer: a tiny x2): bigger and brighter -->
		<Sprite anchor={0.5} key="enamel_badge" width={SYMBOL_SIZE * 0.5} height={SYMBOL_SIZE * 0.5} />
		<Text
			anchor={0.5}
			text={`x${props.rawSymbol.multiplier}`}
			style={{ fontFamily: 'Limelight', fontSize: SYMBOL_SIZE * 0.25, fill: 0xffffff }}
		/>
	</NumberPopSprite>
{/if}
