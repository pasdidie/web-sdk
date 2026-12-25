/**
 * Torvik's animation brain: pose channels, authored clips, springs.
 *
 * A pose is a set of channels (degrees and rig px, texture space of torvikRig.json).
 * Every frame: idle layer (breath, sway, blink, pointer follow) + the playing clip
 * (keyframed offsets, eased) = target; each channel chases its target through a
 * spring. Arms use soft, underdamped springs (follow-through and overshoot after a
 * strike), the body stiffer ones, the faces a plain eased cross-fade (~160 ms).
 * Angles: positive = clockwise on screen. Arms: see the clips header.
 */

export type Channel =
	| 'lean'
	| 'breath'
	| 'headRot'
	| 'nod'
	| 'jump'
	| 'squash'
	| 'lUp'
	| 'lFore'
	| 'lHand'
	| 'rUp'
	| 'rFore'
	| 'rHand';
export type Face = 'eyes_closed' | 'laugh' | 'roar' | 'worry';
export const CHANNELS: Channel[] = ['lean', 'breath', 'headRot', 'nod', 'jump', 'squash', 'lUp', 'lFore', 'lHand', 'rUp', 'rFore', 'rHand'];
export const FACES: Face[] = ['eyes_closed', 'laugh', 'roar', 'worry'];

type Key = [t: number, v: number, ease?: 'in' | 'out' | 'io' | 'back' | 'lin'];
export type Clip = {
	dur: number;
	/** hold the last key until released (big win celebration) */
	hold?: boolean;
	tracks: Partial<Record<Channel | Face, Key[]>>;
	/** events fired once at t (seconds) */
	cues?: [t: number, name: string][];
	/** arm drawings (stepped) */
	draws?: { l?: [number, string][]; r?: [number, string][] };
};

const ease = (k: Key[2], u: number) => {
	switch (k) {
		case 'in':
			return u * u * u;
		case 'out':
			return 1 - (1 - u) ** 3;
		case 'back': {
			const c = 1.9;
			return 1 + (c + 1) * (u - 1) ** 3 + c * (u - 1) ** 2;
		}
		case 'lin':
			return u;
		default:
			return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
	}
};

const sample = (keys: Key[], t: number) => {
	if (t <= keys[0][0]) return keys[0][1];
	for (let i = 1; i < keys.length; i++) {
		const [t1, v1, e] = keys[i];
		if (t <= t1) {
			const [t0, v0] = keys[i - 1];
			return v0 + (v1 - v0) * ease(e, (t - t0) / Math.max(1e-6, t1 - t0));
		}
	}
	return keys[keys.length - 1][1];
};

// ---------------------------------------------------------------- clips
// Arms (2026-12-25 rework): lUp / rUp rotate the active arm DRAWING rigidly about
// its shoulder (degrees, + = clockwise on screen: the hanging left arm swings out
// to the left, the hanging right arm swings in). Big poses are separate painted
// drawings (`draws`, stepped keys): a swap happens at the fast point of a swing,
// where the outgoing drawing is rotated toward the incoming one, so the eye reads
// one continuous move. lFore / lHand / rFore / rHand are no longer used.
export type ArmDrawL = 'rest' | 'raise' | 'shoulder';
export type ArmDrawR = 'rest' | 'fist' | 'hip' | 'point';
type DrawKeys = { l?: [number, ArmDrawL][]; r?: [number, ArmDrawR][] };

export const CLIPS = {
	/** spin: swing the hammer up overhead, then slam it down beside him */
	strike: {
		dur: 0.95,
		draws: { l: [[0, 'rest'], [0.1, 'raise'], [0.27, 'rest']] },
		tracks: {
			lUp: [[0, 0], [0.1, 55, 'in'], [0.1001, -55], [0.2, 0, 'out'], [0.23, 3], [0.27, -50, 'in'], [0.2701, 50], [0.42, -4, 'out'], [0.95, 0, 'io']],
			rUp: [[0, 0], [0.18, -8, 'out'], [0.36, 4], [0.95, 0, 'io']],
			lean: [[0, 0], [0.18, -4, 'out'], [0.32, 6, 'in'], [0.95, 0, 'io']],
			nod: [[0, 0], [0.18, -12, 'out'], [0.34, 16, 'in'], [0.95, 0, 'io']],
			headRot: [[0, 0], [0.18, -5], [0.36, 3], [0.95, 0]],
			jump: [[0, 0], [0.16, -10, 'out'], [0.3, 0, 'in']],
			squash: [[0, 0], [0.31, 0], [0.38, 0.06, 'out'], [0.8, 0, 'io']],
			roar: [[0, 0], [0.2, 0], [0.3, 1, 'out'], [0.6, 1], [0.85, 0]],
		},
		cues: [[0.31, 'impact']],
	},
	/** small win: two satisfied nods, the free hand comes to the belt */
	nod: {
		dur: 1.0,
		draws: { r: [[0, 'rest'], [0.12, 'hip'], [0.8, 'rest']] },
		tracks: {
			nod: [[0, 0], [0.15, 14, 'out'], [0.33, 0, 'io'], [0.48, 10, 'out'], [0.9, 0, 'io']],
			laugh: [[0, 0], [0.12, 0.7], [0.75, 0.7], [0.95, 0]],
			rUp: [[0, 0], [0.12, -6], [0.1201, 4], [0.3, 0, 'out'], [0.8, -2], [0.8001, 4], [1.0, 0, 'io']],
		},
	},
	/** line win: points at the machine, "look at that" */
	point: {
		dur: 1.5,
		draws: { r: [[0, 'rest'], [0.14, 'point'], [1.2, 'rest']] },
		tracks: {
			rUp: [[0, 0], [0.14, -6, 'out'], [0.1401, 6], [0.38, 0, 'back'], [0.7, -3], [0.95, 2], [1.2, 0], [1.2001, -6], [1.5, 0, 'io']],
			headRot: [[0, 0], [0.25, -7, 'out'], [1.2, -7], [1.5, 0]],
			lean: [[0, 0], [0.25, -3], [1.2, -3], [1.5, 0]],
			laugh: [[0, 0], [0.3, 0.8], [1.1, 0.8], [1.4, 0]],
			nod: [[0, 0], [0.3, 6], [0.5, 0], [0.7, 6], [1.2, 0]],
		},
	},
	/** medium win: belly laugh, hand on the belt, bouncing */
	laugh: {
		dur: 1.6,
		draws: { r: [[0, 'rest'], [0.14, 'hip'], [1.35, 'rest']] },
		tracks: {
			laugh: [[0, 0], [0.12, 1], [1.35, 1], [1.6, 0]],
			jump: [[0, 0], [0.16, -16, 'out'], [0.32, 0, 'in'], [0.48, -12, 'out'], [0.64, 0, 'in'], [0.8, -8, 'out'], [0.96, 0, 'in']],
			lean: [[0, 0], [0.2, -5], [1.3, -4], [1.6, 0]],
			nod: [[0, 0], [0.2, -12], [1.3, -8], [1.6, 0]],
			rUp: [[0, 0], [0.14, -6], [0.1401, 4], [0.35, 0, 'out'], [1.35, 0], [1.3501, 4], [1.6, 0, 'io']],
			lUp: [[0, 0], [0.25, 10, 'out'], [1.3, 8], [1.6, 0, 'io']],
		},
	},
	/** big win: hammer and fist overhead, roaring, bouncing (held until released) */
	celebrate: {
		dur: 0.9,
		hold: true,
		draws: { l: [[0, 'rest'], [0.09, 'raise']], r: [[0, 'rest'], [0.11, 'fist']] },
		tracks: {
			roar: [[0, 0], [0.15, 1]],
			lUp: [[0, 0], [0.09, 55, 'in'], [0.0901, -55], [0.32, 0, 'back']],
			rUp: [[0, 0], [0.11, -50, 'in'], [0.1101, 50], [0.34, 0, 'back']],
			lean: [[0, 0], [0.3, -3]],
			nod: [[0, 0], [0.3, -14]],
			jump: [[0, 0], [0.2, -30, 'out'], [0.45, 0, 'in'], [0.6, 4], [0.9, 0]],
			squash: [[0, 0], [0.45, 0], [0.52, 0.06], [0.9, 0]],
		},
	},
	/** scatter anticipation: leans back, a tense hand on the belt, worried */
	worry: {
		dur: 0.5,
		hold: true,
		draws: { r: [[0, 'rest'], [0.14, 'hip']] },
		tracks: {
			worry: [[0, 0], [0.18, 1]],
			lean: [[0, 0], [0.4, -5, 'out']],
			nod: [[0, 0], [0.4, -6]],
			rUp: [[0, 0], [0.14, -6], [0.1401, 4], [0.4, 0, 'out']],
			lUp: [[0, 0], [0.4, -4]],
		},
	},
	/** poke 1: startled jump, arms flung out */
	startle: {
		dur: 1.2,
		tracks: {
			worry: [[0, 0], [0.06, 1], [0.8, 1], [1.1, 0]],
			jump: [[0, 0], [0.14, -46, 'out'], [0.34, 0, 'in'], [0.44, -6], [0.6, 0]],
			squash: [[0, 0], [0.33, 0], [0.38, 0.08], [0.7, 0]],
			lUp: [[0, 0], [0.14, 18, 'out'], [0.7, 4], [1.2, 0, 'io']],
			rUp: [[0, 0], [0.14, -18, 'out'], [0.7, -4], [1.2, 0, 'io']],
			lean: [[0, 0], [0.14, -7], [1.2, 0]],
		},
		cues: [[0.02, 'huh']],
	},
	/** poke 2: points at the player, laughing */
	pointPoke: {
		dur: 1.6,
		draws: { r: [[0, 'rest'], [0.14, 'point'], [1.3, 'rest']] },
		tracks: {
			rUp: [[0, 0], [0.14, -6, 'out'], [0.1401, 6], [0.4, -6, 'back'], [0.6, 0], [0.8, -6], [1.0, 0], [1.3, 0], [1.3001, -6], [1.6, 0, 'io']],
			laugh: [[0, 0], [0.3, 1], [1.3, 1], [1.6, 0]],
			jump: [[0, 0], [0.5, -10, 'out'], [0.65, 0, 'in'], [0.8, -8, 'out'], [0.95, 0, 'in']],
			headRot: [[0, 0], [0.3, 5], [1.3, 5], [1.6, 0]],
		},
		cues: [[0.4, 'laugh']],
	},
	/** poke 3: fist pumps */
	flex: {
		dur: 1.7,
		draws: { r: [[0, 'rest'], [0.12, 'fist'], [1.4, 'rest']] },
		tracks: {
			rUp: [[0, 0], [0.12, -50, 'in'], [0.1201, 50], [0.32, 0, 'back'], [0.5, -7, 'out'], [0.62, 2, 'in'], [0.8, -7, 'out'], [0.92, 2, 'in'], [1.1, -7, 'out'], [1.22, 0, 'in'], [1.4, 0], [1.4001, -50], [1.7, 0, 'io']],
			headRot: [[0, 0], [0.3, 6], [1.35, 6], [1.7, 0]],
			lean: [[0, 0], [0.3, 3], [1.35, 3], [1.7, 0]],
			roar: [[0, 0], [0.25, 1], [1.35, 1], [1.7, 0]],
			jump: [[0, 0], [0.5, -6], [0.62, 0], [0.8, -6], [0.92, 0], [1.1, -6], [1.22, 0]],
		},
		cues: [[0.25, 'grunt']],
	},
	/** idle bit: hand on the hip, looks around the forge */
	inspect: {
		dur: 2.6,
		draws: { r: [[0, 'rest'], [0.2, 'hip'], [2.2, 'rest']] },
		tracks: {
			rUp: [[0, 0], [0.2, -6], [0.2001, 4], [0.5, 0, 'out'], [2.2, 0], [2.2001, 4], [2.6, 0, 'io']],
			headRot: [[0, 0], [0.5, -8, 'io'], [1.3, 7, 'io'], [2.1, -3, 'io'], [2.6, 0]],
			nod: [[0, 0], [0.5, 4], [2.1, 4], [2.6, 0]],
		},
	},
	/** idle bit: rests the hammer on his shoulder, taps it */
	shoulder: {
		dur: 3.2,
		draws: { l: [[0, 'rest'], [0.22, 'shoulder'], [2.7, 'rest']] },
		tracks: {
			lUp: [[0, 0], [0.22, 70, 'in'], [0.2201, -70], [0.6, 0, 'out'], [1.0, -3, 'io'], [1.2, 0, 'io'], [1.5, -3, 'io'], [1.7, 0, 'io'], [2.7, 0], [2.7001, 70], [3.2, 0, 'io']],
			headRot: [[0, 0], [0.6, -5], [2.6, -5], [3.2, 0]],
			lean: [[0, 0], [0.6, 2], [2.6, 2], [3.2, 0]],
			laugh: [[0, 0], [0.7, 0], [0.9, 0.35], [2.4, 0.35], [2.7, 0]],
		},
	},
	/** idle bit: rolls the shoulders, cracks the neck */
	stretch: {
		dur: 2.0,
		tracks: {
			lUp: [[0, 0], [0.4, 10, 'io'], [0.8, -4, 'io'], [1.4, 0]],
			rUp: [[0, 0], [0.55, -10, 'io'], [0.95, 4, 'io'], [1.5, 0]],
			headRot: [[0, 0], [0.9, 0], [1.1, 9, 'out'], [1.35, -8, 'io'], [1.75, 0, 'io']],
			lean: [[0, 0], [0.5, -3], [1.2, 2], [2.0, 0]],
			eyes_closed: [[0, 0], [1.05, 0], [1.1, 1], [1.5, 1], [1.6, 0]],
		},
	},
	/** bet up: pleased nod; bet down: a doubtful tilt */
	betUp: { dur: 0.6, tracks: { nod: [[0, 0], [0.15, 9, 'out'], [0.6, 0, 'io']], laugh: [[0, 0], [0.1, 0.6], [0.45, 0.6], [0.6, 0]] } },
	betDown: { dur: 0.7, tracks: { headRot: [[0, 0], [0.18, 6, 'out'], [0.7, 0, 'io']], worry: [[0, 0], [0.1, 0.6], [0.5, 0.6], [0.7, 0]] } },
} satisfies Record<string, Clip>;
export type ClipName = keyof typeof CLIPS;
export const POKES: ClipName[] = ['startle', 'pointPoke', 'flex'];
export const IDLE_BITS: ClipName[] = ['inspect', 'shoulder', 'stretch'];

/** rest drawing angle that best overlaps each pose (tools: swap overlap search) */
const REST_FROM: Record<'l' | 'r', Record<string, number>> = {
	l: { raise: 55, shoulder: 70 },
	r: { fist: -50, hip: -6, point: -6 },
};

// ---------------------------------------------------------------- springs
type Spring = { x: number; v: number; k: number; z: number };
const SPRING: Partial<Record<Channel, [k: number, zeta: number]>> = {
	// stiff enough to follow a drawing swap (the jump in the keys) within ~50 ms,
	// soft enough to overshoot after a strike
	lUp: [520, 0.42],
	rUp: [480, 0.45],
	jump: [520, 0.6],
	squash: [600, 0.4],
};

export class TorvikBrain {
	ch = Object.fromEntries(CHANNELS.map((c) => [c, { x: 0, v: 0, k: SPRING[c]?.[0] ?? 380, z: SPRING[c]?.[1] ?? 0.75 }])) as Record<Channel, Spring>;
	face = Object.fromEntries(FACES.map((f) => [f, 0])) as Record<Face, number>;
	azure = 0;
	azureGoal = 0;
	clip: { name: ClipName; t: number; released: boolean; fired: Set<number> } | null = null;
	/** previous clip (blended out over BLEND s so a clip cut short never pops) */
	private out: { name: ClipName; t: number; w: number } | null = null;
	private t = 0;
	private prevGoal = { l: 0, r: 0 };
	private nextBlink = 2;
	private blinkT = -1;
	private idleFor = 0;
	private nextBit = 12;
	pointer = { x: 0, y: 0, on: false };
	/** active arm drawings */
	draw: { l: ArmDrawL; r: ArmDrawR } = { l: 'rest', r: 'rest' };
	asleep = false;
	onCue: (name: string) => void = () => {};

	play(name: ClipName, force = false) {
		const busy = this.clip && !this.clip.released && CLIPS[this.clip.name].hold;
		if (busy && !force) return;
		if (this.clip) this.out = { name: this.clip.name, t: this.clip.t, w: 1 };
		this.clip = { name, t: 0, released: false, fired: new Set() };
		this.wake();
	}

	release(name?: ClipName) {
		if (this.clip && (!name || this.clip.name === name)) this.clip.released = true;
	}

	wake() {
		this.idleFor = 0;
		this.asleep = false;
	}

	private clipValue(name: ClipName, t: number, c: Channel | Face) {
		const k = (CLIPS[name] as Clip).tracks[c];
		return k ? sample(k, t) : 0;
	}

	update(dt: number) {
		dt = Math.min(dt, 1 / 20);
		this.t += dt;
		this.idleFor += dt;
		const t = this.t;
		const goal = {} as Record<Channel | Face, number>;
		const prevDraw = this.draw;
		for (const c of CHANNELS) goal[c] = 0;
		for (const f of FACES) goal[f] = 0;

		// --- clip layer
		let clipW = 0;
		if (this.clip) {
			const def = CLIPS[this.clip.name] as Clip;
			this.clip.t += dt;
			const ct = this.clip.t;
			for (const [i, [at, cue]] of (def.cues ?? []).entries()) {
				if (ct >= at && !this.clip.fired.has(i)) {
					this.clip.fired.add(i);
					this.onCue(cue);
				}
			}
			// a held clip, once released, fades its last pose out over 0.35 s
			let w = 1;
			if (def.hold) {
				if (this.clip.released) {
					const rt = (this.clip as { rt?: number }).rt ?? ((this.clip as { rt?: number }).rt = 0);
					(this.clip as { rt?: number }).rt = rt + dt;
					w = Math.max(0, 1 - (rt + dt) / 0.35);
				}
			} else if (ct >= def.dur) w = 0;
			const st = def.hold ? Math.min(ct, def.dur) : ct;
			clipW = w;
			for (const c of [...CHANNELS, ...FACES]) goal[c] += this.clipValue(this.clip.name, st, c) * w;
			// held big-win: keep bouncing
			if (def.hold && this.clip.name === 'celebrate' && ct > def.dur) {
				const b = Math.abs(Math.sin((ct - def.dur) * 5.2));
				goal.jump += -22 * b * w;
				goal.lUp += 6 * Math.sin((ct - def.dur) * 5.2) * w;
				goal.rUp += -6 * Math.sin((ct - def.dur) * 5.2 + 0.6) * w;
			}
			// arm drawings: the clip's stepped keys while it holds the body
			const dk = def.draws;
			const step = <T extends string>(keys: [number, string][] | undefined): T => {
				if (!keys || w < 0.5) return 'rest' as T;
				let cur = keys[0][1];
				for (const [at, n] of keys) if (st >= at) cur = n;
				return cur as T;
			};
			this.draw = { l: step<ArmDrawL>(dk?.l), r: step<ArmDrawR>(dk?.r) };
			if (w <= 0) this.clip = null;
		} else this.draw = { l: 'rest', r: 'rest' };
		if (this.out) {
			this.out.w -= dt / 0.18;
			this.out.t += dt;
			const def = CLIPS[this.out.name] as Clip;
			const st = def.hold ? Math.min(this.out.t, def.dur) : Math.min(this.out.t, def.dur);
			if (this.out.w <= 0) this.out = null;
			else for (const c of [...CHANNELS, ...FACES]) goal[c] += this.clipValue(this.out.name, st, c) * this.out.w * (1 - clipW * 0.0);
		}

		// --- idle layer (always on, damped while a clip drives the body)
		const calm = 1 - clipW * 0.6;
		const sleepy = this.asleep ? 1 : 0;
		goal.breath += (0.014 + 0.012 * sleepy) * Math.sin(t * (this.asleep ? 1.3 : 2.1));
		goal.lean += calm * (1.6 * Math.sin(t * 0.7) + 0.6 * Math.sin(t * 1.9));
		goal.headRot += calm * (2.2 * Math.sin(t * 0.55 + 1) + 0.8 * Math.sin(t * 1.6));
		goal.lUp += calm * 2.5 * Math.sin(t * 0.9 + 0.4);
		goal.rUp += calm * -2 * Math.sin(t * 0.8 + 2);
		// pointer follow: lean and look toward the pointer
		if (this.pointer.on && !this.asleep) {
			goal.headRot += calm * Math.max(-7, Math.min(7, this.pointer.x * 7));
			goal.lean += calm * Math.max(-2.5, Math.min(2.5, this.pointer.x * 2.5));
			goal.nod += calm * Math.max(-6, Math.min(6, this.pointer.y * 6));
		}
		// sleep after 30 s with nothing happening
		if (this.idleFor > 30) this.asleep = true;
		if (this.asleep) {
			goal.eyes_closed = 1;
			goal.nod += 22;
			goal.headRot += 9;
			goal.lean += -2;
			goal.lUp += -2;
		}
		// blink
		if (!this.asleep && t > this.nextBlink) {
			this.blinkT = 0;
			this.nextBlink = t + 2.4 + Math.random() * 3.8;
		}
		if (this.blinkT >= 0) {
			this.blinkT += dt;
			goal.eyes_closed = Math.max(goal.eyes_closed, this.blinkT < 0.07 ? 1 : 0);
			if (this.blinkT > 0.12) this.blinkT = -1;
		}
		// idle bits every 10 to 17 s
		if (!this.clip && !this.asleep && this.idleFor > this.nextBit) {
			this.nextBit = this.idleFor + 10 + Math.random() * 7;
			const bit = IDLE_BITS[Math.floor(Math.random() * IDLE_BITS.length)];
			this.clip = { name: bit, t: 0, released: false, fired: new Set() };
		}
		goal.headRot += -this.ch.lean.v * 0.25;

		// a drawing swap comes with a jump in the arm angle keys (the incoming drawing
		// starts rotated back toward the outgoing one): move the spring with it, so the
		// new drawing appears where the old one was and only then settles
		// a swap without a key jump (a held clip released, a clip cut short) returns to
		// rest: the rest drawing starts swung toward the pose it leaves
		const kick = (d: number, from: string, side: 'l' | 'r') => (Math.abs(d) > 1 ? d : (REST_FROM[side][from] ?? 0));
		if (this.draw.l !== prevDraw.l) this.ch.lUp.x += kick(goal.lUp - this.prevGoal.l, prevDraw.l, 'l');
		if (this.draw.r !== prevDraw.r) this.ch.rUp.x += kick(goal.rUp - this.prevGoal.r, prevDraw.r, 'r');
		this.prevGoal = { l: goal.lUp, r: goal.rUp };
		for (const c of CHANNELS) {
			const s = this.ch[c];
			const w = Math.sqrt(s.k);
			const a = s.k * (goal[c] - s.x) - 2 * s.z * w * s.v;
			s.v += a * dt;
			s.x += s.v * dt;
		}
		// faces: eased cross-fade, ~160 ms; blinks faster
		for (const f of FACES) {
			const rate = f === 'eyes_closed' ? 40 : 14;
			this.face[f] += (goal[f] - this.face[f]) * Math.min(1, dt * rate);
		}
		this.azure += (this.azureGoal - this.azure) * Math.min(1, dt * 3);
	}
}

// ---------------------------------------------------------------- bone maths
/** affine [a, b, c, d, tx, ty]: x' = a x + c y + tx, y' = b x + d y + ty */
export type M = [number, number, number, number, number, number];
export const I: M = [1, 0, 0, 1, 0, 0];
export const mul = (A: M, B: M): M => [
	A[0] * B[0] + A[2] * B[1],
	A[1] * B[0] + A[3] * B[1],
	A[0] * B[2] + A[2] * B[3],
	A[1] * B[2] + A[3] * B[3],
	A[0] * B[4] + A[2] * B[5] + A[4],
	A[1] * B[4] + A[3] * B[5] + A[5],
];
export const rotAbout = (x: number, y: number, deg: number): M => {
	const r = (deg * Math.PI) / 180;
	const c = Math.cos(r);
	const s = Math.sin(r);
	return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y];
};
export const scaleAbout = (x: number, y: number, sx: number, sy: number): M => [sx, 0, 0, sy, x - sx * x, y - sy * y];
export const move = (dx: number, dy: number): M => [1, 0, 0, 1, dx, dy];
export const apply = (m: M, x: number, y: number) => ({ x: m[0] * x + m[2] * y + m[4], y: m[1] * x + m[3] * y + m[5] });
