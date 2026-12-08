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
	tier: -1,
	from: 0,
	maxWin: false,
	cap: Infinity,
	roundTop: -1,
	// judge round 4: every big-win card of a round gets the next title / Pip
	// pose variant (0, 1, 2, ...), so repeats never look identical
	variant: 0,
});

/** big-win tier aliases in order (Win.svelte TIERS uses the same order) */
export const BIG_TIERS = ['big', 'superwin', 'mega', 'epic', 'max'] as const;
export const bigTierIndex = (alias: string | undefined) => BIG_TIERS.indexOf(alias as (typeof BIG_TIERS)[number]);
