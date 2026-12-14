/**
 * The full house's life during the wide shot (game/houseCam.svelte.ts).
 * The crowd is the calm house painting with the cheering edit faded in by
 * cells (tools/assets/build_house_wide.py -> game/house.json): a few cells at
 * a time while idle (someone waves, claps), more on each win, the whole house
 * on big wins, a Silver Reels full house or a retrigger. One ticker
 * (HouseWide.svelte) drives it, both house layers read it.
 */
import HOUSE from './house.json';

export type CellState = { level: number; target: number; until: number; phase: number; front: boolean; seen: boolean; from: number; want: number; cx: number };

export const cells: CellState[] = HOUSE.cells.map((c, i) => ({
	level: 0,
	target: 0,
	until: 0,
	phase: i * 1.37 + c.cx * 5,
	front: c.group === 'front',
	seen: true,
	from: 0,
	want: 0,
	cx: c.cx,
}));

export const crowd = { time: 0, lean: 0, leanUntil: 0, ovation: 0, nextIdle: 1.2, active: false };

// judge round 8 (the idle house barely moved): the cells on screen first
// (HouseWide marks them each frame), the rest after
const pick = (n: number) => {
	const idx = cells.map((_, i) => i).sort(() => Math.random() - 0.5);
	idx.sort((a, b) => Number(cells[b].seen) - Number(cells[a].seen));
	return idx.slice(0, Math.max(0, Math.min(cells.length, n)));
};

const raise = (ids: number[], level: number, seconds: number, stagger = 0.25) => {
	ids.forEach((i, n) => {
		const c = cells[i];
		c.target = Math.max(c.target, level);
		c.until = Math.max(c.until, crowd.time + seconds + n * (stagger / Math.max(1, ids.length)) * 4);
	});
};

export type CrowdReaction = 'small' | 'medium' | 'big' | 'ovation' | 'lean' | 'settle';

// round 3b (user: the public can be better): a win runs through the house as
// a wave, from the middle of the stalls out to the boxes (each cell rises a
// beat after its inner neighbour), instead of every cell at once
const ripple = (level: number, seconds: number, spread: number) => {
	const xs = cells.map((c) => c.cx);
	const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
	const half = Math.max(1e-6, (Math.max(...xs) - Math.min(...xs)) / 2);
	for (const c of cells) {
		const d = Math.abs(c.cx - mid) / half;
		c.want = Math.max(c.want, level);
		c.from = crowd.time + d * spread + Math.random() * 0.05;
		c.until = Math.max(c.until, c.from + seconds);
	}
};

export const crowdReact = (kind: CrowdReaction) => {
	if (!crowd.active) return;
	if (kind === 'lean') {
		crowd.lean = 1;
		crowd.leanUntil = crowd.time + 3.5;
	} else if (kind === 'small') raise(pick(3 + Math.floor(Math.random() * 3)), 0.9, 1.1);
	else if (kind === 'medium') ripple(1, 1.5, 0.45);
	else if (kind === 'big') {
		// held while the big-win card is up ('settle' lets go)
		ripple(1, 60, 0.3);
		crowd.ovation = 1;
	} else if (kind === 'ovation') {
		ripple(1, 2.6, 0.35);
		crowd.ovation = 1;
	} else if (kind === 'settle') {
		for (const c of cells) c.until = Math.min(c.until, crowd.time + 0.4 + Math.random() * 0.8);
	}
	if (kind !== 'lean') crowd.lean = 0;
};

/** advance the crowd; `active` false fades everyone back to calm */
export const crowdTick = (dt: number, active: boolean, still: boolean) => {
	crowd.time += dt;
	crowd.active = active;
	if (!active || still) {
		for (const c of cells) {
			c.target = 0;
			c.until = 0;
			c.want = 0;
			c.level = active && still ? 0 : Math.max(0, c.level - dt * 4);
		}
		crowd.lean = 0;
		crowd.ovation = 0;
		return;
	}
	// idle: the house is never still, groups wave and clap in turn
	// (judge round 8: it read as film grain)
	if (crowd.time >= crowd.nextIdle) {
		crowd.nextIdle = crowd.time + 0.35 + Math.random() * 0.5;
		if (cells.filter((c) => c.level > 0.1 && c.seen).length < 5) raise(pick(1 + Math.floor(Math.random() * 2)), 0.75 + Math.random() * 0.25, 1.1 + Math.random() * 1.1);
	}
	if (crowd.time > crowd.leanUntil) crowd.lean = 0;
	let any = false;
	for (const c of cells) {
		if (c.want > 0 && crowd.time >= c.from) {
			c.target = Math.max(c.target, c.want);
			c.want = 0;
		}
		if (crowd.time > c.until) c.target = 0;
		const rate = c.target > c.level ? 9 : 2.6;
		c.level += (c.target - c.level) * Math.min(1, dt * rate);
		if (c.level > 0.6) any = true;
	}
	if (!any) crowd.ovation = Math.max(0, crowd.ovation - dt * 2);
};

/** a cell's bounce (art px, negative = up) */
export const cellJump = (c: CellState) => {
	const amp = 8 + crowd.ovation * 8;
	return -Math.max(0, Math.sin(crowd.time * (7 + crowd.ovation * 3) + c.phase)) * amp * c.level;
};
