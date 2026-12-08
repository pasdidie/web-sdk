import _ from 'lodash';
import type { Tween } from 'svelte/motion';

import { stateBet } from 'state-shared';
import { createEnhanceBoard, createReelForSpinning } from 'utils-slots';
import { createGetWinLevelDataByWinLevelAlias } from 'utils-shared/winLevel';

import type { GameType, Position, RawSymbol, SymbolState } from './types';
import { camera, shakeCamera } from './camera.svelte';
import { stateLayoutDerived } from './stateLayout';
import { STAGES, PORTRAIT_BASE, artToMain } from './stage';
import { winLevelMap } from './winLevelMap';
import { eventEmitter } from './eventEmitter';
import {
	SYMBOL_SIZE,
	BOARD_SIZES,
	INITIAL_BOARD,
	BOARD_DIMENSIONS,
	SPIN_OPTIONS_DEFAULT,
	SPIN_OPTIONS_FAST,
	INITIAL_SYMBOL_STATE,
	SCATTER_LAND_SOUND_MAP,
} from './constants';

const onSymbolLand = ({ rawSymbol }: { rawSymbol: RawSymbol }) => {
	if (rawSymbol.name === 'S') {
		shakeCamera(4 + scatterLandIndex() * 1.5, 320);
		eventEmitter.broadcast({ type: 'soundScatterCounterIncrease' });
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: SCATTER_LAND_SOUND_MAP[scatterLandIndex()],
		});
	}

	if (rawSymbol.name === 'W') {
		eventEmitter.broadcast({
			type: 'soundOnce',
			name: 'sfx_multiplier_landing',
		});
	}
};

const board = _.range(BOARD_DIMENSIONS.x).map((reelIndex) => {
	const reel = createReelForSpinning({
		reelIndex,
		symbolHeight: SYMBOL_SIZE,
		initialSymbols: INITIAL_BOARD[reelIndex],
		initialSymbolState: INITIAL_SYMBOL_STATE,
		onReelStopping: () => {
			// each reel lands with a small knock of the projector
			shakeCamera(stateBet.isTurbo ? 2.5 : 1.6, 180);
			eventEmitter.broadcast({
				type: 'soundOnce',
				name: 'sfx_reel_stop_1',
				forcePlay: !stateBet.isTurbo,
			});
		},
		onSymbolLand,
	});

	reel.reelState.spinOptions = () =>
		reel.reelState.spinType === 'fast' ? SPIN_OPTIONS_FAST : SPIN_OPTIONS_DEFAULT;

	return reel;
});

export type Reel = (typeof board)[number];
export type ReelSymbol = Reel['reelState']['symbols'][number];

export type MultiplierSymbol = {
	initX: number;
	initY: number;
	symbolX: Tween<number>;
	symbolY: Tween<number>;
	rawSymbol: RawSymbol;
	symbolState: SymbolState;
	oncomplete: () => void;
};

export type StickyWild = Position & { multiplier: number; x: number; y: number };

export const stateGame = $state({
	board,
	gameType: 'basegame' as GameType,
	multiplierBoard: [] as (MultiplierSymbol | undefined)[][],
	scatterCounter: 0,
	// true while winning symbols are shown: the others dim (ReelSymbol.svelte)
	winSpotlight: false,
	// payline currently shown (WinLine.svelte), empty when none
	winLine: [] as Position[],
	// line win details for the shown payline (WinLineOverlay.svelte): line
	// number, its win (book amount, x100 bet multiples) and wild multiplier
	winLineData: null as null | { lineIndex: number; amount: number; multiplier: number },
	// multi-line wins: every winning line flashes together first, with the
	// spin's total on an intertitle plaque
	winAllLines: [] as Position[][],
	winBanner: 0,
	// v3 Silver Reels round on screen (HoldAndWin.svelte)
	holdActive: false,
	// Premiere free spins: locked Wilds drawn above the reels (StickyWilds.svelte)
	stickyWilds: [] as StickyWild[],
	// true during a Premiere (sticky Wilds) free spin round
	premiere: false,
});

// Landscape: the screen sits a little right of centre and above the UI bar,
// leaving stage-left room for Monsieur Pip and his camera.
// Portrait: the screen frame (~2.5x the board height wide) is wider than the
// 800px portrait stage, so the whole screen is drawn at PORTRAIT_BOARD_SCALE
// and raised to leave Pip a spot on the stage below it.
// Landscape / desktop: the frame's opening is fitted onto the painted cinema
// screen of the current theatre (game/stage.ts); portrait keeps its layout.
// BoardFrame: opening = 0.684 x 0.575 of a frame 1.08 / 0.575 board-heights tall.
const FRAME_OPENING_W = (BOARD_SIZES.height * 1.08 * (1200 / 896) * 0.684) / 0.575;
const FRAME_OPENING_H = BOARD_SIZES.height * 1.08;
const boardLayout = () => {
	const portrait = stateLayoutDerived.layoutType() === 'portrait';
	const free = stateGame.gameType === 'freegame';
	// portrait free spins stay on the portrait theatre (BackgroundSprite)
	const usePortraitArt = portrait;
	const box = usePortraitArt ? PORTRAIT_BASE.frameBox : STAGES[free ? 'freegame' : 'basegame'].frameBox;
	const bg = usePortraitArt ? PORTRAIT_BASE.bg : undefined;
	const a = artToMain(box.x0, box.y0, bg);
	const b = artToMain(box.x1, box.y1, bg);
	// the VISIBLE frame (frame_screen.png: opaque 0.872 x 0.834 of the sprite,
	// centred) fits the box between the arch bulbs and the footlights
	const frameW = FRAME_OPENING_W / 0.684;
	const frameH = FRAME_OPENING_H / 0.575;
	const scale = Math.min((b.x - a.x) / (frameW * 0.872), (b.y - a.y) / (frameH * 0.834));
	// never wider than the stage (portrait free spins crop the landscape art)
	const fit = Math.min(scale, (stateLayoutDerived.mainLayout().width * 0.96) / (frameW * 0.872));
	return {
		x: (a.x + b.x) / 2 + camera.x,
		y: (a.y + b.y) / 2 + camera.y,
		scale: fit,
		anchor: { x: 0.5, y: 0.5 },
		pivot: { x: BOARD_SIZES.width / 2, y: BOARD_SIZES.height / 2 },
		...BOARD_SIZES,
	};
};

const boardRaw = () =>
	board.map((reel) => reel.reelState.symbols.map((reelSymbol) => reelSymbol.rawSymbol));

const scatterLandIndex = () => {
	// 3x3 board: at most 3 Scatters, one land sound per count
	if (stateGame.scatterCounter > 3) return 3;
	if (stateGame.scatterCounter < 1) return 1;
	return stateGame.scatterCounter as 1 | 2 | 3;
};

const { enhanceBoard } = createEnhanceBoard();
const enhancedBoard = enhanceBoard({ board: stateGame.board });

export const { getWinLevelDataByWinLevelAlias } = createGetWinLevelDataByWinLevelAlias({
	winLevelMap,
});

export const stateGameDerived = {
	onSymbolLand,
	boardLayout,
	boardRaw,
	scatterLandIndex,
	enhancedBoard,
	getWinLevelDataByWinLevelAlias,
};
