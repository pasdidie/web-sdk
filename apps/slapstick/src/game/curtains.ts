/**
 * Stage curtains: impulses for the cloth simulation (CurtainCloth.svelte).
 *
 * curtainGust(side, strength, dir?) pushes the drapes on one side ('left',
 * 'right', 'top' or 'both'): strength ~0.3 = a draught (something walking past
 * behind/in front), 1 = a strong billow. dir: +1 pushes toward the stage
 * centre, -1 toward the wings (default: away from the centre, i.e. outward
 * puff). Anything can call it — e.g. an actor slipping out from behind a
 * curtain (rats) gusts that side as it passes.
 */
export type CurtainSide = 'left' | 'right' | 'top' | 'both';
export type CurtainImpulse = { side: CurtainSide; strength: number; dir: number };

const listeners = new Set<(i: CurtainImpulse) => void>();

export const onCurtainGust = (fn: (i: CurtainImpulse) => void) => {
	listeners.add(fn);
	return () => listeners.delete(fn);
};

export const curtainGust = (side: CurtainSide, strength = 0.5, dir = -1) => {
	for (const fn of listeners) fn({ side, strength, dir });
};

// dev only: window.__gust('left', 1) to inspect the cloth (dropped from production builds)
if (import.meta.env.DEV) (globalThis as any).__gust = curtainGust;
