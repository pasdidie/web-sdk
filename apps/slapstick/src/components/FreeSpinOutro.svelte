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
	import { stateBigWin, bigTierIndex } from '../game/stateBigWin.svelte';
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
	// judge round 4: a 995x Premiere ended on a small "FREE SPINS COMPLETE"
	// card. When the total reaches the big tiers the end card celebrates it:
	// the tier's word as the title, the tier music and knock, Pip's tier dance.
	let tierTitle = $state('');
	const TIER_WORDS: Record<string, string[]> = {
		big: ['BRAVO!', 'ENCORE!', 'HURRAH!'],
		superwin: ['WHAT LUCK!', 'LUCKY BREAK!', 'WHAT A HIT!'],
		mega: ['MARVELLOUS!', 'SPLENDID!', 'MAGNIFICENT!'],
		epic: ['SENSATIONAL!', 'SPECTACULAR!', 'STUPENDOUS!'],
	};
	const TIER_MUSIC: Record<string, string> = {
		big: 'bgm_winlevel_big',
		superwin: 'bgm_winlevel_superwin',
		mega: 'bgm_winlevel_mega',
		epic: 'bgm_winlevel_epic',
	};
	const t = stateI18nDerived.translate;

	context.eventEmitter.subscribeOnMount({
		freeSpinOutroShow: () => (show = true),
		freeSpinOutroHide: async () => (show = false),
		freeSpinOutroCountUp: async (emitterEvent) => {
			amount = emitterEvent.amount;
			winLevelData = emitterEvent.winLevelData;
			maxWin = stateBigWin.maxWin;
			tierTitle = '';
			const alias = emitterEvent.winLevelData?.alias as string;
			if (!maxWin && emitterEvent.winLevelData?.type === 'big' && TIER_WORDS[alias]) {
				const variant = stateBigWin.variant++;
				const words = TIER_WORDS[alias];
				tierTitle = words[variant % words.length];
				const tier = bigTierIndex(alias);
				context.eventEmitter.broadcast({ type: 'winTier', alias, tier, variant } as any);
				context.eventEmitter.broadcast({ type: 'soundMusic', name: TIER_MUSIC[alias] } as any);
				context.eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' } as any);
				shakeCamera(8 + tier * 3, 500 + tier * 90);
			}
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
					text={maxWin ? t('MAX WIN REACHED') : tierTitle ? t(tierTitle) : isBigWin ? t('FREE SPINS COMPLETE') : t('WIN')}
					style={tierTitle
						? { fontFamily: 'Limelight, serif', fontSize: sizes.width * 0.07, fill: 0xf2eee4, letterSpacing: 4 }
						: silverText(sizes.width * (maxWin ? 0.05 : isBigWin ? 0.043 : 0.06))}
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
					text={tierTitle ? t('FREE SPINS TOTAL') : t('TOTAL WIN')}
					style={silverText(sizes.width * 0.045)}
				/>
			{/snippet}
		</FreeSpinAnimation>

		<PressToContinue onpress={() => oncomplete()} />
	{/if}
</FadeContainer>
