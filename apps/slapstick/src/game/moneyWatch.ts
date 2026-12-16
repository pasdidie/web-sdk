// round 9 (Q0): every money value on screen only climbs inside a round.
// Dev only: a plate whose displayed value goes down within the round logs a
// console.error. import.meta.env.DEV is false in the production build, so the
// bodies below are dropped there.
const last = new Map<string, number>();
let round = 0;

/** a new round starts (playBet): every plate may start again from zero */
export const moneyRoundStart = () => {
	if (!import.meta.env.DEV) return;
	round++;
	last.clear();
};

/** a plate that legitimately restarts inside the round (a new line plaque, a new card) */
export const moneyReset = (plate: string) => {
	if (!import.meta.env.DEV) return;
	last.delete(plate);
};

/** call with the value the plate is about to show (any unit, the same per plate) */
export const moneyWatch = (plate: string, value: number) => {
	if (!import.meta.env.DEV) return;
	if (!(value > 0)) return;
	const prev = last.get(plate);
	if (prev !== undefined && value < prev - 1e-6) {
		console.error(`[slapstick money] ${plate} went down in round ${round}: ${prev} -> ${value}`);
		const g = globalThis as any;
		g.__slMoneyDrops = [...(g.__slMoneyDrops ?? []), { plate, round, prev, value }];
	}
	last.set(plate, Math.max(prev ?? 0, value));
};
