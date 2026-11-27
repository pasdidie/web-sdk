<script lang="ts">
	import { onMount, type Snippet } from 'svelte';

	import { requestAuthenticate, requestReplay } from 'rgs-requests';
	import { stateUrlDerived, stateBet, stateConfig, stateModal, stateUi } from 'state-shared';
	import { API_AMOUNT_MULTIPLIER, MOST_USED_BET_INDEXES } from 'constants-shared/bet';

	type Props = { children: Snippet };

	const props: Props = $props();

	let authenticated = $state(false);

	const authenticate = async () => {
		try {
			const authenticateData = await requestAuthenticate({
				rgsUrl: stateUrlDerived.rgsUrl(),
				sessionID: stateUrlDerived.sessionID(),
				language: stateUrlDerived.lang(),
			});

			// error
			if (authenticateData?.error) throw authenticateData;

			// balance
			if (authenticateData?.balance) {
				// Example of authenticateData.balance
				// {
				// 		"amount": 10000000000000000,
				// 		"currency": "USD"
				// },
				stateBet.currency = authenticateData.balance.currency;
				stateBet.balanceAmount = authenticateData.balance.amount / API_AMOUNT_MULTIPLIER;
			}

			// config
			if (authenticateData?.config) {
				// Example of authenticateData.config
				// {
				// 	"gameID": "37_test-lines",
				// 	"minBet": 100000,
				// 	"maxBet": 1000000000,
				// 	"stepBet": 10000,
				// 	"defaultBetLevel": 1000000,
				// 	"betLevels": [100000, 200000, ..., 1000000000],
				// 	"betModes": {},
				// 	"jurisdiction": {
				// 			"socialCasino": false,
				// 			"disabledFullscreen": false,
				// 			"disabledTurbo": false,
				// 			"disabledSuperTurbo": false,
				// 			"disabledAutoplay": false,
				// 			"disabledSlamstop": false,
				// 			"disabledSpacebar": false,
				// 			"disabledBuyFeature": false,
				// 			"displayNetPosition": false,
				// 			"displayRTP": false,
				// 			"displaySessionTimer": false,
				// 			"minimumRoundDuration": 0
				// 	}
				// }
				stateConfig.jurisdiction = authenticateData?.config?.jurisdiction;
				stateConfig.betAmountOptions = (authenticateData.config?.betLevels || []).map(
					(level) => level / API_AMOUNT_MULTIPLIER,
				);
				stateConfig.betMenuOptions = stateConfig.betAmountOptions.filter((_, index) =>
					MOST_USED_BET_INDEXES.includes(index),
				);

				// Engine guideline [242]: open on the RGS's defaultBetLevel, not a
				// hand-picked default (stateBet.betAmount was otherwise only ever
				// the state-shared module's hardcoded `1`). Set here, before the
				// `round` block below, so an active round's own amount still wins
				// when present -- that block runs after this one.
				if (authenticateData.config?.defaultBetLevel) {
					const defaultBetAmount = authenticateData.config.defaultBetLevel / API_AMOUNT_MULTIPLIER;
					stateBet.betAmount = defaultBetAmount;
					stateBet.wageredBetAmount = defaultBetAmount;
				}
			}

			// round
			if (authenticateData?.round) {
				// Example of authenticateData.round 
				// {
				// 	"betID": 62277967,
				// 	"amount": 1000000,
				// 	"payout": 33400000,
				// 	"payoutMultiplier": 33.4,
				// 	"active": true,
				// 	"state": [...],
				// 	"mode": "BONUS",
				// 	"event": null
				// }

				if(authenticateData.round?.state) {
					// @ts-ignore
					stateBet.betToResume =  authenticateData.round;
				}

				if(authenticateData.round?.amount) {
					const betAmountValue =
						authenticateData.round.amount > 0
							? authenticateData.round.amount / API_AMOUNT_MULTIPLIER
							: 0;
					stateBet.betAmount = betAmountValue;
					stateBet.wageredBetAmount = betAmountValue;
				}

				if (authenticateData.round?.mode) {
					stateBet.activeBetModeKey = authenticateData.round.mode;
				};
			}
		} catch (error) {
			console.error(error);
			stateModal.modal = { name: 'error', error };
		}
	};

	// Engine guidelines 40-42: replay URL params currency / lang / amount are
	// optional. No amount -> a 1.00 bet (never a 0.00 bet with 0.00 wins); the
	// currency param drives the display (falls back to USD); an unknown or
	// broken event shows a readable error instead of a black screen.
	const handleReplay = async () => {
		const amount = stateUrlDerived.amount() > 0 ? stateUrlDerived.amount() / API_AMOUNT_MULTIPLIER : 1;
		stateBet.currency = stateUrlDerived.currency() || (stateUrlDerived.social() ? 'XSC' : 'USD');
		stateBet.betAmount = amount;
		stateBet.wageredBetAmount = amount;
		stateBet.activeBetModeKey = stateUrlDerived.mode() || 'base';

		try {
			const data = await requestReplay({
				rgsUrl: stateUrlDerived.rgsUrl(),
				game: stateUrlDerived.game(),
				mode: stateUrlDerived.mode(),
				version: stateUrlDerived.version(),
				event: stateUrlDerived.event(),
			});

			// @ts-ignore
			const state = data?.state ?? data?.round?.state;
			// @ts-ignore
			if (!data || data.error || !Array.isArray(state) || state.length === 0) {
				throw {
					// @ts-ignore
					error: data?.error || 'ERR_REPLAY_NOT_FOUND',
					message: 'This replay could not be found. Check the link and try again.',
				};
			}

			replayData = data;
			startReplay();
		} catch (error) {
			console.error(error);
			stateModal.modal = { name: 'error', error };
		}
	};

	// Kept so "Play again" (UIReplay) can restart the same round from the top.
	let replayData: any = null;
	const startReplay = () => {
		if (!replayData) return;
		// @ts-ignore
		stateBet.betToResume = {
			...replayData,
			event: '0',
			active: true,
			mode: stateUrlDerived.mode(),
		};
	};
	stateUi.replayRestart = startReplay;

	onMount(async () => {
		if(stateUrlDerived.replay()) {
			stateUi.config.mode = 'replay';
			await handleReplay();
		} else {
			stateUi.config.mode = 'default';
			await authenticate();
		};

		authenticated = true;
	});
</script>

{#if authenticated}
	{@render props.children()}
{/if}
