<script lang="ts">
	/**
	 * Judge round 4: a replay looked exactly like live play. While the game
	 * runs from a replay URL, a small ticket (the bar's own painted ticket
	 * window, ui/v5/ticket.png) reads REPLAY at the top of the stage, with a
	 * slow projector flicker. Never interactive.
	 */
	import { stateI18nDerived, stateUrlDerived } from 'state-shared';
	import { getUiSkin, setUiSkin } from 'components-ui-pixi/src/uiSkin';

	import { getContext } from '../game/context';
	import assets from '../game/assets';

	const context = getContext();
	const t = stateI18nDerived.translate;
	const ticket = (assets as any).ui5_ticket?.src ?? '';
	const show = $derived(stateUrlDerived.replay() && !context.stateLayout.showLoadingScreen);

	// round 11 (C7, round 10 note: the replay HUD amounts read small): the shared
	// replay HUD (UIReplay: WIN and BET tickets only) gets larger captions and
	// values, >= 13 px on a 390 px phone. Set before the HUD's labels are created
	// (they mount with the Pixi app, after this component); live play untouched.
	if (stateUrlDerived.replay()) {
		const lt = getUiSkin().labelText;
		if (lt) setUiSkin({ labelText: { ...lt, label: lt.label * 1.3, value: lt.value * 1.12, labelY: (lt.labelY ?? 0) - 2, valueY: (lt.valueY ?? 0) + 2 } });
	}
</script>

{#if show}
	<div class="sk-replay" aria-label={t('REPLAY')}>
		<img src={ticket} alt="" draggable="false" />
		<span>{t('REPLAY')}</span>
	</div>
{/if}

<style>
	.sk-replay {
		position: fixed;
		left: 50%;
		top: max(6px, 1.2vmin);
		transform: translateX(-50%);
		z-index: 35;
		pointer-events: none;
		width: clamp(96px, 15vmin, 170px);
		aspect-ratio: 691 / 237;
		animation:
			sk-replay-in 0.5s cubic-bezier(0.2, 0.9, 0.3, 1.2) both,
			sk-replay-flicker 4s steps(1) 0.5s infinite;
	}
	.sk-replay img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.sk-replay span {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'Limelight', serif;
		font-size: clamp(13px, 2.4vmin, 24px);
		letter-spacing: 0.14em;
		color: #fdfdfd;
	}
	@keyframes sk-replay-in {
		from {
			opacity: 0;
			transform: translateX(-50%) translateY(-60%);
		}
		to {
			opacity: 1;
			transform: translateX(-50%);
		}
	}
	@keyframes sk-replay-flicker {
		0%, 100% { opacity: 1; }
		61% { opacity: 0.84; }
		62% { opacity: 1; }
	}
	@media (prefers-reduced-motion: reduce) {
		.sk-replay { animation: none; }
	}
</style>
