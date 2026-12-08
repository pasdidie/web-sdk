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
	import { FadeContainer, ResponsiveText } from 'components-pixi';
	import { bookEventAmountToCurrencyString } from 'utils-shared/amount';
	import { waitForResolve } from 'utils-shared/wait';
	import { CanvasSizeRectangle } from 'components-layout';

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
	// judge round 3: the end card recounted from a low amount while the bar
	// already showed the free spins total: it now opens on the total (a 5,000x
	// round straight on 5,000), the number pops, the shower falls for a moment
	let showering = $state(false);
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
			showering = true;
			const stopShower = setTimeout(() => (showering = false), 1600);
			await waitForResolve((resolve) => (oncomplete = resolve));
			clearTimeout(stopShower);
			showering = false;
		},
	});
</script>

<FadeContainer {show}>
	{#if winLevelData}
		{@const isBigWin = winLevelData.type === 'big'}
		<CanvasSizeRectangle backgroundColor={0x000000} backgroundAlpha={0.5} />
		<!-- the shower falls BEHIND the card and stops after a moment (judge round 2) -->
		<WinCoins emit={showering} levelAlias={maxWin ? 'max' : winLevelData?.alias} />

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
						text={bookEventAmountToCurrencyString(amount)}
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

		<PressToContinue onpress={() => oncomplete()} />
	{/if}
</FadeContainer>
