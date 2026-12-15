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
	// ---------------------------------------------------------------- rework pass 8 (2026-12-15)
	/** spin variant: "go!" a sharp nod at the board and a tail whip, no travel (also the QUICK-speed press) */
	spinNod: {
		dur: 0.55,
		fadeIn: 0.03,
		fadeOut: 0.12,
		ch: {
			rot: [[0, 0], [0.12, 9, 'outCubic'], [0.24, -13, 'inCubic'], [0.36, 3], [0.55, 0]],
			y: [[0, 0], [0.12, -14, 'outCubic'], [0.24, 12, 'inCubic'], [0.55, 0]],
			sx: [[0, 1], [0.12, 0.93], [0.24, 1.08, 'inCubic'], [0.4, 0.98], [0.55, 1]],
			sy: [[0, 1], [0.12, 1.06], [0.24, 0.93, 'inCubic'], [0.4, 1.02], [0.55, 1]],
			tail: [[0.1, 0], [0.2, 34], [0.3, -30], [0.42, 12], [0.55, 0]],
			jaw: [[0, 0], [0.12, 0.5], [0.24, -0.3, 'inCubic'], [0.55, 0]],
			eye: [[0, 0], [0.1, 1], [0.45, 1], [0.55, 0]],
		},
		ev: [[0.24, 'kick:-80:30'], [0.26, 'bubbles:4']],
	},
	/** spin variant: winds the reels up himself, a full body corkscrew that flings the lure at the board */
	spinWhip: {
		dur: 0.85,
		fadeIn: 0.04,
		fadeOut: 0.12,
		ch: {
			x: [[0, 0], [0.22, 50, 'outCubic'], [0.42, -90, 'inCubic'], [0.85, 0, 'outBack']],
			rot: [[0, 0], [0.22, 16, 'outCubic'], [0.5, -20, 'inCubic'], [0.68, 4], [0.85, 0]],
			bend: [[0, 0], [0.22, 1.0, 'outCubic'], [0.42, -1.0, 'inCubic'], [0.6, 0.35], [0.85, 0]],
			tail: [[0.18, 0], [0.3, 40], [0.42, -40], [0.56, 18], [0.85, 0]],
			sx: [[0, 1], [0.22, 0.9], [0.42, 1.12, 'inCubic'], [0.6, 0.97], [0.85, 1]],
			sy: [[0, 1], [0.22, 1.08], [0.42, 0.92, 'inCubic'], [0.6, 1.03], [0.85, 1]],
			pec: [[0, 0], [0.22, 24], [0.42, -26], [0.85, 0]],
			eye: [[0, 0], [0.2, 1], [0.75, 1], [0.85, 0]],
		},
		ev: [[0.42, 'kick:-260:-80'], [0.42, 'flare:1.2'], [0.44, 'spark:10'], [0.46, 'bubbles:6']],
	},
	/** no win: he stares at the empty board, shakes his head slowly, sighs a stream of bubbles */
	shrug: {
		dur: 1.4,
		fadeIn: 0.15,
		fadeOut: 0.3,
		ch: {
			rot: [[0, 0], [0.3, -6], [0.5, 5], [0.7, -5], [0.9, 3], [1.4, 0]],
			y: [[0, 0], [0.3, -10], [0.9, 22, 'inOutCubic'], [1.4, 0]],
			sx: [[0, 1], [0.25, 0.97], [0.45, 1.05], [0.9, 0.98], [1.4, 1]],
			sy: [[0, 1], [0.25, 1.04], [0.45, 0.95], [0.9, 1.01], [1.4, 1]],
			jaw: [[0, 0], [0.4, 0.35], [0.9, 0.15], [1.4, 0]],
			lid: [[0, 0], [0.35, 0.5], [1.1, 0.45], [1.4, 0]],
			pec: [[0, 0], [0.3, 22], [0.55, 22], [0.9, -6], [1.4, 0]],
			tail: [[0, 0], [0.5, -10], [1.0, 6], [1.4, 0]],
		},
		ev: [[0.42, 'bubbles:5'], [0.6, 'bubbles:3']],
	},
	/** no win variant: cheeks puffed in annoyance, blows a jet of bubbles at the board */
	huff: {
		dur: 1.2,
		fadeIn: 0.08,
		fadeOut: 0.25,
		ch: {
			sx: [[0, 1], [0.35, 1.1, 'outBack'], [0.55, 1.1], [0.7, 0.94, 'inCubic'], [1.2, 1]],
			sy: [[0, 1], [0.35, 1.12, 'outBack'], [0.55, 1.12], [0.7, 0.95, 'inCubic'], [1.2, 1]],
			jaw: [[0, 0], [0.3, -0.45], [0.55, -0.45], [0.62, 0.55, 'outCubic'], [0.95, 0.3], [1.2, 0]],
			x: [[0.55, 0], [0.7, 40, 'outCubic'], [1.2, 0]],
			rot: [[0, 0], [0.35, -4], [0.7, 6], [1.2, 0]],
			eye: [[0, 0], [0.2, 0.6], [0.9, 0.6], [1.2, 0]],
		},
		ev: [[0.02, 'expr:worry:900'], [0.62, 'bubbles:16'], [0.62, 'sfx:sfx_maw_gulp']],
	},
	/** second tumble: a quick greedy gulp of the falling pieces */
	gulp: {
		dur: 0.6,
		fadeIn: 0.03,
		fadeOut: 0.12,
		ch: {
			jaw: [[0, 0], [0.12, 0.8, 'outCubic'], [0.24, -0.3, 'inCubic'], [0.36, 0.1], [0.6, 0]],
			lunge: [[0, 0], [0.12, 30], [0.24, -10], [0.6, 0]],
			sy: [[0, 1], [0.24, 1.08], [0.4, 0.97], [0.6, 1]],
			sx: [[0, 1], [0.24, 0.95], [0.4, 1.02], [0.6, 1]],
			eye: [[0, 0], [0.1, 1], [0.5, 1], [0.6, 0]],
		},
		ev: [[0.24, 'chomp'], [0.25, 'bubbles:3']],
	},
	/** third tumble and beyond: can't believe it, greedy wriggle, fins rubbing */
	greedy: {
		dur: 1.0,
		fadeIn: 0.05,
		fadeOut: 0.15,
		ch: {
			x: tremble(0.1, 7, 10, 0.08),
			rot: [[0, 0], [0.15, 8], [0.85, 6], [1.0, 0]],
			sx: [[0, 1], [0.15, 1.08], [0.85, 1.06], [1.0, 1]],
			sy: [[0, 1], [0.15, 1.08], [0.85, 1.06], [1.0, 1]],
			pec: tremble(0.1, 7, 26, 0.08),
			tail: tremble(0.1, 7, 22, 0.08),
			jaw: [[0, 0], [0.15, 0.75], [0.85, 0.65], [1.0, 0]],
			eye: [[0, 1], [0.9, 1], [1.0, 0]],
		},
		ev: [[0.02, 'expr:laugh:1000'], [0.2, 'spark:8'], [0.5, 'bubbles:5']],
	},
	/** bet up: eyebrows up, an approving nod, chest out */
	betUp: {
		dur: 0.8,
		fadeIn: 0.05,
		fadeOut: 0.15,
		ch: {
			y: [[0, 0], [0.15, -24, 'outCubic'], [0.45, -6], [0.8, 0]],
			rot: [[0, 0], [0.15, 8], [0.3, -4], [0.45, 5], [0.8, 0]],
			sx: [[0, 1], [0.15, 1.07, 'outBack'], [0.6, 1.04], [0.8, 1]],
			sy: [[0, 1], [0.15, 1.09, 'outBack'], [0.6, 1.05], [0.8, 1]],
			jaw: [[0, 0], [0.15, 0.45], [0.6, 0.3], [0.8, 0]],
			eye: [[0, 0], [0.1, 1], [0.6, 1], [0.8, 0]],
		},
		ev: [[0.15, 'flare:0.8'], [0.16, 'kick:0:-120']],
	},
	/** bet down: shrinks a little and gives you a sideways look */
	betDown: {
		dur: 0.8,
		fadeIn: 0.05,
		fadeOut: 0.2,
		ch: {
			y: [[0, 0], [0.2, 16], [0.6, 12], [0.8, 0]],
			rot: [[0, 0], [0.2, -7], [0.6, -5], [0.8, 0]],
			sx: [[0, 1], [0.2, 0.95], [0.6, 0.96], [0.8, 1]],
			sy: [[0, 1], [0.2, 0.94], [0.6, 0.95], [0.8, 1]],
			lid: [[0, 0], [0.2, 0.4], [0.6, 0.4], [0.8, 0]],
			jaw: [[0, 0], [0.2, -0.2], [0.8, 0]],
		},
	},
	/** feature toggled (Lure Bait / speed): perks up, the lure blazes */
	perk: {
		dur: 0.9,
		fadeIn: 0.04,
		fadeOut: 0.15,
		ch: {
			rot: [[0, 0], [0.12, -6], [0.3, 14, 'outBack'], [0.7, 10], [0.9, 0]],
			y: [[0, 0], [0.12, 10], [0.3, -30, 'outCubic'], [0.9, 0]],
			sx: [[0, 1], [0.12, 1.06], [0.3, 0.95], [0.5, 1.02], [0.9, 1]],
			sy: [[0, 1], [0.12, 0.94], [0.3, 1.07], [0.5, 0.99], [0.9, 1]],
			jaw: [[0, 0], [0.3, 0.6], [0.7, 0.4], [0.9, 0]],
			eye: [[0, 0], [0.2, 1], [0.75, 1], [0.9, 0]],
		},
		ev: [[0.3, 'flare:1.8'], [0.3, 'kick:-40:-220'], [0.32, 'spark:14']],
	},
	/** speed up: blasted back by a current, holds on with his fins, grins */
	gust: {
		dur: 0.75,
		fadeIn: 0.03,
		fadeOut: 0.15,
		ch: {
			x: [[0, 0], [0.12, 70, 'outCubic'], [0.5, 40], [0.75, 0, 'inOutCubic']],
			rot: [[0, 0], [0.12, 12], [0.5, 8], [0.75, 0]],
			bend: [[0, 0], [0.12, -0.8, 'outCubic'], [0.5, -0.4], [0.75, 0]],
			pec: [[0, 0], [0.12, -30], [0.5, -24], [0.75, 0]],
			tail: [[0, 0], [0.15, -26], [0.3, 20], [0.45, -14], [0.75, 0]],
			jaw: [[0, 0], [0.15, 0.5], [0.6, 0.4], [0.75, 0]],
		},
		ev: [[0.1, 'bubbles:10'], [0.12, 'kick:220:0']],
	},
	/** woken from a doze: a full body jolt, eyes wide, looks around */
	startle: {
		dur: 0.9,
		fadeIn: 0.02,
		fadeOut: 0.2,
		ch: {
			y: [[0, 0], [0.1, -50, 'outCubic'], [0.4, 0, 'inOutQuad'], [0.9, 0]],
			sx: [[0, 1], [0.1, 0.9], [0.25, 1.06], [0.45, 0.98], [0.9, 1]],
			sy: [[0, 1], [0.1, 1.14], [0.25, 0.94], [0.45, 1.02], [0.9, 1]],
			rot: [[0, 0], [0.1, 10], [0.35, -6], [0.6, 4], [0.9, 0]],
			eye: [[0, 1], [0.8, 1], [0.9, 0]],
			fin: [[0, 2], [0.9, 0]],
			tail: tremble(0.05, 6, 24, 0.07),
		},
		ev: [[0.02, 'expr:worry:600'], [0.1, 'bubbles:8']],
	},
	/** FS entry transition: rears back, then lunges at the camera with the jaws as wide as they go */
	swallow: {
		dur: 1.1,
		fadeIn: 0.05,
		fadeOut: 0.1,
		ch: {
			x: [[0, 0], [0.35, 60, 'outCubic'], [0.75, -40, 'inCubic'], [1.1, -40]],
			rot: [[0, 0], [0.35, 14, 'outCubic'], [0.75, -4, 'inCubic'], [1.1, -4]],
			sx: [[0, 1], [0.35, 0.92], [0.75, 1.1, 'inCubic'], [1.1, 1.1]],
			sy: [[0, 1], [0.35, 1.08], [0.75, 0.96, 'inCubic'], [1.1, 0.96]],
			bend: [[0, 0], [0.35, 0.8, 'outCubic'], [0.75, -0.5, 'inCubic'], [1.1, -0.4]],
			jaw: [[0, 0], [0.35, 0.4], [0.7, 1.3, 'outCubic'], [1.1, 1.3]],
			eye: [[0, 0], [0.25, 1], [1.1, 1]],
			tail: [[0.3, 0], [0.45, 36], [0.6, -36], [0.75, 24], [1.1, 0]],
			fin: [[0, 0], [0.5, 2], [1.1, 2]],
		},
		ev: [[0.02, 'expr:celebrate:1200'], [0.7, 'bubbles:18'], [0.7, 'flare:2.5']],
	},
	/** FS exit: spits the player back out with a burp of bubbles, then a satisfied belly pat */
	spit: {
		dur: 1.3,
		fadeIn: 0.05,
		fadeOut: 0.25,
		ch: {
			sx: [[0, 1.12], [0.2, 1.16], [0.32, 0.9, 'inCubic'], [0.6, 1.05], [0.9, 1.0], [1.3, 1]],
			sy: [[0, 1.12], [0.2, 1.16], [0.32, 0.9, 'inCubic'], [0.6, 1.05], [0.9, 1.0], [1.3, 1]],
			jaw: [[0, -0.4], [0.2, -0.4], [0.3, 1.2, 'outCubic'], [0.6, 0.6], [1.0, 0.2], [1.3, 0]],
			x: [[0, 0], [0.3, 70, 'outCubic'], [1.3, 0]],
			rot: [[0, 0], [0.3, 14, 'outCubic'], [0.7, -4], [1.3, 0]],
			pec: [[0.6, 0], [0.75, 24], [0.9, -10], [1.05, 20], [1.3, 0]],
			lid: [[0.7, 0], [0.9, 0.5], [1.2, 0.5], [1.3, 0]],
		},
		ev: [[0.02, 'expr:laugh:1300'], [0.3, 'bubbles:24'], [0.3, 'sfx:sfx_maw_gulp'], [0.32, 'spark:16']],
	},
};
