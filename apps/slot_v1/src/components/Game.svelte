<script lang="ts">
	import { onMount } from 'svelte';

	import { EnablePixiExtension } from 'components-pixi';
	import { EnableHotkey } from 'components-shared';
	import { MainContainer } from 'components-layout';
	import { App, Sprite, REM } from 'pixi-svelte';
	import { stateModal } from 'state-shared';

	import { UI, UiGameName, setUiSkin, setMetalTextTheme } from 'components-ui-pixi';
	import LayoutDesktopAnvil from './ui/LayoutDesktopAnvil.svelte';
	import LayoutLandscapeAnvil from './ui/LayoutLandscapeAnvil.svelte';
	import LayoutPortraitAnvil from './ui/LayoutPortraitAnvil.svelte';
	import LayoutTabletAnvil from './ui/LayoutTabletAnvil.svelte';
	import AnvilSpinArt from './ui/AnvilSpinArt.svelte';
	import AnvilButtonArt from './ui/AnvilButtonArt.svelte';
	import AnvilPill from './ui/AnvilPill.svelte';
	import { GameVersion, Modals } from 'components-ui-html';
	import PayTableContent from './PayTableContent.svelte';
	import Logo3D from './Logo3D.svelte';
	import GameRulesContent from './GameRulesContent.svelte';
	import AzurePages from './AzurePages.svelte';

	import { getContext } from '../game/context';
	import EnableSound from './EnableSound.svelte';
	import EnableGameActor from './EnableGameActor.svelte';
	import ResumeBet from './ResumeBet.svelte';
	import Sound from './Sound.svelte';
	import SoundFx from './SoundFx.svelte';
	import Background from './BackgroundSprite.svelte';
	import LoadingScreen from './LoadingScreen.svelte';
	import BoardFrame from './BoardFrame.svelte';
	import Board from './Board.svelte';
	import Anticipations from './Anticipations.svelte';
	import Win from './Win.svelte';
	import FreeSpinIntro from './FreeSpinIntro.svelte';
	import FreeSpinOutro from './FreeSpinOutro.svelte';
	import Transition from './Transition.svelte';
	import FeatureIntro from './FeatureIntro.svelte';
	import SideDecor from './SideDecor.svelte';

	const context = getContext();

	// Bet bar rework (review tag "Poor bet UI bar" x2): one slim strip of oiled
	// iron with a bronze lip, steel pills, riveted round buttons and the anvil
	// medallion SPIN whose rune ring turns, all from the Gemini UI kit
	// (docs/REWORK_PROMPTS_R1.md #2), each piece with its own ambient life.
	setUiSkin({
		console: { key: 'ui_bar', slice: { left: 70, right: 70, top: 40, bottom: 40 } },
		labelKey: 'ui_pill_1',
		labelRatio: 778 / 227,
		labelArt: AnvilPill,
		buttonArt: AnvilButtonArt,
		spinArt: AnvilSpinArt,
		tightHitArea: true,
		reelsSpinning: () => context.stateGame.board.some((reel) => reel.reelState.motion !== 'stopped'),
		labelText: { label: 1.15, value: 1.4, labelY: 1, valueY: 30, valueFill: 0xffffff, valueMaxWidth: 0.82 },
		uiFadeMs: 220,
		uiSlidePx: 24,
		layouts: {
			desktop: LayoutDesktopAnvil,
			landscape: LayoutLandscapeAnvil,
			portrait: LayoutPortraitAnvil,
			tablet: LayoutTabletAnvil,
		},
	});
	// shared UI captions (menus, modals): the themed face instead of Cinzel,
	// warm bronze to ivory, dark stroke so nothing reads gold on gold
	setMetalTextTheme({
		fontFamily: 'Metamorphous, serif',
		colorStops: [0xfff3dc, 0xf0cf96, 0xd59a4c],
		strokeColor: 0x0b0806,
		fontWeight: '400',
		buttonTextWidth: 0.62,
		buttonGlyphScale: 2.6,
	});
	let showFeatureIntro = $state(true);

	onMount(() => {
		context.stateLayout.showLoadingScreen = true;
		// Kick off the font fetch in parallel with asset loading so it's
		// warm by the time any PixiJS Text actually draws (canvas text has no
		// FOUT/swap of its own -- if the font isn't loaded yet at draw time it
		// silently falls back and stays that way until the Text re-renders).
		
		// register the art-bible faces from the bundle (works in the game build and in
		// Storybook, where app.html's @font-face is absent), then let Pixi re-measure
		const faces: [string, string, string][] = [
			['Metamorphous', new URL('../../fonts/metamorphous.ttf', import.meta.url).href, '400'],
			['Barlow Condensed', new URL('../../fonts/barlowcondensed-semibold.ttf', import.meta.url).href, '600'],
			['Barlow Condensed', new URL('../../fonts/barlowcondensed-bold.ttf', import.meta.url).href, '700'],
		];
		for (const [family, url, weight] of faces) {
			if ([...(document.fonts ?? [])].some((f) => f.family.replace(/"/g, '') === family && f.weight === weight && f.status === 'loaded')) continue;
			const face = new FontFace(family, `url(${url})`, { weight });
			face.load().then((f) => document.fonts.add(f)).catch(() => {});
		}
		
	});

	context.eventEmitter.subscribeOnMount({
		buyBonusConfirm: () => {
			stateModal.modal = { name: 'buyBonusConfirm' };
		},
	});
</script>

<App>
	<EnableSound />
	<EnableHotkey />
	<EnableGameActor />
	<EnablePixiExtension />

	<Background />

	{#if context.stateLayout.showLoadingScreen}
		<LoadingScreen onloaded={() => (context.stateLayout.showLoadingScreen = false)} />
	{:else if showFeatureIntro}
		<!-- Before the game UI mounts so its Space/press can't also spin. -->
		<FeatureIntro onclose={() => (showFeatureIntro = false)} />
	{:else}
		<ResumeBet />
		<!--
			The reason why <Sound /> is rendered after clicking the loading screen:
			"Autoplay with sound is allowed if: The user has interacted with the domain (click, tap, etc.)."
			Ref: https://developer.chrome.com/blog/autoplay
		-->
		<Sound />
		<SoundFx />

		<MainContainer>
			<SideDecor part="plaque" />
		</MainContainer>

		<MainContainer>
			<BoardFrame />
		</MainContainer>

		<MainContainer>
			<Board />
			<Anticipations />
		</MainContainer>

		<!-- Torvik stands beside the frame and may overlap it (hammer overhead) -->
		<MainContainer>
			<SideDecor part="mascot" />
		</MainContainer>

		<UI>
			{#snippet gameName()}
				<UiGameName name="AZURE ANVIL" />
			{/snippet}
			{#snippet logo()}
				<Logo3D anchor={{ x: 1, y: 0 }} width={REM * 7.5} />
			{/snippet}
		</UI>
		<Win />
		<FreeSpinIntro />
		<FreeSpinOutro />
		<Transition />
	{/if}
</App>

<AzurePages />
<Modals>
	{#snippet version()}
		<GameVersion version="0.0.0" />
	{/snippet}
	{#snippet payTable()}
		<PayTableContent />
	{/snippet}
	{#snippet gameRules()}
		<GameRulesContent />
	{/snippet}
</Modals>
