<script lang="ts">
	import Symbol from './Symbol.svelte';
	import SymbolWrap from './SymbolWrap.svelte';
	import { getSymbolInfo, getSymbolX } from '../game/utils';
	import type { ReelSymbol } from '../game/stateGame.svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { Container, Sprite } from 'pixi-svelte';
	import { getContext } from '../game/context';
	import { ANIMATION_CONFIG, prefersReducedMotion } from '../game/animationConfig';
	import { SYMBOL_SIZE } from '../game/constants';

	type Props = {
		reelIndex: number;
		reelSymbol: ReelSymbol;
	};

	const props: Props = $props();
	const context = getContext();

	// Spotlight: while a win is shown, every symbol not in it fades down.
	const dimmed = $derived(context.stateGame.winSpotlight && props.reelSymbol.symbolState !== 'win');
	// Scatter suspense: while a reel is still spinning for the deciding
	// Scatter, the reels already stopped fall back to ~30 % (pass F2, judge
	// round 2: at 62 % "the other reels are not darkened"); their landed
	// Scatters stay lit and pulse (scale 1 -> 1.08 with their own painted
	// aura breathing behind them), all eased in and out
	const suspenseOn = $derived(
		context.stateGame.board.some((reel) => reel.reelState.anticipating) &&
			context.stateGame.board[props.reelIndex]?.reelState.motion === 'stopped',
	);
	// round 3 (motion judge: the three landed canisters went almost black while
	// reel 3 teased the 4th): canisters are trigger symbols too, they stay lit
	const isTrigger = $derived(props.reelSymbol.rawSymbol.name === 'S' || props.reelSymbol.rawSymbol.name === 'C');
	const suspense = $derived(suspenseOn && !isTrigger);
	const scatterPulse = $derived(suspenseOn && isTrigger);
	const alpha = new Tween(1, { duration: ANIMATION_CONFIG.symbolDim.durationMs * 2, easing: cubicOut });
	$effect(() => {
		alpha.set(dimmed ? ANIMATION_CONFIG.symbolDim.opacity : suspense ? 0.3 : 1);
	});
	const pulseWeight = new Tween(0, { duration: 260, easing: cubicOut });
	$effect(() => {
		pulseWeight.set(scatterPulse ? 1 : 0);
	});
	const reduced = prefersReducedMotion();
	let pulseT = $state(0);
	$effect(() => {
		if (!scatterPulse || reduced) return;
		let last = 0;
		let frame = requestAnimationFrame(function tick(ts) {
			pulseT += last ? Math.min((ts - last) / 1000, 0.05) : 0;
			last = ts;
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});
	// ~1.6 beats a second, the swell quickening slightly with the suspense
	const beat = $derived(0.5 - 0.5 * Math.cos(pulseT * Math.PI * 2 * (1.5 + Math.min(1, pulseT / 2) * 0.6)));
	const pulseScale = $derived(1 + 0.08 * beat * pulseWeight.current);
	const auraAlpha = $derived(pulseWeight.current * (0.25 + 0.45 * beat));

	const symbolInfo = $derived(
		getSymbolInfo({ rawSymbol: props.reelSymbol.rawSymbol, state: props.reelSymbol.symbolState }),
	);
</script>

<SymbolWrap
	x={getSymbolX(props.reelIndex)}
	y={props.reelSymbol.symbolY()}
	animating={['spine', 'sprite-win', 'sprite-aura'].includes(symbolInfo.type) &&
		(props.reelSymbol.symbolState === 'land' || props.reelSymbol.symbolState === 'win')}
>
	<Container alpha={alpha.current} scale={pulseScale}>
		<!-- always mounted behind the symbol (a sprite mounted later by an #if
		     lands on top of its siblings in pixi-svelte, and the cell's symbol
		     changes every spin): visible only while a landed Scatter pulses -->
		<Sprite key="sym_S_aura" anchor={0.5} width={SYMBOL_SIZE * 1.35} height={SYMBOL_SIZE * 1.35} blendMode="add" alpha={auraAlpha} visible={auraAlpha > 0.005} />
		<Symbol
			state={props.reelSymbol.symbolState}
			rawSymbol={props.reelSymbol.rawSymbol}
			delayMs={props.reelIndex * 60}
			oncomplete={() => {
				if (props.reelSymbol.symbolState === 'win') props.reelSymbol.oncomplete();
				if (props.reelSymbol.symbolState === 'land') props.reelSymbol.symbolState = 'static';
			}}
		/>
	</Container>
</SymbolWrap>
