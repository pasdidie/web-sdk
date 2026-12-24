<script lang="ts" module>
	import type { WinLevelData } from '../game/winLevelMap';

	export type EmitterEventFreeSpinOutro =
		| { type: 'freeSpinOutroShow' }
		| { type: 'freeSpinOutroHide' }
		| { type: 'freeSpinOutroCountUp'; amount: number; winLevelData: WinLevelData };
</script>

<script lang="ts">
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { FadeContainer, WinCountUpProvider } from 'components-pixi';
	import { stateI18nDerived } from 'state-shared';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { waitForResolve } from 'utils-shared/wait';
	import { CanvasSizeRectangle } from 'components-layout';
	import { OnMount } from 'components-shared';

	import { getContext } from '../game/context';
	import NumberPopSprite from './NumberPopSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import WinCoins from './WinCoins.svelte';
	import WinAmountText from './WinAmountText.svelte';

	const titleStyle = (fontSize: number) => ({
		fontFamily: 'Metamorphous, serif',
		fontSize,
		fill: 0xffe2a0,
		letterSpacing: 3,
		align: 'center' as const,
		stroke: { color: 0x1a0d04, width: Math.max(4, fontSize * 0.1) },
	});

	const context = getContext();
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const cover = $derived(Math.max(canvas.width / 1920, canvas.height / 1080));
	const plateW = $derived(Math.min(canvas.width * 0.72, 1000));
	const plateH = $derived(plateW * (233 / 1100));

	let show = $state(true);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();
	let oncomplete = $state(() => {});
	let onCountUpComplete = $state(() => {});

	context.eventEmitter.subscribeOnMount({
		freeSpinOutroShow: () => (show = true),
		freeSpinOutroHide: async () => (show = false),
		freeSpinOutroCountUp: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});
</script>

<FadeContainer {show}>
	{#if winLevelData}
		{@const duration = winLevelData.presentDuration}
		{@const isBigWin = winLevelData.type === 'big'}
		<WinCountUpProvider {amount} {duration} oncomplete={() => onCountUpComplete()}>
			{#snippet children({ countUpAmount, startCountUp, finishCountUp, countUpCompleted })}
				<OnMount onmount={() => startCountUp()} />

				<!-- outro page: the bonus key art, dimmed, the total engraved on the iron plate -->
				{#if context.stateApp?.loadedAssets?.['bonus_intro']}
					<Sprite key="bonus_intro" anchor={0.5} x={canvas.width / 2} y={canvas.height / 2} width={1920 * cover} height={1080 * cover} />
				{/if}
				<CanvasSizeRectangle backgroundColor={0x05070b} backgroundAlpha={0.55} />

				<Container x={canvas.width / 2} y={canvas.height * 0.5}>
					<Text
						anchor={{ x: 0.5, y: 1 }}
						y={-plateH * 0.62}
						text={stateI18nDerived.translate(isBigWin ? 'FREE SPINS COMPLETE' : 'WIN')}
						style={titleStyle(plateW * 0.07)}
					/>
					<Sprite key="fs_plate" anchor={0.5} width={plateW} height={plateH} />
					<NumberPopSprite>
						<WinAmountText
							text={bookEventAmountToCurrencyString(countUpAmount)}
							fontSize={plateH * 0.62}
							maxWidth={plateW * 0.72}
						/>
					</NumberPopSprite>
					<Text
						anchor={{ x: 0.5, y: 0 }}
						y={plateH * 0.62}
						text={stateI18nDerived.translate('TOTAL WIN')}
						style={titleStyle(plateW * 0.05)}
					/>
				</Container>

				<WinCoins emit={!countUpCompleted} levelAlias={winLevelData?.alias} />

				<PressToContinue onpress={() => (countUpCompleted ? oncomplete() : finishCountUp())} />
			{/snippet}
		</WinCountUpProvider>
	{/if}
</FadeContainer>
