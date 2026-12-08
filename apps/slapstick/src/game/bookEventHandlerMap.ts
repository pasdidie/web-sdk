import _ from 'lodash';

import { recordBookEvent, checkIsMultipleRevealEvents, type BookEventHandlerMap } from 'utils-book';
import { stateBet, stateBetDerived, stateUi, stateUrlDerived } from 'state-shared';
import { sequence } from 'utils-shared/sequence';

import { eventEmitter } from './eventEmitter';
import { playBookEvent } from './utils';
import { winLevelMap, type WinLevel, type WinLevelData } from './winLevelMap';
import { stateGame, stateGameDerived } from './stateGame.svelte';
import { shakeCamera } from './camera.svelte';
import type { BookEvent, BookEventOfType, BookEventContext } from './typesBookEvent';
import type { Position } from './types';
import config from './config';

const winLevelSoundsPlay = ({ winLevelData }: { winLevelData: WinLevelData }) => {
	// big wins take the whole stage (like the free spins intro / outro): the
	// bar steps aside so "press anywhere" never sits on top of its buttons
	if (winLevelData?.type === 'big') eventEmitter.broadcastAsync({ type: 'uiHide' });
	if (winLevelData?.sound?.sfx) {
		eventEmitter.broadcast({ type: 'soundOnce', name: winLevelData.sound.sfx });
	}
	if (winLevelData?.sound?.bgm) {
		eventEmitter.broadcast({ type: 'soundMusic', name: winLevelData.sound.bgm });
	}
	if (winLevelData?.type === 'big') {
		eventEmitter.broadcast({ type: 'soundLoop', name: 'sfx_bigwin_coinloop' });
	}
};

const winLevelSoundsStop = () => {
	eventEmitter.broadcast({ type: 'soundStop', name: 'sfx_bigwin_coinloop' });
	if (stateBet.activeBetModeKey === 'SUPERSPIN' || stateGame.gameType === 'freegame') {
		// check if SUPERSPIN, when finishing a bet.
		eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
	} else {
		eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
	}
	eventEmitter.broadcastAsync({ type: 'uiShow' });
};

const animateSymbols = async ({ positions }: { positions: Position[] }) => {
	eventEmitter.broadcast({ type: 'boardShow' });
	await eventEmitter.broadcastAsync({
		type: 'boardWithAnimateSymbols',
		symbolPositions: positions,
	});
};

export const bookEventHandlerMap: BookEventHandlerMap<BookEvent, BookEventContext> = {
	reveal: async (bookEvent: BookEventOfType<'reveal'>, { bookEvents }: BookEventContext) => {
		const isBonusGame = checkIsMultipleRevealEvents({ bookEvents });
		if (isBonusGame) {
			eventEmitter.broadcast({ type: 'stopButtonEnable' });
			recordBookEvent({ bookEvent });
		}

		stateGame.gameType = bookEvent.gameType;
		eventEmitter.broadcast({ type: 'pipMood', mood: 'crank' });
		await stateGameDerived.enhancedBoard.spin({
			revealEvent: bookEvent,
			paddingBoard: config.paddingReels[bookEvent.gameType],
		});
		eventEmitter.broadcast({ type: 'soundScatterCounterClear' });
		// Pip shrugs on roughly one losing base spin in six -- never on every loss.
		const finalWin = _.findLast(bookEvents, (event) => event.type === 'finalWin') as
			| BookEventOfType<'finalWin'>
			| undefined;
		const lost = bookEvent.gameType === 'basegame' && finalWin?.amount === 0;
		eventEmitter.broadcast({ type: 'pipMood', mood: lost && Math.random() < 1 / 6 ? 'shrug' : 'idle' });
	},
	winInfo: async (bookEvent: BookEventOfType<'winInfo'>) => {
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'winSmall' });
		stateGame.winSpotlight = true;
		// several lines: all of them flash together with the spin's line total
		// on an intertitle plaque, then each line plays on its own
		if (bookEvent.wins.length > 1) {
			stateGame.winAllLines = bookEvent.wins.map((w) => w.positions);
			stateGame.winBanner = bookEvent.totalWin;
			await new Promise((r) => setTimeout(r, stateBet.isTurbo ? 450 : 900));
			stateGame.winAllLines = [];
			stateGame.winBanner = 0;
		}
		await sequence(bookEvent.wins, async (win) => {
			stateGame.winLineData = { lineIndex: win.meta.lineIndex, amount: win.win, multiplier: win.meta.multiplier };
			stateGame.winLine = win.positions;
			await animateSymbols({ positions: win.positions });
		});
		stateGame.winLine = [];
		stateGame.winLineData = null;
		stateGame.winSpotlight = false;
	},
	setTotalWin: async (bookEvent: BookEventOfType<'setTotalWin'>) => {
		stateBet.winBookEventAmount = bookEvent.amount;
	},
	freeSpinTrigger: async (bookEvent: BookEventOfType<'freeSpinTrigger'>) => {
		// Premiere = the sticky-Wild buy feature (math mode "super")
		stateGame.premiere = stateBet.activeBetModeKey.toLowerCase() === 'super';
		stateGame.stickyWilds = [];
		// animate scatters
		eventEmitter.broadcast({ type: 'pipMood', mood: 'freeSpins' });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
		shakeCamera(9, 700);
		stateGame.winSpotlight = true;
		await animateSymbols({ positions: bookEvent.positions });
		stateGame.winSpotlight = false;
		// curtain call (anim pass B): the bar steps aside, the main curtain
		// closes behind Pip, leader countdown 3-2-1 and the billing on a
		// hanging intertitle card; the gala theatre is set behind the closed
		// cloth, then the curtain opens on it with the free spins music
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_superfreespin' });
		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		const premiere = stateGame.premiere;
		await eventEmitter.broadcastAsync({
			type: 'transition',
			countdown: true,
			title: premiere ? 'PREMIERE' : `${bookEvent.totalFs} FREE SPINS`,
			sub: premiere ? `${bookEvent.totalFs} FREE SPINS · EVERY WILD STICKS` : 'WILD MULTIPLIERS ×2 ×3 ×5',
			onClosed: () => {
				stateGame.gameType = 'freegame';
				eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
				eventEmitter.broadcast({ type: 'soundOnce', name: 'jng_intro_fs' });
				eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
			},
		});
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
		stateUi.freeSpinCounterShow = true;
		eventEmitter.broadcast({
			type: 'freeSpinCounterUpdate',
			current: undefined,
			total: bookEvent.totalFs,
		});
		stateUi.freeSpinCounterTotal = bookEvent.totalFs;
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
		await eventEmitter.broadcastAsync({ type: 'drawerButtonShow' });
		eventEmitter.broadcast({ type: 'drawerFold' });
	},
	freeSpinRetrigger: async (bookEvent: BookEventOfType<'freeSpinRetrigger'>) => {
		// Same flow as the initial trigger: the intro banner shows the new
		// running total, with the bar stepped aside like every full-stage panel
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
		await animateSymbols({ positions: bookEvent.positions });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'pno_retrigger' });
		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		eventEmitter.broadcast({ type: 'freeSpinIntroShow' });
		await eventEmitter.broadcastAsync({
			type: 'freeSpinIntroUpdate',
			totalFreeSpins: bookEvent.totalFs,
		});
		eventEmitter.broadcast({ type: 'freeSpinIntroHide' });
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
		eventEmitter.broadcast({
			type: 'freeSpinCounterUpdate',
			current: undefined,
			total: bookEvent.totalFs,
		});
		stateUi.freeSpinCounterTotal = bookEvent.totalFs;
	},
	wincap: async (bookEvent: BookEventOfType<'wincap'>) => {
		// Informational marker only - the max-win visual/audio treatment is
		// already driven by winLevelMap's 'max' tier (bgm_winlevel_max) via
		// the setWin event that follows.
	},
	updateFreeSpin: async (bookEvent: BookEventOfType<'updateFreeSpin'>) => {
		eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
		stateUi.freeSpinCounterShow = true;
		eventEmitter.broadcast({
			type: 'freeSpinCounterUpdate',
			current: bookEvent.amount + 1,
			total: bookEvent.total,
		});
		stateUi.freeSpinCounterCurrent = bookEvent.amount + 1;
		stateUi.freeSpinCounterTotal = bookEvent.total;
	},
	freeSpinEnd: async (bookEvent: BookEventOfType<'freeSpinEnd'>) => {
		const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];

		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		eventEmitter.broadcast({ type: 'freeSpinOutroShow' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_youwon_panel' });
		winLevelSoundsPlay({ winLevelData });
		await eventEmitter.broadcastAsync({
			type: 'freeSpinOutroCountUp',
			amount: bookEvent.amount,
			winLevelData,
		});
		winLevelSoundsStop();
		eventEmitter.broadcast({ type: 'freeSpinOutroHide' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
		stateUi.freeSpinCounterShow = false;
		// curtain call back to the base theatre: "THE END" on the card while the
		// stage is reset behind the closed cloth
		await eventEmitter.broadcastAsync({
			type: 'transition',
			title: 'THE END',
			onClosed: () => {
				stateGame.gameType = 'basegame';
				stateGame.stickyWilds = [];
				stateGame.premiere = false;
				eventEmitter.broadcast({ type: 'boardFrameGlowHide' });
				eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
			},
		});
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
		await eventEmitter.broadcastAsync({ type: 'drawerUnfold' });
		eventEmitter.broadcast({ type: 'drawerButtonHide' });
	},
	setWin: async (bookEvent: BookEventOfType<'setWin'>) => {
		const winLevelData = winLevelMap[bookEvent.winLevel as WinLevel];

		eventEmitter.broadcast({ type: 'winShow' });
		if (winLevelData?.type === 'big') shakeCamera(12, 800);
		if (winLevelData?.type === 'big') eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
		else if (winLevelData?.type === 'medium') eventEmitter.broadcast({ type: 'pipMood', mood: 'winMedium' });
		winLevelSoundsPlay({ winLevelData });
		await eventEmitter.broadcastAsync({
			type: 'winUpdate',
			amount: bookEvent.amount,
			winLevelData,
		});
		winLevelSoundsStop();
		eventEmitter.broadcast({ type: 'winHide' });
		if (winLevelData?.type === 'big') eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
	},
	finalWin: async (bookEvent: BookEventOfType<'finalWin'>) => {
		if (stateGame.holdActive) {
			stateGame.holdActive = false;
			await eventEmitter.broadcastAsync({ type: 'holdHide' });
			eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
		}
		// A bought round (Matinee / Premiere) is over: go back to the base
		// game, so the bar shows the spin amount again (not the bonus price)
		// and autoplay is available. The SDK only did this on the next press.
		// Not in a replay: the replay keeps showing the real cost (guideline 174).
		if (!stateUrlDerived.replay() && stateBetDerived.activeBetMode()?.type === 'buy') stateBet.activeBetModeKey = 'BASE';
	},
	// v2: base game pie gag. Pip winds up and throws; PieGag.svelte flies one
	// pie per cell, splats it and swaps the cell to a Wild on impact.
	// v3 Silver Reels (hold & win buy): HoldAndWin.svelte draws it over the screen
	holdStart: async (bookEvent: BookEventOfType<'holdStart'>) => {
		stateGame.holdActive = true;
		// no reveal in a Silver Reels round: settle anything still spinning
		stateGameDerived.enhancedBoard.settle(stateGameDerived.boardRaw());
		eventEmitter.broadcast({ type: 'pipMood', mood: 'anticipation' });
		await eventEmitter.broadcastAsync({ type: 'holdShow', coins: bookEvent.coins, respins: bookEvent.respins });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' });
	},
	holdRespin: async (bookEvent: BookEventOfType<'holdRespin'>) => {
		await eventEmitter.broadcastAsync({ type: 'holdRespin', newCoins: bookEvent.newCoins, respinsLeft: bookEvent.respinsLeft });
	},
	holdEnd: async (bookEvent: BookEventOfType<'holdEnd'>) => {
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		await eventEmitter.broadcastAsync({
			type: 'holdCollect',
			coinTotal: bookEvent.coinTotal,
			fullHouse: bookEvent.fullHouse,
			doubled: bookEvent.doubled,
			amount: bookEvent.amount,
		});
	},
	pieGag: async (bookEvent: BookEventOfType<'pieGag'>) => {
		eventEmitter.broadcast({ type: 'pipMood', mood: 'throwPie' });
		await eventEmitter.broadcastAsync({ type: 'pieGagPlay', positions: bookEvent.positions });
	},
	// v2: Premiere free spins. New Wilds lock in place for the rest of the round.
	stickyWilds: async (bookEvent: BookEventOfType<'stickyWilds'>) => {
		stateGame.premiere = true;
		await eventEmitter.broadcastAsync({ type: 'stickyWildsAdd', wilds: bookEvent.newWilds });
	},
	// customised
	createBonusSnapshot: async (bookEvent: BookEventOfType<'createBonusSnapshot'>) => {
		const { bookEvents } = bookEvent;

		function findLastBookEvent<T>(type: T) {
			return _.findLast(bookEvents, (bookEvent) => bookEvent.type === type) as
				| BookEventOfType<T>
				| undefined;
		}

		const lastFreeSpinTriggerEvent = findLastBookEvent('freeSpinTrigger' as const);
		const lastUpdateFreeSpinEvent = findLastBookEvent('updateFreeSpin' as const);
		const lastSetTotalWinEvent = findLastBookEvent('setTotalWin' as const);
		const lastUpdateGlobalMultEvent = findLastBookEvent('updateGlobalMult' as const);

		if (lastFreeSpinTriggerEvent) await playBookEvent(lastFreeSpinTriggerEvent, { bookEvents });
		if (lastUpdateFreeSpinEvent) playBookEvent(lastUpdateFreeSpinEvent, { bookEvents });
		if (lastSetTotalWinEvent) playBookEvent(lastSetTotalWinEvent, { bookEvents });
		if (lastUpdateGlobalMultEvent) playBookEvent(lastUpdateGlobalMultEvent, { bookEvents });
		// resumed Premiere round: put every Wild locked so far back on the screen
		const stickyEvents = bookEvents.filter((e) => e.type === 'stickyWilds') as BookEventOfType<'stickyWilds'>[];
		if (stickyEvents.length) {
			stateGame.premiere = true;
			await eventEmitter.broadcastAsync({
				type: 'stickyWildsAdd',
				wilds: stickyEvents.flatMap((e) => e.newWilds),
				instant: true,
			});
		}
	},
};
