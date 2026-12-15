<script lang="ts">
	import { type Snippet } from 'svelte';
	import { GlobalStyle } from 'components-ui-html';
	import { Authenticate, LoadI18n } from 'components-shared';
	import { stateMeta } from 'state-shared';
	import Game from '../components/Game.svelte';
	import LoaderSlapstick from '../components/LoaderSlapstick.svelte';
	import BuyBonusModal from '../components/BuyBonusModal.svelte';
	import BetMenuModal from '../components/BetMenuModal.svelte';
	import '../menus.css';
	import { panelArt } from '../game/menuArt';
	import { setContext } from '../game/context';
	import { betModeMeta } from '../game/betModeMeta';

	import messagesMap from '../i18n/messagesMap';

	type Props = { children: Snippet };

	const props: Props = $props();

	// Replaces state-shared's template Buy Bonus content (5 fake modes --
	// DOUBLE BOOST/SAMURAI SPIN/etc, see docs/DECISIONS.md) with our real,
	// single bonus-buy mode.
	stateMeta.betModeMeta = betModeMeta;

	setContext();

	// the shared Settings / Auto Spin modals get the Art Deco frame from menus.css
	if (typeof document !== 'undefined') document.documentElement.style.setProperty('--sk-frame', `url(${panelArt.frame})`);
	if (typeof document !== 'undefined') {
		const rootStyle = document.documentElement.style;
		rootStyle.setProperty('--sk-track', `url(${panelArt.track})`);
		rootStyle.setProperty('--sk-knob', `url(${panelArt.knob})`);
		rootStyle.setProperty('--sk-chip', `url(${panelArt.chip})`);
	}
</script>

<GlobalStyle>
	<Authenticate>
		<LoadI18n {messagesMap}>
			<Game />
			<BuyBonusModal />
			<BetMenuModal />
		</LoadI18n>
	</Authenticate>
</GlobalStyle>

<!--
	No LoaderStakeEngine ("Powered By [Stake logo]" splash): the Engine
	approval PreChecks say the submitted game must not contain it.
-->
<LoaderSlapstick />

{@render props.children()}