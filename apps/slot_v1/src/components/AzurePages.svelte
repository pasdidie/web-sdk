<script lang="ts">
	/**
	 * Azure Anvil skin for the shared HTML pages (rules, paytable, settings, buy
	 * bonus, confirm, bet menu, autoplay): the forged panel and the page kit from
	 * lot R3 (tools/assets/build_r3_ui.py, kit cut from page_kit). App-level only:
	 * the rules live under `html.aa-pages`, set on mount, so the other apps sharing
	 * components-ui-html keep their own look. Images are bundled with
	 * `new URL(...)` and handed to the CSS as custom properties, so the paths work
	 * under any base path on the Stake CDN.
	 */
	import { onMount } from 'svelte';

	// literal URLs (resolved at runtime next to the bundle, like game/assets.ts)
	const VARS: Record<string, string> = {
		'--aa-frame': new URL('../../assets/sprites/aa/ui/ui_page_frame.webp', import.meta.url).href,
		'--aa-plaque': new URL('../../assets/sprites/aa/ui/kit_plaque.webp', import.meta.url).href,
		'--aa-close': new URL('../../assets/sprites/aa/ui/kit_close.webp', import.meta.url).href,
		'--aa-tab': new URL('../../assets/sprites/aa/ui/kit_tab.webp', import.meta.url).href,
		'--aa-tab-on': new URL('../../assets/sprites/aa/ui/kit_tab_on.webp', import.meta.url).href,
		'--aa-toggle-off': new URL('../../assets/sprites/aa/ui/kit_toggle_off.webp', import.meta.url).href,
		'--aa-toggle-on': new URL('../../assets/sprites/aa/ui/kit_toggle_on.webp', import.meta.url).href,
		'--aa-slider': new URL('../../assets/sprites/aa/ui/kit_slider.webp', import.meta.url).href,
		'--aa-knob': new URL('../../assets/sprites/aa/ui/kit_knob.webp', import.meta.url).href,
		'--aa-scroll': new URL('../../assets/sprites/aa/ui/kit_scrollbar.webp', import.meta.url).href,
		'--aa-card': new URL('../../assets/sprites/aa/ui/kit_card.webp', import.meta.url).href,
		'--aa-divider': new URL('../../assets/sprites/aa/ui/kit_divider.webp', import.meta.url).href,
	};

	onMount(() => {
		const root = document.documentElement;
		root.classList.add('aa-pages');
		for (const [k, v] of Object.entries(VARS)) root.style.setProperty(k, `url("${v}")`);
		return () => {
			root.classList.remove('aa-pages');
			for (const k of Object.keys(VARS)) root.style.removeProperty(k);
		};
	});
</script>

<style>
	/* ------------------------------------------------------------ the room */
	:global(html.aa-pages .pop-up-wrap) {
		font-family: 'Barlow Condensed', sans-serif;
		color: #f3e6c8;
		letter-spacing: 0.02em;
	}
	:global(html.aa-pages .pop-up-wrap .blur-layer) {
		background: radial-gradient(ellipse at 50% 55%, rgba(18, 52, 86, 0.55) 0%, rgba(4, 6, 10, 0.82) 70%);
		backdrop-filter: blur(14px);
		-webkit-backdrop-filter: blur(14px);
	}

	/* ------------------------------------------------------------ the forged panel */
	:global(html.aa-pages .ui-popup-standard-content-wrap) {
		--k: 0.3;
		position: relative;
		box-sizing: border-box;
		width: min(94vw, 1040px);
		max-height: 88vh;
		border-style: solid;
		border-width: calc(190px * var(--k)) calc(150px * var(--k)) calc(150px * var(--k));
		border-image: var(--aa-frame) 190 150 150 150 fill / calc(190px * var(--k)) calc(150px * var(--k)) calc(150px * var(--k)) / 0 stretch;
		padding: 0.4rem 0.8rem;
		animation:
			aa-panel-in 420ms cubic-bezier(0.2, 1.3, 0.4, 1) both,
			aa-panel-breathe 4.2s ease-in-out 420ms infinite;
	}
	:global(html.aa-pages .ui-popup-standard-content-wrap[style*='500px']) {
		width: min(94vw, 560px);
	}
	@media (max-width: 640px) {
		:global(html.aa-pages .ui-popup-standard-content-wrap) {
			--k: 0.19;
			padding: 0.3rem 0.4rem;
		}
	}
	@keyframes -global-aa-panel-in {
		from {
			opacity: 0;
			transform: translateY(18px) scale(0.94);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* the azure gems and runes of the frame keep breathing */
	@keyframes -global-aa-panel-breathe {
		0%,
		100% {
			filter: drop-shadow(0 0 6px rgba(63, 182, 255, 0.25)) drop-shadow(0 10px 30px rgba(0, 0, 0, 0.7));
		}
		50% {
			filter: drop-shadow(0 0 16px rgba(63, 182, 255, 0.55)) drop-shadow(0 10px 30px rgba(0, 0, 0, 0.7));
		}
	}

	/* ------------------------------------------------------------ titles */
	:global(html.aa-pages .ui-modal-title-wrap) {
		position: relative;
		align-self: center;
		min-width: min(70%, 420px);
		padding: 0.7rem 3.2rem 0.8rem;
		margin-top: calc(-150px * var(--k, 0.3));
		background: var(--aa-plaque) center / 100% 100% no-repeat;
		font-family: 'Metamorphous', serif;
		font-size: clamp(1.1rem, 2.4vw, 1.6rem);
		text-transform: uppercase;
		letter-spacing: 0.08em;
	}
	:global(html.aa-pages .ui-modal-title-wrap),
	:global(html.aa-pages .pay-table h2),
	:global(html.aa-pages .rules h2) {
		color: #ffe2a0;
		background-image: var(--aa-plaque);
		-webkit-text-fill-color: currentColor;
		text-shadow:
			0 0 10px rgba(63, 182, 255, 0.65),
			0 2px 0 #1a0f05;
		animation: aa-title-glow 3.2s ease-in-out infinite;
	}
	@keyframes -global-aa-title-glow {
		0%,
		100% {
			text-shadow:
				0 0 6px rgba(63, 182, 255, 0.45),
				0 2px 0 #1a0f05;
		}
		50% {
			text-shadow:
				0 0 16px rgba(120, 210, 255, 0.95),
				0 2px 0 #1a0f05;
		}
	}
	/* section headings: no plaque, the forged divider under them */
	:global(html.aa-pages .pay-table h2),
	:global(html.aa-pages .rules h2) {
		background: var(--aa-divider) center bottom / min(100%, 460px) 18px no-repeat;
		border-bottom: none !important;
		padding-bottom: 1.3rem !important;
		text-align: center;
		font-family: 'Metamorphous', serif;
		font-size: 1.15rem !important;
		letter-spacing: 0.1em;
	}

	/* ------------------------------------------------------------ cards */
	:global(html.aa-pages .pay-table .cell),
	:global(html.aa-pages .bonus-card-wrap) {
		border: solid 22px transparent !important;
		border-image: var(--aa-card) 70 fill / 22px / 0 stretch !important;
		border-radius: 0 !important;
		background: none !important;
		padding: 0.2rem 0.3rem !important;
		transition:
			transform 160ms ease,
			filter 160ms ease;
	}
	:global(html.aa-pages .pay-table .cell:hover),
	:global(html.aa-pages .bonus-card-wrap:hover) {
		transform: translateY(-3px) scale(1.02);
		filter: drop-shadow(0 0 12px rgba(63, 182, 255, 0.55));
	}
	:global(html.aa-pages .pay-table .cell img) {
		animation: aa-sym-float 3.6s ease-in-out infinite;
	}
	:global(html.aa-pages .pay-table .cell:nth-child(2n) img) {
		animation-delay: -1.2s;
	}
	:global(html.aa-pages .pay-table .cell:nth-child(3n) img) {
		animation-delay: -2.4s;
	}
	@keyframes -global-aa-sym-float {
		0%,
		100% {
			transform: translateY(0) scale(1);
		}
		50% {
			transform: translateY(-4px) scale(1.04);
		}
	}

	:global(html.aa-pages .bonus-card-wrap) {
		min-width: 200px !important;
		max-width: 236px !important;
		text-align: center !important;
	}
	:global(html.aa-pages .bonus-card-wrap .info > *:first-child) {
		font-family: 'Metamorphous', serif;
		font-size: 1.25rem;
		color: #ffe2a0;
		text-shadow: 0 0 10px rgba(63, 182, 255, 0.6);
	}
	:global(html.aa-pages .bonus-card-wrap .info > *:last-child) {
		font-size: 1.5rem;
		font-weight: 700;
		color: #cfe9ff;
	}
	:global(html.aa-pages .bonus-card-wrap .image) {
		border-radius: 0 !important;
		box-shadow: inset 0 0 0 2px rgba(217, 166, 63, 0.5);
	}
	:global(html.aa-pages .bonus-card-wrap .image img) {
		transition: transform 600ms ease;
	}
	:global(html.aa-pages .bonus-card-wrap:hover .image img) {
		transform: scale(1.06);
	}

	/* ------------------------------------------------------------ buttons */
	:global(html.aa-pages .pop-up-wrap .rectangle) {
		background: var(--aa-tab) center / 100% 100% no-repeat !important;
		border: none !important;
		border-radius: 0 !important;
		min-height: 3rem;
		transition: filter 140ms ease;
	}
	:global(html.aa-pages .pop-up-wrap button:hover .rectangle),
	:global(html.aa-pages .pop-up-wrap button:focus-visible .rectangle) {
		background-image: var(--aa-tab-on) !important;
		filter: drop-shadow(0 0 10px rgba(63, 182, 255, 0.6));
	}
	:global(html.aa-pages .pop-up-wrap button:active .rectangle) {
		transform: scale(0.97);
	}
	:global(html.aa-pages .pop-up-wrap .base-button-content) {
		font-family: 'Metamorphous', serif;
		color: #ffe2a0;
		text-shadow: 0 0 8px rgba(63, 182, 255, 0.6);
		letter-spacing: 0.06em;
	}
	:global(html.aa-pages .pop-up-wrap .close-button) {
		color: transparent !important;
		width: 3.6rem !important;
		height: 3.6rem !important;
		margin: 0.6rem;
		background: var(--aa-close) center / contain no-repeat;
		transition: transform 200ms ease, filter 200ms ease;
		animation: aa-panel-in 420ms ease both;
	}
	:global(html.aa-pages .pop-up-wrap .close-button:hover) {
		transform: rotate(90deg) scale(1.06);
		filter: drop-shadow(0 0 10px rgba(63, 182, 255, 0.7));
	}

	:global(html.aa-pages .pop-up-wrap .button-wrap .rectangle) {
		width: 4.6rem !important;
		background-image: var(--aa-toggle-on) !important;
	}
	:global(html.aa-pages .pop-up-wrap .button-wrap) {
		min-width: 4.8rem;
	}

	/* ------------------------------------------------------------ sliders */
	:global(html.aa-pages .pop-up-wrap input[type='range']) {
		-webkit-appearance: none;
		appearance: none;
		height: 2.2rem;
		background: var(--aa-slider) center / 100% 1.6rem no-repeat;
		cursor: pointer;
	}
	:global(html.aa-pages .pop-up-wrap input[type='range']::-webkit-slider-thumb) {
		-webkit-appearance: none;
		width: 2.2rem;
		height: 2.2rem;
		border: none;
		background: var(--aa-knob) center / contain no-repeat;
		filter: drop-shadow(0 0 6px rgba(63, 182, 255, 0.8));
	}
	:global(html.aa-pages .pop-up-wrap input[type='range']::-moz-range-thumb) {
		width: 2.2rem;
		height: 2.2rem;
		border: none;
		background: var(--aa-knob) center / contain no-repeat;
	}
	:global(html.aa-pages .pop-up-wrap input[type='range']::-moz-range-track) {
		background: transparent;
	}
	:global(html.aa-pages .pop-up-wrap .value) {
		font-size: 1.2rem;
		color: #cfe9ff;
	}

	/* ------------------------------------------------------------ scrolling */
	:global(html.aa-pages .pop-up-wrap .scrollY) {
		overflow-y: auto !important;
		padding-right: 0.4rem;
	}
	/* Firefox has no scrollbar pseudo-elements: themed colours only (Chromium would
	   let these override the painted thumb, so they stay out of its way) */
	@supports not selector(::-webkit-scrollbar) {
		:global(html.aa-pages .pop-up-wrap .scrollY) {
			scrollbar-color: #8a6a35 rgba(4, 8, 14, 0.6);
		}
	}
	:global(html.aa-pages .pop-up-wrap .scrollY::-webkit-scrollbar) {
		width: 16px;
	}
	:global(html.aa-pages .pop-up-wrap .scrollY::-webkit-scrollbar-track) {
		background: rgba(4, 8, 14, 0.55);
		border-radius: 8px;
	}
	:global(html.aa-pages .pop-up-wrap .scrollY::-webkit-scrollbar-thumb) {
		background: var(--aa-scroll) center / 100% 100% no-repeat;
		min-height: 60px;
	}
</style>
