import _ from 'lodash';

import type { RawSymbol, SymbolState } from './types';

// 3x3 board: same cell size as the 5x3 parent game keeps the board clear of the bottom UI bar.
export const SYMBOL_SIZE = 120;

export const REEL_PADDING = 0.53;
// Horizontal distance between reel centres. Wider than a cell: the projection
// screen opening is ~1.6:1, so square 3x3 cells left two empty bands on its
// sides; spreading the reels fills it and gives each reel its own column.
// round 5 (P4, judges: symbols small in wide cells, dead black bands): cells
// closer to the symbols' own shape (was 1.5), the board fills its frame
export const REEL_PITCH = SYMBOL_SIZE * 1.4;

// initial board (3 reels x 3 rows, padded top and bottom)
export const INITIAL_BOARD: RawSymbol[][] = [
	[{ name: 'L2' }, { name: 'H1' }, { name: 'L3' }, { name: 'S' }, { name: 'L1' }],
	[{ name: 'W' }, { name: 'L1' }, { name: 'H2' }, { name: 'L3' }, { name: 'H3' }],
	[{ name: 'L3' }, { name: 'H3' }, { name: 'L2' }, { name: 'L1' }, { name: 'H1' }],
];

export const BOARD_DIMENSIONS = { x: INITIAL_BOARD.length, y: INITIAL_BOARD[0].length - 2 };

export const BOARD_SIZES = {
	width: REEL_PITCH * BOARD_DIMENSIONS.x,
	height: SYMBOL_SIZE * BOARD_DIMENSIONS.y,
};

export const BACKGROUND_RATIO = 2039 / 1000;
export const PORTRAIT_BACKGROUND_RATIO = 1242 / 2208;
const PORTRAIT_RATIO = 800 / 1422;
const LANDSCAPE_RATIO = 1600 / 900;
const DESKTOP_RATIO = 1422 / 800;

const DESKTOP_HEIGHT = 800;
const LANDSCAPE_HEIGHT = 900;
const PORTRAIT_HEIGHT = 1422;
export const DESKTOP_MAIN_SIZES = { width: DESKTOP_HEIGHT * DESKTOP_RATIO, height: DESKTOP_HEIGHT };
export const LANDSCAPE_MAIN_SIZES = {
	width: LANDSCAPE_HEIGHT * LANDSCAPE_RATIO,
	height: LANDSCAPE_HEIGHT,
};
export const PORTRAIT_MAIN_SIZES = {
	width: PORTRAIT_HEIGHT * PORTRAIT_RATIO,
	height: PORTRAIT_HEIGHT,
};

export const HIGH_SYMBOLS = ['H1', 'H2', 'H3'];

export const INITIAL_SYMBOL_STATE: SymbolState = 'static';

const SPECIAL_SYMBOL_SIZE = 1;

// Spin feel (anim pass A, 2026-12): ~1.2 s from press to the last stop on a
// plain spin. Short wind-up (backIn pre-spin), fast strip, reels start 90 ms
// apart and land ~200 ms apart (padding 1 x 3 symbols per reel), each with a
// small overshoot (0.16 symbol) that springs back.
// 2026-12-12 (user: "le rythme de base de la machine est trop rapide"): the
// normal spin is slower and steadier. Reels start 140 ms apart and each one
// rolls two strips of padding (was one), so they land ~270 ms apart instead
// of ~140; a minimum spin time (MIN_SPIN_MS, game/actor.ts + reveal) holds the
// first stop at ~1.1-1.2 s from the press. Turbo keeps the old fast timing so
// the contrast is obvious.
const SPIN_OPTIONS_SHARED = {
	reelBounceBackSpeed: 0.16,
	reelSpinSpeedBeforeBounce: 3.2,
	reelPaddingMultiplierAnticipated: 8,
};

export const SPIN_OPTIONS_DEFAULT = {
	...SPIN_OPTIONS_SHARED,
	reelPaddingMultiplierNormal: 2,
	reelSpinDelay: 140,
	reelPreSpinSpeed: 3,
	reelSpinSpeed: 4.4,
	reelBounceSizeMulti: 0.11, // round 7 (T8): 11 % of a symbol past the rest line
	reelBounceBackSpeed: 0.05, // ...that comes back in ~130 ms (ReelColumn adds the backOut tail)
};

// time from the press before the reels may start landing (normal speed only)
export const MIN_SPIN_MS = 480;
// pause before the line wins show, and before the next autoplay spin (normal speed)
export const WIN_BEAT_MS = 180; // review 6: 260 read as sluggish next to a slow device
export const AUTOPLAY_GAP_MS = 420;

export const SPIN_OPTIONS_FAST = {
	...SPIN_OPTIONS_SHARED,
	reelPaddingMultiplierNormal: 1,
	reelSpinDelay: 90,
	reelPreSpinSpeed: 5,
	reelSpinSpeed: 5,
	reelBounceSizeMulti: 0.05,
};

export const MOTION_BLUR_VELOCITY = 31;

export const zIndexes = {
	background: {
		backdrop: -3,
		normal: -2,
		feature: -1,
	},
};

const explosion = {
	type: 'spine',
	assetKey: 'explosion',
	animationName: 'explosion',
	sizeRatios: { width: 1, height: 1 },
};

// Gemini assets processed by tools/assets (film-toned, keyed). 3 high + 3 low symbols.
// Exported trimmed + re-padded to a square with a 4% margin (export_to_web.py
// SQUARE_FIT), so every symbol fills its cell the same way, like the big studios'.
const SYMBOL_ART_RATIOS = { width: 1.04, height: 1.04 };
// round 5 (P4): each painting is drawn so its figure (measured alpha box of the
// 512 px square) takes ~95 % of the cell's height or ~90 % of its width
const fill = (r: number) => ({ width: r, height: r });
const h1Static = { type: 'sprite', assetKey: 'sym_H1', sizeRatios: fill(1.155) };
const h2Static = { type: 'sprite', assetKey: 'sym_H2', sizeRatios: fill(1.32) };
const h3Static = { type: 'sprite', assetKey: 'sym_H3', sizeRatios: fill(1.245) };

const l1Static = { type: 'sprite', assetKey: 'sym_L1', sizeRatios: fill(1.055) };
const l2Static = { type: 'sprite', assetKey: 'sym_L2', sizeRatios: fill(1.055) };
const l3Static = { type: 'sprite', assetKey: 'sym_L3', sizeRatios: fill(1.3) };
// math v4: the film canister (its value plate is drawn on top in Symbol.svelte)
export const C_ART_RATIO = 1.28;
const cStatic = { type: 'sprite', assetKey: 'sym_C', sizeRatios: fill(C_ART_RATIO) };

// The upstream example's ratios (width 1.35, height ~2.6 for S) were tuned
// for its own Spine rigs' canvas/pivot and made our square Gemini art render
// 2+ cells oversized, overlapping the board frame. Our body+aura art is a
// single square canvas per symbol, like H/L, just slightly larger to still
// read as "special".
// Specials break the cell a little (provider convention) to read as special.
const wSizeRatios = { width: 1.27, height: 1.27 };
const sSizeRatios = { width: 1.27, height: 1.27 };

export const SYMBOL_INFO_MAP = {
	H1: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_H1',
			sizeRatios: h1Static.sizeRatios,
		},
		postWinStatic: h1Static,
		static: h1Static,
		spin: { type: 'sprite', assetKey: 'sym_H1_blur', sizeRatios: h1Static.sizeRatios },
		land: h1Static,
	},
	H2: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_H2',
			sizeRatios: h2Static.sizeRatios,
		},
		postWinStatic: h2Static,
		static: h2Static,
		spin: { type: 'sprite', assetKey: 'sym_H2_blur', sizeRatios: h2Static.sizeRatios },
		land: h2Static,
	},
	H3: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_H3',
			sizeRatios: h3Static.sizeRatios,
		},
		postWinStatic: h3Static,
		static: h3Static,
		spin: { type: 'sprite', assetKey: 'sym_H3_blur', sizeRatios: h3Static.sizeRatios },
		land: h3Static,
	},
	L1: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_L1',
			sizeRatios: l1Static.sizeRatios,
		},
		postWinStatic: l1Static,
		static: l1Static,
		spin: { type: 'sprite', assetKey: 'sym_L1_blur', sizeRatios: l1Static.sizeRatios },
		land: l1Static,
	},
	L2: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_L2',
			sizeRatios: l2Static.sizeRatios,
		},
		postWinStatic: l2Static,
		static: l2Static,
		spin: { type: 'sprite', assetKey: 'sym_L2_blur', sizeRatios: l2Static.sizeRatios },
		land: l2Static,
	},
	L3: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_L3',
			sizeRatios: l3Static.sizeRatios,
		},
		postWinStatic: l3Static,
		static: l3Static,
		spin: { type: 'sprite', assetKey: 'sym_L3_blur', sizeRatios: l3Static.sizeRatios },
		land: l3Static,
	},
	C: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_C',
			sizeRatios: cStatic.sizeRatios,
		},
		postWinStatic: cStatic,
		static: cStatic,
		spin: { type: 'sprite', assetKey: 'sym_C_blur', sizeRatios: SYMBOL_ART_RATIOS },
		land: cStatic,
	},
	W: {
		explosion,
		// The SDK's 'explodedW.png' is a yellow demo sprite; keep our hat after a win.
		postWinStatic: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			motion: 'hat',
			mode: 'idle',
			sizeRatios: wSizeRatios,
		},
		static: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			motion: 'hat',
			mode: 'idle',
			sizeRatios: wSizeRatios,
		},
		spin: { type: 'sprite', assetKey: 'sym_W_body_blur', sizeRatios: wSizeRatios },
		win: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			motion: 'hat',
			mode: 'win',
			sizeRatios: wSizeRatios,
		},
		land: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			motion: 'hat',
			mode: 'land',
			sizeRatios: wSizeRatios,
		},
	},
	S: {
		explosion,
		postWinStatic: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			motion: 'projector',
			mode: 'idle',
			sizeRatios: sSizeRatios,
		},
		static: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			motion: 'projector',
			mode: 'idle',
			sizeRatios: sSizeRatios,
		},
		spin: { type: 'sprite', assetKey: 'sym_S_body_blur', sizeRatios: sSizeRatios },
		win: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			motion: 'projector',
			mode: 'win',
			sizeRatios: sSizeRatios,
		},
		land: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			motion: 'projector',
			mode: 'land',
			sizeRatios: sSizeRatios,
		},
	},
} as const;

export const SCATTER_LAND_SOUND_MAP = {
	1: 'sfx_scatter_stop_1',
	2: 'sfx_scatter_stop_2',
	3: 'sfx_scatter_stop_3',
} as const;

// Free-spin counts mirror math/games/slapstick/game_config.py freespin_triggers
// (not exported in config_fe_slapstick.json). Display-only.
export const FREE_SPINS_AWARDED = 10;
export const FREE_SPINS_RETRIGGER = 4;
export const WILD_MULTIPLIERS = [2, 3, 5];
