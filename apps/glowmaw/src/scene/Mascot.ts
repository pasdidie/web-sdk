import * as PIXI from 'pixi.js';

import partsMeta from '../game/mawParts.json';
import posesMeta from '../game/mawPoses.json';
import { anim, ease, clamp, rand } from './anim';
import { ParticleSystem } from './particles';
import { COLORS } from './theme';
import { fx, tex, hasArt } from './textures';
import { MascotMesh } from './MascotMesh';
import { CLIPS, type Ch, type Clip, type Key } from './MawClips';

/**
 * Maw, the anglerfish — a layered cut-out rig animated like a Spine character.
 *
 * Layers (tools/assets/maw_parts.py, shared 1400 px canvas): mouth interior, body (deforming mesh), lower jaw
 * on its hinge, tail / dorsal / rear dorsal / belly fins (flexing meshes that ripple from their root),
 * pectoral fin, the painted iris sliding in its socket under a skin lid, and the lure: a simulated rope stalk with the
 * bulb hanging at its tip.
 *
 * Motion principles: the head leads and stays rigid, the body bends more toward the tail, every
 * appendage lags behind it (overlap / follow-through), actions have anticipation and settle on springs,
 * and the swim intensity follows the actual travel speed. Maw roams its corner of the scene between spins
 * (turning around with a squash), comes back to face the board when the game needs him.
 *
 * Public API matches the old mesh rig (MascotMesh, kept as the fallback when the layers are missing).
 */

type Part = { x: number; y: number; w: number; h: number };
const META = partsMeta as unknown as Record<string, Part> & {
	_jawPivot: { x: number; y: number };
	_stalk: { pts: number[][]; w: number };
	_eye: { x: number; y: number; rx: number; ry: number };
};
/** body pivot on the canvas (rig origin) and the fish height used by setHeight */
const P0 = { x: 733, y: 383 };
const CONTENT_H = 613;
/** body bend: rigid in front of HEAD_END, full bend at TAIL_END (canvas x) */
const HEAD_END = 770;
const TAIL_END = 1112;
const EYE = { x: 534, y: 322 };
const MOUTH = { x: 470, y: 470 };
const TAIL_ROOT = { x: 1060, y: 384 };
const PEC_ROOT = { x: 672, y: 430 };
/** lure stalk rest curve (the painted stalk's centre line, base under the head skin -> bulb neck) */
const BULB_NECK = (META as any)._bulbNeck as { x: number; y: number };
// the rope runs into the bulb's neck (a few px of overlap, so they never part)
const STALK = [...META._stalk.pts, [BULB_NECK.x, BULB_NECK.y + 3]];
const SEG = 18;
/** painted facial expressions (tools/assets/maw_poses.py): Gemini edits of the same painting, cut with one soft
 * face mask (eye, brow, cheek), cross-faded over the rig's head */
type PoseName = 'laugh' | 'worry' | 'celebrate';
const POSES = posesMeta as unknown as Record<PoseName, Part>;

const L = (x: number, y: number) => new PIXI.Point(x - P0.x, y - P0.y);
const smooth = (a: number, b: number, x: number) => {
	const t = clamp((x - a) / (b - a));
	return t * t * (3 - 2 * t);
};

/** Critically-ish damped spring toward `target`; impulses go into `v`. */
class Spring {
	x: number;
	v = 0;
	target: number;
	constructor(
		public rest: number,
		private k = 180,
		private d = 14,
	) {
		this.x = rest;
		this.target = rest;
	}
	step(dt: number) {
		const s = Math.min(dt, 34) / 1000;
		this.v += ((this.target - this.x) * this.k - this.v * this.d) * s;
		this.x += this.v * s;
	}
}

/**
 * A layer drawn as a mesh whose vertices get an offset per frame (fins rippling from their root, body bend).
 * Vertices live in body space (canvas px - P0), so offsets from different layers line up.
 */
class Flex {
	readonly mesh: PIXI.MeshPlane;
	private base: Float32Array;
	constructor(
		texture: PIXI.Texture,
		readonly part: Part,
		vx: number,
		vy: number,
	) {
		this.mesh = new PIXI.MeshPlane({ texture, verticesX: vx, verticesY: vy });
		const buf = this.mesh.geometry.getAttribute('aPosition').buffer;
		this.base = new Float32Array(buf.data as Float32Array);
		this.mesh.position.set(part.x - P0.x, part.y - P0.y);
		// textures may be exported denser than the rig canvas (maw_parts TEX): vertices are in texture px
		this.mesh.scale.set(part.w / (texture.width || part.w), part.h / (texture.height || part.h));
	}
	/** fn(canvasX, canvasY) -> [dx, dy] in px */
	deform(fn: (x: number, y: number, out: number[]) => void) {
		const buf = this.mesh.geometry.getAttribute('aPosition').buffer;
		const data = buf.data as Float32Array;
		const b = this.base;
		const o = [0, 0];
		const kx = this.part.w / (this.mesh.texture.width || 1);
		const ky = this.part.h / (this.mesh.texture.height || 1);
		for (let i = 0; i < b.length; i += 2) {
			o[0] = 0;
			o[1] = 0;
			fn(this.part.x + b[i] * kx, this.part.y + b[i + 1] * ky, o);
			data[i] = b[i] + o[0] / kx;
			data[i + 1] = b[i + 1] + o[1] / ky;
		}
		buf.update();
	}
}

type Gaze = { x: number; y: number; until: number; prio: number };
type Playing = { clip: Clip; name: string; t: number; w: number; out: number; ev: number; target: PIXI.Point | null; max: number; done: () => void };

/** jaw hinge (rad): the painted mouth gapes, so the REST pose shuts it most of the way; opening is then an event */
const JAW_REST = 0.42;
const JAW_WIDE = 0.27;
/** how far into the board a win bite may carry the mouth (rig units): to the frame's edge, never over the grid */
const BITE_REACH = 90;

/** n alternating keys around `rest` (+-a) every dt seconds from t0, full strength all along (chatter, wriggle) */
const shake = (t0: number, n: number, a: number, dt: number, rest = 0): Key[] => {
	const k: Key[] = [[t0, rest]];
	for (let i = 0; i < n; i++) k.push([t0 + (i + 1) * dt, rest + (i % 2 ? -a : a)]);
	k.push([t0 + (n + 1) * dt, rest]);
	return k;
};

/**
 * Base-game acting, pass 9 (2026-12-22): these replace the MawClips entries of the same name. The old ones moved
 * the body by 2 to 5 % of its length and never shut the mouth, so at game size Maw read as a drifting prop.
 * Every beat now changes the SILHOUETTE (squash / stretch 12 to 17 %, rotations 9 to 19 degrees, jaw from shut to
 * wide) and stays inside ~350 ms where it sits in front of play. Spin clips end on the spinWatch pose, so the
 * hand-over to the loop is a hold, not a dip back to rest.
 */
const ACT: Record<string, Clip> = {
	/** "GO." He gulps a breath (rears, mouth wide), then snaps at the board: the bite sends the reels */
	spinPress: {
		dur: 0.48,
		fadeIn: 0.03,
		fadeOut: 0.14,
		ch: {
			x: [[0, 0], [0.11, 42, 'outCubic'], [0.21, -78, 'inCubic'], [0.33, -20, 'outCubic'], [0.48, -34]],
			rot: [[0, 0], [0.11, 13, 'outCubic'], [0.21, -12, 'inCubic'], [0.31, -3, 'outCubic'], [0.48, -10]],
			sx: [[0, 1], [0.11, 0.85, 'outCubic'], [0.21, 1.17, 'inCubic'], [0.3, 0.95, 'outCubic'], [0.4, 1.02], [0.48, 1.04]],
			sy: [[0, 1], [0.11, 1.13, 'outCubic'], [0.21, 0.87, 'inCubic'], [0.3, 1.05, 'outCubic'], [0.4, 0.99], [0.48, 0.97]],
			bend: [[0, 0], [0.11, 0.9, 'outCubic'], [0.21, -0.8, 'inCubic'], [0.34, 0.3], [0.48, 0]],
			tail: [[0.08, 0], [0.16, 34], [0.25, -30], [0.36, 14], [0.48, 0]],
			jaw: [[0, 0], [0.1, 1.05, 'outCubic'], [0.17, 1.05], [0.22, -0.7, 'inCubic'], [0.32, 0.3, 'outCubic'], [0.48, -0.3]],
			eye: [[0, 0], [0.08, 1], [0.4, 1], [0.48, 0.7]],
			fin: [[0, 0], [0.2, 1.5], [0.48, 1.2]],
		},
		ev: [[0.2, 'chomp'], [0.2, 'kick:-320:60'], [0.21, 'flare:0.8'], [0.22, 'bubbles:6']],
	},
	/** QUICK speed and a variant: a sharp "go!" nod with a snap, no travel */
	spinNod: {
		dur: 0.32,
		fadeIn: 0.03,
		fadeOut: 0.1,
		ch: {
			rot: [[0, 0], [0.08, 11, 'outCubic'], [0.17, -15, 'inCubic'], [0.25, -4, 'outCubic'], [0.32, -10]],
			y: [[0, 0], [0.08, -18, 'outCubic'], [0.17, 16, 'inCubic'], [0.32, 6]],
			sx: [[0, 1], [0.08, 0.9, 'outCubic'], [0.17, 1.12, 'inCubic'], [0.25, 0.97], [0.32, 1.04]],
			sy: [[0, 1], [0.08, 1.09, 'outCubic'], [0.17, 0.9, 'inCubic'], [0.25, 1.03], [0.32, 0.97]],
			tail: [[0.06, 0], [0.13, 36], [0.2, -32], [0.27, 12], [0.32, 0]],
			jaw: [[0, 0], [0.08, 0.9, 'outCubic'], [0.17, -0.6, 'inCubic'], [0.32, -0.3]],
			eye: [[0, 0], [0.06, 1], [0.26, 1], [0.32, 0.7]],
		},
		ev: [[0.16, 'chomp'], [0.16, 'kick:-220:40'], [0.18, 'bubbles:4']],
	},
	/** variant: he winds the reels up himself, a corkscrew that flings the lure at the board */
	spinWhip: {
		dur: 0.5,
		fadeIn: 0.03,
		fadeOut: 0.14,
		ch: {
			x: [[0, 0], [0.13, 36, 'outCubic'], [0.25, -70, 'inCubic'], [0.38, -20, 'outCubic'], [0.5, -34]],
			rot: [[0, 0], [0.13, 19, 'outCubic'], [0.27, -20, 'inCubic'], [0.38, 2, 'outCubic'], [0.5, -10]],
			bend: [[0, 0], [0.13, 1.1, 'outCubic'], [0.25, -1.1, 'inCubic'], [0.37, 0.4], [0.5, 0]],
			tail: [[0.1, 0], [0.18, 42], [0.26, -42], [0.36, 18], [0.5, 0]],
			sx: [[0, 1], [0.13, 0.88, 'outCubic'], [0.25, 1.14, 'inCubic'], [0.36, 0.96], [0.5, 1.04]],
			sy: [[0, 1], [0.13, 1.1, 'outCubic'], [0.25, 0.89, 'inCubic'], [0.36, 1.04], [0.5, 0.97]],
			pec: [[0, 0], [0.13, 28], [0.25, -30], [0.5, 0]],
			jaw: [[0, 0], [0.13, 0.7, 'outCubic'], [0.25, -0.5, 'inCubic'], [0.5, -0.3]],
			eye: [[0, 0], [0.1, 1], [0.42, 1], [0.5, 0.7]],
		},
		ev: [[0.24, 'kick:-420:-140'], [0.24, 'flare:1.4'], [0.26, 'spark:10'], [0.27, 'bubbles:6']],
	},
	/** reels running: stalking. Stretched toward the board nose down, jaw clamped, head nodding with the reels */
	spinWatch: {
		dur: 1.2,
		loop: true,
		fadeIn: 0.16,
		fadeOut: 0.3,
		ch: {
			x: [[0, -34], [0.6, -22], [1.2, -34]],
			y: [[0, 6], [0.3, -16], [0.6, 6], [0.9, -16], [1.2, 6]],
			rot: [[0, -10], [0.3, -5], [0.6, -10], [0.9, -5], [1.2, -10]],
			sx: [[0, 1.04], [1.2, 1.04]],
			sy: [[0, 0.97], [1.2, 0.97]],
			tail: [[0, 26], [0.3, -26], [0.6, 26], [0.9, -26], [1.2, 26]],
			bend: [[0, 0.25], [0.3, -0.25], [0.6, 0.25], [0.9, -0.25], [1.2, 0.25]],
			pec: [[0, 16], [0.3, -18], [0.6, 16], [0.9, -18], [1.2, 16]],
			jaw: [[0, -0.3], [1.2, -0.3]],
			eye: [[0, 0.7], [1.2, 0.7]],
			fin: [[0, 1.2], [1.2, 1.2]],
		},
	},
	/** scatter tease: "don't slip away": reared back, fins clutched, whole body shivering, teeth chattering */
	tease: {
		dur: 0.9,
		loop: true,
		fadeIn: 0.2,
		fadeOut: 0.25,
		ch: {
			x: [[0, 44], [0.9, 44]],
			rot: [[0, 11], [0.45, 8], [0.9, 11]],
			y: shake(0, 11, 13, 0.075),
			sx: [[0, 0.9], [0.9, 0.9]],
			sy: [[0, 1.1], [0.9, 1.1]],
			bend: [[0, 0.6], [0.45, 0.5], [0.9, 0.6]],
			jaw: shake(0, 11, 0.25, 0.075, -0.1),
			tail: shake(0, 11, 14, 0.075),
			pec: [[0, -24], [0.9, -24]],
			eye: [[0, 1], [0.9, 1]],
		},
	},
	/** a pearl / orb landed: "what was THAT?" He jolts back, gasps, then cranes toward it */
	spot: {
		dur: 0.5,
		fadeIn: 0.03,
		fadeOut: 0.16,
		ch: {
			x: [[0, 0], [0.1, 40, 'outCubic'], [0.3, -16, 'inOutCubic'], [0.5, -22]],
			rot: [[0, 0], [0.1, 12, 'outCubic'], [0.3, -5, 'inOutCubic'], [0.5, -8]],
			sx: [[0, 1], [0.1, 0.88, 'outCubic'], [0.26, 1.05], [0.4, 1.02], [0.5, 1.04]],
			sy: [[0, 1], [0.1, 1.12, 'outCubic'], [0.26, 0.96], [0.4, 0.99], [0.5, 0.97]],
			bend: [[0, 0], [0.1, 0.6, 'outCubic'], [0.3, -0.2], [0.5, 0]],
			jaw: [[0, 0], [0.1, 0.9, 'outCubic'], [0.3, 0.6], [0.5, -0.2]],
			pec: [[0, 0], [0.1, -30, 'outCubic'], [0.3, 10], [0.5, 0]],
			tail: [[0, 0], [0.1, -20], [0.22, 24], [0.36, -10], [0.5, 0]],
			eye: [[0, 1], [0.5, 1]],
		},
		ev: [[0.04, 'kick:260:-160'], [0.06, 'spark:8'], [0.12, 'bubbles:3']],
	},
	/**
	 * a win: "MINE." 100 ms wind-up away from the swarm (coiled, jaw gaping, eye wide), a stretched dart whose
	 * mouth stops at the board's edge (BITE_REACH), the jaw slams shut with a recoil and a worry of the head, then
	 * an eased swim home: back at his post by 0.68 s, so he never sits on the winning symbols or the amount
	 */
	biteWin: {
		dur: 0.72,
		fadeIn: 0.03,
		fadeOut: 0.14,
		ch: {
			reach: [[0, 0], [0.1, -0.3, 'outCubic'], [0.22, 1, 'inQuad'], [0.3, 0.8, 'outCubic'], [0.38, 0.84], [0.68, 0, 'inOutCubic'], [0.72, 0]],
			jaw: [[0, 0], [0.09, 1.25, 'outCubic'], [0.19, 1.25], [0.23, -0.9, 'inCubic'], [0.4, -0.6], [0.52, 0.3], [0.62, -0.5], [0.72, -0.3]],
			rot: [[0, 0], [0.1, 9, 'outCubic'], [0.2, 0, 'inCubic'], [0.24, 0], [0.3, 9, 'outCubic'], [0.37, -7], [0.45, 4], [0.55, 0]],
			sx: [[0, 1], [0.1, 0.85, 'outCubic'], [0.21, 1.17, 'inQuad'], [0.29, 0.92, 'outCubic'], [0.4, 1.03], [0.55, 1]],
			sy: [[0, 1], [0.1, 1.13, 'outCubic'], [0.21, 0.86, 'inQuad'], [0.29, 1.08, 'outCubic'], [0.4, 0.98], [0.55, 1]],
			bend: [[0, 0], [0.1, 0.8, 'outCubic'], [0.22, -0.7, 'inQuad'], [0.4, 0.25], [0.6, 0]],
			tail: [[0.08, 0], [0.16, 36], [0.24, -34], [0.36, 16], [0.55, 0]],
			eye: [[0, 0], [0.07, 1], [0.5, 1], [0.72, 0.3]],
			fin: [[0, 0], [0.2, 1.6], [0.72, 1.2]],
		},
		ev: [[0.23, 'chomp'], [0.23, 'sfx:sfx_maw_chomp'], [0.24, 'spark:16'], [0.25, 'bubbles:9'], [0.26, 'kick:220:-80']],
	},
	/** the amount is up: he chews his catch with relish (cheeks bulging on every bite), wriggles, the lure pulses */
	chew: {
		dur: 1.7,
		fadeIn: 0.14,
		fadeOut: 0.35,
		ch: {
			jaw: [[0, -0.5], [0.12, 0.5], [0.24, -0.6, 'inCubic'], [0.38, 0.45], [0.5, -0.6, 'inCubic'], [0.66, 0.4], [0.8, -0.6, 'inCubic'], [1.0, 0.3], [1.16, -0.5, 'inCubic'], [1.4, 0.15], [1.7, 0]],
			sy: [[0, 1], [0.12, 0.98], [0.24, 1.08], [0.38, 0.98], [0.5, 1.08], [0.66, 0.98], [0.8, 1.07], [1.0, 0.99], [1.16, 1.05], [1.7, 1]],
			sx: [[0, 1], [0.12, 1.02], [0.24, 0.95], [0.38, 1.02], [0.5, 0.95], [0.66, 1.02], [0.8, 0.96], [1.0, 1.01], [1.16, 0.97], [1.7, 1]],
			rot: [[0, 0], [0.2, 8], [0.45, -7], [0.7, 8], [0.95, -6], [1.2, 5], [1.45, -2], [1.7, 0]],
			y: [[0, 0], [0.3, -22], [0.6, 8], [0.9, -18], [1.2, 5], [1.7, 0]],
			bend: [[0, 0], [0.2, 0.35], [0.45, -0.35], [0.7, 0.3], [0.95, -0.25], [1.2, 0.2], [1.7, 0]],
			tail: [[0, 0], [0.15, 28], [0.4, -28], [0.65, 26], [0.9, -24], [1.15, 18], [1.4, -10], [1.7, 0]],
			pec: [[0, 0], [0.2, -26], [0.4, 22], [0.6, -26], [0.8, 22], [1.0, -20], [1.2, 14], [1.7, 0]],
			lid: [[0, 0], [0.3, 0.4], [1.3, 0.4], [1.7, 0]],
			fin: [[0, 1.3], [1.4, 1.3], [1.7, 0]],
		},
		ev: [[0.05, 'expr:laugh:1500'], [0.24, 'flare:0.9'], [0.26, 'bubbles:3'], [0.5, 'flare:0.7'], [0.8, 'flare:0.9'], [0.82, 'bubbles:3'], [1.16, 'flare:0.7']],
	},
	/** second tumble: head thrown back, a greedy gulp of the falling pieces */
	gulp: {
		dur: 0.6,
		fadeIn: 0.04,
		fadeOut: 0.14,
		ch: {
			jaw: [[0, 0], [0.1, 1.1, 'outCubic'], [0.2, -0.7, 'inCubic'], [0.34, 0.3], [0.46, -0.4], [0.6, 0]],
			lunge: [[0, 0], [0.1, 36, 'outCubic'], [0.2, -40, 'inCubic'], [0.4, 0, 'outCubic'], [0.6, 0]],
			rot: [[0, 0], [0.1, 11, 'outCubic'], [0.2, -8, 'inCubic'], [0.36, 3], [0.6, 0]],
			sy: [[0, 1], [0.1, 0.93, 'outCubic'], [0.22, 1.12, 'inCubic'], [0.4, 0.97], [0.6, 1]],
			sx: [[0, 1], [0.1, 1.05, 'outCubic'], [0.22, 0.92, 'inCubic'], [0.4, 1.02], [0.6, 1]],
			tail: [[0, 0], [0.12, 26], [0.24, -24], [0.4, 10], [0.6, 0]],
			eye: [[0, 0], [0.08, 1], [0.5, 1], [0.6, 0]],
		},
		ev: [[0.2, 'chomp'], [0.2, 'flare:1'], [0.22, 'bubbles:5']],
	},
	/** third tumble and beyond: he cannot believe it. Puffed up, shaking with greed, teeth chattering, fins rubbing */
	greedy: {
		dur: 1.0,
		fadeIn: 0.06,
		fadeOut: 0.18,
		ch: {
			// (puffs taller rather than longer, and a step toward the board: the tail stays inside the screen)
			x: [[0, 0], [0.1, -22], ...tremble(0.1, 9, 20, 0.08, -22).slice(1, -1), [0.9, -22], [1.0, 0]],
			rot: [[0, 0], [0.15, 12, 'outCubic'], [0.5, 7], [0.85, 11], [1.0, 0]],
			sx: [[0, 1], [0.15, 1.06, 'outBack'], [0.85, 1.04], [1.0, 1]],
			sy: [[0, 1], [0.15, 1.12, 'outBack'], [0.85, 1.08], [1.0, 1]],
			pec: shake(0.1, 9, 34, 0.08),
			tail: shake(0.1, 9, 30, 0.08),
			jaw: [[0, 0], [0.15, 0.85, 'outCubic'], ...shake(0.15, 7, 0.3, 0.08, 0.6).slice(1, -1), [0.85, 0.7], [1.0, 0]],
			eye: [[0, 1], [0.9, 1], [1.0, 0]],
			fin: [[0, 1.5], [0.85, 1.5], [1.0, 0]],
		},
		ev: [[0.02, 'expr:laugh:1000'], [0.2, 'spark:8'], [0.2, 'flare:1.2'], [0.5, 'bubbles:5'], [0.6, 'flare:1.2']],
	},
};
/** quick tremble keys that die away: n shakes of +-a every dt seconds starting at t0 */
function tremble(t0: number, n: number, a: number, dt: number, rest = 0): Key[] {
	const k: Key[] = [[t0, rest]];
	for (let i = 0; i < n; i++) k.push([t0 + (i + 1) * dt, rest + (i % 2 ? -a : a) * (1 - i / (n + 1))]);
	k.push([t0 + (n + 1) * dt, rest]);
	return k;
}
const clipOf = (name: string): Clip | undefined => ACT[name] ?? CLIPS[name];
const CH: Ch[] = ['x', 'y', 'rot', 'sx', 'sy', 'bend', 'tail', 'pec', 'jaw', 'reach', 'lunge', 'eye', 'lid', 'fin'];
const REST: Partial<Record<Ch, number>> = { sx: 1, sy: 1 };
const easeOf = (n?: string) => ((n && (ease as Record<string, (t: number) => number>)[n]) || ease.inOutQuad);
function sampleKeys(k: Key[], t: number) {
	if (t <= k[0][0]) return k[0][1];
	for (let i = 1; i < k.length; i++) {
		if (t <= k[i][0]) {
			const a = k[i - 1];
			const b = k[i];
			const u = b[0] > a[0] ? (t - a[0]) / (b[0] - a[0]) : 1;
			return a[1] + (b[1] - a[1]) * easeOf(b[2])(u);
		}
	}
	return k[k.length - 1][1];
}

export class Mascot {
	readonly root = new PIXI.Container();
	/** locomotion: roaming offset + facing flip (the Scene only places / scales `root`) */
	private swimLayer = new PIXI.Container();
	/** springs: tilt, squash, offsets */
	private body = new PIXI.Container();
	private legacy: MascotMesh | null = null;

	// layers
	private mouthL = new PIXI.Sprite();
	private bodyF: Flex | null = null;
	private tailF: Flex | null = null;
	private dorsalF: Flex | null = null;
	private dorsal2F: Flex | null = null;
	private ventralF: Flex | null = null;
	private jaw = new PIXI.Container();
	private jawS = new PIXI.Sprite();
	private pec = new PIXI.Container();
	private pecS = new PIXI.Sprite();
	private rope: PIXI.MeshRope | null = null;
	private ropePts: PIXI.Point[] = [];
	private ropeRest: PIXI.Point[] = [];
	private ropeVel: PIXI.Point[] = [];
	private ropeLen: number[] = [];
	private bulb = new PIXI.Sprite();
	private bulbGlow = new PIXI.Sprite(fx.glow());
	private bulbCore = new PIXI.Sprite(fx.glow());
	/** painted eye: the iris disc slides inside its socket (gaze), a lid cut from the skin above closes over it */
	private eye = new PIXI.Container();
	private socket = new PIXI.Graphics();
	private socketMask = new PIXI.Graphics();
	private iris = new PIXI.Sprite();
	private pupilS = new PIXI.Sprite();
	private pupilRest = new PIXI.Point();
	private lidS = new PIXI.Sprite();
	private lash = new PIXI.Graphics();
	private sparks = new ParticleSystem(120);
	private poses: Partial<Record<PoseName, PIXI.Sprite>> = {};
	private pose: PoseName | null = null;
	private poseUntil = 0;
	/** authored clips (MawClips.ts) playing on top of the rig, and their blended channel values this frame */
	private playing: Playing[] = [];
	private c: Record<Ch, number> = { x: 0, y: 0, rot: 0, sx: 0, sy: 0, bend: 0, tail: 0, pec: 0, jaw: 0, reach: 0, lunge: 0, eye: 0, lid: 0, fin: 0 };
	private cJawW = 0;
	private reachV = new PIXI.Point();
	onSfx: (name: string) => void = () => {};

	// state
	private built = false;
	private now = 0;
	private t = 0;
	private lastDt = 16;
	jawOpen = 0; // 0 rest (nearly shut, JAW_REST), ~0.55 the painted gape, 1 wide, <0 clamped shut
	private jawTarget = 0;
	private jawHoldUntil = 0;
	private jawV = 0;
	private lunge = 0;
	private lureX = 0;
	private lureV = 0;
	private flareLevel = 0;
	excitement = 0;
	private height = 400;
	reduced = false;
	headroom = 0.22;
	private tilt = new Spring(0, 150, 11);
	private sx = new Spring(1, 260, 13);
	private sy = new Spring(1, 260, 13);
	private ox = new Spring(0, 120, 12);
	private oy = new Spring(0, 120, 12);
	private eyeWide = 0;
	private eyeWideTarget = 0;
	private lidLevel = 0;
	private lidTarget = 0;
	private blink = 0;
	private blinkT = -1;
	private nextBlink = 2000;
	private pupilX = 0;
	private pupilY = 0;
	private gaze: Gaze | null = null;
	private idleGaze = new PIXI.Point();
	private nextIdleGaze = 0;
	private pointer = new PIXI.Point();
	private pointerSeen = -1e9;
	private hovered = false;
	private tmp = new PIXI.Point();
	private tmp2 = new PIXI.Point();
	private swim = 1;
	private swimPhase = 0;
	private finPhase = 0;
	private finBoost = 0;
	private busyUntil = 0;
	private nextIdle = 3000;
	private tapCooldown = 0;
	private boredom = 0;
	/** game speed (0 normal, 1 quick, 2 turbo): fewer and shorter reactions as it rises */
	speed = 0;
	/** last time the player did anything (pointer, tap, spin): Maw dozes off after ~30 s */
	private lastActivity = 0;
	private dozing = false;
	private lastSpinClip = '';
	private lastLossClip = '';
	private lossCount = 0;
	private actions: { at: number; fn: () => void }[] = [];
	// roaming
	private pos = new PIXI.Point();
	private vel = new PIXI.Point();
	private dest = new PIXI.Point();
	private nextRoam = 4000;
	private face = 1; // 1 = facing left (the board), -1 = facing right
	private faceDrawn = 1;
	private roamBox = { x0: -260, x1: 240, y0: -110, y1: 110 };
	private path: Path | null = null;
	private hoverAt = new PIXI.Point();
	private hoverT = 0;
	private faceV = 0;
	private bankS = 0;
	private turnP = -1;
	private turnFrom = 1;
	/** painted front view (turnaround drawing) shown at the middle of a turn */
	private front = new PIXI.Sprite();
	/** depth (2.5D): -1 far (smaller, fogged by the abyss), 0 at his post, +1 near the glass (bigger) */
	private depth = 0;
	private depthTarget = 0;
	private depthOverride: number | null = null;
	/** the Scene drives depth on scripted moves (the lap orbits the machine); null = his own roaming depth */
	setDepth(z: number | null) {
		this.depthOverride = z;
	}

	/** swim to (x, y) along a gentle S-curve (never a straight line) */
	private goTo(x: number, y: number, fast = false) {
		const dx = x - this.pos.x;
		const dy = y - this.pos.y;
		const len = Math.hypot(dx, dy);
		this.dest.set(x, y);
		if (len < 12) return;
		const nx = -dy / len;
		const ny = dx / len;
		const bend = rand(0.18, 0.4) * len * (Math.random() < 0.5 ? -1 : 1);
		const p0 = { x: this.pos.x, y: this.pos.y };
		// leave along the current motion a bit, so a new leg flows out of the last one
		const vl = Math.hypot(this.vel.x, this.vel.y);
		const lead = vl > 20 ? { x: (this.vel.x / vl) * len * 0.25, y: (this.vel.y / vl) * len * 0.25 } : { x: 0, y: 0 };
		const p1 = { x: p0.x + dx * 0.3 + nx * bend + lead.x, y: p0.y + dy * 0.3 + ny * bend + lead.y };
		const p2 = { x: p0.x + dx * 0.72 - nx * bend * 0.6, y: p0.y + dy * 0.72 - ny * bend * 0.6 };
		const p3 = { x, y };
		const P: Path = { p0, p1, p2, p3, u: 0, len: 1, fast };
		// each leg also travels in depth: home is the plane of the machine, elsewhere he drifts back or forth
		this.depthTarget = Math.hypot(x, y) < 12 ? 0 : rand(-0.5, 0.22);
		let L = 0;
		let prev = bez(P, 0);
		for (let i = 1; i <= 16; i++) {
			const q = bez(P, i / 16);
			L += Math.hypot(q.x - prev.x, q.y - prev.y);
			prev = q;
		}
		P.len = Math.max(1, L);
		this.path = P;
	}
	onTap: (kind: 'snap' | 'wiggle' | 'bubbles') => void = () => {};

	/** a fast lap through global waypoints (e.g. all around the machine), back to his post */
	private track: { pts: PIXI.Point[]; len: number; u: number; ms: number; done: () => void } | null = null;
	lap(waypoints: PIXI.PointData[], ms: number): Promise<void> {
		if (this.legacy || !this.built) return Promise.resolve();
		this.track?.done();
		const loc = [this.pos.clone(), ...waypoints.map((g) => this.root.toLocal(g)), new PIXI.Point(0, 0)];
		const pts = resample(loc, 160);
		let len = 0;
		for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
		this.path = null;
		this.busy(ms + 300);
		this.wake();
		this.finBoost = 1.5;
		return new Promise((res) => (this.track = { pts, len, u: 0, ms, done: res }));
	}

	constructor() {
		this.front.anchor.set(0.5, 0.52);
		this.front.visible = false;
		this.root.addChild(this.swimLayer, this.front, this.sparks.container);
		this.build();
	}

	private get hasLayers() {
		return ['maw_body', 'maw_jaw', 'maw_mouth', 'maw_tail', 'maw_dorsal', 'maw_dorsal2', 'maw_ventral', 'maw_pectoral', 'maw_bulb', 'maw_stalk', 'maw_iris', 'maw_pupil'].every(hasArt);
	}

	private build() {
		if (this.built) return;
		if (!this.hasLayers) {
			// art not loaded (yet): the old single-image rig stands in
			if (!this.legacy) {
				this.legacy = new MascotMesh();
				this.swimLayer.addChild(this.legacy.root);
			}
			return;
		}
		if (this.legacy) {
			this.swimLayer.removeChild(this.legacy.root);
			this.legacy.root.destroy({ children: true });
			this.legacy = null;
		}
		this.built = true;
		if (hasArt('maw_front')) this.front.texture = tex('maw_front');
		const part = (k: string) => META[k];
		const place = (s: PIXI.Sprite, k: string) => {
			s.texture = tex(`maw_${k}`);
			const p = part(k);
			s.position.set(p.x - P0.x, p.y - P0.y);
			s.width = p.w;
			s.height = p.h;
		};
		// lure rope (behind the head so its base tucks under the skin)
		const pts = STALK.map(([x, y]) => L(x, y));
		this.ropeRest = resample(pts, SEG);
		this.ropePts = this.ropeRest.map((p) => p.clone());
		this.ropeVel = this.ropePts.map(() => new PIXI.Point());
		this.ropeLen = this.ropeRest.map((p, i) => (i ? Math.hypot(p.x - this.ropeRest[i - 1].x, p.y - this.ropeRest[i - 1].y) : 0));
		// the painted stalk, unrolled into a strip by maw_parts.py, so the rope looks exactly like the art
		this.rope = new PIXI.MeshRope({ texture: tex('maw_stalk'), points: this.ropePts, textureScale: 0 });
		this.rope.scale.set(1);
		const b = part('bulb');
		this.bulb.texture = tex('maw_bulb');
		this.bulb.anchor.set((BULB_NECK.x - b.x) / b.w, (BULB_NECK.y - b.y) / b.h);
		this.bulb.scale.set(b.w / this.bulb.texture.width, b.h / this.bulb.texture.height);
		for (const s of [this.bulbGlow, this.bulbCore]) {
			s.anchor.set(0.5);
			s.blendMode = 'add';
		}
		this.bulbGlow.tint = COLORS.magenta;
		this.bulbCore.tint = 0xff9ee0;

		place(this.mouthL, 'mouth');
		this.tailF = new Flex(tex('maw_tail'), part('tail'), 10, 14);
		this.dorsalF = new Flex(tex('maw_dorsal'), part('dorsal'), 12, 8);
		this.dorsal2F = new Flex(tex('maw_dorsal2'), part('dorsal2'), 8, 6);
		this.ventralF = new Flex(tex('maw_ventral'), part('ventral'), 8, 6);
		this.bodyF = new Flex(tex('maw_body'), part('body'), 36, 14);
		const jp = META._jawPivot;
		this.jaw.position.set(jp.x - P0.x, jp.y - P0.y);
		place(this.jawS, 'jaw');
		this.jawS.position.set(part('jaw').x - jp.x, part('jaw').y - jp.y);
		this.jaw.addChild(this.jawS);
		this.pec.position.set(PEC_ROOT.x - P0.x, PEC_ROOT.y - P0.y);
		place(this.pecS, 'pectoral');
		this.pecS.position.set(part('pectoral').x - PEC_ROOT.x, part('pectoral').y - PEC_ROOT.y);
		this.pec.addChild(this.pecS);
		{
			const E = META._eye;
			const ip = part('iris');
			this.eye.position.set(E.x - P0.x, E.y - P0.y);
			// socket: deep iris colour shows in the thin crescent the iris leaves when it looks aside
			this.socket.ellipse(0, 0, E.rx - 0.5, E.ry - 0.5).fill({ color: 0x0b6f8c });
			this.socketMask.ellipse(0, 0, E.rx + 0.5, E.ry + 0.5).fill(0xffffff);
			this.iris.texture = tex('maw_iris');
			this.iris.width = ip.w;
			this.iris.height = ip.h;
			this.iris.position.set(ip.x - E.x, ip.y - E.y);
			this.irisRest.set(ip.x - E.x, ip.y - E.y);
			// lid = the painted skin just above the eye, slid down over it
			const bp = part('body');
			const bt = tex('maw_body');
			const kx = bt.width / bp.w;
			const lw = E.rx * 2 + 8;
			const lh = E.ry * 2 + 6;
			const fx0 = E.x - E.rx - 4 - bp.x;
			const fy0 = E.y - E.ry - lh - bp.y;
			this.lidS.texture = new PIXI.Texture({ source: bt.source, frame: new PIXI.Rectangle(bt.frame.x + fx0 * kx, bt.frame.y + fy0 * kx, lw * kx, lh * kx) });
			this.lidS.width = lw;
			this.lidS.height = lh;
			this.lidS.position.set(-E.rx - 4, -E.ry - lh);
			// the painted pupil (cut from the iris, which was inpainted under it) is the only moving part
			const pp = part('pupil');
			this.pupilS.texture = tex('maw_pupil');
			this.pupilS.width = pp.w;
			this.pupilS.height = pp.h;
			this.pupilS.anchor.set(0.5);
			this.pupilRest.set(pp.x + pp.w / 2 - E.x, pp.y + pp.h / 2 - E.y);
			this.pupilS.position.copyFrom(this.pupilRest);
			this.eye.addChild(this.socket, this.socketMask);
			const inner = new PIXI.Container();
			inner.addChild(this.iris, this.pupilS, this.lidS, this.lash);
			inner.mask = this.socketMask;
			this.eye.addChildAt(inner, 1);
		}

		for (const name of Object.keys(POSES) as PoseName[]) {
			if (!hasArt(`maw_pose_${name}`)) continue;
			const sp = new PIXI.Sprite(tex(`maw_pose_${name}`));
			const q = POSES[name];
			sp.position.set(q.x - P0.x, q.y - P0.y);
			sp.width = q.w;
			sp.height = q.h;
			sp.alpha = 0;
			sp.visible = false;
			this.poses[name] = sp;
		}

		this.body.addChild(
			this.rope,
			this.mouthL,
			this.dorsalF.mesh,
			this.dorsal2F.mesh,
			this.ventralF.mesh,
			this.tailF.mesh,
			this.bodyF.mesh,
			this.jaw,
			this.pec,
			this.eye,
			...Object.values(this.poses),
			this.bulbGlow,
			this.bulb,
			this.bulbCore,
		);
		this.swimLayer.addChild(this.body);
		// interaction on the body only (head + torso ellipse): hover notice, taps; never stops propagation
		this.body.eventMode = 'static';
		this.body.cursor = 'pointer';
		this.body.hitArea = new PIXI.Ellipse(-40, 30, 400, 250);
		this.body.on('pointerover', () => this.notice(true));
		this.body.on('pointerout', () => this.notice(false));
		this.body.on('pointertap', () => this.tap());
		this.root.eventMode = 'static';
		this.root.on('globalpointermove', (e: PIXI.FederatedPointerEvent) => {
			this.pointer.copyFrom(e.global);
			this.pointerSeen = this.now;
			this.activity();
		});
		this.setHeight(this.height);
	}

	refreshArt() {
		this.build();
		this.legacy?.refreshArt();
		this.setHeight(this.height);
	}

	/** h = on-screen height of the fish itself */
	setHeight(h: number) {
		this.height = h;
		if (this.legacy) {
			this.legacy.setHeight(h);
			return;
		}
		this.root.scale.set(h / CONTENT_H);
	}

	/** Roaming room around the post, in fish px (canvas units): where the rig origin may swim. */
	setRoamLocal(x0: number, x1: number, y0: number, y1: number) {
		this.roamBox = { x0: Math.min(0, x0), x1: Math.max(0, x1), y0: Math.min(0, y0), y1: Math.max(0, y1) };
		// already outside (resize): swim back in
		const cx = clamp(this.pos.x, this.roamBox.x0, this.roamBox.x1);
		const cy = clamp(this.pos.y, this.roamBox.y0, this.roamBox.y1);
		if (cx !== this.pos.x || cy !== this.pos.y) this.goTo(cx, cy);
	}

	/** Roaming area for the swim between spins, in global coordinates (where the fish's centre may go). */
	setRoam(area: PIXI.Rectangle) {
		const a = this.root.toLocal(new PIXI.Point(area.x, area.y));
		const b = this.root.toLocal(new PIXI.Point(area.x + area.width, area.y + area.height));
		this.roamBox = { x0: Math.min(a.x, b.x, 0), x1: Math.max(a.x, b.x, 0), y0: Math.min(a.y, b.y, 0), y1: Math.max(a.y, b.y, 0) };
	}

	/** the fish's centre on screen */
	centreGlobal() {
		return this.swimLayer.toGlobal(this.tmp.set(0, 0));
	}

	mouthPoint() {
		if (this.legacy) return this.legacy.mouthPoint();
		return this.body.toGlobal(this.tmp.set(MOUTH.x - P0.x + this.lunge, MOUTH.y - P0.y));
	}

	lurePoint() {
		if (this.legacy) return this.legacy.lurePoint();
		return this.bulb.toGlobal(this.tmp.set(0, 90));
	}

	private later(ms: number, fn: () => void) {
		this.actions.push({ at: this.now + ms, fn });
	}

	private busy(ms: number) {
		this.busyUntil = Math.max(this.busyUntil, this.now + ms);
		this.nextIdle = Math.max(this.nextIdle, this.now + ms + rand(1500, 3000));
		this.nextRoam = Math.max(this.nextRoam, this.now + ms + rand(2500, 5000));
	}

	/** the game needs Maw at his post facing the board */
	private comeHome(fast = false) {
		this.nextRoam = this.now + rand(5000, 9000);
		if (Math.hypot(this.pos.x, this.pos.y) > 12) this.goTo(0, 0, fast);
	}

	// --- gaze ----------------------------------------------------------------
	lookAt(global: PIXI.PointData, ms = 900, prio = 1) {
		this.legacy?.lookAt(global, ms, prio);
		if (this.gaze && this.gaze.until > this.now && this.gaze.prio > prio) return;
		this.gaze = { x: global.x, y: global.y, until: this.now + ms, prio };
	}

	// --- reactions ---------------------------------------------------------------
	/** show a painted expression for `ms` (eased 0.2 s cross-fade in and out; a new one replaces the current) */
	expression(name: PoseName, ms: number) {
		if (!this.poses[name]) return;
		this.pose = name;
		this.poseUntil = this.now + ms;
	}
	open(amount = 0.75) {
		this.legacy?.open(amount);
		this.jawTarget = amount;
	}
	close() {
		this.legacy?.close();
		this.jawTarget = 0;
	}
	private jawPulse(amount: number, ms: number) {
		this.jawTarget = amount;
		this.jawHoldUntil = this.now + ms;
	}
	async chomp() {
		if (this.legacy) return this.legacy.chomp();
		// anticipation: pull back, mouth wide, eye wide ... then the bite drives forward
		this.jawTarget = 1;
		this.eyeWideTarget = 1;
		this.ox.v += 160;
		this.tilt.v -= 0.6;
		await anim.wait(130);
		this.jawTarget = -0.35;
		this.jawV -= 30;
		this.lureV -= 260;
		this.sy.v -= 1.2;
		this.sx.v += 1.2;
		await anim.tween({ duration: 170, ease: ease.outQuad }, (t) => (this.lunge = -34 * Math.sin(t * Math.PI)));
		await anim.wait(110);
		this.jawTarget = 0;
		this.eyeWideTarget = 0;
		this.spark(14);
	}
	snap(at?: PIXI.PointData) {
		this.legacy?.snap(at);
		if (at) this.lookAt(at, 700, 2);
		this.comeHome();
		this.jawPulse(1, 110);
		this.later(130, () => {
			this.jawPulse(-0.4, 120);
			this.jawV -= 20;
			this.ox.v -= 260;
			this.tilt.v -= 0.7;
			this.sx.v += 0.9;
			this.bubbles(3, 0.6);
		});
		this.busy(600);
	}
	flare(strength = 1) {
		this.legacy?.flare(strength);
		this.flareLevel = Math.max(this.flareLevel, strength);
		this.lureV += 120 * strength;
		this.kickRope(0, -60 * strength);
	}
	async roar(ms = 900) {
		if (this.legacy) return this.legacy.roar(ms);
		this.comeHome(true);
		// anticipation: inhale (body swells, head back) then the roar shakes the whole body
		this.sy.v += 0.8;
		this.tilt.v += 0.5;
		this.jawTarget = 0.3;
		await anim.wait(140);
		this.jawTarget = 1.25;
		this.eyeWideTarget = 1;
		this.flare(1.5);
		this.spark(30);
		this.bubbles(10, 1.4);
		this.busy(ms);
		await anim.tween({ duration: ms, ease: ease.linear }, (t) => {
			this.lunge = Math.sin(t * Math.PI * 14) * 6 * (1 - t);
			this.kickRope(Math.sin(t * 40) * 40 * (1 - t), 0);
		});
		this.jawTarget = 0;
		this.eyeWideTarget = 0;
	}
	private spinning = false;
	private teased = false;
	crouch() {
		this.legacy?.crouch();
		this.activity();
		this.wake();
		this.comeHome(true);
		this.spinning = true;
		this.teased = false;
		const seq = ++this.spinSeq;
		if (this.reduced || !this.built || this.speed >= 2) {
			// turbo / reduced: a quick coil on the springs only, no acted clip (was 5 % / 1 degree: invisible)
			const a = this.reduced ? 0.5 : 1;
			this.sy.v -= 2.8 * a;
			this.sx.v += 2.4 * a;
			this.oy.v += 300 * a;
			this.ox.v -= 420 * a;
			this.tilt.v -= 1.7 * a;
			this.jawPulse(0.7, 90);
			this.kickRope(-220 * a, 40 * a);
			this.busy(500);
			return;
		}
		// three ways to send the reels, never the same twice running; QUICK keeps the short nod
		const pool = this.speed === 1 ? ['spinNod'] : ['spinPress', 'spinPress', 'spinNod', 'spinWhip'];
		let pick = pool[(Math.random() * pool.length) | 0];
		if (pool.length > 1 && pick === this.lastSpinClip) pick = pool.find((n) => n !== pick)!;
		this.lastSpinClip = pick;
		// then lean in and watch the reels run: the loop fades in under the clip's own fade-out (a hold, no dip to rest)
		void this.play(pick);
		this.follow(pick, 'spinWatch', () => this.spinning && this.spinSeq === seq);
	}
	private spinSeq = 0;
	/** when `from` reaches its fade-out, cross-fade into `to` (unless something else took over meanwhile) */
	private follow(from: string, to: string, ok: () => boolean = () => true) {
		const c = clipOf(from);
		if (!c) return;
		this.later(Math.max(0, (c.dur - (c.fadeOut ?? 0.2)) * 1000 - 20), () => {
			if (this.isPlaying(from) && !this.playing.some((p) => !p.out && p.name !== from) && ok()) void this.play(to);
		});
	}
	/** a spin that paid nothing: at most one reaction in three (never in turbo), alternating moods */
	noWin() {
		if (!this.built || this.reduced || this.speed >= 2 || this.clipPlaying) return;
		this.lossCount++;
		const every = this.speed === 1 ? 5 : 3;
		if (this.lossCount % every !== 0 && Math.random() > 0.15) return;
		const pick = this.lastLossClip === 'shrug' ? 'huff' : 'shrug';
		this.lastLossClip = pick;
		void this.play(pick);
	}
	/** a tumble chain keeps paying: step 1 = gulp, 2+ = greedy wriggle */
	cascade(step: number) {
		if (!this.built || this.reduced || this.speed >= 2) return;
		this.flare(0.8 + Math.min(0.8, step * 0.3));
		if (step <= 0) {
			// first hold: he is still chewing the catch (bite -> chew); start it if the bite was skipped
			if (!this.clipPlaying) void this.play('chew');
			return;
		}
		void this.play(step === 1 ? 'gulp' : 'greedy');
	}
	/** the player changed the bet (dir) to `level` 0..1 of the range */
	betChanged(dir: number, level: number) {
		this.activity();
		this.wake();
		if (this.spinning) return;
		this.lookAt(this.pointer, 700, 2);
		if (this.built && !this.reduced) void this.play(dir > 0 ? 'betUp' : 'betDown');
		if (dir > 0) this.flare(0.4 + level * 1.2);
	}
	/** Lure Bait (ante) switched */
	featureToggled(on: boolean) {
		this.activity();
		this.wake();
		if (this.spinning) return;
		if (this.built && !this.reduced) void this.play(on ? 'perk' : 'betDown');
	}
	speedChanged(level: number) {
		this.activity();
		this.wake();
		this.speed = level;
		if (this.spinning) return;
		if (this.built && !this.reduced) void this.play(level > 0 ? 'gust' : 'stretch');
	}
	/** the player is here: resets the doze timer, a dozing Maw jolts awake */
	activity() {
		this.lastActivity = this.now;
		if (this.dozing) {
			this.dozing = false;
			this.lidTarget = 0;
			this.boredom = 0;
			if (this.built && !this.reduced) void this.play('startle');
			this.later(400, () => this.lookAt(this.pointer, 900, 2));
		}
	}
	reelStop(at: PIXI.PointData, strong: boolean) {
		this.legacy?.reelStop(at, strong);
		this.lookAt(at, strong ? 1400 : 500, strong ? 3 : 1);
		if (strong) {
			// scatter tease: he worries the bonus slips away
			this.expression('worry', 2500);
			if (!this.isPlaying('tease')) void this.play('tease');
			this.teased = true;
			this.eyeWideTarget = 1;
			this.lidTarget = 0;
			this.swim = 1.8;
			// the jolt that starts the tease: head thrown back, body swelling, lure flung up
			const a = this.reduced ? 0.4 : 1;
			this.ox.v += 260 * a;
			this.tilt.v += 1.4 * a;
			this.sy.v += 1.6 * a;
			this.sx.v -= 1.2 * a;
			this.flare(1.1);
			this.kickRope(200 * a, -140 * a);
			if (this.reduced || !this.built) this.jawPulse(0.7, 400);
		} else {
			// every reel that lands: a nod toward it (was 1 degree)
			const a = this.reduced ? 0.4 : this.speed >= 2 ? 0.6 : 1;
			this.tilt.v -= 1.1 * a;
			this.oy.v += 110 * a;
			this.sy.v -= 0.8 * a;
			this.sx.v += 0.6 * a;
		}
		this.busy(strong ? 1500 : 400);
	}
	relax() {
		this.legacy?.relax();
		this.spinning = false;
		this.stop('spinWatch');
		this.stop('tease');
		this.tilt.target = 0;
		this.ox.target = 0;
		this.sx.target = 1;
		this.sy.target = 1;
		this.eyeWideTarget = 0;
		this.swim = 1;
	}
	/** the reels are in. `bonus`: the tease paid off. A failed tease ends in a sulk */
	settled(bonus: boolean) {
		if (this.teased && !bonus) void this.play('sulk');
		this.teased = false;
	}
	/** a winning swarm: lunge at it and bite (global point = the swarm's centre) */
	bite(at: PIXI.PointData) {
		this.lookAt(at, 1100, 3);
		this.comeHome(true);
		this.flare(1);
		if (this.reduced || !this.built) {
			this.jawPulse(0.8, 140);
			return;
		}
		void this.play('biteWin', { target: at, maxReach: BITE_REACH });
		// then he chews it while the amount is on screen (not in turbo: the hold is too short)
		if (this.speed < 2) this.follow('biteWin', 'chew', () => !this.spinning);
	}
	spotted(at: PIXI.PointData, strength = 1) {
		this.legacy?.spotted(at, strength);
		this.lookAt(at, 900, 3);
		this.flare(0.6 + 0.4 * strength);
		this.eyeWideTarget = 1;
		this.later(500, () => (this.eyeWideTarget = 0));
		if (strength >= 0.5 && this.built && !this.reduced && this.speed < 2) {
			// acted recoil (once per ~0.3 s: pearls landing in a row re-flare the lure, they do not restart the jolt)
			if (!this.playing.some((p) => p.name === 'spot' && p.t < 0.3) && !this.isPlaying('tease')) {
				void this.play('spot');
				this.follow('spot', 'spinWatch', () => this.spinning);
			}
		} else {
			const a = (this.reduced ? 0.4 : 1) * (0.5 + strength);
			this.oy.v -= 130 * a;
			this.ox.v += 160 * a;
			this.tilt.v += 0.9 * a;
			this.sy.v += 0.9 * a;
		}
		this.busy(700);
	}
	happy(level = 0.5, at?: PIXI.PointData) {
		this.legacy?.happy(level, at);
		this.wake();
		if (at) this.lookAt(at, 900, 2);
		if (this.built && !this.reduced) {
			void this.play(level >= 0.9 ? 'dance' : 'happy');
			this.flare(0.6 + level * 0.6);
			return;
		}
		const a = 0.7 + level * 1.1;
		this.tilt.v += 1.4 * a;
		this.later(140, () => (this.tilt.v -= 2.2 * a));
		this.later(300, () => (this.tilt.v += 1.4 * a));
		this.oy.v -= 160 * a;
		this.sy.v += 1.0 * a;
		this.sx.v -= 0.7 * a;
		this.jawPulse(0.4 + 0.3 * level, 350);
		this.expression('laugh', 700 + level * 700);
		this.flare(0.6 + level * 0.6);
		this.finBoost = Math.max(this.finBoost, 1);
		if (level >= 0.6) this.bubbles(Math.round(4 + level * 6), 1);
		this.busy(900);
	}
	rearBack() {
		this.legacy?.rearBack();
		this.wake();
		this.comeHome(true);
		this.expression('celebrate', 1800);
		this.tilt.target = 0.16;
		this.ox.target = 34;
		this.sx.target = 0.94;
		this.sy.target = 1.06;
		this.jawTarget = -0.3;
		this.eyeWideTarget = 1;
		this.flare(2);
		this.spark(26);
		this.swim = 2.2;
		this.busy(2000);
	}
	lungeWide() {
		this.legacy?.lungeWide();
		this.tilt.target = -0.06;
		this.ox.target = -10;
		this.sx.target = 1;
		this.sy.target = 1;
		this.ox.v -= 420;
		this.tilt.v -= 1.6;
		this.jawTarget = 1.25;
		this.flare(2.2);
		this.bubbles(12, 1.4);
		this.later(1100, () => this.relax());
	}
	lungeKick() {
		this.legacy?.lungeKick();
		this.ox.v -= 380;
		this.tilt.v -= 1.2;
		this.sx.v += 1.0;
		this.later(900, () => this.relax());
	}
	celebrate(tier: number) {
		this.legacy?.celebrate(tier);
		const a = 0.7 + tier * 0.25;
		this.wake();
		if (this.built && !this.reduced && !this.isPlaying('dance')) {
			void this.play('dance');
			this.flare(1.5 + tier * 0.3);
			return;
		}
		this.expression('celebrate', 1400 + tier * 300);
		this.jawPulse(0.8 + tier * 0.1, 500);
		this.eyeWideTarget = 1;
		this.later(700, () => (this.eyeWideTarget = 0));
		this.oy.v -= 260 * a;
		this.sy.v += 1.6 * a;
		this.sx.v -= 1.1 * a;
		for (let i = 0; i < 2 + tier; i++) this.later(i * 150, () => (this.tilt.v += (i % 2 ? -1 : 1) * 1.6 * a));
		this.flare(1.5 + tier * 0.3);
		this.spark(18 + tier * 8);
		this.bubbles(6 + tier * 3, 1.4);
		this.finBoost = 1.5;
		this.swim = 2.4;
		this.later(1600, () => (this.swim = 1));
		this.busy(1200);
	}
	setBored(level: number) {
		this.legacy?.setBored(level);
		this.boredom = clamp(level);
	}
	wake() {
		this.legacy?.wake();
		if (this.dozing) {
			this.activity();
			return;
		}
		if (this.boredom > 0) {
			this.boredom = 0;
			this.eyeWideTarget = 1;
			this.oy.v -= 120;
			this.later(400, () => (this.eyeWideTarget = 0));
		}
	}
	/**
	 * Play an authored clip (MawClips.ts). A new clip fades the others out; `target` (global) is where `reach`
	 * channels lunge the mouth. Resolves when the clip ends (loops resolve when stopped).
	 */
	play(name: string, opts: { target?: PIXI.PointData; keep?: boolean; maxReach?: number } = {}): Promise<void> {
		const clip = clipOf(name);
		if (!clip || this.legacy || !this.built || this.reduced) return Promise.resolve();
		this.wake();
		// the clip being replaced never leaves faster than 0.12 s, however sharp the new one's attack: no pose pop
		if (!opts.keep) for (const p of this.playing) p.out = Math.min(p.out || 1e9, Math.max(0.12, clip.fadeIn ?? 0.12));
		if (!clip.loop) this.busy(clip.dur * 1000 + 200);
		return new Promise((done) =>
			this.playing.push({ clip, name, t: 0, w: 0, out: 0, ev: 0, target: opts.target ? new PIXI.Point(opts.target.x, opts.target.y) : null, max: opts.maxReach ?? 560, done }),
		);
	}
	/** fade a clip (or every clip) out */
	stop(name?: string) {
		for (const p of this.playing) if (!name || p.name === name) p.out = p.out || p.clip.fadeOut || 0.2;
	}
	isPlaying(name: string) {
		return this.playing.some((p) => p.name === name && !p.out);
	}
	playClip(name = 'dance', _speed = 1.2): Promise<void> {
		return this.play(name === 'roar' ? 'dance' : name);
	}
	stopClip() {
		this.stop();
	}
	get clipPlaying() {
		return this.playing.some((p) => !p.out);
	}

	private clipEvent(e: string) {
		const [k, a, b] = e.split(':');
		if (k === 'chomp') {
			this.jawV -= 30;
			this.lureV -= 200;
		} else if (k === 'bubbles') this.bubbles(+a, 1);
		else if (k === 'spark') this.spark(+a);
		else if (k === 'flare') this.flare(+a);
		else if (k === 'expr') this.expression(a as PoseName, +b);
		else if (k === 'kick') this.kickRope(+a, +b);
		else if (k === 'sfx') this.onSfx(a);
	}

	/** advance the clips and blend their channels into this.c */
	private stepClips(dt: number) {
		const s = dt / 1000;
		for (const ch of CH) this.c[ch] = 0;
		let jw = 0;
		let jv = 0;
		let rw = 0;
		this.reachV.set(0, 0);
		for (let i = this.playing.length - 1; i >= 0; i--) {
			const p = this.playing[i];
			const C = p.clip;
			p.t += s;
			while (C.ev && p.ev < C.ev.length && C.ev[p.ev][0] <= p.t) this.clipEvent(C.ev[p.ev++][1]);
			if (C.loop && p.t >= C.dur) {
				p.t -= C.dur;
				p.ev = 0;
			}
			const fi = C.fadeIn ?? 0.12;
			const fo = C.fadeOut ?? 0.2;
			let w = fi > 0 ? Math.min(1, p.t / fi) : 1;
			if (!C.loop && !p.out && p.t >= C.dur - fo) p.out = fo;
			if (p.out) {
				p.w = Math.max(0, (p.w || w) - s / Math.max(0.01, p.out));
				w = Math.min(w, p.w);
			} else p.w = w;
			if ((p.out && p.w <= 0) || (!C.loop && p.t >= C.dur)) {
				this.playing.splice(i, 1);
				p.done();
				continue;
			}
			const e = w * w * (3 - 2 * w);
			const t = Math.min(p.t, C.dur);
			for (const ch of CH) {
				const k = C.ch[ch];
				if (!k) continue;
				let v = sampleKeys(k, t);
				// rolls end on +-360: wrap, so a fade-out never unwinds the roll backwards
				if (ch === 'rot') v = ((((v + 180) % 360) + 360) % 360) - 180;
				if (ch === 'jaw') {
					jv += v * e;
					jw += e;
				} else if (ch === 'reach') {
					if (p.target) {
						const loc = this.swimLayer.toLocal(p.target, undefined, this.tmp2);
						let vx = loc.x - (MOUTH.x - P0.x);
						let vy = loc.y - (MOUTH.y - P0.y);
						const len = Math.hypot(vx, vy);
						const max = p.max;
						if (len > max) {
							vx *= max / len;
							vy *= max / len;
						}
						this.reachV.x += vx * v * e;
						this.reachV.y += vy * v * e;
						rw = Math.max(rw, Math.max(0, v) * e);
						// the nose points at what it bites
						this.c.rot += clamp(Math.atan2(-vy, -vx), -0.55, 0.55) * Math.max(0, v) * e * (180 / Math.PI);
					}
				} else this.c[ch] += (v - (REST[ch] ?? 0)) * e;
			}
		}
		this.cJawW = Math.min(1, jw);
		this.c.jaw = jw > 0 ? jv / jw : 0;
		this.c.reach = rw;
	}

	// --- interaction ------------------------------------------------------------
	private notice(on: boolean) {
		this.hovered = on;
		if (on) {
			this.wake();
			this.flare(0.5);
			this.eyeWideTarget = 1;
			this.oy.v -= 80;
			this.tilt.v += 0.3;
		} else this.eyeWideTarget = 0;
	}

	private tap() {
		this.activity();
		if (this.now < this.tapCooldown) return;
		this.tapCooldown = this.now + 900;
		this.wake();
		const r = Math.random();
		const kind = r < 0.45 ? 'snap' : r < 0.75 ? 'wiggle' : 'bubbles';
		// every poke gets a face: a laugh on the wiggle / bubbles gags, a startled stare on the snap
		this.expression(kind === 'snap' ? 'worry' : 'laugh', kind === 'snap' ? 650 : 1000);
		if (this.built && !this.reduced) {
			// three gags, each a full piece of acting: snaps at your finger, barrel roll, puffs up like a balloon
			if (kind === 'snap') void this.play('bite', { target: this.pointer.clone() });
			else void this.play(kind === 'wiggle' ? 'roll' : 'puff');
			this.onTap(kind);
			return;
		}
		if (kind === 'snap') {
			this.jawPulse(1.1, 120);
			this.later(140, () => {
				this.jawPulse(-0.5, 160);
				this.jawV -= 25;
				this.ox.v -= 320;
				this.tilt.v -= 1.2;
				this.sx.v += 1.4;
				this.spark(10);
			});
		} else if (kind === 'wiggle') {
			for (let i = 0; i < 4; i++) this.later(i * 110, () => (this.tilt.v += (i % 2 ? -1 : 1) * 2.4));
			this.sy.v += 1.2;
			this.flare(1);
			this.finBoost = 1.5;
		} else {
			this.jawPulse(0.5, 500);
			this.bubbles(10, 1.2);
			this.oy.v -= 140;
		}
		this.onTap(kind);
		this.busy(900);
	}

	// --- fx ---------------------------------------------------------------------
	private rootPoint(local: PIXI.Container, x: number, y: number) {
		local.toGlobal(this.tmp.set(x, y), this.tmp2);
		return this.root.toLocal(this.tmp2, undefined, this.tmp2);
	}
	spark(n: number) {
		if (this.legacy) return this.legacy.spark(n);
		const p = this.rootPoint(this.bulb, 0, 90);
		this.sparks.spawn({ texture: fx.spark(), x: p.x, y: p.y, count: n, speed: [80, 260], drag: 0.1, life: [500, 1000], size: [10, 26], tint: [COLORS.magenta, 0xffd27a, 0xffffff] });
	}
	bubbles(n: number, power = 1) {
		if (this.legacy) return this.legacy.bubbles(n, power);
		if (this.reduced) n = Math.ceil(n / 3);
		const p = this.rootPoint(this.body, MOUTH.x - P0.x - 40 + this.lunge, MOUTH.y - P0.y - 20);
		this.sparks.spawn({
			texture: fx.bubble(),
			x: p.x,
			y: p.y,
			spreadX: 20,
			spreadY: 14,
			count: n,
			angle: -Math.PI / 2 - 0.5 * this.faceDrawn,
			cone: 0.9,
			speed: [60 * power, 200 * power],
			gravity: -160,
			drag: 0.3,
			life: [900, 1700],
			size: [14, 40],
			endSizeRatio: 1.2,
			tint: [0xbff9ff, 0xffffff],
			alpha: 0.75,
		});
	}
	/** push the lure tip (body space px/s) */
	private kickRope(vx: number, vy: number) {
		const n = this.ropeVel.length;
		for (let i = 1; i < n; i++) {
			const w = i / (n - 1);
			this.ropeVel[i].x += vx * w;
			this.ropeVel[i].y += vy * w;
		}
	}

	// --- idle behaviour -----------------------------------------------------------
	private idleAction() {
		const bored = this.boredom > 0.5;
		const r = Math.random();
		if (this.built && Math.random() < 0.45) {
			const pick = bored ? 'stretch' : (['stretch', 'lureCheck', 'lureCheck', 'puff'] as const)[(Math.random() * 4) | 0];
			void this.play(pick);
			return;
		}
		if (bored ? r < 0.45 : r < 0.2) {
			// yawn: slow wide jaw, eyes half shut, head tips back, a few bubbles
			this.jawPulse(1.1, 900);
			this.lidTarget = 0.55;
			this.tilt.target = 0.08;
			this.later(1100, () => {
				this.lidTarget = bored ? 0.35 : 0;
				this.tilt.target = 0;
			});
			this.later(1000, () => this.bubbles(3, 0.5));
			this.busy(1500);
		} else if (r < 0.5) {
			const n = 2 + ((Math.random() * 2) | 0);
			for (let i = 0; i < n; i++)
				this.later(i * 520, () => {
					this.root.toGlobal(this.tmp2.set(rand(-900, -200) * this.faceDrawn, rand(-300, 400)), this.idleGaze);
					this.lookAt(this.idleGaze, 560, 1);
					this.tilt.v += rand(-0.3, 0.3);
				});
			this.busy(n * 520);
		} else if (r < 0.7) {
			for (let i = 0; i < 3; i++) this.later(i * 140, () => this.flare(0.9));
			this.busy(600);
		} else {
			this.jawPulse(0.55, 240);
			this.later(120, () => this.bubbles(5, 0.8));
			this.oy.v += 60;
			this.busy(700);
		}
	}

	/** pick a new spot in the roaming box (mostly short hops, sometimes across the whole box) */
	private roamTick() {
		if (this.reduced || this.now < this.busyUntil || this.now < this.nextRoam || this.excitement > 0.6) return;
		const b = this.roamBox;
		const far = Math.random() < 0.35;
		const home = Math.random() < 0.3;
		if (home) this.goTo(0, 0);
		else if (far) this.goTo(rand(b.x0, b.x1), rand(b.y0, b.y1));
		else this.goTo(clamp(this.pos.x + rand(-200, 200), b.x0, b.x1), clamp(this.pos.y + rand(-110, 110), b.y0, b.y1));
		this.nextRoam = this.now + rand(4500, 9000);
	}

	update(dt: number) {
		if (this.legacy) {
			this.legacy.excitement = this.excitement;
			this.legacy.reduced = this.reduced;
			this.legacy.headroom = this.headroom;
			this.legacy.update(dt);
			this.sparks.update(dt);
			return;
		}
		this.now += dt;
		this.lastDt = dt;
		const now = this.now;
		const amp = this.reduced ? 0.3 : 1;
		const s = dt / 1000;

		for (let i = this.actions.length - 1; i >= 0; i--) {
			if (this.actions[i].at <= now) {
				const a = this.actions[i];
				this.actions.splice(i, 1);
				a.fn();
			}
		}
		this.stepClips(dt);
		const c = this.c;
		// ~30 s without the player: Maw dozes (heavy lids, sinks, slow bubbles) until anything happens
		if (!this.dozing && !this.spinning && now - this.lastActivity > 30000 && now >= this.busyUntil && !this.clipPlaying) {
			this.dozing = true;
			this.boredom = 1;
			this.lidTarget = 0.85;
		}
		if (this.dozing) {
			this.nextIdle = now + 2000;
			this.nextRoam = now + 4000;
			if (Math.random() < dt * 0.0006) this.bubbles(1, 0.3);
		}
		if (now >= this.nextIdle && now >= this.busyUntil && !this.reduced) {
			this.idleAction();
			this.nextIdle = now + rand(2600, 5200) * (this.boredom > 0.5 ? 0.8 : 1);
		}
		this.roamTick();

		// --- facial expression overlays: eased cross-fade (~0.2 s), only the active one stays up ---
		if (this.pose && now >= this.poseUntil) this.pose = null;
		const fk = Math.min(1, dt / 70);
		for (const [name, sp] of Object.entries(this.poses) as [PoseName, PIXI.Sprite][]) {
			const want = name === this.pose ? 1 : 0;
			sp.alpha += (want - sp.alpha) * fk;
			if (Math.abs(want - sp.alpha) < 0.01) sp.alpha = want;
			sp.visible = sp.alpha > 0;
		}

		// --- locomotion: glide along a curved path; thrust on each tail beat, glide between, ease in / out ---
		const P = this.path;
		let dist = 0;
		const T = this.track;
		if (T) {
			// lap: ease in, full speed with a surge on every tail beat, ease out back at the post
			const prof = 0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, Math.max(0.04, T.u)));
			const surge = 0.7 + 0.3 * Math.max(0, Math.sin(this.swimPhase * 2.6 + 0.6));
			const du = (s * 1000 * prof * surge * 1.62) / T.ms;
			T.u = Math.min(1, T.u + du);
			const n = T.pts.length - 1;
			const f = T.u * n;
			const i = Math.min(n - 1, Math.floor(f));
			const a = T.pts[i];
			const b = T.pts[i + 1];
			const fr = f - i;
			const seg = Math.hypot(b.x - a.x, b.y - a.y) || 1;
			const sp = (du * T.len) / Math.max(s, 1e-3);
			this.vel.set(((b.x - a.x) / seg) * sp, ((b.y - a.y) / seg) * sp);
			this.pos.set(a.x + (b.x - a.x) * fr, a.y + (b.y - a.y) * fr);
			dist = T.len * (1 - T.u);
			if (T.u >= 1) {
				this.track = null;
				this.path = null;
				this.pos.set(0, 0);
				this.hoverAt.set(0, 0);
				this.hoverT = 0;
				T.done();
			}
		} else if (P) {
			const backing = this.face === 1 && P.p3.x > P.p0.x;
			const vmax = ((P.fast ? 330 : 190) + this.excitement * 120) * (backing ? 0.55 : 1);
			const prof = 0.22 + 0.78 * Math.sin(Math.PI * Math.min(1, Math.max(0.02, P.u)));
			const surge = 0.5 + 0.5 * Math.max(0, Math.sin(this.swimPhase * 2.6 + 0.6));
			P.u = Math.min(1, P.u + (vmax * prof * surge * s) / P.len);
			const q = bez(P, P.u);
			const d = bezD(P, P.u);
			const dl = Math.hypot(d.x, d.y) || 1;
			const sp = vmax * prof * surge;
			this.vel.set((d.x / dl) * sp, (d.y / dl) * sp);
			this.pos.set(q.x, q.y);
			dist = P.len * (1 - P.u);
			if (P.u >= 1) {
				this.path = null;
				this.hoverAt.copyFrom(this.pos);
				this.hoverT = 0;
			}
		} else {
			// hovering: a slow figure-of-eight drift around the spot, blended in after arrival
			this.hoverT += s;
			const k = Math.min(1, this.hoverT / 1.5);
			const tx = this.hoverAt.x + Math.sin(this.t * 0.55) * 14 * k;
			const ty = this.hoverAt.y + Math.sin(this.t * 1.1) * 7 * k;
			this.vel.set((tx - this.pos.x) / Math.max(s, 1e-3), (ty - this.pos.y) / Math.max(s, 1e-3));
			this.pos.set(tx, ty);
		}
		const speed = Math.hypot(this.vel.x, this.vel.y);
		// facing: an ambush predator keeps his eye on the board. Short hops to the right are done backing off
		// (fins rowing, no turn); he turns round only for a long swim to the right, or on a lap
		const lapping = !!this.track;
		const longRight = !!P && P.len > 420 && P.p3.x - P.p0.x > 300;
		const wantFace = lapping
			? Math.abs(this.vel.x) > speed * 0.3
				? this.vel.x < 0
					? 1
					: -1
				: this.face
			: longRight && this.vel.x > 60 && dist > 160
				? -1
				: (this.vel.x < -30 && dist > 20) || !this.path || !longRight
					? 1
					: this.face;
		this.face = wantFace;
		// the turn: a timed, eased 3/4 turnaround. The side view narrows, the painted FRONT view of Maw takes
		// over at the middle (the mirror swap happens under it), and the other side opens out
		if (this.turnP < 0 && Math.sign(this.faceDrawn) !== this.face) {
			this.turnP = 0;
			this.turnFrom = Math.sign(this.faceDrawn) || 1;
			this.bubbles(4, 0.5);
		}
		let bump = 0;
		if (this.turnP >= 0) {
			this.turnP = Math.min(1, this.turnP + dt / (lapping ? 340 : 460));
			const q = this.turnP;
			const e = (x: number) => x * x * (3 - 2 * x);
			this.faceDrawn = q < 0.5 ? this.turnFrom * (1 - 0.55 * e(q * 2)) : -this.turnFrom * (0.45 + 0.55 * e((q - 0.5) * 2));
			// the front view is fully up through the middle of the turn; the swaps are quick (~2 frames each)
			bump = e(clamp((0.21 - Math.abs(q - 0.5)) / 0.07));
			if (q >= 1) {
				this.turnP = -1;
				this.faceDrawn = -this.turnFrom;
			}
		}
		const turning = (1 - Math.abs(this.faceDrawn)) / 0.55;
		this.swimLayer.position.set(this.pos.x, this.pos.y);
		// depth: eased toward the leg's target (or what the Scene imposes on a lap)
		this.depth += ((this.depthOverride ?? this.depthTarget) - this.depth) * Math.min(1, s * (this.depthOverride !== null ? 8 : 1.1));
		const z = this.depth;
		const ds = 1 + 0.22 * z;
		this.swimLayer.scale.set(Math.sign(this.faceDrawn || 1) * Math.abs(this.faceDrawn) * ds, (1 + turning * 0.05) * ds);
		this.swimLayer.y -= turning * 10;
		const fog = clamp(-z) * 0.62 + turning * 0.18;
		const tint = lerpRGB(0xffffff, 0x3d5f86, Math.min(0.75, fog));
		this.swimLayer.tint = tint;
		const hasFront = this.front.texture !== PIXI.Texture.EMPTY;
		this.swimLayer.alpha = (1 - clamp(-z) * 0.12) * (1 - bump * (hasFront ? 1 : 0.45));
		this.front.visible = hasFront && bump > 0.01;
		if (this.front.visible) {
			const fs = ((CONTENT_H * 0.92) / (this.front.texture.height || 1)) * ds;
			this.front.scale.set(fs * (0.72 + 0.28 * e2(clamp((0.14 - Math.abs(this.turnP - 0.5)) / 0.14))), fs);
			this.front.position.set(this.pos.x + this.body.x * 0, this.pos.y - turning * 10 + this.oy.x);
			this.front.alpha = bump * (1 - clamp(-z) * 0.12);
			this.front.tint = tint;
			this.front.rotation = this.body.rotation * 0.4;
		}

		// swim intensity: idle hover .. travel .. excitement
		const travel = clamp(speed / 160);
		const swimA = (lapping ? 1.5 : 1) * (0.55 + travel * 0.9 + this.excitement * 0.6 + this.finBoost * 0.3) * this.swim * (1 - this.boredom * 0.4);
		const rate = (2.1 + travel * 2.2 + this.excitement * 1.6) * (1 - this.boredom * 0.3);
		this.swimPhase += rate * s * amp;
		this.finPhase += (3.0 + this.excitement * 1.8 + this.finBoost * 1.5 + travel * 1.5) * s * amp;
		this.t += s;
		const t = this.t;

		// blinks
		if (now >= this.nextBlink && this.blinkT < 0) {
			this.blinkT = 0;
			this.nextBlink = now + (Math.random() < 0.2 ? 220 : rand(2200, 5600));
		}
		if (this.blinkT >= 0) {
			this.blinkT += dt;
			const bt = this.blinkT / 150;
			this.blink = bt < 0.5 ? bt * 2 : Math.max(0, 2 - bt * 2);
			if (bt >= 1) {
				this.blinkT = -1;
				this.blink = 0;
			}
		}
		if (this.jawHoldUntil && now >= this.jawHoldUntil) {
			this.jawHoldUntil = 0;
			this.jawTarget = 0;
		}
		const lidRest = Math.max(this.lidTarget, this.boredom * 0.35, c.lid) * (1 - this.eyeWide);
		this.lidLevel += (lidRest - this.lidLevel) * Math.min(1, dt * 0.008);
		this.eyeWide += (Math.max(this.eyeWideTarget, c.eye) - this.eyeWide) * Math.min(1, dt * 0.01);
		this.finBoost = Math.max(0, this.finBoost - dt * 0.0012, c.fin);

		// body springs (+ banking with the vertical travel, nose down when diving)
		this.oy.target = this.boredom * 14;
		for (const sp of [this.tilt, this.sx, this.sy, this.ox, this.oy]) sp.step(dt);
		this.tilt.x = clamp(this.tilt.x, -0.22, this.track ? 0.22 : this.headroom);
		const bob = Math.sin(t * 0.9) * 9 * amp;
		// pitch along the travel: nose down when diving, up when rising (in the facing frame)
		// (on a lap he follows the curve fully: nose up the sides of the machine, down on the dives)
		const pitch = (lapping ? clamp(Math.atan2(this.vel.y, Math.abs(this.vel.x) + 40), -1.15, 1.15) : clamp(Math.atan2(this.vel.y, Math.abs(this.vel.x) + 60) * 0.55, -0.32, 0.32)) * Math.sign(this.faceDrawn || 1);
		this.bankS += (pitch - this.bankS) * Math.min(1, s * (lapping ? 7 : 3));
		const bank = -this.bankS;
		this.body.position.set(this.ox.x + c.x + this.reachV.x, this.oy.x + bob + c.y + this.reachV.y);
		this.body.rotation = this.tilt.x + bank + Math.sin(t * 0.55) * 0.015 * amp + (c.rot * Math.PI) / 180;
		const breathe = 1 + Math.sin(t * 1.7) * 0.008 * amp;
		this.body.scale.set(this.sx.x * (1 - travel * 0.03) * (1 + c.sx), this.sy.x * breathe * (1 + c.sy));

		// jaw: spring with overshoot (a bite snaps and rebounds)
		const jt = this.jawTarget + (c.jaw - this.jawTarget) * this.cJawW;
		this.jawV += ((jt - this.jawOpen) * 420 - this.jawV * 26) * Math.min(s, 0.034);
		this.jawOpen += this.jawV * Math.min(s, 0.034);
		// 0 = rest, shut most of the way (JAW_REST closes the painted gape); 1 = wide; below 0 the teeth lock
		const jo = this.jawOpen;
		this.jaw.rotation = clamp(jo >= 0 ? JAW_REST - jo * (JAW_REST + JAW_WIDE) : JAW_REST - jo * 0.3, -0.4, 0.56);
		this.jaw.x = META._jawPivot.x - P0.x + this.lunge;
		this.mouthL.x = META.mouth.x - P0.x + this.lunge * 0.6;

		const lungeBase = this.lunge;
		this.lunge += c.lunge;
		this.jaw.x += c.lunge;
		this.deform(t, swimA, amp);
		this.lunge = lungeBase;
		this.updateRope(dt, t, amp);
		this.face_(t, dt);

		this.flareLevel = Math.max(0, this.flareLevel - dt * 0.0012);
		if (Math.random() < dt * 0.002 * (1 + this.excitement * 3)) {
			const p = this.rootPoint(this.bulb, rand(-10, 10), 90);
			this.sparks.spawn({ texture: fx.spark(), x: p.x, y: p.y, count: 1, speed: [10, 40], angle: -Math.PI / 2, life: [800, 1400], size: [6, 14], tint: [COLORS.magenta, 0xffd27a] });
		}
		if (!this.reduced && Math.random() < dt * 0.00025 * (1 + this.excitement)) this.bubbles(1, 0.4);
		this.sparks.update(dt);
	}

	/** vertical swim wave at canvas x (body space px) */
	private wave(x: number, t: number, swimA: number) {
		const u = smooth(HEAD_END, TAIL_END + 60, x);
		return Math.sin(this.swimPhase * 2.6 - u * 2.4) * 26 * u * u * swimA + Math.sin(t * 1.1 + u * 2) * 3 - this.c.bend * 85 * u * u;
	}

	private deform(t: number, swimA: number, amp: number) {
		const lunge = this.lunge;
		// body: head rigid, bend grows toward the tail
		this.bodyF!.deform((x, _y, o) => {
			o[0] = lunge * (1 - smooth(HEAD_END, TAIL_END, x));
			o[1] = this.wave(x, t, swimA) * amp;
		});
		// tail fin: rides the end of the body, swings with its slope (lagging), rays ripple
		const yRoot = this.wave(TAIL_ROOT.x, t, swimA) * amp;
		const slope = (this.wave(TAIL_ROOT.x + 8, t, swimA) - this.wave(TAIL_ROOT.x - 8, t, swimA)) / 16;
		const lagSwing = Math.sin(this.swimPhase * 2.6 - 3.1) * 0.13 * swimA * amp + (this.c.tail * Math.PI) / 180;
		const ang = Math.atan(slope) * 1.0 + lagSwing;
		const ca = Math.cos(ang);
		const sa = Math.sin(ang);
		this.tailF!.deform((x, y, o) => {
			const rx = x - TAIL_ROOT.x;
			const ry = y - TAIL_ROOT.y;
			const k = clamp(rx / 220);
			// fan flex: the trailing edge lags and the fan breathes open/closed
			const flex = Math.sin(this.swimPhase * 2.6 - 3.8 - k * 1.5) * 14 * k * k * swimA * amp;
			const fan = 1 + Math.sin(this.swimPhase * 1.3) * 0.05 * k * amp;
			const px = rx * ca - ry * fan * sa;
			const py = rx * sa + ry * fan * ca;
			// the peduncle part (left of the root) overlaps the body: it follows the body's own bend exactly,
			// handing over to the fin's swing past the root, so the overlap never shears
			const m = smooth(TAIL_ROOT.x - 28, TAIL_ROOT.x + 36, x);
			const bo = this.wave(x, t, swimA) * amp;
			o[0] = (px - rx) * m + lunge * (1 - smooth(HEAD_END, TAIL_END, x)) * (1 - m);
			o[1] = (py - ry + yRoot + flex) * m + bo * (1 - m);
		});
		// fins: ripple from their root, carried by the body wave under them
		const fr = this.finPhase;
		this.dorsalF!.deform((x, y, o) => {
			const h = clamp((META.dorsal.y + META.dorsal.h - 6 - y) / META.dorsal.h);
			const w = h * h;
			o[0] = (Math.sin(fr * 1.3 - (x - 600) * 0.012) * 10 + this.tilt.v * -4) * w * amp;
			o[1] = this.wave(x, t, swimA) * amp + Math.sin(fr * 1.3 - (x - 600) * 0.02) * 3 * w * amp;
		});
		this.dorsal2F!.deform((x, y, o) => {
			const h = clamp((META.dorsal2.y + META.dorsal2.h - 6 - y) / META.dorsal2.h);
			o[0] = Math.sin(fr * 1.5 - 0.8 - (x - 880) * 0.02) * 9 * h * h * amp;
			o[1] = this.wave(x, t, swimA) * amp;
		});
		this.ventralF!.deform((x, y, o) => {
			const h = clamp((y - META.ventral.y - 6) / META.ventral.h);
			o[0] = Math.sin(fr * 1.5 + 1.2 - (x - 900) * 0.02) * 10 * h * h * amp;
			o[1] = this.wave(x, t, swimA) * amp;
		});
		// pectoral: rowing stroke about its root, folds on the up-stroke (foreshortening)
		const ph = fr * 1.1;
		this.pec.y = PEC_ROOT.y - P0.y + this.wave(PEC_ROOT.x, t, swimA) * amp;
		this.pec.rotation = (Math.sin(ph) * 0.24 + Math.sin(ph * 2.1 + 0.6) * 0.04) * amp * (1 + this.finBoost * 0.4) - 0.03 + (this.c.pec * Math.PI) / 180;
		this.pec.scale.set(1 - 0.16 * (0.5 + 0.5 * Math.sin(ph + 1.2)) * amp, 1);
	}

	/** lure stalk: chain of points springing to the rest curve, base pinned to the head, lagging the motion */
	private updateRope(dt: number, t: number, amp: number) {
		const s = Math.min(dt, 34) / 1000;
		const n = this.ropePts.length;
		// targets in body space, the idle sway grows to the tip
		const sway = Math.sin(t * 1.3) * 16 * amp + this.lureX;
		this.lureX += (this.lureV * dt) / 1000;
		this.lureV += (0 - this.lureX) * dt * 0.02;
		this.lureV *= Math.pow(0.05, dt / 1000);
		// the points are simulated in body space, but the body itself moves: feed its motion in as inertia
		// body offset + roaming travel (mirrored when facing right), in body px
		const fs = Math.sign(this.faceDrawn || 1);
		const bx = this.body.x + this.pos.x * fs;
		const by = this.body.y + this.pos.y;
		const br = this.body.rotation;
		const prev = this.ropePrevBody;
		const dvx = Math.max(-40, Math.min(40, bx - prev.x));
		const dvy = Math.max(-40, Math.min(40, by - prev.y));
		const dr = br - prev.r;
		prev.x = bx;
		prev.y = by;
		prev.r = br;
		for (let i = 0; i < n; i++) {
			const r = this.ropeRest[i];
			const w = i / (n - 1);
			const tx = r.x + sway * w * w;
			const ty = r.y + Math.abs(sway) * 0.15 * w * w;
			const p = this.ropePts[i];
			const v = this.ropeVel[i];
			if (i === 0) {
				p.set(r.x + this.lunge, r.y);
				continue;
			}
			// inertia: the body moved under the chain -> the chain trails it
			p.x -= dvx * w * 0.9 + dr * (r.y - this.ropeRest[0].y) * w * 0.9;
			p.y -= dvy * w * 0.9 - dr * (r.x - this.ropeRest[0].x) * w * 0.9;
			const k = 240 - 190 * w;
			v.x += ((tx + this.lunge * (1 - w) - p.x) * k - v.x * 9) * s;
			v.y += ((ty - p.y) * k - v.y * 9) * s;
			p.x += v.x * s;
			p.y += v.y * s;
		}
		// keep the stalk length (no stretching), two relaxation passes from the base out
		for (let it = 0; it < 2; it++)
			for (let i = 1; i < n; i++) {
				const a = this.ropePts[i - 1];
				const b = this.ropePts[i];
				const ddx = b.x - a.x;
				const ddy = b.y - a.y;
				const d = Math.hypot(ddx, ddy) || 1;
				const f = this.ropeLen[i] / d;
				b.x = a.x + ddx * f;
				b.y = a.y + ddy * f;
			}
		// bulb hangs at the tip, oriented along the last segment; the glow pulses
		const tip = this.ropePts[n - 1];
		const pre = this.ropePts[n - 2];
		const restA = Math.atan2(this.ropeRest[n - 1].y - this.ropeRest[n - 2].y, this.ropeRest[n - 1].x - this.ropeRest[n - 2].x);
		const a = Math.atan2(tip.y - pre.y, tip.x - pre.x);
		this.bulb.position.copyFrom(tip);
		this.bulb.rotation = a - restA;
		const fl = this.flareLevel;
		const pulse = 0.5 + 0.5 * Math.sin(t * 3.2);
		const hover = this.hovered ? 0.35 : 0;
		const c = this.rootLessBulbCentre();
		this.bulbGlow.position.copyFrom(c);
		// the flare grows the halo a little and brightens it, never into a wash over the body
		const flc = Math.min(fl, 1.4);
		this.bulbGlow.scale.set((CONTENT_H * (0.42 + pulse * 0.06 + flc * 0.16 + hover * 0.12)) / 256);
		this.bulbGlow.alpha = Math.min(0.85, 0.32 + pulse * 0.14 + flc * 0.3 + hover * 0.3);
		this.bulbCore.position.copyFrom(c);
		this.bulbCore.scale.set((CONTENT_H * (0.14 + Math.min(fl, 1.4) * 0.05)) / 256);
		this.bulbCore.alpha = Math.min(0.5, 0.12 + fl * 0.25);
	}
	private ropePrevBody = { x: 0, y: 0, r: 0 };
	private irisRest = new PIXI.Point();
	private bulbC = new PIXI.Point();
	private rootLessBulbCentre() {
		// bulb centre ~92 px below the neck along the bulb's axis (swim-layer space)
		const r = this.bulb.rotation;
		this.bulbC.set(this.bulb.x - Math.sin(r) * 92, this.bulb.y + Math.cos(r) * 92);
		return this.bulbC;
	}

	// --- eye ---------------------------------------------------------------------
	private face_(t: number, dt: number) {
		const ex = EYE.x - P0.x;
		const ey = EYE.y - P0.y;
		let gx: number;
		let gy: number;
		if (this.gaze && this.gaze.until > this.now) {
			gx = this.gaze.x;
			gy = this.gaze.y;
		} else if (this.spinning) {
			// reels running: the eye rides up and down the board in front of him
			this.root.toGlobal(this.tmp2.set(-900 * Math.sign(this.faceDrawn || 1), Math.sin(this.now * 0.007) * 300), this.idleGaze);
			gx = this.idleGaze.x;
			gy = this.idleGaze.y;
		} else if (this.now - this.pointerSeen < 2500) {
			gx = this.pointer.x;
			gy = this.pointer.y;
		} else {
			if (this.now >= this.nextIdleGaze) {
				this.nextIdleGaze = this.now + rand(1200, 2600);
				this.root.toGlobal(this.tmp2.set(rand(-800, -200) * Math.sign(this.faceDrawn || 1), rand(-120, 360)), this.idleGaze);
			}
			gx = this.idleGaze.x;
			gy = this.idleGaze.y;
		}
		const lp = this.body.toLocal(this.tmp2.set(gx, gy), undefined, this.tmp2);
		let dx = lp.x - ex;
		let dy = lp.y - ey;
		const d = Math.hypot(dx, dy) || 1;
		const reach = Math.min(1, d / 150);
		dx = (dx / d) * reach;
		dy = (dy / d) * reach;
		// saccade-like: fast toward the target, no drift
		const k = Math.min(1, dt * 0.02);
		this.pupilX += (dx * 20 - this.pupilX) * k;
		this.pupilY += (dy * 5 - this.pupilY) * k;
		// only the pupil moves, inside the iris (an ellipse a bit smaller than the iris); it dilates when excited
		const Ei = META._eye;
		const gx2 = clamp(this.pupilX / 20, -1, 1);
		const gy2 = clamp(this.pupilY / 5, -1, 1);
		const tx2 = gx2 * Ei.rx * 0.55;
		const ty2 = gy2 * Ei.ry * 0.32;
		this.pupilS.position.set(tx2, ty2);
		const dil = 1 + this.eyeWide * 0.25 - this.excitement * 0.12;
		this.pupilS.scale.set((META.pupil.w / (this.pupilS.texture.width || 1)) * dil * (1 - Math.abs(gx2) * 0.12), (META.pupil.h / (this.pupilS.texture.height || 1)) * dil);
		// a wide eye BULGES (the pupil alone does not read at game size)
		this.eye.scale.set(1 + this.eyeWide * 0.14);
		const lid = clamp(Math.max(this.lidLevel, this.blink));
		const E = META._eye;
		const lh = E.ry * 2 + 6;
		// lid bottom edge travels from above the socket to its lower rim
		const edge = -E.ry - 2 + lid * (E.ry * 2 + 6);
		this.lidS.y = edge - lh;
		this.lidS.visible = lid > 0.01;
		this.lash.visible = lid > 0.01;
		if (lid > 0.01) {
			this.lash.clear().moveTo(-E.rx - 4, edge).quadraticCurveTo(0, edge + 5, E.rx + 4, edge).stroke({ color: 0x070b18, width: 4, alpha: 0.9 });
		}
	}
}

/** Catmull-Rom through `pts`, resampled to n evenly spaced points. */
function resample(pts: PIXI.Point[], n: number) {
	const dense: PIXI.Point[] = [];
	for (let i = 0; i < pts.length - 1; i++) {
		const p0 = pts[Math.max(0, i - 1)];
		const p1 = pts[i];
		const p2 = pts[i + 1];
		const p3 = pts[Math.min(pts.length - 1, i + 2)];
		for (let k = 0; k < 12; k++) {
			const t = k / 12;
			const t2 = t * t;
			const t3 = t2 * t;
			const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
			dense.push(new PIXI.Point(f(p0.x, p1.x, p2.x, p3.x), f(p0.y, p1.y, p2.y, p3.y)));
		}
	}
	dense.push(pts[pts.length - 1].clone());
	const cum = [0];
	for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
	const total = cum[cum.length - 1];
	const out: PIXI.Point[] = [];
	let j = 0;
	for (let i = 0; i < n; i++) {
		const target = (total * i) / (n - 1);
		while (j < cum.length - 2 && cum[j + 1] < target) j++;
		const f = (target - cum[j]) / (cum[j + 1] - cum[j] || 1);
		out.push(new PIXI.Point(dense[j].x + (dense[j + 1].x - dense[j].x) * f, dense[j].y + (dense[j + 1].y - dense[j].y) * f));
	}
	return out;
}

const e2 = (x: number) => x * x * (3 - 2 * x);

function lerpRGB(a: number, b: number, t: number) {
	t = t < 0 ? 0 : t > 1 ? 1 : t;
	const ch = (sh: number) => Math.round(((a >> sh) & 255) + ((((b >> sh) & 255) - ((a >> sh) & 255)) * t));
	return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

type Path = { p0: PIXI.PointData; p1: PIXI.PointData; p2: PIXI.PointData; p3: PIXI.PointData; u: number; len: number; fast: boolean };
function bez(P: Path, t: number) {
	const a = (1 - t) ** 3;
	const b = 3 * (1 - t) ** 2 * t;
	const c = 3 * (1 - t) * t * t;
	const d = t ** 3;
	return { x: a * P.p0.x + b * P.p1.x + c * P.p2.x + d * P.p3.x, y: a * P.p0.y + b * P.p1.y + c * P.p2.y + d * P.p3.y };
}
function bezD(P: Path, t: number) {
	const a = 3 * (1 - t) ** 2;
	const b = 6 * (1 - t) * t;
	const c = 3 * t * t;
	return {
		x: a * (P.p1.x - P.p0.x) + b * (P.p2.x - P.p1.x) + c * (P.p3.x - P.p2.x),
		y: a * (P.p1.y - P.p0.y) + b * (P.p2.y - P.p1.y) + c * (P.p3.y - P.p2.y),
	};
}
