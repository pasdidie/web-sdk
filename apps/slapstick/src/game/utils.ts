import _ from 'lodash';
import { stateBet, stateBetDerived, stateUrlDerived } from 'state-shared';
import { stateXstateDerived } from './stateXstate';
import { stateGame } from './stateGame.svelte';
import { winCut } from './winCut';
import { moneyRoundStart } from './moneyWatch';
import { createPlayBookUtils } from 'utils-book';
import { createGetEmptyPaddedBoard } from 'utils-slots';

import { SYMBOL_SIZE, REEL_PITCH, SYMBOL_INFO_MAP, BOARD_DIMENSIONS } from './constants';
import { eventEmitter } from './eventEmitter';
import type { Bet, BookEventOfType } from './typesBookEvent';
import { bookEventHandlerMap } from './bookEventHandlerMap';
import type { RawSymbol, SymbolState } from './types';

// general utils
export const { getEmptyBoard } = createGetEmptyPaddedBoard({ reelsDimensions: BOARD_DIMENSIONS });
export const { playBookEvent, playBookEvents } = createPlayBookUtils({ bookEventHandlerMap });
export const playBet = async (bet: Bet) => {
	moneyRoundStart();
	stateBet.winBookEventAmount = 0;
	winCut.fn = null;
	winCut.queued = false;
	winCut.cut = false;
	await playBookEvents(bet.state);
	winCut.fn = null;
	eventEmitter.broadcast({ type: 'stopButtonEnable' });
	// round 7 (T6): the press that cut the win show starts the next spin once the round is closed
	if (winCut.queued) {
		winCut.queued = false;
		const t0 = performance.now();
		const go = () => {
			if (stateXstateDerived.isIdle()) {
				if (stateGame.gameType === 'basegame' && stateBetDerived.isBetCostAvailable() && !stateUrlDerived.replay()) eventEmitter.broadcast({ type: 'bet' } as any);
			} else if (performance.now() - t0 < 1500) setTimeout(go, 30);
		};
		setTimeout(go, 30);
	}
};

// resume bet
const BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT = [
	'updateGlobalMult',
	'freeSpinTrigger',
	'updateFreeSpin',
	'setTotalWin',
	'stickyWilds',
];

export const convertTorResumableBet = (betToResume: Bet) => {
	const resumingIndex = Number(betToResume.event);
	const bookEventsBeforeResume = betToResume.state.filter(
		(_, eventIndex) => eventIndex < resumingIndex,
	);
	const bookEventsAfterResume = betToResume.state.filter(
		(_, eventIndex) => eventIndex >= resumingIndex,
	);

	const bookEventToCreateSnapshot: BookEventOfType<'createBonusSnapshot'> = {
		index: 0,
		type: 'createBonusSnapshot',
		bookEvents: bookEventsBeforeResume.filter((bookEvent) =>
			BOOK_EVENT_TYPES_TO_RESERVE_FOR_SNAPSHOT.includes(bookEvent.type),
		),
	};

	const stateToResume = [bookEventToCreateSnapshot, ...bookEventsAfterResume];

	return { ...betToResume, state: stateToResume };
};

// other utils
export const getSymbolX = (reelIndex: number) => REEL_PITCH * (reelIndex + 0.5);
export const getSymbolY = (symbolIndexOfBoard: number) => (symbolIndexOfBoard + 0.5) * SYMBOL_SIZE;

export const getSymbolInfo = ({
	rawSymbol,
	state,
}: {
	rawSymbol: RawSymbol;
	state: SymbolState;
}) => {
	return SYMBOL_INFO_MAP[rawSymbol.name][state];
};
