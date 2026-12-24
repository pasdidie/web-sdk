<script lang="ts">
	import SymbolSpine from './SymbolSpine.svelte';
	import SymbolSprite from './SymbolSprite.svelte';
	import SymbolWinSprite from './SymbolWinSprite.svelte';
	import SymbolAuraSprite from './SymbolAuraSprite.svelte';
	import NumberPopSprite from './NumberPopSprite.svelte';
	import { getSymbolInfo } from '../game/utils';
	import type { SymbolState, RawSymbol } from '../game/types';
	import { getContext } from '../game/context';
	import { BitmapText, Sprite } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';
	import { SYMBOL_SIZE } from '../game/constants';

	type Props = {
		x?: number;
		y?: number;
		state: SymbolState;
		rawSymbol: RawSymbol;
		oncomplete?: () => void;
		loop?: boolean;
	};

	const props: Props = $props();
	const context = getContext();
	const symbolInfo = $derived(getSymbolInfo({ rawSymbol: props.rawSymbol, state: props.state }));
</script>

{#if symbolInfo.type === 'sprite'}
	<SymbolSprite {symbolInfo} x={props.x} y={props.y} oncomplete={props.oncomplete} />
{:else if symbolInfo.type === 'sprite-win'}
	<SymbolWinSprite
		x={props.x}
		y={props.y}
		assetKey={symbolInfo.assetKey}
		sizeRatios={symbolInfo.sizeRatios}
		loop={props.loop}
		oncomplete={props.oncomplete}
	/>
{:else if symbolInfo.type === 'sprite-aura'}
	<SymbolAuraSprite
		x={props.x}
		y={props.y}
		bodyKey={symbolInfo.bodyKey}
		auraKey={symbolInfo.auraKey}
		sizeRatios={symbolInfo.sizeRatios}
		mode={symbolInfo.mode}
		label={props.rawSymbol.name === 'W'
			? stateI18nDerived.translate('WILD')
			: props.rawSymbol.name === 'S'
				? stateI18nDerived.translate('SCATTER')
				: undefined}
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

{#if props.rawSymbol.multiplier}
	<!-- painted forged badge per value (x2 x3 x5 x10, Gemini R2), bottom right of the wild -->
	{@const badge = `badge_x${props.rawSymbol.multiplier}`}
	<NumberPopSprite x={(props.x ?? 0) + SYMBOL_SIZE * 0.3} y={(props.y ?? 0) + SYMBOL_SIZE * 0.3}>
		{#if context.stateApp?.loadedAssets?.[badge]}
			<Sprite anchor={0.5} key={badge} width={SYMBOL_SIZE * 0.5} height={SYMBOL_SIZE * 0.5} />
		{:else}
			<Sprite anchor={0.5} key="badge_mult" width={SYMBOL_SIZE * 0.55} height={SYMBOL_SIZE * 0.55} />
			<BitmapText anchor={0.5} text={`${props.rawSymbol.multiplier}X`} style={{ fontFamily: 'gold', fontSize: 50 }} />
		{/if}
	</NumberPopSprite>
{/if}
