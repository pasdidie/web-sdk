/** Per-symbol motions (p in 0..1 over one play), shared by the win animation and the idle life. */
export type Pose = { x: number; y: number; r: number; sx: number; sy: number; flare: number; ax: number; ay: number };
export const REST: Pose = { x: 0, y: 0, r: 0, sx: 1, sy: 1, flare: 0, ax: 0.5, ay: 0.5 };

// easing helpers (p in 0..1)
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const outBack = (k: number) => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
const outCubic = (k: number) => 1 - Math.pow(1 - k, 3);
const inCubic = (k: number) => k * k * k;
const bump = (p: number, a: number, b: number) => Math.sin(seg(p, a, b) * Math.PI);
const decay = (p: number, a: number, f: number, d: number) => (p < a ? 0 : Math.sin((p - a) * f) * Math.exp(-(p - a) * d));

export const MOTIONS: Record<string, (p: number) => Partial<Pose>> = {
	// hammer: wind up (rotate back, lift), strike (fast), squash, settle
	H1: (p) => {
		const up = outCubic(seg(p, 0, 0.35));
		const hit = inCubic(seg(p, 0.35, 0.5));
		const r = -0.55 * up * (1 - hit) + 0.22 * hit * (1 - seg(p, 0.5, 1)) + 0.05 * decay(p, 0.5, 40, 9);
		const sq = 0.16 * bump(p, 0.48, 0.66);
		return { r, y: -0.1 * up * (1 - hit), sx: 1 + sq, sy: 1 - sq, flare: bump(p, 0.45, 0.8), ax: 0.3, ay: 0.85 };
	},
	// helmet: crouch, hop, land squash, horn shake
	H2: (p) => {
		const crouch = 0.1 * bump(p, 0, 0.18);
		const jump = bump(p, 0.15, 0.55);
		const land = 0.14 * bump(p, 0.53, 0.68);
		return { y: -0.28 * jump, sx: 1 + crouch + land - 0.06 * jump, sy: 1 - crouch - land + 0.08 * jump, r: 0.12 * decay(p, 0.6, 30, 5), flare: bump(p, 0.2, 0.75), ay: 1 };
	},
	// shield: a full turn on Y (scale x by cos, darker edge-on via flare dip), pop
	H3: (p) => {
		const a = outCubic(seg(p, 0, 0.8)) * Math.PI * 2;
		const c = Math.cos(a);
		return { sx: Math.max(0.06, Math.abs(c)) * (1 + 0.12 * bump(p, 0, 1)), sy: 1 + 0.12 * bump(p, 0, 1), flare: Math.max(0, c) * bump(p, 0.1, 1) };
	},
	// anvil: lift slowly, slam fast, heavy squash, tiny bounce
	H4: (p) => {
		const lift = outCubic(seg(p, 0, 0.4));
		const drop = inCubic(seg(p, 0.4, 0.52));
		const y = -0.22 * lift * (1 - drop) - 0.04 * Math.abs(decay(p, 0.55, 26, 8));
		const sq = 0.2 * bump(p, 0.5, 0.7);
		return { y, sx: 1 + sq, sy: 1 - sq * 0.9, flare: bump(p, 0.5, 0.95), ay: 1 };
	},
	// tongs: two pinches (squeeze x), hot iron flare
	L1: (p) => {
		const pinch = 0.16 * (bump(p, 0.05, 0.35) + bump(p, 0.4, 0.7));
		return { sx: 1 - pinch, sy: 1 + pinch * 0.4, r: 0.1 * Math.sin(p * Math.PI * 2), flare: 0.5 * bump(p, 0.05, 0.35) + bump(p, 0.4, 0.9) };
	},
	// crystal: float up, slow sway, glow
	L2: (p) => {
		const f = bump(p, 0, 1);
		return { y: -0.16 * f, r: 0.14 * Math.sin(p * Math.PI * 2), sx: 1 + 0.1 * f, sy: 1 + 0.1 * f, flare: f };
	},
	// coin: flip on Y, jump a little
	L3: (p) => {
		const a = outCubic(seg(p, 0, 0.75)) * Math.PI * 2;
		const c = Math.cos(a);
		return { sx: Math.max(0.06, Math.abs(c)), y: -0.12 * bump(p, 0, 0.75), flare: Math.max(0, c) * bump(p, 0, 1) };
	},
	// horseshoe: pendulum from the top
	L4: (p) => ({ r: 0.42 * decay(p, 0, 11, 2.6), ax: 0.5, ay: 0.08, flare: bump(p, 0, 0.8) }),
	// bellows: squeeze down, puff (stretch), settle
	L5: (p) => {
		const sq = 0.18 * bump(p, 0, 0.35);
		const puff = 0.14 * bump(p, 0.3, 0.6);
		return { sx: 1 + sq - puff * 0.5, sy: 1 - sq + puff, r: -0.08 * bump(p, 0.3, 0.6), flare: bump(p, 0.3, 0.8), ay: 1 };
	},
};

