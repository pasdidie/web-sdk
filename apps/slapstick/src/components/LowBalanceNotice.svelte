<script lang="ts">
	/**
	 * Engine guideline 14: when the balance cannot cover the bet cost the spin
	 * is blocked (no /wallet/play), and the player must be told why. A small
	 * silent-film intertitle card sits over the stage while the game is idle
	 * and the cost is out of reach; it pulses again whenever the player tries
	 * to spin anyway (space, click or tap). Text goes through translate(), so
	 * the social wording filter applies (Stake.US).
	 */
	import { stateBet, stateBetDerived, stateI18nDerived, stateModal, stateUrlDerived } from 'state-shared';

	import { getContext } from '../game/context';

	const context = getContext();
	const t = stateI18nDerived.translate;

	const show = $derived(
		!stateUrlDerived.replay() &&
			!context.stateLayout.showLoadingScreen &&
			!stateModal.modal &&
			context.stateXstateDerived.isIdle() &&
			stateBet.autoSpinsCounter === 0 &&
			!stateBetDerived.isBetCostAvailable(),
	);

	let pulse = $state(0);
	const nudge = () => {
		if (show) pulse++;
	};
	const onkeydown = (e: KeyboardEvent) => {
		if (e.code === 'Space') nudge();
	};
</script>

<svelte:window {onkeydown} onpointerdown={nudge} />

{#if show}
	{#key pulse}
		<div class="sk-lowbal" class:nudged={pulse > 0} role="status" aria-live="polite">
			<span class="title">{t('INSUFFICIENT BALANCE')}</span>
			<span class="rule"></span>
			<span class="sub">{t('Lower your bet to keep playing.')}</span>
		</div>
	{/key}
{/if}

<style>
	.sk-lowbal {
		position: fixed;
		left: 50%;
		top: 18%;
		transform: translateX(-50%);
		z-index: 40;
		pointer-events: none;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35em;
		padding: 0.7em 1.6em 0.8em;
		min-width: min(78vw, 22em);
		max-width: 90vw;
		background: radial-gradient(ellipse at center, #1a1714 0%, #070605 100%);
		border: 2px solid #cfcabf;
		outline: 1px solid rgba(242, 238, 228, 0.35);
		outline-offset: 4px;
		box-shadow: 0 0 0 6px #0a0a0a, 0 10px 30px rgba(0, 0, 0, 0.7);
		color: #f2eee4;
		text-align: center;
		font-size: clamp(12px, 2.1vmin, 20px);
		animation: sk-lowbal-in 0.45s cubic-bezier(0.2, 0.9, 0.3, 1.2) both,
			sk-lowbal-flicker 3.2s steps(1) 0.45s infinite;
	}
	.sk-lowbal.nudged {
		animation: sk-lowbal-shake 0.42s cubic-bezier(0.36, 0.07, 0.19, 0.97) both,
			sk-lowbal-flicker 3.2s steps(1) 0.42s infinite;
	}
	.title {
		font-family: 'Limelight', 'Cinzel', serif;
		font-size: 1.45em;
		letter-spacing: 0.12em;
		color: #fffdf6;
		text-shadow: 0 0 8px rgba(255, 253, 246, 0.35);
	}
	.rule {
		width: 60%;
		height: 1px;
		background: linear-gradient(90deg, transparent, #cfcabf, transparent);
	}
	.sub {
		font-family: Georgia, 'Iowan Old Style', 'Palatino Linotype', serif;
		font-style: italic;
		color: #b4ad9f;
	}
	@keyframes sk-lowbal-in {
		from {
			opacity: 0;
			transform: translateX(-50%) scale(0.86);
		}
		to {
			opacity: 1;
			transform: translateX(-50%) scale(1);
		}
	}
	@keyframes sk-lowbal-shake {
		0%, 100% { transform: translateX(-50%); }
		20% { transform: translateX(calc(-50% - 9px)) rotate(-1.2deg); }
		40% { transform: translateX(calc(-50% + 8px)) rotate(1deg); }
		60% { transform: translateX(calc(-50% - 5px)); }
		80% { transform: translateX(calc(-50% + 3px)); }
	}
	@keyframes sk-lowbal-flicker {
		0%, 100% { opacity: 1; }
		47% { opacity: 0.86; }
		48% { opacity: 1; }
		81% { opacity: 0.92; }
		82% { opacity: 1; }
	}
	@media (prefers-reduced-motion: reduce) {
		.sk-lowbal, .sk-lowbal.nudged { animation: none; }
	}
</style>
