<script lang="ts" module>
	import type { WinLevelData } from '../game/winLevelMap';

	export type EmitterEventFreeSpinOutro =
		| { type: 'freeSpinOutroShow' }
		| { type: 'freeSpinOutroHide' }
		| { type: 'freeSpinOutroCountUp'; amount: number; winLevelData: WinLevelData };
</script>

<script lang="ts">
	import { Text } from 'pixi-svelte';
	import { silverText } from '../game/textStyles';
	import { FadeContainer, WinCountUpProvider, ResponsiveText } from 'components-pixi';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { waitForResolve } from 'utils-shared/wait';
	import { CanvasSizeRectangle } from 'components-layout';
	import { OnMount } from 'components-shared';

	import { getContext } from '../game/context';
	import FreeSpinAnimation from './FreeSpinAnimationSprite.svelte';
	import NumberPopSprite from './NumberPopSprite.svelte';
	import PressToContinue from './PressToContinue.svelte';
	import WinCoins from './WinCoins.svelte';
	import { stateBigWin } from '../game/stateBigWin.svelte';
	import { shakeCamera } from '../game/camera.svelte';
	import { stateI18nDerived } from 'state-shared';

	const context = getContext();

	let show = $state(true);
	let amount = $state(0);
	let winLevelData = $state<WinLevelData>();
	let oncomplete = $state(() => {});
	let onCountUpComplete = $state(() => {});
	let maxWin = $state(false);
	const t = stateI18nDerived.translate;

	context.eventEmitter.subscribeOnMount({
		freeSpinOutroShow: () => (show = true),
		freeSpinOutroHide: async () => (show = false),
		freeSpinOutroCountUp: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			maxWin = stateBigWin.maxWin;
			if (maxWin) {
				// the cap reached over the free spins: the top-tier moment (Pip's
				// grand finale dance, the max music, a big knock)
				context.eventEmitter.broadcast({ type: 'winTier', alias: 'max', tier: 4 } as any);
				context.eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_winlevel_max' } as any);
				shakeCamera(18, 700);
			}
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

				<CanvasSizeRectangle backgroundColor={0x000000} backgroundAlpha={0.5} />
				<!-- the shower falls BEHIND the card, never across the amount (judge round 2) -->
				<WinCoins emit={!countUpCompleted && countUpAmount < amount} levelAlias={maxWin ? 'max' : winLevelData?.alias} />

				<FreeSpinAnimation>
					{#snippet children({ sizes })}
						<Text
							anchor={{ x: 0.5, y: 1 }}
							y={-sizes.width * 0.095}
							text={maxWin ? t('MAX WIN REACHED') : isBigWin ? 'FREE SPINS COMPLETE' : 'WIN'}
							style={silverText(sizes.width * (maxWin ? 0.05 : isBigWin ? 0.043 : 0.06))}
						/>

						<NumberPopSprite>
							<ResponsiveText
								anchor={0.5}
								style={silverText(sizes.width * 0.1)}
								text={bookEventAmountToCurrencyString(countUpAmount)}
								maxWidth={sizes.width}
							/>
						</NumberPopSprite>

						<Text
							anchor={{ x: 0.5, y: 0 }}
							y={sizes.width * 0.14}
							text="TOTAL WIN"
							style={silverText(sizes.width * 0.045)}
						/>
					{/snippet}
				</FreeSpinAnimation>

				<PressToContinue onpress={() => (countUpCompleted ? oncomplete() : finishCountUp())} />
			{/snippet}
		</WinCountUpProvider>
	{/if}
</FadeContainer>
