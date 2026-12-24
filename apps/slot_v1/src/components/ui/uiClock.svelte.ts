/**
 * One shared animation clock for the bar pieces (seconds, rAF-driven), so the
 * dozen buttons do not each run their own requestAnimationFrame loop.
 */
import { prefersReducedMotion } from '../../game/animationConfig';

let now = $state(0);
let started = false;

export const uiClock = {
	get t() {
		if (!started && typeof window !== 'undefined') {
			started = true;
			if (!prefersReducedMotion()) {
				const tick = (ms: number) => {
					now = ms / 1000;
					requestAnimationFrame(tick);
				};
				requestAnimationFrame(tick);
			}
		}
		return now;
	},
};

/** eased approach toward a goal, frame-rate independent */
export const approach = (value: number, goal: number, rate: number, dt: number) => value + (goal - value) * Math.min(1, dt * rate);
