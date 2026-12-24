import _ from 'lodash';

import type { RawSymbol, SymbolState } from './types';

export const SYMBOL_SIZE = 120;

export const REEL_PADDING = 0.53;

// initial board (padded top and bottom)
export const INITIAL_BOARD: RawSymbol[][] = [
	[
		{
			name: 'L2',
		},
		{
			name: 'L1',
		},
		{
			name: 'L4',
		},
		{
			name: 'H2',
		},
		{
			name: 'L1',
		},
	],
	[
		{
			name: 'H1',
		},
		{
			name: 'L5',
		},
		{
			name: 'L2',
		},
		{
			name: 'H3',
		},
		{
			name: 'L4',
		},
	],
	[
		{
			name: 'L3',
		},
		{
			name: 'L5',
		},
		{
			name: 'L3',
		},
		{
			name: 'H4',
		},
		{
			name: 'L4',
		},
	],
	[
		{
			name: 'H4',
		},
		{
			name: 'H3',
		},
		{
			name: 'L4',
		},
		{
			name: 'L5',
		},
		{
			name: 'L1',
		},
	],
	[
		{
			name: 'H3',
		},
		{
			name: 'L3',
		},
		{
			name: 'L3',
		},
		{
			name: 'H1',
		},
		{
			name: 'H1',
		},
	],
];

export const BOARD_DIMENSIONS = { x: INITIAL_BOARD.length, y: INITIAL_BOARD[0].length - 2 };

export const BOARD_SIZES = {
	width: SYMBOL_SIZE * BOARD_DIMENSIONS.x,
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

export const HIGH_SYMBOLS = ['H1', 'H2', 'H3', 'H4'];

export const INITIAL_SYMBOL_STATE: SymbolState = 'static';

const HIGH_SYMBOL_SIZE = 0.9; // only H5's win state still uses this (Spine rig, not our flat PNGs)
const SPECIAL_SYMBOL_SIZE = 1;

const SPIN_OPTIONS_SHARED = {
	reelBounceBackSpeed: 0.15,
	reelSpinSpeedBeforeBounce: 4,
	reelPaddingMultiplierNormal: 1.2,
	reelPaddingMultiplierAnticipated: 10,
	reelSpinDelay: 145,
};

export const SPIN_OPTIONS_DEFAULT = {
	...SPIN_OPTIONS_SHARED,
	reelPreSpinSpeed: 2,
	reelSpinSpeed: 3,
	reelBounceSizeMulti: 0.3,
};

export const SPIN_OPTIONS_FAST = {
	...SPIN_OPTIONS_SHARED,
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

// Real Gemini assets (see stake-slot/docs/ASSETS.md). Our game only has
// H1-H4 / L1-L5 (no H5) - h5Static is left pointing at the example's demo
// art since our math/symbol set never produces an H5 raw symbol.
const h1Static = { type: 'sprite', assetKey: 'sym_H1', sizeRatios: { width: 1, height: 1 } };
const h2Static = { type: 'sprite', assetKey: 'sym_H2', sizeRatios: { width: 1, height: 1 } };
const h3Static = { type: 'sprite', assetKey: 'sym_H3', sizeRatios: { width: 1, height: 1 } };
const h4Static = { type: 'sprite', assetKey: 'sym_H4', sizeRatios: { width: 1, height: 1 } };
const h5Static = { type: 'sprite', assetKey: 'h5.webp', sizeRatios: { width: 1, height: 1 } };

const l1Static = { type: 'sprite', assetKey: 'sym_L1', sizeRatios: { width: 1, height: 1 } };
const l2Static = { type: 'sprite', assetKey: 'sym_L2', sizeRatios: { width: 1, height: 1 } };
const l3Static = { type: 'sprite', assetKey: 'sym_L3', sizeRatios: { width: 1, height: 1 } };
const l4Static = { type: 'sprite', assetKey: 'sym_L4', sizeRatios: { width: 1, height: 1 } };
// L5 is a plain low symbol in our spec (no low-multiplier mechanic from the
// example game), unlike the upstream example's Spine-driven 'M' symbol.
const l5Static = { type: 'sprite', assetKey: 'sym_L5', sizeRatios: { width: 1, height: 1 } };

// The upstream example's ratios (width 1.35, height ~2.6 for S) were tuned
// for its own Spine rigs' canvas/pivot and made our square Gemini art render
// 2+ cells oversized, overlapping the board frame. Our body+aura art is a
// single square canvas per symbol, like H/L, just slightly larger to still
// read as "special".
// Specials are deliberately bigger than a cell (1.3) so they break out over
// their neighbours like top-provider wilds/scatters do; ReelSymbol renders
// them on the unmasked board layer once the reel has stopped so the overflow
// isn't clipped at the board edge.
const wSizeRatios = { width: 1.3, height: 1.3 };
const sSizeRatios = { width: 1.3, height: 1.3 };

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
	H4: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_H4',
			sizeRatios: h4Static.sizeRatios,
		},
		postWinStatic: h4Static,
		static: h4Static,
		spin: { type: 'sprite', assetKey: 'sym_H4_blur', sizeRatios: h4Static.sizeRatios },
		land: h4Static,
	},
	H5: {
		explosion,
		win: {
			type: 'spine',
			assetKey: 'H5',
			animationName: 'h5',
			sizeRatios: { width: 0.5 * 0.9, height: HIGH_SYMBOL_SIZE * 0.53 },
		},
		postWinStatic: h5Static,
		static: h5Static,
		spin: h5Static,
		land: h5Static,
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
	L4: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_L4',
			sizeRatios: l4Static.sizeRatios,
		},
		postWinStatic: l4Static,
		static: l4Static,
		spin: { type: 'sprite', assetKey: 'sym_L4_blur', sizeRatios: l4Static.sizeRatios },
		land: l4Static,
	},
	L5: {
		explosion,
		win: {
			type: 'sprite-win',
			assetKey: 'sym_L5',
			sizeRatios: { width: 1, height: 1 },
		},
		postWinStatic: l5Static,
		static: l5Static,
		spin: { type: 'sprite', assetKey: 'sym_L5_blur', sizeRatios: l5Static.sizeRatios },
		land: l5Static,
	},
	W: {
		explosion,
		// Was the upstream example's 'explodedW.png' (template art in another
		// style); our wild simply goes back to its idle state after a win.
		postWinStatic: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			auraKey: 'sym_W_aura',
			mode: 'idle',
			sizeRatios: wSizeRatios,
		},
		static: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			auraKey: 'sym_W_aura',
			mode: 'idle',
			sizeRatios: wSizeRatios,
		},
		spin: { type: 'sprite', assetKey: 'sym_W_body_blur', sizeRatios: wSizeRatios },
		win: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			auraKey: 'sym_W_aura',
			mode: 'win',
			sizeRatios: wSizeRatios,
		},
		land: {
			type: 'sprite-aura',
			bodyKey: 'sym_W_body',
			auraKey: 'sym_W_aura',
			mode: 'land',
			sizeRatios: wSizeRatios,
		},
	},
	S: {
		explosion,
		postWinStatic: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			auraKey: 'sym_S_aura',
			mode: 'idle',
			sizeRatios: sSizeRatios,
		},
		static: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			auraKey: 'sym_S_aura',
			mode: 'idle',
			sizeRatios: sSizeRatios,
		},
		spin: { type: 'sprite', assetKey: 'sym_S_body_blur', sizeRatios: sSizeRatios },
		win: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			auraKey: 'sym_S_aura',
			mode: 'win',
			sizeRatios: sSizeRatios,
		},
		land: {
			type: 'sprite-aura',
			bodyKey: 'sym_S_body',
			auraKey: 'sym_S_aura',
			mode: 'land',
			sizeRatios: sSizeRatios,
		},
	},
} as const;

export const SCATTER_LAND_SOUND_MAP = {
	1: 'sfx_scatter_stop_1',
	2: 'sfx_scatter_stop_2',
	3: 'sfx_scatter_stop_3',
	4: 'sfx_scatter_stop_4',
	5: 'sfx_scatter_stop_5',
} as const;
