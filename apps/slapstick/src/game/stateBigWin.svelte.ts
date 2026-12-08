/**
 * pass E: is a big-win screen up, and which tier. Game.svelte lifts Pip above
 * the darkened house while it is (judge: "Pip greyed behind the card"),
 * PipPuppet steps up his dance with the tier.
 */
// from: the biggest win amount (book units) already on screen when the card
// arrives (a line plaque just before), so the card's count starts there and
// never shows a smaller number than the player just saw (judge round 2).
// maxWin: the round hit the win cap (book event 'wincap'); the next big win /
// free-spins end shows the top tier and "MAX WIN" (judge round 2: no max-win moment).
export const stateBigWin = $state({ active: false, tier: -1, from: 0, maxWin: false });
