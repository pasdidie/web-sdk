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
});

let revealRaf = 0;
const smooth = (u: number) => u * u * (3 - 2 * u);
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
			houseCam.reveal = u < 0.4 ? smooth(u / 0.4) : u < 0.62 ? 1 : 1 - smooth((u - 0.62) / 0.38);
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
	if (from === target) return Promise.resolve();
	if (prefersReducedMotion() || ms <= 0) {
		houseCam.t = target;
		return Promise.resolve();
	}
	return new Promise<void>((resolve) => {
		resolveRun = resolve;
		const t0 = performance.now();
		const ease = target > from ? easeOutSettle : easeInOutCubic;
		const tick = (now: number) => {
			const u = Math.min(1, (now - t0) / ms);
			houseCam.t = from + (target - from) * ease(u);
			if (u < 1) raf = requestAnimationFrame(tick);
			else {
				houseCam.t = target;
				resolveRun = null;
				resolve();
			}
		};
		raf = requestAnimationFrame(tick);
	});
};
