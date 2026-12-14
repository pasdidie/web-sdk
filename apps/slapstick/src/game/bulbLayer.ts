import * as PIXI from 'pixi.js';

/**
 * perf (review 6 "Performance issues"): painted bulb light patches as plain Pixi
 * sprites that a rAF loop lights directly. Each bulb is two additive passes of its
 * own patch (the second only above full light, and skipped while dark), the same
 * look as the former reactive <BaseSprite> pairs without a props sync per frame.
 */
export function createBulbLayer() {
	const layer = new PIXI.Container({ eventMode: 'none' });
	let lo: PIXI.Sprite[] = [];
	let hi: PIXI.Sprite[] = [];
	return {
		layer,
		build(textures: PIXI.Texture[]) {
			layer.removeChildren().forEach((c) => c.destroy());
			const mk = (t: PIXI.Texture) => {
				const s = new PIXI.Sprite({ texture: t, blendMode: 'add', alpha: 0 });
				layer.addChild(s);
				return s;
			};
			lo = textures.map(mk);
			hi = textures.map(mk);
		},
		get count() {
			return lo.length;
		},
		place(i: number, x: number, y: number, w: number, h: number) {
			for (const s of [lo[i], hi[i]]) {
				s.x = x;
				s.y = y;
				s.width = w;
				s.height = h;
			}
		},
		/** v: light level times its gain (1 = full patch, up to 2 = both passes) */
		light(i: number, v: number) {
			lo[i].alpha = Math.max(0, Math.min(1, v));
			const h = Math.max(0, Math.min(1, v - 1));
			hi[i].alpha = h;
			// round 3 (perf): no per-frame visible toggles (each one rebuilt the whole
			// render instruction set); an alpha-0 sprite just batches
		},
		destroy() {
			layer.destroy({ children: true });
		},
	};
}
