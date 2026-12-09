/**
 * What happens on a losing base-game spin (user request: "un public animé qui
 * jette des tomates quand le joueur perd de temps en temps, le petit nuage
 * quand le joueur perd de temps en temps").
 *
 * Every gag is rare and rate-limited so it stays a surprise, never a
 * punishment loop:
 * - boo (a spectator shakes his head, throws a tomato once the art exists):
 *   ~1 losing spin in 6, at least 20 s apart;
 * - dizzy (stars cloud over Pip's head + his worried shrug): ~1 in 7, at
 *   least 15 s apart;
 * - otherwise Pip's plain shrug, ~1 in 6 (the previous behaviour).
 * Never the same gag on two losing spins in a row, never two gags on one
 * spin, nothing during turbo autoplay (spins chained back to back).
 */
import { stateBet } from 'state-shared';

export type LossGag = 'boo' | 'dizzy' | 'shrug' | 'none';

let lastBoo = -Infinity;
let lastDizzy = -Infinity;
let lastGag: LossGag = 'none';

export const pickLossGag = (rand: () => number = Math.random): LossGag => {
	const now = performance.now() / 1000;
	const turboAuto = stateBet.isTurbo && stateBet.autoSpinsCounter > 0;
	let gag: LossGag = 'none';
	if (!turboAuto) {
		if (lastGag !== 'boo' && now - lastBoo >= 20 && rand() < 1 / 6) gag = 'boo';
		else if (lastGag !== 'dizzy' && now - lastDizzy >= 15 && rand() < 1 / 7) gag = 'dizzy';
		else if (lastGag !== 'shrug' && rand() < 1 / 6) gag = 'shrug';
	}
	if (gag === 'boo') lastBoo = now;
	if (gag === 'dizzy') lastDizzy = now;
	lastGag = gag;
	return gag;
};
