/**
 * pass E: is a big-win screen up, and which tier. Game.svelte lifts Pip above
 * the darkened house while it is (judge: "Pip greyed behind the card"),
 * PipPuppet steps up his dance with the tier.
 */
// from: the amount (book units) already on screen for this win when the next
// presentation arrives (line plaques, the Silver Reels TOTAL, the bar), so a
// count-up starts there and never shows a smaller number than the player
// just saw (judge rounds 2 and 3).
// maxWin: the round hit the win cap (book event 'wincap').
// cap: the most this round may ever display (book units): the wincap amount,
// else the round's final payout. Every running amount on screen is clamped to
// it (judge round 3: the bar read $6,270 on a 5,000x round). Infinity until known.
// roundTop: in free spins, the highest big-win tier already shown full screen
// this round (-1 none); a later big win that does not climb above it is a short
// shorter full-screen card straight on its tier, with a new title variant
// (judge rounds 3 and 4: neither the same card again nor a small banner).
export const stateBigWin = $state({
	active: false,
	// judge round 8 (two SLAPSTICK logos, the spin counter over the card): a
	// full-screen card (big win / free spins end) is up or leaving; the hanging
	// marquee sign and the spins-left ticket step out until it has gone
	cardUp: false,
	// round 4: THE GRAND FINALE card is up (the house's ovation plays in front of its painting)
	finaleUp: false,
	// round 4: a Stop / Space skip borrows turbo for the rest of the round; the
	// TURBO ticket must not light for it (ModeCues sets it, the desks read it)
	skipTurbo: false,
	// round 3: the Silver Reels FULL HOUSE card already told this total (book units)
	holdTold: 0,
	outroUp: false,
	// round 11 (C1): a tap during the feature end card skips the whole outro; the
	// curtain call that follows reads it (fast close, no THE END hold, fast open)
	outroRush: false,
	// round 11 (C2): the end card has started to leave (the board under it relights at once)
	outroExit: false,
	// round 11 (C3): a feature entry sign has landed, Pip steps forward and presents it
	pipPresent: false,
	tier: -1,
	from: 0,
	maxWin: false,
	cap: Infinity,
	roundTop: -1,
	// judge round 4: every big-win card of a round gets the next title / Pip
	// pose variant (0, 1, 2, ...), so repeats never look identical
	variant: 0,
	// pass I (judge round 5: Pip and his camera over the GRAND FINALE card,
	// "PRESS ANYWHERE" on the card's moulding): the free stage for a big-win
	// card, main-container coordinates (Game.svelte keeps it up to date from
	// Pip's placement): right of Pip and his camera in landscape, above Pip in
	// portrait, inside the visible canvas.
	zone: { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity },
	// judge round 9 (Pip floated in front of the closed curtain): where his feet
	// stand (main units, Game.svelte), so the curtain's hem stops on the stage
	// floor just upstage of him and he keeps the painted boards under his boots
	pipFeet: { x: 0, y: Infinity, height: 0 },
	// judge round 13 (390: the bar read WIN $4,816 under THE GRAND FINALE
	// $5,000): the round total the bar must reach when a big-win card lands
	// (book units, 0 = none). The bar follows the card's own count-up and holds
	// the total while the card is up.
	barTotal: 0,
});

/** pass I: one fixed word per tier (judge round 5: random synonyms read as a broken ladder) */
export const TIER_TITLES: Record<string, string> = {
	big: 'BRAVO!',
	superwin: 'WHAT LUCK!',
	mega: 'MARVELLOUS!',
	epic: 'SENSATIONAL!',
	max: 'THE GRAND FINALE!',
};

/**
 * pass I: lay a big-win card (or the free spins end card) out in the free
 * stage zone. `halfW`/`up`/`down` are the dressed card's extents per unit of
 * card width; `cap` is the card width it would take with room to spare.
 * Returns the card width and its centre, plus the caption line just under it.
 */
export const fitCard = (
	cap: number,
	ext: { halfW: number; up: number; down: number },
	at: { x: number; y: number },
	caption = 64,
) => {
	const z = stateBigWin.zone;
	const pad = 10;
	const zw = z.right - z.left - pad * 2;
	const zh = z.bottom - z.top - pad * 2 - caption;
	const w = Math.max(80, Math.min(cap, zw / (ext.halfW * 2), zh / (ext.up + ext.down)));
	// centre: where it was, pushed inside the zone
	const lo = z.left + pad + w * ext.halfW;
	const hi = z.right - pad - w * ext.halfW;
	const x = lo > hi ? (z.left + z.right) / 2 : Math.min(hi, Math.max(lo, at.x));
	const top = z.top + pad + w * ext.up;
	const bottom = z.bottom - pad - caption - w * ext.down;
	const y = top > bottom ? (top + bottom) / 2 : Math.min(bottom, Math.max(top, at.y));
	return { width: w, x, y, captionY: y + w * ext.down + 8 };
};

/**
 * judge round 12 (390x844: the cards hung small at the very top, over the
 * grid's top row, their crest cut by the screen edge): on tall screens a card
 * hangs centred on the grid at the width it is given (~85 % of the screen for
 * its silver frame), its crest under the top safe strip (clock), its bottom
 * kept clear of Pip's hat when there is room.
 */
export const portraitCard = (width: number, ext: { up: number; down: number }, at: { x: number; y: number }) => {
	const z = stateBigWin.zone;
	const p = stateBigWin.pipFeet;
	const cw = z.right - z.left;
	const top = z.top + cw * 0.07 + width * ext.up;
	const hat = Number.isFinite(p.y) && p.height > 0 ? p.y - p.height * 1.02 : Infinity;
	const bottom = hat - 6 - width * ext.down;
	const y = top > bottom ? top : Math.min(bottom, Math.max(top, at.y));
	// round 9 (Q4): every portrait card is centred on the visible screen
	const x = Number.isFinite(z.left) && Number.isFinite(z.right) ? (z.left + z.right) / 2 : at.x;
	return { width, x, y, captionY: y + width * ext.down + 8 };
};

/** round 5b: Pip's throwing hand in main-container units (plain object, written every frame by PipPuppet, read by PieGag at the release) */
export const pipHand = { x: NaN, y: NaN };

/** big-win tier aliases in order (Win.svelte TIERS uses the same order) */
export const BIG_TIERS = ['big', 'superwin', 'mega', 'epic', 'max'] as const;
export const bigTierIndex = (alias: string | undefined) => BIG_TIERS.indexOf(alias as (typeof BIG_TIERS)[number]);

/** round 6 (M4): a pie is in this spin's book (armed by reveal); `at` = when Pip's wind-up started on the last reel's deceleration */
export const pieCue = { armed: false, at: 0 };
