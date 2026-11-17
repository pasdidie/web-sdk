import { stateUrlDerived, stateConfig } from 'state-shared';

/** Player-facing strings, with the Stake.US social wording when social=true. */
// social wording when the URL says so OR the RGS jurisdiction flags a social casino
const S = () => stateUrlDerived.social() || !!stateConfig.jurisdiction?.socialCasino;
export const isSocial = S;
export const t = {
	bet: () => (S() ? 'PLAY' : 'BET'),
	balance: () => 'BALANCE',
	win: () => 'WIN',
	buy: () => (S() ? 'GET' : 'BUY'),
	feature: () => 'FEATURE',
	anteTitle: () => 'LURE BAIT',
	insufficient: () => (S() ? 'Not enough balance for this play' : 'Insufficient balance for this bet'),
};
