/**
 * round 7 (T6): a press on the spin button (or Space) during a win show cuts
 * it short and starts the next spin as soon as the round is closed.
 * - fn: set by the running win show, called by the stop press;
 * - queued: the press asked for the next spin;
 * - cut: the show was cut, the rest of the round (collect, medium win count) plays in its fast form.
 */
export const winCut = { fn: null as null | (() => void), queued: false, cut: false };
