import { stateUrlDerived, type BetModeMeta } from 'state-shared';

import config from './config';
import assets from './assets';

// Read straight from the URL: this module is evaluated before SvelteKit's
// `page` store is populated, so stateUrlDerived.social() returned false here
// and a social replay showed "BET 145×" (guideline 38).
const social =
	stateUrlDerived.social() ||
	(typeof location !== 'undefined' && new URLSearchParams(location.search).get('social') === 'true');

/**
 * Overrides state-shared's DEFAULT_BET_MODE_META, which is template/demo
 * data for a completely different game (5 modes -- ANTE/SUPERANTE/SUPERSPIN/
 * BONUS/SUPER, titled "DOUBLE BOOST"/"SAMURAI SPIN"/"Enter the mothership!"
 * etc., referencing another studio's asset CDN). It drives the Buy Bonus
 * confirmation modal (ModalBuyBonus.svelte -> BonusCards.svelte), so left
 * untouched the modal would offer 5 fake purchases that don't exist in our
 * math. Real modes: base (not purchasable, filtered out by BonusCards
 * itself via type!=='default') + 3 real modes (see
 * docs/DECISIONS.md -- one per organic scatter-trigger tier, each forcing
 * its exact spin count instead of the old single blended "bonus" mode's
 * random tier). Text respects social-casino wording the same way
 * GameRulesContent.svelte/PayTableContent.svelte do -- see
 * components-ui-pixi/i18nDerived.ts for the same pattern on the button that
 * opens this modal.
 *
 * Object keys here MUST equal each entry's own `mode` field exactly
 * (lowercase, game_config.py's BetMode `name=`): stateBonus.svelte.ts's
 * selectedBetModeData() (components-ui-html) does a direct
 * `stateMeta.betModeMeta[key]` lookup with the key BonusCard.svelte takes
 * from `betModeData.mode`; an uppercase key made the Buy Bonus confirm
 * modal crash on open (found live on Azure Anvil, web-sdk 1881adb).
 */
const EMPTY_ASSETS = { icon: '', volatility: '', button: '', dialogImage: '', dialogVolatility: '' };
const bonusIllustration = (assets as any).bonus_illustration?.src ?? '';

type BonusTier = {
	mode: 'bonus' | 'reels' | 'super';
	title: string;
	description: string;
	dialog: string;
	dialogSocial: string;
};

// Math v6 (docs/PAR_SHEET.md): Matinee = 10 free spins with the ENCORE
// multiplier (+1 per Wild landed, a retrigger upgrades the rest of the round to
// the Premiere); Silver Reels = hold & win; Premiere = 10 free spins where every
// Wild sticks with x2 / x3 / x5 until the last spin (no ENCORE).
const bonusTiers: BonusTier[] = [
	{
		mode: 'bonus',
		title: 'Matinee',
		description: '10 free spins: every Wild adds +1 to the ENCORE multiplier.',
		dialog:
			'Buy the Matinee: 10 free spins straight away. The ENCORE multiplier starts at ×1 and every Wild that lands adds +1 to it for the rest of the round. 3 Scatters add +4 spins and turn the rest of the round into the Premiere. Same return to player as the base game.',
		dialogSocial:
			'Play the Matinee: 10 free spins straight away. The ENCORE multiplier starts at ×1 and every Wild that lands adds +1 to it for the rest of the round. 3 Scatters add +4 spins and turn the rest of the round into the Premiere. Same return as regular play.',
	},
	// v3: Silver Reels, a hold & win feature (very different from the reels)
	{
		mode: 'reels',
		title: 'Silver Reels',
		description: 'Hold & win: film canisters lock in, 3 respins.',
		dialog:
			`Buy Silver Reels: film canisters with cash values, MINI ${config.hold.prizes.mini}× and MAJOR ${config.hold.prizes.major}× lock on the screen and you get 3 respins, back to 3 every time a new canister lands. A Double Feature doubles its row, a Projectionist collects every value, a full screen adds ${config.hold.fullHouse}×. Same return to player as the base game.`,
		dialogSocial:
			`Play Silver Reels: film canisters with values, MINI ${config.hold.prizes.mini}× and MAJOR ${config.hold.prizes.major}× lock on the screen and you get 3 respins, back to 3 every time a new canister lands. A Double Feature doubles its row, a Projectionist collects every value, a full screen adds ${config.hold.fullHouse}×. Same return as regular play.`,
	},
	{
		mode: 'super',
		title: 'Premiere',
		description: '10 free spins: every Wild sticks with ×2, ×3 or ×5 until the last spin.',
		dialog:
			'Buy the Premiere: 10 free spins where every Wild that lands stays locked in place with a ×2, ×3 or ×5 multiplier until the last spin; the multipliers on one line add up. Same return to player as the base game.',
		dialogSocial:
			'Play the Premiere: 10 free spins where every Wild that lands stays locked in place with a ×2, ×3 or ×5 multiplier until the last spin; the multipliers on one line add up. Same return as regular play.',
	},
];

// Bet ticker label while a costed mode is active (a replay of a bought
// round, Double Chance on): the applied multiplier next to the cost it
// produces, e.g. "BET 55×" over $55.00 (guideline: replay UI shows the bet
// cost and the applied multiplier).
const costLabel = (cost: number) => `${social ? 'SPIN' : 'BET'} x${cost}`;

export const betModeMeta: BetModeMeta = {
	base: {
		mode: 'base',
		costMultiplier: config.betModes.base.cost,
		type: 'default',
		parent: '',
		children: '',
		assets: EMPTY_ASSETS,
		text: {
			title: 'Base',
			dialog: '',
			button: '',
			betAmountLabel: '',
			tickerIdle: '',
			tickerSpin: '',
		},
		maxWin: config.betModes.base.max_win,
	},
	// Ante-style toggle: free spins twice as likely for 1.25x, stays on until switched off.
	ante: {
		mode: 'ante',
		costMultiplier: config.betModes.ante.cost,
		type: 'activate',
		parent: '',
		children: '',
		assets: { ...EMPTY_ASSETS, dialogImage: bonusIllustration },
		text: {
			title: 'Double Chance',
			dialog: social
				? `Double Chance: free spins come twice as often, for ${config.betModes.ante.cost}× the play amount. Stays on until you switch it off.`
				: `Double Chance: free spins trigger twice as often, for ${config.betModes.ante.cost}× the bet. Stays on until you switch it off.`,
			description: 'Free spins twice as likely.',
			button: social ? 'ON' : 'ACTIVATE',
			betAmountLabel: costLabel(config.betModes.ante.cost),
			tickerIdle: 'DOUBLE CHANCE ON',
			tickerSpin: 'DOUBLE CHANCE ON',
		},
		maxWin: config.betModes.ante.max_win,
	},
	...Object.fromEntries(
		// a mode only exists once the math ships it (config.ts from the math)
		bonusTiers.filter((tier) => (config.betModes as any)[tier.mode]).map((tier) => [
			tier.mode,
			{
				mode: tier.mode,
				costMultiplier: (config.betModes as any)[tier.mode].cost,
				type: 'buy',
				parent: '',
				children: '',
				assets: { ...EMPTY_ASSETS, dialogImage: bonusIllustration },
				text: {
					title: tier.title,
					dialog: social ? tier.dialogSocial : tier.dialog,
					description: tier.description,
					button: social ? 'GET BONUS' : 'BUY',
					betAmountLabel: costLabel((config.betModes as any)[tier.mode].cost),
					tickerIdle: '',
					tickerSpin: 'GOOD LUCK',
				},
				maxWin: (config.betModes as any)[tier.mode].max_win,
			},
		]),
	),
};
