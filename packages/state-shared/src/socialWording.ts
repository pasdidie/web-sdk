/**
 * Stake.US social casino wording (Engine "Jurisdiction requirements"):
 * gambling words replaced by their social equivalents. Longer phrases first,
 * whole words only, case kept (BET -> PLAY, Bet -> Play, bet -> play).
 * Same list as FOXFIRE BAZAAR (approved), plus paylines/cost that the
 * SLAPSTICK audit caught.
 */
const RULES: [string, string][] = [
	['at the cost of', 'for'],
	["be awarded to player's accounts", "appear in player's accounts"],
	['place your bets', 'come and play'],
	['bonus buy', 'bonus'],
	['buy bonus', 'get bonus'],
	['paytable', 'win table'],
	['paylines', 'lines'],
	['payline', 'line'],
	['payouts', 'wins'],
	['payout', 'win'],
	['paying', 'winning'],
	['total bet', 'total play'],
	['cost of', 'can be played for'],
	['paid out', 'won'],
	['pays out', 'wins'],
	['pay out', 'win'],
	['win feature', 'play feature'],
	['betting', 'playing'],
	['wagered', 'played'],
	['wagering', 'playing'],
	['buying', 'getting'],
	['purchased', 'got'],
	['bets', 'plays'],
	['bet', 'play'],
	['bought', 'instantly triggered'],
	['buy', 'get'],
	['purchase', 'play'],
	['costs', 'plays for'],
	['cost', 'play amount'],
	['cash', 'coins'],
	['credit', 'balance'],
	['currency', 'token'],
	['deposit', 'get coins'],
	['fund', 'balance'],
	['gamble', 'play'],
	['money', 'coins'],
	['paid', 'won'],
	['payer', 'winner'],
	['pays', 'wins'],
	['pay', 'win'],
	['rebet', 'respin'],
	['stake', 'play amount'],
	['wager', 'play'],
	['withdraw', 'redeem'],
];

const COMPILED = RULES.map(
	([from, to]) => [new RegExp(`\\b${from.replace(/ /g, '\\s+')}\\b`, 'gi'), to] as const,
);

const keepCase = (src: string, rep: string) =>
	src === src.toUpperCase() && /[A-Z]/.test(src)
		? rep.toUpperCase()
		: /^[A-Z]/.test(src)
			? rep[0].toUpperCase() + rep.slice(1)
			: rep;

export const socialize = (text: string) =>
	typeof text !== 'string'
		? text
		: COMPILED.reduce((t, [re, rep]) => t.replace(re, (m) => keepCase(m, rep)), text);
