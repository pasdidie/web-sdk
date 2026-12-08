<script lang="ts">
	import { onDestroy } from 'svelte';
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
			alpha={0.7}
		>
			<ParticleEmitter {config} key="coins" emit={props.emit} />
		</Container>
	</MainContainer>
{/if}
