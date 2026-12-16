import type { Component } from 'svelte';

import type { ButtonIcon, LayoutUiProps } from './types';

/**
 * Optional per-game skin for the bottom UI bar. Every field is opt-in: with
 * the default (empty) skin the bar renders exactly as before (Azure Anvil),
 * a game sets what it wants with setUiSkin() at startup.
 */
type UiSkin = {
	// UiButton: sprite icon instead of the text caption, per icon.
	iconKeys: Partial<Record<ButtonIcon | 'spin', string>>;
	// ButtonBet: a reel sprite drawn over the bet button, turning while a bet plays.
	spinReelKey?: string;
	// Layouts: a nine-slice plate drawn behind the whole bar.
	console?: {
		key: string;
		// unstretched borders of the texture, in texture pixels
		slice: { left: number; right: number; top: number; bottom: number };
	};
	// UiLabel: texture of the balance / win / bet panels (default base_ticker).
	labelKey?: string;
	labelRatio?: number;
	// UiButton: a full button artwork per icon (shape + symbol), drawn instead of
	// the round plate + icon, with hover / press / disabled / active states
	buttonKeys?: Partial<Record<ButtonIcon, string>>;
	// ButtonBet: a three-layer spin button (static rim, turning reel, static hub)
	spinLayers?: { rim: string; reel: string; hub: string };
	// UiButton: a game component drawing the whole button (art + animated lights),
	// takes precedence over buttonKeys
	buttonArt?: Component<ButtonArtProps>;
	// ButtonBet: a game component drawing the whole spin button, takes precedence
	// over spinLayers / spinReelKey
	spinArt?: Component<SpinArtProps>;
	// UiLabel: a game component drawing the readout panel instead of labelKey
	labelArt?: Component<{ width: number; height: number }>;
	// UiFadeContainer: fade time of the bar on uiHide / uiShow (default: instant),
	// and layouts where the bar stays up on uiHide (a game whose backdrop has
	// nothing painted under its bar on that layout)
	uiFadeMs?: number;
	// opt-in: the bar also slides down by this many px (standard layout units) while it fades out, and back up as it returns
	uiSlidePx?: number;
	// opt-in: easing of the slide back up on uiShow (default: cubicInOut, as on the way out)
	uiSlideInEasing?: (t: number) => number;
	uiHideKeep?: ('desktop' | 'portrait' | 'landscape' | 'tablet')[];
	// UiLabel (stacked): text size multipliers and offsets for a game whose
	// readout windows want bigger, readable values (opt-in; default 1 / 1)
	labelText?: {
		label: number;
		value: number;
		labelY?: number;
		valueY?: number;
		// value colour instead of the metal gradient, and the share of the panel
		// width a long value may take before it shrinks to fit (stacked only)
		valueFill?: number;
		valueMaxWidth?: number;
	};
	// Buttons (UiButton, ButtonBet): clip the pointer hit zone to the button's own
	// sizes. Without it the hit zone is the bounds of everything drawn inside the
	// button, glow halos included, and a big halo can swallow a neighbour's
	// clicks (SLAPSTICK: the menu button opened the bonus screen). Opt-in.
	tightHitArea?: boolean;
	// ButtonBet: while a round plays but no reel turns (win shows, curtain
	// calls), show the idle spin face instead of a tiny STOP (SLAPSTICK judge
	// round 4). Returns true while any reel is actually spinning. Opt-in.
	reelsSpinning?: () => boolean;
	// UIDefault: a game's own layout component per layout type (opt-in)
	layouts?: Partial<Record<'desktop' | 'portrait' | 'landscape' | 'tablet', Component<LayoutUiProps>>>;
};

export type ButtonArtProps = {
	icon: ButtonIcon;
	size: number;
	hovered: boolean;
	pressed: boolean;
	disabled: boolean;
	active: boolean;
};

export type SpinArtProps = {
	size: number;
	hovered: boolean;
	pressed: boolean;
	dimmed: boolean;
	playing: boolean;
	isSpin: boolean;
	stopLabel: string;
};

const uiSkin: UiSkin = { iconKeys: {} };

export const getUiSkin = (): Readonly<UiSkin> => uiSkin;

export const setUiSkin = (skin: Partial<UiSkin>) => Object.assign(uiSkin, skin);
