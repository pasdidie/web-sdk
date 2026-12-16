/**
 * The bonus features' camera pull-back (user: "lors des minis jeux, le plan de
 * la machine prenne du recul avec une vue un peu d'en haut et qu'on puisse voir
 * un public animé enjoué").
 *
 * t = 0 is the normal stage view, t = 1 the wide shot from the balcony
 * (assets/raw/bg_house_wide.png, tools/assets/build_house_wide.py). The move
 * is a dolly: the whole stage view (theatre painting, frame, board, Pip) and
 * the wide house painting are both locked to the machine frame, whose size and
 * centre are interpolated between the two shots (game/stage.ts applies it in
 * bgCoverRect, so everything placed through artToMain follows). The stage
 * view fades out early in the move, the house painting takes over around it.
 */
import { prefersReducedMotion } from './animationConfig';

export const houseCam = $state({
	t: 0,
	// the theatre whose frame box the shot is locked to (set when the move starts)
	ref: 'freegame' as 'basegame' | 'freegame',
	// judge round 8: the wide shot keeps the board big (frame ~52 %), so the
	// entry plays a reveal: the camera pulls back further (0..1 = up to ~22 %
	// smaller) to show the whole house, holds, then pushes in to the playing shot
	reveal: 0,
	// round 5b (A7): a camera move is running (the HUD plaques wait for it to settle before they fade in)
	moving: false,
	// round 3b (judges: two theatres swapped / ghosted at the start of the
	// pull-back): while a bonus feature runs in the wide shot, the stage view IS
	// the house painting, framed on its own stage. Set behind the closed curtain,
	// so the pull-back is one continuous move on one painting.
	stage: false,
	// 0..1, eased: how much the house painting has taken the stage (the hem of
	// the closed curtain leaves the stage floor in view: no one-frame swap)
	stageMix: 0,
});

let mixRaf = 0;
/** the bonus feature takes / leaves the house painting's stage (call behind the closed curtain) */
export const setHouseStage = (on: boolean, ms = 260) => {
	houseCam.stage = on;
	cancelAnimationFrame(mixRaf);
	const from = houseCam.stageMix;
	const to = on ? 1 : 0;
	if (from === to) return;
	if (prefersReducedMotion() || ms <= 0) {
		houseCam.stageMix = to;
		return;
	}
	const t0 = performance.now();
	const tick = (now: number) => {
		const u = Math.min(1, (now - t0) / ms);
		houseCam.stageMix = from + (to - from) * u * u * (3 - 2 * u);
		if (u < 1) mixRaf = requestAnimationFrame(tick);
	};
	mixRaf = requestAnimationFrame(tick);
};

let revealRaf = 0;
const smooth = (u: number) => u * u * (3 - 2 * u);
const cubicIO = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
/** the entry reveal: out with the move, hold on the full house, in to the playing shot */
export const houseReveal = (ms: number) => {
	cancelAnimationFrame(revealRaf);
	if (prefersReducedMotion() || ms <= 0) {
		houseCam.reveal = 0;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => {
		const t0 = performance.now();
		const tick = (now: number) => {
			const u = Math.min(1, (now - t0) / ms);
			// round 4 (animation supervisor: three moves in 2 s, no hold): out in the
			// first 30 %, a real hold on the full house, then a slow settle
			houseCam.reveal = u < 0.3 ? cubicIO(u / 0.3) : u < 0.55 ? 1 : 1 - cubicIO((u - 0.55) / 0.45);
			if (u < 1) revealRaf = requestAnimationFrame(tick);
			else {
				houseCam.reveal = 0;
				resolve();
			}
		};
		revealRaf = requestAnimationFrame(tick);
	});
};

let raf = 0;
let resolveRun: (() => void) | null = null;

const easeInOutCubic = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2);
// out: smooth, with a small overshoot past the target then settle
const easeOutSettle = (u: number) => {
	const c1 = 1.2;
	const c3 = c1 + 1;
	return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2;
};

/** animate the camera to `target` (0 or 1); resolves when it has settled */
export const houseCamTo = (target: 0 | 1, ms: number, ref?: 'basegame' | 'freegame') => {
	if (ref) houseCam.ref = ref;
	cancelAnimationFrame(raf);
	resolveRun?.();
	resolveRun = null;
	const from = houseCam.t;
	houseCam.moving = false;
	if (from === target) return Promise.resolve();
	if (prefersReducedMotion() || ms <= 0) {
		houseCam.t = target;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => {
		resolveRun = resolve;
		houseCam.moving = true;
		const t0 = performance.now();
		// round 4: one move, cubicInOut both ways (the overshoot read as a second move)
		const ease = easeInOutCubic;
		const tick = (now: number) => {
			const u = Math.min(1, (now - t0) / ms);
			houseCam.t = from + (target - from) * ease(u);
			if (u < 1) raf = requestAnimationFrame(tick);
			else {
				houseCam.t = target;
				houseCam.moving = false;
				resolveRun = null;
				resolve();
			}
		};
		raf = requestAnimationFrame(tick);
	});
};
