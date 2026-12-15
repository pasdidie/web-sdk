import type { BetType } from 'rgs-requests';

import type { SymbolName, RawSymbol, GameType, Position } from './types';

// book events shared with scatter game
type BookEventReveal = {
	index: number;
	type: 'reveal';
	board: RawSymbol[][];
	paddingPositions: number[];
	anticipation: number[];
	gameType: GameType;
};

type BookEventSetTotalWin = {
	index: number;
	type: 'setTotalWin';
	amount: number;
};

type BookEventFinalWin = {
	index: number;
	type: 'finalWin';
	amount: number;
};

type BookEventFreeSpinTrigger = {
	index: number;
	type: 'freeSpinTrigger';
	totalFs: number;
	positions: Position[];
};

// 3+ scatters landing during free spins (CLAUDE.md: flat +5, same shape as
// the initial trigger but totalFs is the new running total, not a delta).
type BookEventFreeSpinRetrigger = {
	index: number;
	type: 'freeSpinRetrigger';
	totalFs: number;
	positions: Position[];
};

// Emitted once running_bet_win first reaches config.wincap (src/events/events.py);
// purely informational - the max-win visual/audio treatment itself is
// already driven by winLevelMap's 'max' tier via the normal setWin event.
type BookEventWincap = {
	index: number;
	type: 'wincap';
	amount: number;
};

type BookEventUpdateFreeSpin = {
	index: number;
	type: 'updateFreeSpin';
	amount: number;
	total: number;
};

type BookEventSetWin = {
	index: number;
	type: 'setWin';
	amount: number;
	winLevel: number;
};

type BookEventFreeSpinEnd = {
	index: number;
	type: 'freeSpinEnd';
	amount: number;
	winLevel: number;
};

type BookEventWinInfo = {
	index: number;
	type: 'winInfo';
	totalWin: number;
	wins: {
		symbol: SymbolName;
		kind: number;
		win: number;
		positions: Position[];
		meta: {
			lineIndex: number;
			multiplier: number;
			winWithoutMult: number;
			globalMult: number;
			lineMultiplier: number;
		};
	}[];
};

// v2: base game random feature -- Monsieur Pip throws a cream pie at the
// screen, the splattered cells (padded rows) become Wilds before any win.
type BookEventPieGag = {
	index: number;
	type: 'pieGag';
	positions: Position[];
};

// v2: Premiere free spins -- Wilds that just landed lock in place (with their
// multiplier) for the rest of the feature. Positions use padded rows.
type BookEventStickyWilds = {
	index: number;
	type: 'stickyWilds';
	newWilds: (Position & { multiplier: number })[];
	totalSticky: number;
};

// v3: Silver Reels (hold & win buy mode). Positions use padded rows; value
// = multiple of the bet; kind 'double' = the x2 reel (pays its value too).
// math v6 kinds: 'coin', the fixed prizes 'mini' / 'major', 'doubleFeature'
// (own value; a doubleFeature event follows) and 'projectionist' (value 0
// when it lands; a projectionist event follows). 'double' no longer exists.
export type HoldKind = 'coin' | 'mini' | 'major' | 'doubleFeature' | 'projectionist';
export type HoldCoin = Position & { value: number; kind: HoldKind };
type BookEventDoubleFeature = {
	index: number;
	type: 'doubleFeature';
	reel: number;
	row: number;
	targets: (Position & { from: number; to: number })[];
};
type BookEventProjectionist = {
	index: number;
	type: 'projectionist';
	reel: number;
	row: number;
	collected: (Position & { value: number })[];
	value: number;
};
type BookEventHoldStart = {
	index: number;
	type: 'holdStart';
	coins: HoldCoin[];
	respins: number;
};
type BookEventHoldRespin = {
	index: number;
	type: 'holdRespin';
	newCoins: HoldCoin[];
	respinsLeft: number;
};
// amounts x100 like the other SDK amounts (bet multiples)
type BookEventHoldEnd = {
	index: number;
	type: 'holdEnd';
	// math v6: the final canisters, values after every special
	coins?: HoldCoin[];
	coinTotal: number;
	fullHouse: number;
	doubled: boolean;
	amount: number;
};

// math v4: Matinee ENCORE multiplier (SDK global multiplier), once per free
// spin that shows Wilds, before its winInfo: 1 + every Wild landed so far
type BookEventUpdateGlobalMult = {
	index: number;
	type: 'updateGlobalMult';
	globalMult: number;
};

// math v5: a projector scatter landing with 1-3 film canisters (no feature)
// collects them: amount = their sum, x100 like the other amounts
type BookEventCanisterCollect = {
	index: number;
	type: 'canisterCollect';
	scatters: Position[];
	coins: (Position & { value: number; kind?: HoldKind })[];
	amount: number;
};

// math v5: a retrigger inside the Matinee turns the rest of it into the
// Premiere (sticky Wilds with x2/x3/x5), ENCORE kept
type BookEventPremiereUpgrade = {
	index: number;
	type: 'premiereUpgrade';
	spinsLeft: number;
	globalMult: number;
};

// customised
type BookEventCreateBonusSnapshot = {
	index: number;
	type: 'createBonusSnapshot';
	bookEvents: BookEvent[];
};

export type BookEvent =
	| BookEventReveal
	| BookEventWinInfo
	| BookEventSetTotalWin
	| BookEventFreeSpinTrigger
	| BookEventFreeSpinRetrigger
	| BookEventWincap
	| BookEventUpdateFreeSpin
	| BookEventCreateBonusSnapshot
	| BookEventFinalWin
	| BookEventSetWin
	| BookEventFreeSpinEnd
	| BookEventPieGag
	| BookEventStickyWilds
	| BookEventHoldStart
	| BookEventHoldRespin
	| BookEventDoubleFeature
	| BookEventProjectionist
	| BookEventHoldEnd
	| BookEventUpdateGlobalMult
	| BookEventCanisterCollect
	| BookEventPremiereUpgrade
	// customised
	| BookEventCreateBonusSnapshot;

export type Bet = BetType<BookEvent>;
export type BookEventOfType<T> = Extract<BookEvent, { type: T }>;
export type BookEventContext = { bookEvents: BookEvent[] };
