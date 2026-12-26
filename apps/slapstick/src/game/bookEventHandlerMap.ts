import _ from 'lodash';

import { recordBookEvent, checkIsMultipleRevealEvents, type BookEventHandlerMap } from 'utils-book';
import { stateBet, stateBetDerived, stateUi, stateUrlDerived } from 'state-shared';
import { sequence } from 'utils-shared/sequence';

import { eventEmitter } from './eventEmitter';
import { playBookEvent } from './utils';
import { winLevelMap, type WinLevel, type WinLevelData } from './winLevelMap';
import { stateGame, stateGameDerived } from './stateGame.svelte';
import { shakeCamera } from './camera.svelte';
import { stateBigWin, bigTierIndex, pieCue } from './stateBigWin.svelte';
import type { BookEvent, BookEventOfType, BookEventContext } from './typesBookEvent';
import type { Position } from './types';
import config from './config';
import { BOOK_AMOUNT_MULTIPLIER } from 'constants-shared/bet';
import { MIN_SPIN_MS, WIN_BEAT_MS } from './constants';
import { pickLossGag, noteWin } from './lossGags';
import { winCut } from './winCut';
import { houseCam, houseCamTo as camMove, houseReveal, setHouseStage } from './houseCam.svelte';
import { houseWideAvailable } from './stage';
import { stateApp } from './stateApp';

// user request: in the bonus features the camera pulls back to the balcony
// (game/houseCam.svelte.ts, game/stage.ts): in after the curtain opens on the
// feature, back in before the curtain closes on its end
const CAM_IN_MS = 900; // round 4: one 900 ms cubicInOut pull-back
const CAM_OUT_MS = 700; // round 7 (T4): was 1100, awaited before the curtain
// phones keep the stage view: no wait for a move nobody sees
const houseCamTo = (target: 0 | 1, ms: number, ref?: 'basegame' | 'freegame') => {
	if (ref) houseCam.ref = ref;
	return camMove(target, houseWideAvailable() ? ms : 0, ref);
};
// judge round 8: in, the camera reveals the whole house (pulls back past the
// playing shot, holds on the crowd), then settles on a board kept big
const REVEAL_MS = 3000;
// round 2 (player judge: 10 s from trigger to the first free spin): the full
// reveal of the house plays once per session, later features take a short move
let revealedOnce = false;
const houseCamIn = (ref: 'basegame' | 'freegame') => {
	houseCam.ref = ref;
	const wide = houseWideAvailable();
	const first = !revealedOnce;
	if (wide) revealedOnce = true;
	return Promise.all([
		camMove(1, wide ? CAM_IN_MS : 0, ref),
		// round 4 (animation supervisor: out, hold, back in read as three moves):
		// one pull-back straight to the playing shot, no reveal past it
		houseReveal(0),
	]).then(() => {});
};

// judge round 3: the bar read $6,270 at the end of a 5,000x round. The books
// carry the uncapped line wins of the spin that hits the cap (winInfo sums
// past it; the wincap event comes after), so every amount the player sees is
// clamped to the round's cap: the wincap amount, else the final payout, and
// never above the mode's max win.
const MAX_WIN_BOOK = ((config.betModes as any).base?.max_win ?? 5000) * BOOK_AMOUNT_MULTIPLIER;
const syncCap = (bookEvents: BookEvent[] | undefined) => {
	if (!bookEvents?.length) return;
	const wincap = bookEvents.find((e) => e.type === 'wincap') as BookEventOfType<'wincap'> | undefined;
	const finalWin = _.findLast(bookEvents, (e) => e.type === 'finalWin') as BookEventOfType<'finalWin'> | undefined;
	const known = wincap?.amount ?? finalWin?.amount;
	// a resumed round's snapshot only carries part of the book: never loosen
	if (known === undefined) return;
	stateBigWin.cap = Math.min(MAX_WIN_BOOK, known);
};
const capped = (amount: number) => Math.min(amount, stateBigWin.cap, MAX_WIN_BOOK);
// the round total already paid before this event (the last setTotalWin)
// round 8 (P0): the round total at a book event: the last setTotalWin before it,
// else the round's finalWin, never less than the event's own amount
const roundTotalOf = (bookEvents: BookEvent[] | undefined, index: number, own: number) => {
	const stw = _.findLast(bookEvents ?? [], (e) => e.type === 'setTotalWin' && ((e as any).index ?? -1) < index) as any;
	const fw = _.findLast(bookEvents ?? [], (e) => e.type === 'finalWin') as any;
	return Math.max(own, stw?.amount ?? fw?.amount ?? own);
};
// round 8 (P0): dev-only check that the end card, the bar and the round's payout
// agree at the end of every round (import.meta.env.DEV is false in the production
// build, the whole body is dropped there)
let cardTotal = -1;
const assertTotals = (pay: number) => {
	if (!import.meta.env.DEV) return;
	const bar = stateBet.winBookEventAmount;
	const bad = Math.abs(bar - pay) > 0.5 || (cardTotal >= 0 && Math.abs(cardTotal - pay) > 0.5);
	if (bad) console.error(`[slapstick totals] card ${cardTotal} bar ${bar} payout ${pay}`);
	const g = globalThis as any;
	g.__slTotals = [...(g.__slTotals ?? []), { card: cardTotal, bar, pay, ok: !bad }];
};
const roundTotalBefore = (bookEvents: BookEvent[], index: number) =>
	((_.findLast(bookEvents, (e) => e.type === 'setTotalWin' && (e as any).index < index) as any)?.amount ?? 0) as number;

// pass I (judge round 5: "BRAVO! $17.00" on a $62 Silver Reels buy, a net
// loss celebrated): the tiers stay computed on the base bet as the math does,
// but a round that does not pay back the price of its mode (a buy, Double
// Chance) is never celebrated: its big wins are presented as a plain win.
const belowCost = (bookEvents: BookEvent[] | undefined) => {
	const mode = stateBetDerived.activeBetMode();
	const cost = !mode || mode.type === 'default' ? 1 : (mode.costMultiplier ?? 1);
	if (cost <= 1) return false;
	const finalWin = _.findLast(bookEvents ?? [], (e) => e.type === 'finalWin') as BookEventOfType<'finalWin'> | undefined;
	const total = finalWin?.amount ?? (Number.isFinite(stateBigWin.cap) ? stateBigWin.cap : undefined);
	return total !== undefined && total < cost * BOOK_AMOUNT_MULTIPLIER;
};
const PLAIN_WIN = winLevelMap[5 as WinLevel];
// round 4 (streamer: 7 full-screen cards in an 80x Matinee, a BRAVO for 18x):
// inside a feature a spin only gets its full-screen card from 50x the bet,
// and in a bought round from 60 % of its price; smaller spins are told on the
// board (the medium presentation), the round's end card tells the total
// round 8 (P1: a full card on almost every Premiere / Matinee spin): inside free
// spins a spin gets its full-screen card only when its win reaches a tier NOT yet
// shown this round (each tier at most once) and at least 15x (bought rounds: 30 %
// of their price, Matinee 24x, Premiere 52.5x); every other win is the inline
// plaque over the board (<= 0.8 s)
const featureCardFloor = () => {
	const mode = stateBetDerived.activeBetMode();
	const cost = !mode || mode.type === 'default' ? 1 : (mode.costMultiplier ?? 1);
	return Math.max(15, cost > 2 ? cost * 0.3 : 0);
};
const inlineInFeature = (setWin: BookEventOfType<'setWin'> | undefined) => {
	if (!setWin || stateGame.gameType !== 'freegame') return false;
	const lvl = winLevelMap[setWin.winLevel as WinLevel];
	if (lvl?.type !== 'big' || lvl.alias === 'max' || stateBigWin.maxWin) return false;
	return setWin.amount / BOOK_AMOUNT_MULTIPLIER < featureCardFloor() || bigTierIndex(lvl.alias) <= stateBigWin.roundTop;
};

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

// round 11 (C1): THE END sign only for a feature round of 20x the bet or more (never below a bought round's price)
const THE_END_X = 20;

export const bookEventHandlerMap: BookEventHandlerMap<BookEvent, BookEventContext> = {
	reveal: async (bookEvent: BookEventOfType<'reveal'>, { bookEvents }: BookEventContext) => {
		// lazy art (wide house, free-spins stage, gag FX, Silver Reels) is normally in
		// long before the first spin; never let a round reach it before it is
		await stateApp.whenLazyLoaded();
		const isBonusGame = checkIsMultipleRevealEvents({ bookEvents });
		if (isBonusGame) {
			eventEmitter.broadcast({ type: 'stopButtonEnable' });
			recordBookEvent({ bookEvent });
		}

		stateGame.gameType = bookEvent.gameType;
		// a base spin never plays in the wide shot (safety: an interrupted feature)
		if (bookEvent.gameType === 'basegame' && !stateGame.holdActive && (houseCam.t > 0 || houseCam.stage)) {
			houseCam.t = 0;
			setHouseStage(false, 0);
		}
		// round 5 (P3): on a pie spin he is already eyeing the screen while the reels
		// land (the anticipation of the throw), so the pie leaves his hand at the stop
		const pieNext = bookEvents.some((e) => e.type === 'pieGag');
		eventEmitter.broadcast({ type: 'pipMood', mood: pieNext ? 'anticipation' : 'crank' });
		pieCue.armed = pieNext && bookEvent.gameType === 'basegame';
		pieCue.at = 0;
		// 2026-12-12 (user: base rhythm too fast): at normal speed the reels roll
		// at least MIN_SPIN_MS from the press before they may start landing
		const startedAt = stateGame.spinStartedAt;
		stateGame.spinStartedAt = 0;
		if (startedAt > 0 && !stateBet.isTurbo) {
			const left = MIN_SPIN_MS - (performance.now() - startedAt);
			if (left > 0) await new Promise((r) => setTimeout(r, left));
		}
		// math v4 (front-only tease): 3 film canisters already on the first two
		// reels = the last reel is the decider for Silver Reels (4+), so it
		// spins on with the anticipation light like a scatter decider
		const canisterAt = (reel: number) =>
			bookEvent.board[reel].slice(1, -1).filter((sym) => sym.name === 'C').length;
		const canistersFirstTwo = canisterAt(0) + canisterAt(1);
		const revealEvent =
			bookEvent.gameType === 'basegame' && canistersFirstTwo >= 3 && !(bookEvent.anticipation?.[2] > 0)
				? { ...bookEvent, anticipation: [0, 0, 1] }
				: bookEvent;
		await stateGameDerived.enhancedBoard.spin({
			revealEvent,
			paddingBoard: config.paddingReels[bookEvent.gameType],
		});
		performance.mark('sl:stop');
		// 3 canisters landed but no Silver Reels: a near-miss beat (they glow,
		// Pip leans in) so the player learns what the 4th would have done
		const canisters = bookEvent.board.flatMap((col, reel) =>
			col.slice(1, -1).flatMap((sym, i) => (sym.name === 'C' ? [{ reel, row: i + 1 }] : [])),
		);
		const holdNext = bookEvents.some((e) => e.type === 'holdStart');
		if (bookEvent.gameType === 'basegame' && canisters.length === 3 && !holdNext && !stateBet.isTurbo) {
			eventEmitter.broadcast({ type: 'pipMood', mood: 'anticipation' });
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_stop_3' });
			animateSymbols({ positions: canisters });
			await new Promise((r) => setTimeout(r, 650));
			eventEmitter.broadcast({ type: 'audienceReact', kind: 'groan' } as any);
		} else if (bookEvent.gameType === 'basegame' && canisters.length === 2 && !holdNext && !stateBet.isTurbo && !bookEvents.some((e) => e.type === 'winInfo' || e.type === 'pieGag' || e.type === 'canisterCollect')) {
			// round 6 (M11): two canisters on a dead spin: they rattle in their cells and
			// the house cranes for a moment (no wait added, no state kept)
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_stop_2' });
			eventEmitter.broadcast({ type: 'audienceReact', kind: 'gasp' } as any);
			animateSymbols({ positions: canisters });
		}
		// round 11 (C8): two projectors on a spin that does not trigger: a short near-miss
		// beat (they light, the house gasps), no wait added
		const projectors = bookEvent.board.flatMap((col, reel) =>
			col.slice(1, -1).flatMap((sym, i) => (sym.name === 'S' ? [{ reel, row: i + 1 }] : [])),
		);
		const nearMissS = bookEvent.gameType === 'basegame' && projectors.length === 2 && !stateBet.isTurbo && !bookEvents.some((e) => e.type === 'freeSpinTrigger' || e.type === 'holdStart');
		if (nearMissS) {
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_stop_2' });
			eventEmitter.broadcast({ type: 'audienceReact', kind: 'gasp' } as any);
			animateSymbols({ positions: projectors });
		}
		eventEmitter.broadcast({ type: 'soundScatterCounterClear' });
		// round 1 (judge B: a multiplier Wild landing in free spins got no
		// moment, the next spin started at once): Pip points at it, a knock and
		// a 450 ms beat so the x2 / x3 / x5 plaque reads
		if (bookEvent.gameType === 'freegame' && !stateBet.isTurbo) {
			const hasMult = stateGame.board.some((r) => r.reelState.symbols.some((sym) => ((sym.rawSymbol as any)?.multiplier ?? 0) > 1));
			if (hasMult) {
				eventEmitter.broadcast({ type: 'pipMood', mood: 'point' });
				eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_multiplier_landing' });
				shakeCamera(4, 260);
				await new Promise((r) => setTimeout(r, 450));
			}
		}
		// Pip shrugs on roughly one losing base spin in six -- never on every loss.
		const finalWin = _.findLast(bookEvents, (event) => event.type === 'finalWin') as
			| BookEventOfType<'finalWin'>
			| undefined;
		const lost = bookEvent.gameType === 'basegame' && finalWin?.amount === 0;
		// a rare loss gag (game/lossGags.ts): the house boos / throws a tomato,
		// or Pip sees stars, or he just shrugs
		const gag = lost ? pickLossGag() : 'none';
		if (!lost && bookEvent.gameType === 'basegame') noteWin();
		// (a pie already leaving his hand keeps its throw pose)
		if (!(pieCue.at > 0)) eventEmitter.broadcast({ type: 'pipMood', mood: gag === 'shrug' || gag === 'dizzy' ? 'shrug' : 'idle' });
		pieCue.armed = false;
		if (gag === 'dizzy') eventEmitter.broadcast({ type: 'pipDizzy' });
		if (gag === 'boo') eventEmitter.broadcast({ type: 'audienceBoo' });
		// round 11 (C8: the house only reacted to one loss in two or three): on most other
		// losing spins the house has a beat of its own, a groan or a laugh at Pip
		else if (lost && !stateBet.isTurbo && !nearMissS && canisters.length < 2) {
			const r = Math.random();
			if (r < 0.55) eventEmitter.broadcast({ type: 'audienceReact', kind: 'groan' } as any);
			else if (r < 0.8) eventEmitter.broadcast({ type: 'audienceReact', kind: 'laugh' } as any);
		}
	},
	winInfo: async (bookEvent: BookEventOfType<'winInfo'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		// 2026-12-12: a short beat after the last reel lands before the win shows (normal speed)
		// round 5 (P3): after a pie the splat IS the beat: the win shows at once
		performance.mark('sl:win');
		const afterPie = bookEvents.some((e) => e.type === 'pieGag' && (e as any).index === (bookEvent as any).index - 1);
		if (!stateBet.isTurbo && !afterPie) await new Promise((r) => setTimeout(r, WIN_BEAT_MS));
		// round 2 (player judge: a full celebration for a spin that pays less than
		// the bet): a sub-1x spin is a quiet one: no sting, no Pip celebration,
		// one short look at the lines (~0.8 s), no line-by-line cycling
		const subBet = bookEvent.totalWin <= BOOK_AMOUNT_MULTIPLIER; // round 5 (P5): a win of the bet or less skips the per-line cycle
		if (!subBet) eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
		eventEmitter.broadcast({ type: 'pipMood', mood: subBet ? 'idle' : 'winSmall' });
		// round 9 (Q8: 11.5 % of spins pay exactly the bet): a win of the bet or less
		// is not a celebration: no spotlight, no line light, no plaque, one soft tick
		stateGame.winSpotlight = !subBet;
		// Is a big-win screen coming right after this? Then no line cycling:
		// the lines show once, together, and the big win takes over.
		const nextSetWin = bookEvents.find(
			(e) => e.type === 'setWin' && (e as any).index > (bookEvent as any).index,
		) as BookEventOfType<'setWin'> | undefined;
		// the spin that hits the cap: the grand-finale card (wincap) counts it,
		// so like a big win the bar stays put during the line show
		const nextEvent = bookEvents.find((e) => (e as any).index === (bookEvent as any).index + 1);
		const capNext = nextEvent?.type === 'wincap';
		// (a round below its price shows its big win as a plain one: no card)
		const bigNext =
			capNext || ((winLevelMap[nextSetWin?.winLevel as WinLevel]?.type ?? '') === 'big' && !belowCost(bookEvents) && !inlineInFeature(nextSetWin));
		const wins = bookEvent.wins;
		// round 7 (T6): a press (spin button, Space, anywhere) cuts the win show short:
		// the wait ends at once and the next spin can start
		let cut = false;
		let endWait: null | (() => void) = null;
		winCut.fn = () => {
			cut = true;
			winCut.cut = true;
			if (stateGame.gameType === 'basegame' && !stateGame.holdActive) winCut.queued = true;
			endWait?.();
		};
		const wait = (ms: number) =>
			cut
				? Promise.resolve()
				: new Promise<void>((r) => {
						const done = () => {
							endWait = null;
							window.removeEventListener('pointerdown', onTap);
							window.removeEventListener('keydown', onKey);
							clearTimeout(id);
							r();
						};
						const onTap = () => {
							cut = true;
							winCut.cut = true;
							done();
						};
						const onKey = (e: KeyboardEvent) => e.code === 'Space' && onTap();
						const id = setTimeout(done, ms);
						endWait = done;
						// (not the press that started this spin)
						setTimeout(() => {
							if (!cut) {
								window.addEventListener('pointerdown', onTap);
								window.addEventListener('keydown', onKey);
							}
						}, 120);
					});

		// pass D (judge: "with several lines the film strips all cross over the
		// symbols, you can't see who won; the bar says WIN $0.00 the whole
		// time"): line by line FIRST, only that line's strip and frames on top
		// and only its cells lit, the bar's WIN climbing line after line; THEN
		// the all-lines summary with the total. Turbo: the summary only.
		const winBase = stateBet.winBookEventAmount;
		// what this spin may still add on screen before the round cap
		const headroom = Math.max(0, capped(Infinity) - winBase);
		const spinTotal = Math.min(bookEvent.totalWin, headroom);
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
		// a line's plaque never shows more than is left under the cap
		const lineAmount = (win: (typeof wins)[number]) => Math.max(0, Math.min(win.win, headroom - running));
		const showLine = async (win: (typeof wins)[number], ms: number) => {
			const amount = lineAmount(win);
			// judge round 15 (the card opened straight on SENSATIONAL $105, no
			// count-up, no climb): before a big win the lines are shown WITHOUT
			// amounts (frames, badge, light) and the bar stays on the pre-spin
			// total; the card then counts the whole win from $0 through every tier
			// and the bar mirrors it (winBase + card), so nothing ever goes down.
			// Small / medium wins keep their plaque amounts and the climbing bar.
			stateGame.winLineData = { lineIndex: win.meta.lineIndex, amount, multiplier: win.meta.multiplier, quiet: bigNext || subBet };
			stateGame.winLine = win.positions;
			running += amount;
			if (!bigNext) stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, winBase + running);
			if (!subBet) eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
			playCells(win.positions);
			await wait(ms);
		};

		if (subBet && !bigNext && !capNext) {
			stateBet.winBookEventAmount = winBase + spinTotal;
			if (!stateBet.isTurbo) eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_btn_general' });
			await wait(stateBet.isTurbo ? 120 : 320);
			stateGame.winSpotlight = false;
			return;
		}
		// round 7 (T6: about 4 s for a $2 win): a win under 5x the bet is ONE step of
		// ~0.9 s, like turbo: every winning line lit at once with its plaque, then clear
		// round 8 (P1): a feature win told inline (no card) is the same one step, 0.8 s
		const inlineWin = inlineInFeature(nextSetWin) && !capNext;
		// round 8 (P7): under 3x the whole presentation stays under 1 s, no tally
		const tiny = spinTotal < 3 * BOOK_AMOUNT_MULTIPLIER;
		const oneStep = !bigNext && (stateBet.isTurbo || spinTotal < 5 * BOOK_AMOUNT_MULTIPLIER || inlineWin || stateGame.gameType === 'freegame');
		if (oneStep) {
			// round 6 (M3): turbo tells a win under the big-win threshold in ~0.5 s:
			// every line lit at once with its plaque, the bar takes the total
			const all = _.uniqBy(wins.flatMap((w) => w.positions), (p) => `${p.reel}-${p.row}`);
			stateBet.winBookEventAmount = winBase + spinTotal;
			if (wins.length === 1) {
				stateGame.winLineData = { lineIndex: wins[0].meta.lineIndex, amount: lineAmount(wins[0]), multiplier: wins[0].meta.multiplier, quiet: subBet };
				stateGame.winLine = wins[0].positions;
			} else {
				stateGame.winAllLines = wins.map((w) => w.positions);
				stateGame.winBannerQuiet = tiny;
				stateGame.winBanner = spinTotal;
			}
			if (inlineWin) eventEmitter.broadcast({ type: 'pipMood', mood: 'winMedium' });
			eventEmitter.broadcast({ type: 'boardShow' });
			if (!stateBet.isTurbo && !subBet) eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
			playCells(all);
			await wait(stateBet.isTurbo ? 480 : tiny ? 760 : 800);
			for (const p of all) {
				const sym = symAt(p);
				sym.oncomplete = () => {};
				sym.symbolState = 'postWinStatic';
			}
			pending.clear();
			stateGame.winAllLines = [];
			stateGame.winBanner = 0;
			stateGame.winBannerQuiet = false;
		} else if (wins.length === 1) {
			const win = wins[0];
			const amount = lineAmount(win);
			stateGame.winLineData = { lineIndex: win.meta.lineIndex, amount, multiplier: win.meta.multiplier, quiet: bigNext || subBet };
			stateGame.winLine = win.positions;
			if (!bigNext) {
				stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, winBase + amount);
				stateBigWin.from = amount;
			}
			await animateSymbols({ positions: win.positions });
		} else if (bigNext) {
			// round 1 (judge B: 2.5 s of line cycling before the card): every
			// winning line at once for 0.8 s, then straight to the big-win card
			const allCells = _.uniqBy(wins.flatMap((w) => w.positions), (p) => `${p.reel}-${p.row}`);
			stateGame.winAllLines = wins.map((w) => w.positions);
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_small' });
			playCells(allCells);
			await wait(stateBet.isTurbo ? 400 : 800);
			stateGame.winAllLines = [];
			await Promise.all([...pending.values()]);
		} else {
			if (!stateBet.isTurbo && !subBet) {
				// round 4 (animation supervisor): every winning line together for
				// 0.6 s first (the whole win reads at once), then line by line
				stateGame.winAllLines = wins.map((w) => w.positions);
				playCells(_.uniqBy(wins.flatMap((w) => w.positions), (p) => `${p.reel}-${p.row}`));
				await wait(600);
				stateGame.winAllLines = [];
				// 1) each line on its own: 0.6 s a line (0.45 s before a big win)
				const perLine = bigNext ? 450 : Math.max(520, Math.min(700, 2800 / wins.length)); // round 4: 0.7 s a line (flicker at 0.4 s)
				await sequence(wins, async (win) => showLine(win, perLine));
				stateGame.winLine = [];
				stateGame.winLineData = null;
				await Promise.all([...pending.values()]);
			}
			stateBet.winBookEventAmount = winBase + spinTotal;
			// the small / medium count that follows starts where the plaque ends
			stateBigWin.from = spinTotal;
			// 2) the summary: every winning line together, the plaque counts the total
			const all = _.uniqBy(wins.flatMap((w) => w.positions), (p) => `${p.reel}-${p.row}`);
			stateGame.winAllLines = wins.map((w) => w.positions);
			stateGame.winBanner = spinTotal;
			await animateSymbols({ positions: all });
			stateGame.winAllLines = [];
			stateGame.winBanner = 0;
		}
		stateGame.winLine = [];
		stateGame.winLineData = null;
		stateGame.winSpotlight = false;
	},
	setTotalWin: async (bookEvent: BookEventOfType<'setTotalWin'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		stateBet.winBookEventAmount = capped(bookEvent.amount);
	},
	freeSpinTrigger: async (bookEvent: BookEventOfType<'freeSpinTrigger'>) => {
		stateBigWin.roundTop = -1;
		// Premiere = the sticky-Wild buy feature (math mode "super")
		stateGame.premiere = stateBet.activeBetModeKey.toLowerCase() === 'super';
		stateGame.premiereUpgraded = false;
		stateGame.stickyWilds = [];
		// animate scatters
		eventEmitter.broadcast({ type: 'pipMood', mood: 'freeSpins' });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_scatter_win_v2' });
		shakeCamera(9, 700);
		stateGame.winSpotlight = true;
		// round 3b: the bar steps aside WHILE the projectors celebrate (it used to
		// wait for them, a dead beat before the curtain)
		const barOut = new Promise((r) => setTimeout(r, stateBet.isTurbo ? 0 : 450)).then(() => eventEmitter.broadcastAsync({ type: 'uiHide' }));
		await animateSymbols({ positions: bookEvent.positions });
		stateGame.winSpotlight = false;
		// curtain call (anim pass B): the main curtain closes behind Pip and the
		// billing drops on a hanging intertitle card; the house is set behind the
		// closed cloth, then the curtain opens on it with the free spins music
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_superfreespin' });
		await barOut;
		const premiere = stateGame.premiere;
		// round 7 (T3b): the projectors keep pulsing while the cloth closes on them
		if (!stateBet.isTurbo) void animateSymbols({ positions: bookEvent.positions });
		let camIn: Promise<void> = Promise.resolve();
		let hudShown: Promise<unknown> = Promise.resolve();
		let hudDone = false;
		const showHud = () => {
			if (hudDone) return;
			hudDone = true;
			eventEmitter.broadcast({ type: 'freeSpinCounterShow' });
			stateUi.freeSpinCounterShow = true;
			eventEmitter.broadcast({ type: 'freeSpinCounterUpdate', current: undefined, total: bookEvent.totalFs });
			stateUi.freeSpinCounterTotal = bookEvent.totalFs;
			hudShown = eventEmitter.broadcastAsync({ type: 'uiShow' });
		};
		await eventEmitter.broadcastAsync({
			type: 'transition',
			countdown: false,
			title: premiere ? 'PREMIERE' : `${bookEvent.totalFs} FREE SPINS`,
			sub: premiere ? `${bookEvent.totalFs} FREE SPINS · EVERY WILD STICKS WITH ×2 ×3 ×5` : 'EVERY WILD ADDS +1 TO ENCORE · A RETRIGGER BRINGS THE PREMIERE',
			onClosed: () => {
				stateGame.gameType = 'freegame';
				// round 3b: the gala plays on the house painting's own stage (one
				// painting from the curtain to the balcony shot)
				houseCam.ref = 'freegame';
				setHouseStage(houseWideAvailable());
				// math v4: Matinee free spins show the ENCORE meter from x1
				if (!premiere && stateGame.encore === 0) stateGame.encore = 1;
				eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
				eventEmitter.broadcast({ type: 'soundOnce', name: 'jng_intro_fs' });
				eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_freespin' });
			},
			// round 3b: the camera starts pulling back as the cloth parts (one
			// gesture), and the spins ticket and the bar come in during the move
			onOpening: () => {
				// round 4 (animation supervisor): the cloth parts (700 ms), a 150 ms
				// beat, then ONE 900 ms pull-back; the HUD comes in during the move
				const beat = stateBet.isTurbo ? 0 : 850;
				// pass b: the three projectors that won the feature pulse once more while the
				// shot holds, so the hold reads as a beat and not as a stall
				if (!stateBet.isTurbo) void animateSymbols({ positions: bookEvent.positions });
				camIn = new Promise<void>((r) => setTimeout(r, beat)).then(() => houseCamIn('freegame'));
				// round 7 (T5): the bar no longer comes in during the move: it slides up as
				// the camera lands, the crowd fades in with it, the first spin waits for both
			},
		});
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		await camIn;
		showHud();
		await Promise.all([hudShown, new Promise((r) => setTimeout(r, stateBet.isTurbo ? 0 : 320))]);
		await eventEmitter.broadcastAsync({ type: 'drawerButtonShow' });
		eventEmitter.broadcast({ type: 'drawerFold' });
	},
	freeSpinRetrigger: async (bookEvent: BookEventOfType<'freeSpinRetrigger'>, { bookEvents }: BookEventContext) => {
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
		// math v5: this retrigger upgrades the Matinee to the Premiere; the
		// upgrade plays one curtain call for both (the spins and the Premiere)
		const upgradeNext = (bookEvents ?? []).some(
			(e) => e.type === 'premiereUpgrade' && (e as any).index === (bookEvent as any).index + 1,
		);
		if (upgradeNext) {
			stateGame.upgradeAdded = added;
			stateUi.freeSpinCounterTotal = bookEvent.totalFs;
			return;
		}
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
	wincap: async (bookEvent: BookEventOfType<'wincap'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		stateBigWin.maxWin = true;
		const capAmount = capped(bookEvent.amount);
		// Silver Reels / a single capped spin: its setWin card already climbed
		// to THE GRAND FINALE just before this event, nothing to add
		const prev = bookEvents.find((e) => (e as any).index === (bookEvent as any).index - 1) as any;
		if (prev?.type === 'setWin' && winLevelMap[prev.winLevel as WinLevel]?.alias === 'max') {
			stateBet.winBookEventAmount = capAmount;
			shakeCamera(14, 600);
			return;
		}
		// judge round 3: the cap reached over the free spins had no moment of
		// its own. Cut the flow: a white flash, the card drops straight onto
		// THE GRAND FINALE / MAX WIN 5,000x (Pip tosses his hat on winTier max,
		// the max music), climbing from the round total already on the bar.
		const winLevelData = winLevelMap[10 as WinLevel];
		stateBigWin.from = Math.min(stateBet.winBookEventAmount, capAmount);
		stateBigWin.barTotal = capAmount;
		eventEmitter.broadcast({ type: 'winShow' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
		winLevelSoundsPlay({ winLevelData, music: false });
		await eventEmitter.broadcastAsync({
			type: 'winUpdate',
			amount: capAmount,
			winLevelData,
			grandFinale: true,
			variant: stateBigWin.variant++,
		});
		winLevelSoundsStop();
		eventEmitter.broadcast({ type: 'winHide' });
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		stateBet.winBookEventAmount = capAmount;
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
	freeSpinEnd: async (bookEvent: BookEventOfType<'freeSpinEnd'>, { bookEvents }: BookEventContext) => {
		// judge round 6: the math grades the feature total on its "endFeature"
		// scale (50/100/500/2000x) while every spin uses "standard"
		// (15/30/50/100x), so a 300x spin showed SENSATIONAL and the 312x end card
		// then said WHAT LUCK. The end card uses the per-spin scale so the tiers
		// never step down within a round.
		// round 8 (P0, compliance): freeSpinEnd.amount is the free games only; the
		// spin that triggered them may have paid too (37k of 200k Matinee books:
		// card $32.00, bar $33.00). The end card, the bar and the balance all tell
		// the ROUND total: the last setTotalWin before this event (else finalWin).
		const roundTotal = capped(roundTotalOf(bookEvents, (bookEvent as any).index, bookEvent.amount));
		const totalX = roundTotal / BOOK_AMOUNT_MULTIPLIER;
		const perSpinLevel = totalX >= 5000 ? 10 : totalX >= 100 ? 9 : totalX >= 50 ? 8 : totalX >= 30 ? 7 : totalX >= 15 ? 6 : 0;
		const endLevel = Math.max(bookEvent.winLevel, perSpinLevel) as WinLevel;
		const winLevelData = winLevelMap[endLevel];
		// judge round 9: ANY round below its price ends politely (a $145
		// Premiere paying $13 got the cheering Pip and the confetti)
		const under = belowCost(bookEvents);
		const noCheer = under;
		// judge round 11 (THE GRAND FINALE $5,000, then a second "MAX WIN REACHED
		// $5,000" card): the cap's own card already told the round total, the
		// show goes straight to the curtain call
		const capTold = stateBigWin.maxWin;

		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		// the spins-left ticket must not hang over the end card
		eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
		stateUi.freeSpinCounterShow = false;
		if (!capTold) {
		eventEmitter.broadcast({ type: 'freeSpinOutroShow' });
		// below cost: a polite tip of the hat, no celebration
		eventEmitter.broadcast({ type: 'pipMood', mood: noCheer ? 'winSmall' : winLevelData?.type === 'big' ? 'winBig' : 'winMedium' });
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_youwon_panel' });
		winLevelSoundsPlay({ winLevelData: noCheer && winLevelData?.type === 'big' ? PLAIN_WIN : winLevelData });
		// round 8 (P0): the card, the bar and the balance tell the same round total
		stateBet.winBookEventAmount = roundTotal;
		cardTotal = roundTotal;
		await eventEmitter.broadcastAsync({
			type: 'freeSpinOutroCountUp',
			amount: roundTotal,
			winLevelData,
			belowCost: noCheer,
		});
		winLevelSoundsStop();
		// round 9 (A2): a fade exit freezes the last frame: the card is gone first
		if (roundTotal < THE_END_X * BOOK_AMOUNT_MULTIPLIER || under) await eventEmitter.broadcastAsync({ type: 'freeSpinOutroHide' });
		else eventEmitter.broadcast({ type: 'freeSpinOutroHide' });
		}
		stateBet.winBookEventAmount = capTold ? Math.max(stateBet.winBookEventAmount, roundTotal) : roundTotal;
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		eventEmitter.broadcast({ type: 'freeSpinCounterHide' });
		stateUi.freeSpinCounterShow = false;
		// the camera pushes back in on the stage as the curtain falls
		// round 7 (T4: 1 to 1.6 s of empty board with Pip waving after the card): the
		// push-in is shorter and the cloth starts closing 300 ms into it
		const camOutFs = houseCamTo(0, CAM_OUT_MS);
		// curtain call back to the base theatre: "THE END" on the card while the
		// stage is reset behind the closed cloth (a total under 5x: no card, a brisk curtain)
		await eventEmitter.broadcastAsync({
			type: 'transition',
			title: 'THE END',
			// round 8 (P2): THE END only for a 15x+ round that also paid its price
			fade: roundTotal < THE_END_X * BOOK_AMOUNT_MULTIPLIER || under,
			onClosed: () => {
				stateGame.gameType = 'basegame';
				setHouseStage(false);
				stateGame.stickyWilds = [];
				stateGame.premiere = false;
				stateGame.premiereUpgraded = false;
				stateGame.encore = 0;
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
	setWin: async (bookEvent: BookEventOfType<'setWin'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		const levelData = winLevelMap[bookEvent.winLevel as WinLevel];
		// judge round 9: a round below its price throws no confetti either
		const quiet = belowCost(bookEvents);
		const winLevelData = levelData?.type === 'big' && (quiet || inlineInFeature(bookEvent)) ? PLAIN_WIN : levelData;
		// never more than this spin may add under the round cap
		// pass b (a 10x line win + a 6x collect showed "BRAVO! $6.00"): the setWin that
		// follows a projector collect is the WHOLE spin (lines + haul), so what was
		// banked before it is the total before this spin's reveal, not before this event
		const selfIdx = (bookEvent as any).index ?? -1;
		const lastReveal: any = _.findLast(bookEvents, (e: any) => e.type === 'reveal' && (e.index ?? -1) < selfIdx);
		const afterCollect = bookEvents.some((e: any) => e.type === 'canisterCollect' && (e.index ?? -1) < selfIdx && (e.index ?? -1) > (lastReveal?.index ?? -1));
		const bankedBefore = roundTotalBefore(bookEvents, afterCollect ? (lastReveal?.index ?? selfIdx) : selfIdx);
		const amount = Math.max(0, Math.min(bookEvent.amount, capped(Infinity) - bankedBefore));
		const isBig = winLevelData?.type === 'big';

		// round 3 (motion judge: a card counted the lines, left, the collect played,
		// then a second card opened straight on SENSATIONAL): when the projector
		// collects on this spin, the lines' own setWin tells nothing; the combined
		// setWin after the collect runs ONE card from 1x to the whole win
		const idx = (bookEvent as any).index ?? -1;
		if (bookEvents.some((e: any) => e.type === 'canisterCollect' && (e.index ?? -1) > idx)) return;
		// round 3 (motion judge: the capping spin showed its own SENSATIONAL card to
		// $5,000, then THE GRAND FINALE again): when this spin hits the cap, the
		// finale card alone tells it, climbing from the bet
		const after = bookEvents.find((e: any) => (e.index ?? -1) > idx && (e.type === 'reveal' || e.type === 'wincap')) as any;
		if (after?.type === 'wincap' && winLevelMap[bookEvent.winLevel as WinLevel]?.alias !== 'max') return;

		// judge round 10 (Silver Reels: a big-win card, then the TOTAL card with
		// the same amount): the round's win is told once, by its end card
		// (finalWin: "SILVER REELS TOTAL" on the tier's word, music and knock).
		// Only THE GRAND FINALE keeps its own screen (wincap relies on it).
		if (stateGame.holdActive && winLevelData?.alias !== 'max') {
			stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, amount);
			return;
		}

		// judge rounds 3 and 4: in free spins the same full-screen card came back
		// 4-5 times in a row, then (round 3 fix) repeats shrank to a small
		// banner, too small for a 1,200x win. Now every big win keeps its full
		// screen card; one whose tier was already reached this round is a short
		// card straight on its tier. Every card gets the next title / pose variant.
		const tierIdx = isBig ? bigTierIndex(stateBigWin.maxWin ? 'max' : winLevelData.alias) : -1;
		const repeat = isBig && stateGame.gameType === 'freegame' && tierIdx <= stateBigWin.roundTop;
		if (isBig && stateGame.gameType === 'freegame') stateBigWin.roundTop = Math.max(stateBigWin.roundTop, tierIdx);
		const variant = isBig ? stateBigWin.variant++ : 0;
		if (isBig) stateBigWin.barTotal = Math.min(capped(Infinity), bankedBefore + amount);

		// round 6 (M3): a win under 5x the bet has no count-up ceremony: its plaque
		// came with the highlight and the bar already reads it. Turbo: the same
		// for every win under the big-win threshold.
		if (!isBig && !stateGame.holdActive && (amount < 5 * BOOK_AMOUNT_MULTIPLIER || stateBet.isTurbo || winCut.cut || inlineInFeature(bookEvent) || stateGame.gameType === 'freegame')) {
			stateBigWin.from = 0;
			stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, Math.min(capped(Infinity), bankedBefore + amount));
			return;
		}
		eventEmitter.broadcast({ type: 'winShow' });
		if (isBig) eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
		else if (winLevelData?.type === 'medium') eventEmitter.broadcast({ type: 'pipMood', mood: quiet ? 'winSmall' : 'winMedium' });
		winLevelSoundsPlay({ winLevelData, music: !isBig });
		await eventEmitter.broadcastAsync({
			type: 'winUpdate',
			amount,
			winLevelData,
			repeat,
			variant,
			quiet,
		});
		winLevelSoundsStop();
		// judge round 10 (after a $103 base big win the bar recounted from $0 and
		// read $44.68): the card has told the amount, the bar takes it while the
		// card is still up (Readout snaps then), before the card leaves
		if (isBig) {
			stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, Math.min(capped(Infinity), bankedBefore + amount));
		}
		eventEmitter.broadcast({ type: 'winHide' });
		if (isBig) eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
	},
	finalWin: async (bookEvent: BookEventOfType<'finalWin'>) => {
		// judge round 11: a capped Silver Reels round already had THE GRAND FINALE card
		const capTold = stateBigWin.maxWin;
		const payout = capped(bookEvent.amount);
		stateBigWin.maxWin = false;
		stateBigWin.cap = Infinity;
		stateBigWin.roundTop = -1;
		stateBigWin.variant = 0;
		stateBigWin.from = 0;
		if (stateGame.holdActive) {
			// judge round 9 (Silver Reels dropped straight back to the base game,
			// the WIN still counting): the round closes like the free spins, an
			// end card with its TOTAL (polite below its price), then the camera
			// pushes in and the curtain falls on THE END
			const amount = capped(bookEvent.amount);
			const totalX = amount / BOOK_AMOUNT_MULTIPLIER;
			const endLevel = (totalX >= 5000 ? 10 : totalX >= 100 ? 9 : totalX >= 50 ? 8 : totalX >= 30 ? 7 : totalX >= 15 ? 6 : 5) as WinLevel;
			const winLevelData = winLevelMap[endLevel];
			const under = belowCost([bookEvent as BookEvent]);
			stateBet.winBookEventAmount = amount;
			// round 3 (motion judge: FULL HOUSE, DOUBLED!, then a third card with the
			// same amount): when the full-house card already told this total, no end card
			const holdTold = stateBigWin.holdTold;
			stateBigWin.holdTold = 0;
			// round 10 (R0: ~1 s of empty board between FULL HOUSE and the curtain):
			// after the FULL HOUSE card the bar fades while the curtain already closes
			const fhTold = holdTold > 0 && Math.abs(holdTold - amount) < 1;
			if (fhTold && !capTold) void eventEmitter.broadcastAsync({ type: 'uiHide' });
			else await eventEmitter.broadcastAsync({ type: 'uiHide' });
			if (!capTold && !(holdTold > 0 && Math.abs(holdTold - amount) < 1)) {
			cardTotal = amount;
			eventEmitter.broadcast({ type: 'freeSpinOutroShow' });
			eventEmitter.broadcast({ type: 'pipMood', mood: under ? 'winSmall' : winLevelData?.type === 'big' ? 'winBig' : 'winMedium' });
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_youwon_panel' });
			await eventEmitter.broadcastAsync({
				type: 'freeSpinOutroCountUp',
				amount,
				winLevelData,
				belowCost: under,
				feature: 'silverReels',
			});
			if (amount < THE_END_X * BOOK_AMOUNT_MULTIPLIER || under) await eventEmitter.broadcastAsync({ type: 'freeSpinOutroHide' });
			else eventEmitter.broadcast({ type: 'freeSpinOutroHide' });
			}
			eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
			stateGame.holdActive = false;
			const camOutHold = houseCamTo(0, CAM_OUT_MS);
			await eventEmitter.broadcastAsync({
				type: 'transition',
				title: 'THE END',
				fade: amount < THE_END_X * BOOK_AMOUNT_MULTIPLIER || under,
				onClosed: async () => {
					setHouseStage(false);
					await eventEmitter.broadcastAsync({ type: 'holdHide', instant: true } as any);
					eventEmitter.broadcast({ type: 'soundMusic', name: 'bgm_main' });
				},
			});
			await eventEmitter.broadcastAsync({ type: 'uiShow' });
		}
		// A bought round (Matinee / Premiere) is over: go back to the base
		// game, so the bar shows the spin amount again (not the bonus price)
		// and autoplay is available. The SDK only did this on the next press.
		// Not in a replay: the replay keeps showing the real cost (guideline 174).
		assertTotals(payout);
		cardTotal = -1;
		if (!stateUrlDerived.replay() && stateBetDerived.activeBetMode()?.type === 'buy') stateBet.activeBetModeKey = stateGame.modeAfterBuy || 'BASE';
	},
	// v2: base game pie gag. Pip winds up and throws; PieGag.svelte flies one
	// pie per cell, splats it and swaps the cell to a Wild on impact.
	// v3 Silver Reels (hold & win buy): HoldAndWin.svelte draws it over the screen
	holdStart: async (bookEvent: BookEventOfType<'holdStart'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		// math v4: Silver Reels can now start from a base (or Double Chance) spin,
		// 4+ film canisters on the board. The line win has been shown; the
		// canisters on screen light up, Pip gasps, then the same curtain call
		// as the buy takes the same canisters to the Silver Reels board.
		const natural = bookEvents.some((e) => e.type === 'reveal');
		if (natural) {
			// round 2 (lead animator): the 4th canister is a beat of its own: a
			// 0.4 s freeze with a flash, Pip watching at once, then the canisters
			// light up and the curtain comes without a dead gap
			eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' });
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_winlevel_nice' });
			eventEmitter.broadcast({ type: 'boardFrameGlowShow' });
			shakeCamera(8, 420);
			if (!stateBet.isTurbo) await new Promise((r) => setTimeout(r, 400));
			const positions = bookEvent.coins.map((c) => ({ reel: c.reel, row: c.row }));
			eventEmitter.broadcast({ type: 'pipMood', mood: 'point' });
			await Promise.race([animateSymbols({ positions }), new Promise((r) => setTimeout(r, stateBet.isTurbo ? 500 : 900))]);
			eventEmitter.broadcast({ type: 'boardFrameGlowHide' });
		}
		stateGame.holdActive = true;
		// a bought Silver Reels round has no reveal: settle anything still spinning
		if (!natural) stateGameDerived.enhancedBoard.settle(stateGameDerived.boardRaw());
		eventEmitter.broadcast({ type: 'pipMood', mood: 'anticipation' });
		// Silver Reels: the curtain call first, then (judge round 8: the camera
		// went out, came back for the curtain, went out again) the camera pulls
		// back to the balcony once, after the curtain opens, before the reels lock in
		await eventEmitter.broadcastAsync({
			type: 'holdShow',
			coins: bookEvent.coins,
			respins: bookEvent.respins,
			onRevealed: () => houseCamIn('basegame'),
		});
		eventEmitter.broadcast({ type: 'pipMood', mood: 'watch' });
	},
	holdRespin: async (bookEvent: BookEventOfType<'holdRespin'>) => {
		await eventEmitter.broadcastAsync({ type: 'holdRespin', newCoins: bookEvent.newCoins, respinsLeft: bookEvent.respinsLeft });
	},
	// math v6: right after the respin it landed in
	doubleFeature: async (bookEvent: BookEventOfType<'doubleFeature'>) => {
		await eventEmitter.broadcastAsync({ type: 'holdDouble', reel: bookEvent.reel, row: bookEvent.row, targets: bookEvent.targets });
	},
	projectionist: async (bookEvent: BookEventOfType<'projectionist'>) => {
		await eventEmitter.broadcastAsync({ type: 'holdProject', reel: bookEvent.reel, row: bookEvent.row, collected: bookEvent.collected, value: bookEvent.value });
	},
	holdEnd: async (bookEvent: BookEventOfType<'holdEnd'>) => {
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		await eventEmitter.broadcastAsync({
			type: 'holdCollect',
			coins: bookEvent.coins,
			coinTotal: bookEvent.coinTotal,
			fullHouse: bookEvent.fullHouse,
			amount: capped(bookEvent.amount),
		});
		// judge round 3: the big-win card recounted from $2.47 beside a board
		// reading TOTAL $306: it now starts from the TOTAL already on screen
		stateBigWin.from = capped(bookEvent.amount);
	},
	// math v4: Matinee ENCORE. Every Wild that lands adds +1; the meter takes
	// the Wilds on screen as small thrown hats, then the figure ticks up.
	updateGlobalMult: async (bookEvent: BookEventOfType<'updateGlobalMult'>) => {
		const value = bookEvent.globalMult;
		if (stateGame.premiere && !stateGame.premiereUpgraded) return;
		const before = stateGame.encore;
		if (before === 0 || value < before) {
			// resumed round (snapshot) or first show: no flight, just the figure
			stateGame.encore = value;
			await eventEmitter.broadcastAsync({ type: 'encoreAdd', wilds: [], value });
			return;
		}
		if (value === before) return;
		const wilds = stateGame.board.flatMap((reel, r) =>
			reel.reelState.symbols.flatMap((sym, i) => ((sym.rawSymbol as any)?.name === 'W' ? [{ reel: r, row: i }] : [])),
		);
		// visible rows only (padded index 1..3), at most the Wilds this spin added
		// an upgraded Premiere: only the Wilds that just locked feed the meter
		const fresh = stateGame.premiereUpgraded ? stateGame.newWilds : null;
		const shown = (fresh ?? wilds.filter((w) => w.row >= 1 && w.row <= 3)).slice(0, Math.max(1, value - before));
		if (!stateBet.isTurbo) {
			eventEmitter.broadcast({ type: 'pipMood', mood: 'point' });
			shakeCamera(4, 240);
		}
		stateGame.encore = value;
		await eventEmitter.broadcastAsync({ type: 'encoreAdd', wilds: stateBet.isTurbo ? [] : shown, value });
	},
	pieGag: async (bookEvent: BookEventOfType<'pieGag'>) => {
		performance.mark('sl:pie');
		// round 6 (M4): the wind-up normally started on the last reel's deceleration
		const lead = pieCue.at > 0 ? performance.now() - pieCue.at : -1;
		pieCue.at = 0;
		if (lead < 0 || lead > 600) eventEmitter.broadcast({ type: 'pipMood', mood: 'throwPie' });
		await eventEmitter.broadcastAsync({ type: 'pieGagPlay', positions: bookEvent.positions, lead: lead < 0 || lead > 600 ? 0 : lead } as any);
	},
	// v2: Premiere free spins. New Wilds lock in place for the rest of the round.
	stickyWilds: async (bookEvent: BookEventOfType<'stickyWilds'>) => {
		stateGame.premiere = true;
		stateGame.newWilds = bookEvent.newWilds.map((w) => ({ reel: w.reel, row: w.row }));
		// round 3 (motion judge: the upgrade's Wilds never got nailed down): each
		// new lock lands with a knock
		if (bookEvent.newWilds.length && !stateBet.isTurbo) {
			shakeCamera(4, 220);
			eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_reel_stop_1' });
		}
		await eventEmitter.broadcastAsync({ type: 'stickyWildsAdd', wilds: bookEvent.newWilds });
	},
	// math v5: the projector collects the film canisters (1-3, no feature)
	canisterCollect: async (bookEvent: BookEventOfType<'canisterCollect'>, { bookEvents }: BookEventContext) => {
		syncCap(bookEvents);
		await eventEmitter.broadcastAsync({
			type: 'canisterCollect',
			scatters: bookEvent.scatters,
			coins: bookEvent.coins,
			fast: stateBet.isTurbo || winCut.cut, // round 7b (T6): a cut show collects in the fast form
		});
		// the haul is on the bar; the win that follows (lines + haul) counts on from the lines
		const before = roundTotalBefore(bookEvents, (bookEvent as any).index);
		stateBet.winBookEventAmount = Math.max(stateBet.winBookEventAmount, capped(before + bookEvent.amount));
		// round 3: a big combined win counts on ONE card from 1x (never a card
		// opening on its top tier); a small one counts on from the haul
		const next: any = bookEvents.find((e: any) => e.type === 'setWin' && (e.index ?? -1) > ((bookEvent as any).index ?? -1));
		const nextBig = next && winLevelMap[next.winLevel as WinLevel]?.type === 'big';
		stateBigWin.from = nextBig ? 0 : capped(before + bookEvent.amount);
	},
	// math v5: a retrigger inside the Matinee turns the rest into the Premiere
	premiereUpgrade: async (bookEvent: BookEventOfType<'premiereUpgrade'>) => {
		const added = stateGame.upgradeAdded;
		stateGame.upgradeAdded = 0;
		eventEmitter.broadcast({ type: 'soundOnce', name: 'sfx_superfreespin' });
		await eventEmitter.broadcastAsync({ type: 'uiHide' });
		await eventEmitter.broadcastAsync({
			type: 'transition',
			countdown: false,
			title: 'THE PREMIERE',
			// round 9 (Q5): the same words as the rules: new Wilds stick with x2 / x3 / x5, the ENCORE stays and still grows
			sub: `${added > 0 ? `+${added} SPINS · ` : ''}EVERY NEW WILD STICKS WITH ×2 ×3 ×5 · ENCORE ×${bookEvent.globalMult} KEPT`,
			onClosed: () => {
				stateGame.premiere = true;
				stateGame.premiereUpgraded = true;
				if (stateGame.encore < bookEvent.globalMult) stateGame.encore = bookEvent.globalMult;
				eventEmitter.broadcast({ type: 'freeSpinCounterUpdate', current: undefined, total: stateUi.freeSpinCounterTotal });
			},
		});
		// round 3b: the Premiere is a moment of its own as the cloth parts: the
		// house stands up (an ovation through the stalls), Pip celebrates, and the
		// ENCORE ticket that was kept punches in again on the frame
		eventEmitter.broadcast({ type: 'pipMood', mood: 'freeSpins' });
		shakeCamera(8, 500);
		eventEmitter.broadcast({ type: 'encoreAdd', wilds: [], value: stateGame.encore });
		if (!stateBet.isTurbo) {
			await new Promise((r) => setTimeout(r, 380));
			eventEmitter.broadcast({ type: 'pipMood', mood: 'winBig' });
			eventEmitter.broadcast({ type: 'encoreAdd', wilds: [], value: stateGame.encore });
		}
		const hud = eventEmitter.broadcastAsync({ type: 'uiShow' });
		await new Promise((r) => setTimeout(r, stateBet.isTurbo ? 200 : 620));
		eventEmitter.broadcast({ type: 'pipMood', mood: 'idle' });
		await hud;
	},
	// customised
	createBonusSnapshot: async (bookEvent: BookEventOfType<'createBonusSnapshot'>, context: BookEventContext) => {
		syncCap(context?.bookEvents);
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
		if (bookEvents.some((e) => e.type === 'premiereUpgrade')) {
			stateGame.premiere = true;
			stateGame.premiereUpgraded = true;
		}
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
