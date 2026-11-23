/**
 * Where things stand on the painted theatre (user review: the board did not
 * sit on the cinema screen, Pip and his camera floated above the stage, and
 * free spins were worse: bg_free's screen and floor are lower and wider).
 * Everything is measured on the background art (1376x768, both landscape
 * backgrounds) and mapped to main-layout coordinates through the same
 * "cover" fit BackgroundSprite uses, so it stays glued to the painting at any
 * canvas size.
 */
import { stateLayoutDerived } from './stateLayout';

const BG = { width: 1376, height: 768 };

type Stage = {
	// the cinema screen (px on the art)
	screen: { x0: number; y0: number; x1: number; y1: number };
	// stage floor where feet rest (px on the art): on the lit planks, a little in
	// front of the line where the curtains meet the floor (base lit band 600-622,
	// free spins 680-702), so they stand ON the stage, not on its back edge
	floorY: number;
	pipX: number;
	cameraX: number;
};

export const STAGES: Record<'basegame' | 'freegame', Stage> = {
	basegame: { screen: { x0: 388, y0: 168, x1: 990, y1: 550 }, floorY: 611, pipX: 300, cameraX: 210 },
	freegame: { screen: { x0: 357, y0: 248, x1: 1020, y1: 628 }, floorY: 692, pipX: 268, cameraX: 180 },
};

/** background-art px -> main-layout coordinates (landscape / desktop) */
// portrait base theatre (bg_theatre_portrait.png, 768x1376); in portrait the
// free spins still draw the landscape bg_free (cover), so STAGES.freegame applies
export const PORTRAIT_BASE = { bg: { width: 768, height: 1376 }, screen: { x0: 160, y0: 450, x1: 610, y1: 830 }, floorY: 975, pipX: 150 };

export const artToMain = (px: number, py: number, bg: { width: number; height: number } = BG) => {
	const canvas = stateLayoutDerived.canvasSizes();
	const main = stateLayoutDerived.mainLayout();
	const ratio = bg.width / bg.height;
	const byWidth = { width: canvas.width, height: canvas.width / ratio };
	const cover = byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
	return {
		x: main.width / 2 + ((px / bg.width - 0.5) * cover.width) / main.scale,
		y: main.height / 2 + ((py / bg.height - 0.5) * cover.height) / main.scale,
		// art px -> main units
		k: cover.width / bg.width / main.scale,
	};
};

/**
 * Monsieur Pip's camera, in his rig units (1000 = his height, origin between
 * his boots at his mark). Shared by PipPuppet and StageShadow. At rest the
 * camera stands clear of him (user review: they overlapped); to crank he
 * steps PIP_CRANK_STEP toward it, which puts him exactly where the crank
 * reach was tuned (camera 200 units to his left).
 */
export const PIP_CAMERA = { x: -330, scale: 1.15 * 0.62 * (938 / 700) };
export const PIP_CRANK_STEP = -130;
