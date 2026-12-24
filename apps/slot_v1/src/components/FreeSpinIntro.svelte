<script lang="ts" module>
	export type EmitterEventFreeSpinIntro =
		| { type: 'freeSpinIntroShow' }
		| { type: 'freeSpinIntroHide' }
		| { type: 'freeSpinIntroUpdate'; totalFreeSpins: number };
</script>

<script lang="ts">
	/**
	 * Free spins intro page: the painted key art (Torvik raising the hammer over the
	 * rune anvil, bonus_intro) full screen behind the forge doors, slowly pushing in,
	 * embers rising and the anvil's azure fire flickering; the spin count is engraved
	 * on the iron plate (fs_plate). Same event contract as the template.
	 */
	import { Tween } from 'svelte/motion';
	import { backOut, cubicOut } from 'svelte/easing';
	import { FadeContainer } from 'components-pixi';
	import { waitForResolve } from 'utils-shared/wait';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { stateI18nDerived } from 'state-shared';

	import { getContext } from '../game/context';
	import PressToContinue from './PressToContinue.svelte';
	import FxParticles from './FxParticles.svelte';
	import { uiClock } from './ui/uiClock.svelte';

	const context = getContext();
	const canvas = $derived(context.stateLayoutDerived.canvasSizes());
	const has = (k: string) => !!context.stateApp?.loadedAssets?.[k];

	let show = $state(false);
	let freeSpinsFromEvent = $state(0);
	let oncomplete = $state(() => {});
	let shownAt = 0;
	const plateIn = new Tween(0, { duration: 520, easing: backOut });
	const numberIn = new Tween(0, { duration: 700, easing: backOut });

	context.eventEmitter.subscribeOnMount({
		freeSpinIntroShow: () => {
			show = true;
			shownAt = uiClock.t;
			plateIn.set(0, { duration: 0 });
			numberIn.set(0, { duration: 0 });
			setTimeout(() => plateIn.set(1), 650);
			setTimeout(() => numberIn.set(1), 900);
		},
		freeSpinIntroHide: () => (show = false),
		freeSpinIntroUpdate: async (emitterEvent) => {
			freeSpinsFromEvent = emitterEvent.totalFreeSpins;
			await waitForResolve((resolve) => (oncomplete = resolve));
		},
	});

	// art: cover the canvas, slow push-in over ~8 s
	const ART_W = 1920;
	const ART_H = 1080;
	const age = $derived(Math.max(0, uiClock.t - shownAt));
	const push = $derived(1 + 0.06 * cubicOut(Math.min(1, age / 8)));
	const cover = $derived(Math.max(canvas.width / ART_W, canvas.height / ART_H) * push);
	const plateW = $derived(Math.min(canvas.width * 0.7, 980));
	const plateH = $derived(plateW * (233 / 1100));
	const plateY = $derived(canvas.height * (canvas.height > canvas.width ? 0.7 : 0.76));
	// the anvil fire (centre bottom of the painting) flickers
	const fire = $derived(0.35 + 0.25 * Math.sin(uiClock.t * 7.3) + 0.15 * Math.sin(uiClock.t * 13.1 + 1));
</script>

<FadeContainer {show}>
	{#if has('bonus_intro')}
		<Sprite key="bonus_intro" anchor={0.5} x={canvas.width / 2} y={canvas.height / 2} width={ART_W * cover} height={ART_H * cover} />
		<Sprite
			key="fx_azure"
			anchor={{ x: 0.5, y: 0.75 }}
			x={canvas.width / 2}
			y={canvas.height / 2 + ART_H * cover * 0.27}
			width={ART_W * cover * 0.34}
			height={ART_H * cover * 0.3}
			alpha={fire}
			blendMode="add"
		/>
	{/if}
	<FxParticles
		max={90}
		onframe={(system, dt, tex) => {
			if (Math.random() < dt / 40)
				system.spawn({
					texture: tex('fx_spark'),
					x: canvas.width / 2,
					y: canvas.height * 0.98,
					spreadX: canvas.width * 0.5,
					count: 1,
					angle: -Math.PI / 2,
					cone: 0.5,
					speed: [90, 240],
					gravity: -20,
					drag: 0.2,
					life: [1800, 3200],
					size: [6, 14],
					tint: [0xffb04a, 0xff7a1f, 0x3fb8ff],
					alignToVelocity: true,
					stretch: 1.8,
					blend: 'add',
				});
		}}
	/>

	<Container x={canvas.width / 2} y={plateY} scale={plateIn.current}>
		<Text
			anchor={{ x: 0.5, y: 1 }}
			y={-plateH * 0.56}
			text={stateI18nDerived.translate('FREE SPINS')}
			style={{
				fontFamily: 'Metamorphous, serif',
				fontSize: plateW * 0.085,
				fill: 0xfff1d6,
				letterSpacing: 6,
				stroke: { color: 0x120a05, width: plateW * 0.012 },
			}}
		/>
		<Sprite key="fs_plate" anchor={0.5} width={plateW} height={plateH} />
		<Container scale={numberIn.current}>
			<Text
				anchor={0.5}
				text={String(freeSpinsFromEvent)}
				style={{
					fontFamily: 'Barlow Condensed, sans-serif',
					fontWeight: '700',
					fontSize: plateH * 0.78,
					fill: 0xbfeaff,
					stroke: { color: 0x06101a, width: plateH * 0.06 },
				}}
			/>
		</Container>
	</Container>

	<PressToContinue onpress={() => oncomplete()} />
</FadeContainer>
