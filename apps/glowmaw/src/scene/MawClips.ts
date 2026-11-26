/**
 * Maw's authored clips: keyframed acting on top of the cut-out rig (swim, springs and the lure rope keep running
 * underneath and add the secondary motion). One clip = one beat of acting with anticipation, action and settle.
 *
 * Channels, all in the fish frame (Maw faces left: forward is -x, positive rot lifts the nose), rig units
 * (the fish is 613 units tall):
 *   x, y     body offset              rot     body rotation, degrees
 *   sx, sy   squash / stretch (1 = rest)
 *   bend     C curve of the whole body (+1 = tail swept up, -1 = down)
 *   tail     extra tail fin swing, degrees      pec  extra pectoral stroke, degrees
 *   jaw      jaw opening, overrides the rig (0 rest, 1 wide, <0 clamped shut)
 *   reach    0..1 of the way from the mouth to the clip's target (bites at a cluster, the pointer)
 *   lunge    head pushed forward (px)          eye  wide eye 0..1     lid  eyelid 0..1     fin  fin flutter boost
 * Keys: [time s, value, easing of the segment that ends on this key (default inOutQuad)].
 * Events: chomp, bubbles:n, spark:n, flare:x, expr:name:ms, kick:x:y (lure rope), sfx:name.
 */
export type Ch = 'x' | 'y' | 'rot' | 'sx' | 'sy' | 'bend' | 'tail' | 'pec' | 'jaw' | 'reach' | 'lunge' | 'eye' | 'lid' | 'fin';
export type Key = [number, number, string?];
export type Clip = {
	dur: number;
	loop?: boolean;
	fadeIn?: number;
	fadeOut?: number;
	ch: Partial<Record<Ch, Key[]>>;
	ev?: [number, string][];
};

/** quick tremble keys: n shakes of +-a every dt seconds starting at t0 */
const tremble = (t0: number, n: number, a: number, dt: number, rest = 0): Key[] => {
	const k: Key[] = [[t0, rest]];
	for (let i = 0; i < n; i++) k.push([t0 + (i + 1) * dt, rest + (i % 2 ? -a : a) * (1 - i / (n + 1)), 'inOutQuad']);
	k.push([t0 + (n + 1) * dt, rest]);
	return k;
};

export const CLIPS: Record<string, Clip> = {
	/** spin pressed: coils back, then darts at the board as the reels go */
	spinPress: {
		dur: 0.8,
		fadeIn: 0.04,
		fadeOut: 0.12,
		ch: {
			x: [[0, 0], [0.2, 80, 'outCubic'], [0.36, -120, 'inCubic'], [0.8, 0, 'outBack']],
			rot: [[0, 0], [0.2, 11, 'outCubic'], [0.36, -10, 'inCubic'], [0.8, 0, 'outCubic']],
			sx: [[0, 1], [0.2, 0.88, 'outCubic'], [0.36, 1.14, 'inCubic'], [0.52, 0.96], [0.8, 1]],
			sy: [[0, 1], [0.2, 1.1, 'outCubic'], [0.36, 0.9, 'inCubic'], [0.52, 1.04], [0.8, 1]],
			bend: [[0, 0], [0.2, 0.9, 'outCubic'], [0.36, -0.7, 'inCubic'], [0.56, 0.3], [0.8, 0]],
			tail: [[0.2, 0], [0.3, 28], [0.42, -24], [0.56, 12], [0.8, 0]],
			jaw: [[0, 0], [0.2, -0.3], [0.32, 0.95, 'outCubic'], [0.52, 0.2], [0.8, 0]],
			eye: [[0, 0], [0.18, 1], [0.7, 1], [0.8, 0]],
			fin: [[0, 0], [0.3, 1.5], [0.8, 0]],
		},
		ev: [
			[0.32, 'bubbles:8'],
			[0.34, 'kick:-120:40'],
		],
	},
	/** reels spinning: leans in toward the board, tail beating hard, head nodding with the reels */
	spinWatch: {
		dur: 1.2,
		loop: true,
		fadeIn: 0.3,
		fadeOut: 0.3,
		ch: {
			x: [[0, -36], [0.6, -24], [1.2, -36]],
			y: [[0, 0], [0.3, -14], [0.6, 0], [0.9, -14], [1.2, 0]],
			rot: [[0, -5], [0.3, -2], [0.6, -5], [0.9, -2], [1.2, -5]],
			tail: [[0, 20], [0.3, -20], [0.6, 20], [0.9, -20], [1.2, 20]],
			bend: [[0, 0.15], [0.3, -0.15], [0.6, 0.15], [0.9, -0.15], [1.2, 0.15]],
			pec: [[0, 10], [0.3, -12], [0.6, 10], [0.9, -12], [1.2, 10]],
			eye: [[0, 0.6], [1.2, 0.6]],
			fin: [[0, 1.2], [1.2, 1.2]],
		},
	},
	/** scatter tease: pulls back trembling, fins clutched, mouth pinched */
	tease: {
		dur: 0.9,
		loop: true,
		fadeIn: 0.2,
		fadeOut: 0.25,
		ch: {
			x: [[0, 50], [0.9, 50]],
			rot: [[0, 7], [0.45, 5], [0.9, 7]],
			y: tremble(0, 11, 5, 0.075),
			sx: [[0, 0.95], [0.9, 0.95]],
			sy: [[0, 1.05], [0.9, 1.05]],
			bend: [[0, 0.45], [0.45, 0.35], [0.9, 0.45]],
			jaw: [[0, -0.25], [0.9, -0.25]],
			pec: [[0, -18], [0.9, -18]],
			eye: [[0, 1], [0.9, 1]],
		},
	},
	/** a win: winds up, lunges at the winning swarm, bites and shakes it like prey, swims back */
	bite: {
		dur: 1.15,
		fadeIn: 0.05,
		fadeOut: 0.15,
		ch: {
			reach: [[0, 0], [0.2, -0.12, 'outCubic'], [0.42, 0.62, 'inCubic'], [0.76, 0.5], [1.15, 0, 'inOutCubic']],
			jaw: [[0, 0], [0.2, 0.45], [0.38, 1.25, 'outCubic'], [0.46, -0.45, 'inCubic'], [0.78, -0.3], [0.94, 0.25], [1.15, 0]],
			rot: [[0.46, 0], [0.53, 10], [0.6, -10], [0.67, 8], [0.74, -6], [0.82, 0]],
			sx: [[0, 1], [0.2, 0.9], [0.42, 1.14, 'inCubic'], [0.52, 0.96], [0.72, 1]],
			sy: [[0, 1], [0.2, 1.08], [0.42, 0.9, 'inCubic'], [0.52, 1.04], [0.72, 1]],
			bend: [[0, 0], [0.2, 0.7], [0.42, -0.55, 'inCubic'], [0.72, 0]],
			tail: [[0.2, 0], [0.32, 32], [0.44, -28], [0.6, 14], [0.84, 0]],
			eye: [[0, 0], [0.15, 1], [0.9, 1], [1.15, 0]],
			fin: [[0, 0], [0.4, 1.6], [1.15, 0]],
		},
		ev: [
			[0.45, 'chomp'],
			[0.45, 'sfx:sfx_maw_chomp'],
			[0.46, 'spark:16'],
			[0.5, 'bubbles:6'],
			[0.55, 'kick:160:-60'],
		],
	},
	/** the win is his: a happy hop and wriggle, belly bounce */
	happy: {
		dur: 1.3,
		fadeIn: 0.05,
		fadeOut: 0.2,
		ch: {
			y: [[0, 0], [0.16, 24, 'outQuad'], [0.42, -90, 'outCubic'], [0.7, 6, 'inQuad'], [0.86, -24, 'outQuad'], [1.05, 0, 'inQuad'], [1.3, 0]],
			rot: [[0, 0], [0.16, -6], [0.42, 14, 'outCubic'], [0.6, -8], [0.78, 7], [0.96, -4], [1.2, 0]],
			sx: [[0, 1], [0.16, 1.1], [0.42, 0.9], [0.7, 1.12], [0.86, 0.96], [1.05, 1.04], [1.3, 1]],
			sy: [[0, 1], [0.16, 0.9], [0.42, 1.12], [0.7, 0.9], [0.86, 1.05], [1.05, 0.97], [1.3, 1]],
			bend: [[0, 0], [0.42, -0.6], [0.6, 0.5], [0.78, -0.35], [0.96, 0.2], [1.2, 0]],
			tail: [[0.3, 0], [0.42, 26], [0.6, -26], [0.78, 18], [0.96, -10], [1.2, 0]],
			jaw: [[0, 0], [0.4, 0.7], [0.9, 0.55], [1.3, 0]],
			pec: [[0, 0], [0.42, 25], [0.6, -20], [0.78, 18], [1.0, 0]],
		},
		ev: [
			[0.02, 'expr:laugh:1300'],
			[0.42, 'bubbles:6'],
			[0.42, 'flare:1'],
		],
	},
	/** big win / frenzy: a full barrel roll, then a proud puff */
	dance: {
		dur: 2.3,
		fadeIn: 0.05,
		fadeOut: 0.2,
		ch: {
			y: [[0, 0], [0.2, 30, 'outQuad'], [0.8, -130, 'outCubic'], [1.3, -20, 'inOutQuad'], [1.6, -50], [2.0, 0, 'inOutQuad']],
			rot: [[0, 0], [0.2, -10], [1.15, 370, 'inOutCubic'], [1.4, 355], [1.6, 360], [2.3, 360]],
			sx: [[0, 1], [0.2, 1.12], [0.55, 0.86], [1.15, 1.08], [1.4, 0.94], [1.7, 1.14], [2.0, 1.1], [2.3, 1]],
			sy: [[0, 1], [0.2, 0.88], [0.55, 1.12], [1.15, 0.92], [1.4, 1.05], [1.7, 1.14], [2.0, 1.1], [2.3, 1]],
			bend: [[0, 0], [0.2, 0.6], [0.6, -0.8], [1.15, 0.5], [1.4, 0], [2.3, 0]],
			tail: [[0.2, 0], [0.4, 34], [0.6, -34], [0.8, 30], [1.0, -26], [1.2, 18], [1.5, 0]],
			jaw: [[0, 0], [0.5, 0.9], [1.3, 0.9], [1.7, 1.15], [2.0, 0.8], [2.3, 0]],
			eye: [[0, 1], [2.1, 1], [2.3, 0]],
			fin: [[0, 1.8], [2.3, 0]],
		},
		ev: [
			[0.02, 'expr:celebrate:2300'],
			[0.5, 'bubbles:8'],
			[0.8, 'spark:20'],
			[1.15, 'bubbles:10'],
			[1.7, 'flare:2'],
			[1.7, 'spark:24'],
		],
	},
	/** the tease failed: deflates and sinks, nose down, sulks */
	sulk: {
		dur: 1.6,
		fadeIn: 0.15,
		fadeOut: 0.4,
		ch: {
			y: [[0, 0], [0.5, 60, 'outCubic'], [1.3, 50], [1.6, 0, 'inOutQuad']],
			rot: [[0, 0], [0.5, -12, 'outCubic'], [1.3, -9], [1.6, 0]],
			sx: [[0, 1], [0.12, 1.06], [0.5, 0.97], [1.6, 1]],
			sy: [[0, 1], [0.12, 1.06], [0.5, 0.94], [1.6, 1]],
			bend: [[0, 0], [0.5, -0.45], [1.3, -0.35], [1.6, 0]],
			jaw: [[0, 0], [0.5, 0.28], [1.3, 0.25], [1.6, 0]],
			lid: [[0, 0], [0.5, 0.45], [1.3, 0.45], [1.6, 0]],
			pec: [[0, 0], [0.5, 14], [1.6, 0]],
		},
		ev: [
			[0.05, 'expr:worry:1300'],
			[0.12, 'bubbles:3'],
		],
	},
	/** idle: a long full body stretch with a yawn */
	stretch: {
		dur: 2.4,
		fadeIn: 0.2,
		fadeOut: 0.3,
		ch: {
			bend: [[0, 0], [0.7, 1, 'inOutCubic'], [1.4, -1, 'inOutCubic'], [2.0, 0.2], [2.4, 0]],
			rot: [[0, 0], [0.7, 10], [1.4, -6], [2.4, 0]],
			sx: [[0, 1], [0.7, 1.08], [1.4, 1.08], [1.8, 0.97], [2.4, 1]],
			sy: [[0, 1], [0.7, 0.95], [1.4, 0.95], [1.8, 1.03], [2.4, 1]],
			jaw: [[0, 0], [0.6, 1.15, 'inOutCubic'], [1.2, 1.15], [1.6, -0.2, 'outQuad'], [2.0, 0]],
			lid: [[0, 0], [0.6, 0.6], [1.3, 0.6], [1.7, 0]],
			tail: [[0, 0], [0.7, 30], [1.4, -30], [2.4, 0]],
			pec: [[0, 0], [0.7, 26], [1.4, -16], [2.4, 0]],
		},
		ev: [[1.6, 'bubbles:4']],
	},
	/** idle or poke: puffs up proudly like a balloon, holds, deflates with a burst of bubbles */
	puff: {
		dur: 1.6,
		fadeIn: 0.05,
		fadeOut: 0.2,
		ch: {
			sx: [[0, 1], [0.35, 1.2, 'outBack'], [0.9, 1.18], [1.05, 0.9, 'inCubic'], [1.3, 1.04], [1.6, 1]],
			sy: [[0, 1], [0.35, 1.22, 'outBack'], [0.9, 1.2], [1.05, 0.9, 'inCubic'], [1.3, 1.04], [1.6, 1]],
			rot: [[0, 0], [0.35, 8], [0.9, 6], [1.05, -4], [1.6, 0]],
			jaw: [[0, 0], [0.3, -0.4], [0.9, -0.4], [1.0, 0.9], [1.3, 0.2], [1.6, 0]],
			x: [[0.9, 0], [1.05, 50, 'outCubic'], [1.6, 0]],
			eye: [[0, 0], [0.2, 1], [0.95, 1], [1.4, 0]],
			pec: [[0, 0], [0.35, -20], [0.9, -20], [1.1, 20], [1.6, 0]],
		},
		ev: [
			[0.02, 'expr:celebrate:900'],
			[1.0, 'bubbles:14'],
			[1.0, 'sfx:sfx_maw_gulp'],
		],
	},
	/** poke: playful barrel roll on the spot */
	roll: {
		dur: 1.3,
		fadeIn: 0.04,
		fadeOut: 0.15,
		ch: {
			rot: [[0, 0], [0.15, 12], [0.85, -372, 'inOutCubic'], [1.05, -356], [1.3, -360]],
			y: [[0, 0], [0.15, 20], [0.5, -70, 'outCubic'], [0.9, 0, 'inQuad'], [1.3, 0]],
			sx: [[0, 1], [0.15, 1.1], [0.5, 0.9], [0.9, 1.08], [1.3, 1]],
			sy: [[0, 1], [0.15, 0.9], [0.5, 1.1], [0.9, 0.94], [1.3, 1]],
			tail: [[0, 0], [0.3, 30], [0.5, -30], [0.7, 24], [0.9, -12], [1.2, 0]],
			jaw: [[0, 0], [0.3, 0.6], [0.9, 0.6], [1.3, 0]],
		},
		ev: [
			[0.02, 'expr:laugh:1200'],
			[0.5, 'bubbles:6'],
		],
	},
	/** idle: tilts the nose up at his own lure, flicks it with a head toss and watches it swing */
	lureCheck: {
		dur: 2.0,
		fadeIn: 0.2,
		fadeOut: 0.3,
		ch: {
			rot: [[0, 0], [0.5, 16, 'inOutCubic'], [0.85, 14], [0.95, 22, 'outQuad'], [1.1, 10], [1.6, 12], [2.0, 0]],
			y: [[0, 0], [0.5, 16], [1.6, 16], [2.0, 0]],
			jaw: [[0, 0], [0.5, 0.3], [1.6, 0.35], [2.0, 0]],
			bend: [[0, 0], [0.5, -0.3], [1.6, -0.3], [2.0, 0]],
			eye: [[0, 0], [0.45, 1], [1.7, 1], [2.0, 0]],
		},
		ev: [
			[0.95, 'kick:-60:-200'],
			[0.95, 'flare:1.4'],
			[1.0, 'spark:10'],
		],
	},
};
