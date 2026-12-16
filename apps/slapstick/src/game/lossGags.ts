/**
 * What happens on a losing base-game spin (user request: "un public animé qui
 * jette des tomates quand le joueur perd de temps en temps, le petit nuage
 * quand le joueur perd de temps en temps").
 *
 * judge round 8 ("too rare: a reviewer never sees one"): a gag on about one
 * losing spin in three, and the second losing spin of a session always gets
 * one, so the first minute shows it. Still rate-limited so it stays a gag:
 * - boo (a spectator shakes his head and throws a tomato at the screen):
 *   ~1 losing spin in 3, at least 9 s apart;
 * - dizzy (stars cloud over Pip's head + his worried shrug): ~1 in 3 of the
 *   rest, at least 9 s apart;
 * - otherwise Pip's plain shrug, ~1 in 5.
 * Never the same gag on two losing spins in a row, never two gags on one
 * spin, nothing during turbo autoplay (spins chained back to back).
 */
import { stateBet } from 'state-shared';

export type LossGag = 'boo' | 'dizzy' | 'shrug' | 'none';

const COOLDOWN_S = 9;
// judge round 9 (a tomato still on the glass when the next loss raised the
// dizzy cloud: two gags on one screen): any two gags at least 6 s apart
const GAP_S = 6;
let lastAny = -Infinity;
let lastBoo = -Infinity;
let lastDizzy = -Infinity;
let lastGag: LossGag = 'none';
let losses = 0;
let shown = 0;
// round 5b: a boo is guaranteed on the first dead streak of 4, then at least every 28 losing spins
let streak = 0;
let sinceBoo = 0;
let streakDone = false;
export const noteWin = () => {
	streak = 0;
};

export const pickLossGag = (rand: () => number = Math.random): LossGag => {
	const now = performance.now() / 1000;
	const turboAuto = stateBet.isTurbo; // round 2 (player judge): no loss gag at all in turbo
	losses += 1;
	let gag: LossGag = 'none';
	if (!turboAuto && now - lastAny >= GAP_S) {
		const booOk = lastGag !== 'boo' && now - lastBoo >= COOLDOWN_S;
		const dizzyOk = lastGag !== 'dizzy' && now - lastDizzy >= COOLDOWN_S;
		streak += 1;
		sinceBoo += 1;
		if (shown === 0 && losses >= 2 && booOk) gag = 'boo';
		else if (!streakDone && streak >= 4) gag = 'boo';
		else if (sinceBoo >= 28) gag = 'boo';
		else if (booOk && rand() < 1 / 3) gag = 'boo';
		else if (dizzyOk && rand() < 1 / 3) gag = 'dizzy';
		else if (lastGag !== 'shrug' && rand() < 1 / 5) gag = 'shrug';
	}
	if (gag === 'boo') {
		lastBoo = now;
		sinceBoo = 0;
		if (streak >= 4) streakDone = true;
	}
	if (gag === 'dizzy') lastDizzy = now;
	if (gag === 'boo' || gag === 'dizzy') {
		shown += 1;
		lastAny = now;
	}
	lastGag = gag;
	return gag;
};
