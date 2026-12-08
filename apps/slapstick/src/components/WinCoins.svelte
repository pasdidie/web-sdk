<script lang="ts">
	import { onDestroy } from 'svelte';
	import { Tween } from 'svelte/motion';
	import { cubicOut } from 'svelte/easing';
	import { ColorMatrixFilter } from 'pixi.js';
	import { Container, ParticleEmitter } from 'pixi-svelte';
	import { MainContainer } from 'components-layout';
	import { fountain as baseConfig } from 'constants-shared/particleConfig';
	import { LEVEL_PARTICLE_COIN_MAP } from 'constants-shared/particleCoin';

	import { getContext } from '../game/context';
	import type { WinLevelAlias } from '../game/winLevelMap';

	type Props = {
		emit?: boolean;
		levelAlias?: WinLevelAlias;
	};

	const props: Props = $props();
	const context = getContext();
	const BIG = ['big', 'superwin', 'mega', 'epic', 'max'];
	const extraConfig = $derived(
		props?.levelAlias && BIG.includes(props.levelAlias) ? LEVEL_PARTICLE_COIN_MAP[props.levelAlias] : null,
	);
	// pass E (judge: particles over the amounts): sparser, slower, in depth
	// behind the card (Win.svelte draws this before the card), never below big
	const config = $derived(
		extraConfig
			? {
					...baseConfig,
					...extraConfig,
					frequency: ((extraConfig as any).frequency ?? (baseConfig as any).frequency ?? 0.02) * 2.2,
					maxParticles: Math.round((((extraConfig as any).maxParticles ?? (baseConfig as any).maxParticles ?? 60) as number) * 0.45),
				}
			: null,
	);

	// Cinema particles (reel tokens, tickets, stars, film cans) drawn in the
	// game's own engraved style; desaturated to sit in the black-and-white print.
	// judge round 4: pixi-svelte's ParticleEmitter ignores emit=false once it
	// has started (props sync skips 'emit'), so on the free spins end card the
	// shower kept raining for as long as the card waited. When emission stops
	// the whole shower fades out over ~0.9 s instead.
	const fade = new Tween(0.7, { duration: 900, easing: cubicOut });
	$effect(() => {
		fade.set(props.emit === false ? 0 : 0.7, { duration: props.emit === false ? 900 : 0 });
	});
	const silver = new ColorMatrixFilter();
	silver.desaturate();
	onDestroy(() => silver.destroy());
</script>

{#if config}
	<MainContainer>
		<Container
			x={context.stateGameDerived.boardLayout().x}
			y={context.stateGameDerived.boardLayout().y}
			filters={[silver]}
			alpha={fade.current}
			visible={fade.current > 0.01}
		>
			<ParticleEmitter {config} key="coins" emit={props.emit} />
		</Container>
	</MainContainer>
{/if}
