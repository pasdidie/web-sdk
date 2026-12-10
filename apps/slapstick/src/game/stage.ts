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
import { houseCam } from './houseCam.svelte';
import HOUSE from './house.json';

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
	// where the VISIBLE machine frame may sit (art px): inside the inner bulb
	// rows of the arch / pillars and above the footlights (user review: the
	// frame covered the footlights and the inner arch bulbs)
	frameBox: { x0: number; y0: number; x1: number; y1: number };
};

export const STAGES: Record<'basegame' | 'freegame', Stage> = {
	basegame: { screen: { x0: 388, y0: 168, x1: 990, y1: 550 }, floorY: 611, pipX: 152, cameraX: 260, frameBox: { x0: 356, y0: 138, x1: 1022, y1: 568 } },
	freegame: { screen: { x0: 357, y0: 248, x1: 1020, y1: 628 }, floorY: 692, pipX: 118, cameraX: 226, frameBox: { x0: 352, y0: 236, x1: 1026, y1: 660 } },
};

/** background-art px -> main-layout coordinates (landscape / desktop) */
// portrait base theatre (bg_theatre_portrait.png, 768x1376); in portrait the
// free spins still draw the landscape bg_free (cover), so STAGES.freegame applies.
// Guideline 25 (390 px phone: top ~40 % was empty curtain swag, Pip small and
// over the frame): the portrait painting is LIFTED by PORTRAIT_LIFT canvas
// widths. The swag leaves the top of the screen, the cinema screen (and the
// board fitted on it) rides up, and the auditorium floor in front of the stage,
// before hidden under the bet bar, becomes Pip's spot: he stands downstage,
// bigger, below the frame. The strip the lift uncovers at the bottom is under
// the opaque two-row desk (its height is ~0.44 canvas widths).
export const PORTRAIT_LIFT = 0.4;
export const PORTRAIT_BASE = {
	bg: { width: 768, height: 1376 },
	screen: { x0: 160, y0: 450, x1: 610, y1: 830 },
	// Pip: auditorium floor, downstage of the apron (art 1170-1376)
	floorY: 1292,
	// the stage planks (rats run there, out of the drapes)
	stageFloorY: 975,
	pipX: 168,
	// Pip's height in art px (shrinks if it would reach the frame)
	pipHeight: 560,
	// pass D: a little wider, the frame may reach the inner edge of the pillars
	// pass G2 (judge round 3: on a 390 px phone the board was small with a big
	// empty floor under it): 15 % wider, over the pillars' inner bulbs, and
	// centred a little lower into the floor; Pip keeps the floor under it
	// pass H2 (judge round 4: "big empty stage gap, Pip ~30 % of the height"):
	// the frame rides 70 art px higher (still under the hanging marquee sign),
	// the floor it frees goes to Pip
	frameBox: { x0: 73, y0: 330, x1: 695, y1: 970 },
};

type Canvas = { width: number; height: number };
/** cover rect of a background in canvas px; the portrait theatre is lifted */
const rawCover = (canvas: Canvas, artW: number, artH: number) => {
	const ratio = artW / artH;
	const byWidth = { width: canvas.width, height: canvas.width / ratio };
	const size = byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
	const lift = artW === PORTRAIT_BASE.bg.width && artH === PORTRAIT_BASE.bg.height ? PORTRAIT_LIFT * canvas.width : 0;
	return { x: canvas.width / 2 - size.width / 2, y: canvas.height / 2 - size.height / 2 - lift, w: size.width, h: size.height, artW, artH };
};

// ---------------------------------------------------------------- wide shot
// Bonus features: the camera pulls back to the balcony (game/houseCam.svelte.ts).
// Both shots are locked to the machine frame: its VISIBLE height (stateGame
// FRAME_GEOM, aspect ~1.467) and centre are interpolated, and every landscape
// theatre rect is moved by the same similarity, so the board, Pip and the
// painting dolly together. The house painting (tools/assets/build_house_wide.py)
// has its painted screen under the frame at t = 1.
const FRAME_ASPECT = 1.467;
// the frame covers the painted screen with its mouldings (7 % margin)
const HOUSE_FRAME_H = (HOUSE.screen.y1 - HOUSE.screen.y0) * 1.07;
const HOUSE_FC = { x: (HOUSE.screen.x0 + HOUSE.screen.x1) / 2, y: (HOUSE.screen.y0 + HOUSE.screen.y1) / 2 };
// wide shot on desktop: frame ~41 % of the canvas height, centred a little
// above the middle (the stalls and the front row show under it)
export const WIDE = { frameFrac: 0.41, centreY: 0.33 };

type Shot = { cF: { x: number; y: number }; sF: number; cH: { x: number; y: number }; sH: number; k: number };
const wideShot = (canvas: Canvas): Shot | null => {
	// phones (portrait, landscape, the compact popout) keep the stage view: the
	// board would get too small
	if (stateLayoutDerived.layoutType() !== 'desktop') return null;
	const r = rawCover(canvas, BG.width, BG.height);
	const box = STAGES[houseCam.ref].frameBox;
	const ax = r.x + (box.x0 / BG.width) * r.w;
	const ay = r.y + (box.y0 / BG.height) * r.h;
	const bx = r.x + (box.x1 / BG.width) * r.w;
	const by = r.y + (box.y1 / BG.height) * r.h;
	const sF = Math.min((bx - ax) / FRAME_ASPECT, by - ay);
	const cF = { x: (ax + bx) / 2, y: (ay + by) / 2 };
	const cH = { x: cF.x, y: WIDE.centreY * canvas.height };
	// canvas px per house art px; the house must always cover the canvas
	const k = Math.max(
		(WIDE.frameFrac * canvas.height) / HOUSE_FRAME_H,
		cH.x / HOUSE_FC.x,
		(canvas.width - cH.x) / (HOUSE.width - HOUSE_FC.x),
		cH.y / HOUSE_FC.y,
		(canvas.height - cH.y) / (HOUSE.height - HOUSE_FC.y),
	);
	const sH = HOUSE_FRAME_H * k;
	// nothing to pull back from (very wide or very short canvases)
	if (sH > sF * 0.92) return null;
	return { cF, sF, cH, sH, k };
};

/** can the current canvas take the wide shot (for the shot locked to houseCam.ref)? */
export const houseWideAvailable = () => !!wideShot(stateLayoutDerived.canvasSizes());

/** the camera at its current t, or null for the plain stage view */
export const houseShot = (canvas: Canvas) => {
	const t = houseCam.t;
	if (t <= 0) return null;
	const shot = wideShot(canvas);
	if (!shot) return null;
	const c = { x: shot.cF.x + (shot.cH.x - shot.cF.x) * t, y: shot.cF.y + (shot.cH.y - shot.cF.y) * t };
	const size = shot.sF + (shot.sH - shot.sF) * t;
	return { ...shot, c, size, t };
};

/** the house painting's rect in canvas px (null: not shown) */
export const houseRect = (canvas: Canvas, parallax = 0) => {
	const s = houseShot(canvas);
	if (!s) return null;
	// near planes (front row) move faster: extra scale that vanishes at t = 1
	const f = (s.size / s.sH) * (1 + parallax * Math.max(0, 1 - s.t));
	return {
		x: s.c.x + (s.cH.x - HOUSE_FC.x * s.k - s.cH.x) * f,
		y: s.c.y + (s.cH.y - HOUSE_FC.y * s.k - s.cH.y) * f,
		w: HOUSE.width * s.k * f,
		h: HOUSE.height * s.k * f,
		k: s.k * f,
	};
};

/** the stage view's opacity during the move (it is gone by mid-move) */
export const stageAlpha = (canvas: Canvas) => {
	const s = houseShot(canvas);
	if (!s) return 1;
	return 1 - Math.min(1, Math.max(0, s.t / 0.55)) ** 1.3;
};

/** cover rect of a background in canvas px; the portrait theatre is lifted;
 *  during the bonus pull-back the landscape theatres follow the camera */
export const bgCoverRect = (canvas: Canvas, artW: number, artH: number) => {
	const r = rawCover(canvas, artW, artH);
	if (artW !== BG.width || artH !== BG.height) return r;
	const s = houseShot(canvas);
	if (!s) return r;
	const f = s.size / s.sF;
	return { ...r, x: s.c.x + (r.x - s.cF.x) * f, y: s.c.y + (r.y - s.cF.y) * f, w: r.w * f, h: r.h * f };
};

/** background-art px -> main-layout coordinates (landscape / desktop);
 *  fixed: ignore the camera (the hanging marquee sign stays put) */
export const artToMain = (px: number, py: number, bg: { width: number; height: number } = BG, fixed = false) => {
	const canvas = stateLayoutDerived.canvasSizes();
	const main = stateLayoutDerived.mainLayout();
	const r = fixed ? rawCover(canvas, bg.width, bg.height) : bgCoverRect(canvas, bg.width, bg.height);
	// canvas px -> main units (main is centred on the canvas, scaled by main.scale)
	return {
		x: main.width / 2 + (r.x + (px / bg.width) * r.w - canvas.width / 2) / main.scale,
		y: main.height / 2 + (r.y + (py / bg.height) * r.h - canvas.height / 2) / main.scale,
		// art px -> main units
		k: r.w / bg.width / main.scale,
	};
};

/**
 * Monsieur Pip's camera, in his rig units (1000 = his height, origin between
 * his boots at his mark). Shared by PipPuppet and StageShadow. At rest the
 * camera stands clear of him (user review: they overlapped); to crank he
 * steps PIP_CRANK_STEP toward it, which puts him exactly where the crank
 * reach was tuned (camera 200 units to his left).
 */
// v4: the camera stands to Pip's screen-RIGHT (world x > 0, rig units), clear of
// him at rest (tripod's left foot ~162 units left of its centre, Pip ~100 wide);
// to crank he steps toward it. PIP_CRANK_STEP is in the mirrored puppet space
// (PipPuppet.svelte), where the camera is at -x. The crank knob sits on the
// camera's left flank (Pip's side): a 50 step leaves it ~217 from his body, the
// reach the crank IK was tuned for.
export const PIP_CAMERA = { x: 285, scale: 1.15 * 0.62 * (938 / 700) };
export const PIP_CRANK_STEP = -50;
