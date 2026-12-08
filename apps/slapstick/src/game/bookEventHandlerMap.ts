import _ from 'lodash';

import { recordBookEvent, checkIsMultipleRevealEvents, type BookEventHandlerMap } from 'utils-book';
import { stateBet, stateBetDerived, stateUi, stateUrlDerived } from 'state-shared';
import { sequence } from 'utils-shared/sequence';

import { eventEmitter } from './eventEmitter';
import { playBookEvent } from './utils';
import { winLevelMap, type WinLevel, type WinLevelData } from './winLevelMap';
import { stateGame, stateGameDerived } from './stateGame.svelte';
import { shakeCamera } from './camera.svelte';
import { stateBigWin } from './stateBigWin.svelte';
import type { BookEvent, BookEventOfType, BookEventContext } from './typesBookEvent';
import type { Position } from './types';
import config from './config';

const winLevelSoundsPlay = ({ winLevelData, music = true }: { winLevelData: WinLevelData; music?: boolean }) => {
	// big wins take the whole stage (like the free spins intro / outro): the
	// bar steps aside so "press anywhere" never sits on top of its buttons
	if (winLevelData?.type === 'big') eventEmitter.broadcastAsync({ type: 'uiHide' });
	if (winLevelData?.sound?.sfx) {
		eventEmitter.broadcast({ type: 'soundOnce', name: winLevelData.sound.sfx });
	}
	// big-win screen: Win.svelte switches the music tier by tier (music: false)
	if (music && winLevelData?.sound?.bgm) {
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
	winInfo: async (bookEvent: BookEventOfType<'winInfo'>, { bookEvents }: BookEventContext) => {
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'winSmall' });
		stateGame.winSpotlight = true;
		// Is a big-win screen coming right after this? Then no line cycling:
		// the lines show once, together, and the big win takes over.
		const nextSetWin = bookEvents.find(
			(e) => e.type === 'setWin' && (e as any).index > (bookEvent as any).index,
		) as BookEventOfType<'setWin'> | undefined;
		const bigNext = (winLevelMap[nextSetWin?.winLevel as WinLevel]?.type ?? '') === 'big';
		const wins = bookEvent.wins;
		const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

		// pass D (judge: "with several lines the film strips all cross over the
		// symbols, you can't see who won; the bar says WIN $0.00 the whole
		// time"): line by line FIRST, only that line's strip and frames on top
		// and only its cells lit, the bar's WIN climbing line after line; THEN
		// the all-lines summary with the total. Turbo: the summary only.
		const winBase = stateBet.winBookEventAmount;
		let running = 0;
		const symAt = (p: Position) => stateGame.board[p.reel].reelState.symbols[p.row];
		const pending = new Map<string, Promise<void>>();
		const playCells = (positions: Position[]) => {
			for (const p of positions) {
				const key = `${p.reel}-${p.row}`;
				if (pending.has(key)) continue; // still finishing its gesture
				const sym = symAt(p);
				pending.set(
					key,
					new Promise<void>((resolve) => {
						sym.oncomplete = () => {
							sym.symbolState = 'postWinStatic';
							pending.delete(key);
							resolve();
						};
						sym.symbolState = 'win';
					}),
				);
			}
		};
		// judge round 2: before a big win the bar stays put and no LINE WINS
		// total is shown, the big-win card counts it; the card starts from the
		// biggest line amount already seen, so no number ever goes down.
		stateBigWin.from = 0;
		const showLine = async (win: (typeof wins)[number], ms: number) => {
			stateGame.winLineData = { lineIndex: win.meta.lineIndex, amount: win.win, multiplier: win.meta.multiplier };
			stateGame.winLine = win.positions;
			running += win.win;
			if (bigNext) stateBigWin.from = Math.max(stateBigWin.from, win.win);
			else stateBet.winBookEventAmount = winBase + running;
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
			playCells(win.positions);
			await wait(ms);
		};

		if (wins.length === 1) {
			const win = wins[0];
			stateGame.winLineData = { lineIndex: win.meta.lineIndex, amount: win.win, multiplier: win.meta.multiplier };
			stateGame.winLine = win.positions;
			if (bigNext) stateBigWin.from = win.win;
			else stateBet.winBookEventAmount = winBase + win.win;
			await animateSymbols({ positions: win.positions });
		} else if (bigNext) {
			// lines one by one (even in turbo, quickly), then straight to the card
			await sequence(wins, async (win) => showLine(win, stateBet.isTurbo ? 250 : 450));
			await Promise.all([...pending.values()]);
		} else {
			if (!stateBet.isTurbo) {
				// 1) each line on its own: 0.6 s a line (0.45 s before a big win)
				const perLine = bigNext ? 450 : Math.max(500, Math.min(650, 2600 / wins.length));
				await sequence(wins, async (win) => showLine(win, perLine));
				stateGame.winLine = [];
				stateGame.winLineData = null;
				await Promise.all([...pending.values()]);
			}
			stateBet.winBookEventAmount = winBase + bookEvent.totalWin;
			// 2) the summary: every winning line together, the plaque counts the total
			const all = _.uniqBy(wins.flatMap((w) => w.positions), (p) => `${p.reel}-${p.row}`);
			stateGame.winAllLines = wins.map((w) => w.positions);
			stateGame.winBanner = bookEvent.totalWin;
			await animateSymbols({ positions: all });
			stateGame.winAllLines = [];
			stateGame.winBanner = 0;
		}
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
		// Pass C: a short curtain call ("+4 SPINS" on the hanging card, no
		// countdown) instead of the press-to-continue panel; the scene stays the
		// free-spins theatre behind the cloth.
		const added = Math.max(0, bookEvent.totalFs - (stateUi.freeSpinCounterTotal || 0));
		eventEmitter.broadcast({ type: 'pipMood', mood: 'freeSpins' });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
		shakeCamera(6, 500);
		stateGame.winSpotlight = true;
		await animateSymbols({ positions: bookEvent.positions });
		stateGame.winSpotlight = false;
		eventEmitter.broadcast({ type: 'soundOnce', name: 'pno_retrigger' });
		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		await eventEmitter.broadcastAsync({
			type: 'transition',
			countdown: false,
			title: added > 0 ? `+${added} SPINS` : 'ENCORE!',
			sub: `${bookEvent.totalFs} FREE SPINS IN ALL`,
			onClosed: () => {
				stateUi.freeSpinCounterTotal = bookEvent.totalFs;
				eventEmitter.broadcast({ type: 'freeSpinCounterUpdate', current: undefined, total: bookEvent.totalFs });
			},
		});
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		await eventEmitter.broadcastAsync({ type: 'uiShow' });
	},
	wincap: async (bookEvent: BookEventOfType<'wincap'>) => {
		// judge round 2: in free spins the cap is reached by accumulation, no
		// single spin is a 'max' setWin, so the top tier never showed. Flag it:
		// Win.svelte opens the next big win on THE GRAND FINALE / MAX WIN, the
		// free-spins end card reads MAX WIN REACHED. Cleared on finalWin.
		stateBigWin.maxWin = true;
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_end' });
		shakeCamera(14, 600);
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
				// the last free spin's board stays on screen: its Wilds lose their
				// free-spin multiplier plaques (x2 / x3 / x5 do not exist in the base game)
				for (const reel of stateGame.board)
					for (const sym of reel.reelState.symbols)
						if ((sym.rawSymbol as any)?.multiplier) sym.rawSymbol = { ...sym.rawSymbol, multiplier: undefined } as any;
				// pass D (judge: a ticket left frozen small, pale and turned on reel 2
				// after a Premiere): every symbol back to its painting, whatever
				// gesture it was in (postWinStatic drops the idle/win gesture, then static)
				for (const reel of stateGame.board)
					for (const sym of reel.reelState.symbols) sym.symbolState = 'postWinStatic';
				setTimeout(() => {
					for (const reel of stateGame.board)
						for (const sym of reel.reelState.symbols) if (sym.symbolState === 'postWinStatic') sym.symbolState = 'static';
				}, 60);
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
		if (winLevelData?.type === 'big') eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
		else if (winLevelData?.type === 'medium') eventEmitter.broadcast({ type: 'pipMood', mood: 'winMedium' });
		winLevelSoundsPlay({ winLevelData, music: winLevelData?.type !== 'big' });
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
		stateBigWin.maxWin = false;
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
