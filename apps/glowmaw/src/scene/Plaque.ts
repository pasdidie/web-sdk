import * as PIXI from 'pixi.js';

import { COLORS } from './theme';
import { hasArt, tex } from './textures';

/**
 * Themed panel. Uses the Gemini plaque art as a nine-slice when present
 * (`ui_plaque`, slice margins in PLAQUE_SLICE), otherwise a layered vector
 * fallback (deep gradient, inner glow line, bright rim).
 */
export type Slice = { left: number; right: number; top: number; bottom: number; rim?: number; uniform?: boolean };
/** ui_plaque (1000x481): visible ornate rim ~50 px all round, slices a bit larger to keep the corner pearls whole */
export const PLAQUE_SLICE: Slice = { left: 90, right: 90, top: 80, bottom: 80, rim: 50 };
/** ui2_plaque (904x429, the v2 kit drawn on the frame's style): rim ~60 px, coral crest in the top middle */
export const PLAQUE2_SLICE: Slice = { left: 130, right: 130, top: 120, bottom: 90, rim: 70 };
/** Rim never takes more than this share of the plaque height, so small plaques keep room for text. */
const MAX_RIM_SHARE = 0.17;

export class Plaque extends PIXI.Container {
	private nine?: PIXI.NineSliceSprite;
	private g = new PIXI.Graphics();
	private glass = new PIXI.Graphics();
	private w = 100;
	private h = 50;
	constructor(private accent = COLORS.cyan, private artKey = 'ui2_plaque', private slice: Slice = PLAQUE2_SLICE) {
		super();
		this.addChild(this.g);
		this.refreshArt();
	}

	refreshArt() {
		// Plaques are built before Scene.setAssets(): choose the v2 art or its legacy fallback only once
		// textures are known, never in the constructor (that locked every plaque on the vector fallback).
		if (!this.nine && this.artKey === 'ui2_plaque' && !hasArt('ui2_plaque') && hasArt('ui_plaque')) {
			this.artKey = 'ui_plaque';
			this.slice = PLAQUE_SLICE;
		}
		if (hasArt(this.artKey) && !this.nine) {
			this.nine = new PIXI.NineSliceSprite({ texture: tex(this.artKey), leftWidth: this.slice.left, rightWidth: this.slice.right, topHeight: this.slice.top, bottomHeight: this.slice.bottom });
			this.addChildAt(this.nine, 0);
			this.addChildAt(this.glass, 1);
			this.g.visible = false;
		}
		this.resize(this.w, this.h);
	}

	resize(w: number, h: number) {
		this.w = w;
		this.h = h;
		if (this.nine && this.slice.uniform) {
			// ornate art that must not be sliced: fit the width, keep the aspect, centre vertically
			const t = this.nine.texture;
			const k = w / t.width;
			this.nine.scale.set(k);
			this.nine.width = t.width;
			this.nine.height = t.height;
			this.nine.x = -w / 2;
			this.nine.y = (-t.height * k) / 2;
			return;
		}
		if (this.nine) {
			const rim = this.slice.rim ?? Math.max(this.slice.top, this.slice.bottom);
			const k = Math.min(1, h / (this.slice.top + this.slice.bottom), w / (this.slice.left + this.slice.right), (h * MAX_RIM_SHARE) / rim);
			this.nine.scale.set(k);
			this.nine.width = w / k;
			this.nine.height = h / k;
			this.nine.x = -w / 2;
			this.nine.y = -h / 2;
			if (this.artKey === 'ui2_plaque') {
				// the kit's glass reads flat grey once stretched: deepen it to the abyss navy under the text
				// (window of ui2_plaque in source px: 62 left/right, 95 top under the crest, 74 bottom)
				this.glass
					.clear()
					.roundRect(-w / 2 + 62 * k, -h / 2 + 95 * k, w - 124 * k, h - (95 + 74) * k, 10 * k)
					.fill({ color: 0x03101e, alpha: 0.62 });
			}
			return;
		}
		const g = this.g;
		g.clear();
		const r = Math.min(h * 0.32, 26);
		const grad = new PIXI.FillGradient(0, 0, 0, 1);
		grad.addColorStop(0, 0x0d3348);
		grad.addColorStop(0.5, 0x06182b);
		grad.addColorStop(1, 0x030b18);
		g.roundRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, r + 3).fill({ color: 0x000000, alpha: 0.55 });
		g.roundRect(-w / 2, -h / 2, w, h, r).fill(grad);
		g.roundRect(-w / 2, -h / 2, w, h, r).stroke({ color: this.accent, width: 2.5, alpha: 0.95 });
		g.roundRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10, r - 4).stroke({ color: this.accent, width: 1, alpha: 0.3 });
		g.moveTo(-w / 2 + r, -h / 2 + 1.5).lineTo(w / 2 - r, -h / 2 + 1.5).stroke({ color: 0xffffff, width: 1.5, alpha: 0.5 });
	}
}
