import { Texture } from 'pixi.js';

/**
 * Light effects for the special symbols, built once from canvas gradients:
 * a soft cream halo (lamp glow behind the Wild hat / Scatter projector) and
 * the projector beam cone. Effects only, the symbol art itself is Gemini.
 */
const CREAM = '242, 238, 228';
const cache: Partial<Record<'halo' | 'beam' | 'dim', Texture>> = {};

const canvas = (width: number, height: number) => {
	const element = document.createElement('canvas');
	element.width = width;
	element.height = height;
	return { element, ctx: element.getContext('2d')! };
};

export const getHaloTexture = () => {
	if (cache.halo) return cache.halo;
	const size = 256;
	const { element, ctx } = canvas(size, size);
	const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	gradient.addColorStop(0, `rgba(${CREAM}, 0.8)`);
	gradient.addColorStop(0.4, `rgba(${CREAM}, 0.32)`);
	gradient.addColorStop(0.75, `rgba(${CREAM}, 0.08)`);
	gradient.addColorStop(1, `rgba(${CREAM}, 0)`);
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, size, size);
	return (cache.halo = Texture.from(element));
};

// Beam cone pointing right, apex at the left-middle edge (anchor { x: 0, y: 0.5 }).
// Built per pixel: the cone's edges are feathered and its far end dissolves,
// so it reads as projector light in a dusty room, not as a lit trapezoid
// (the old filled path + 6px blur kept hard top / bottom / end edges).
export const getBeamTexture = () => {
	if (cache.beam) return cache.beam;
	const width = 256;
	const height = 160;
	const { element, ctx } = canvas(width, height);
	const image = ctx.createImageData(width, height);
	const [r, g, b] = CREAM.split(',').map((v) => Number(v));
	const smooth = (e0: number, e1: number, v: number) => {
		const t = Math.min(1, Math.max(0, (v - e0) / (e1 - e0)));
		return t * t * (3 - 2 * t);
	};
	for (let x = 0; x < width; x++) {
		const u = x / width;
		const halfHeight = 3 + (height / 2 - 6) * u;
		// bright at the lens, fading out well before the texture's end
		const along = smooth(0, 0.04, u) * (1 - smooth(0.05, 0.95, u)) ** 1.2;
		for (let y = 0; y < height; y++) {
			const d = Math.abs(y + 0.5 - height / 2) / halfHeight;
			const across = 1 - smooth(0.35, 1, d); // feathered sides
			const core = 1 - smooth(0, 0.35, d); // a brighter axis
			const alpha = along * (across * 0.55 + core * 0.25);
			const i = (y * width + x) * 4;
			image.data[i] = r;
			image.data[i + 1] = g;
			image.data[i + 2] = b;
			image.data[i + 3] = Math.round(Math.min(1, alpha) * 255);
		}
	}
	ctx.putImageData(image, 0, 0);
	return (cache.beam = Texture.from(element));
};

// Soft vertical pool of light for one reel (anticipation): an elliptical
// radial falloff with no edge at all, so it never reads as a lit rectangle.
let columnGlow: Texture | undefined;
export const getColumnGlowTexture = () => {
	if (columnGlow) return columnGlow;
	const width = 128;
	const height = 512;
	const { element, ctx } = canvas(width, height);
	ctx.translate(width / 2, height / 2);
	ctx.scale(1, height / width);
	const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, width / 2);
	gradient.addColorStop(0, `rgba(${CREAM}, 0.55)`);
	gradient.addColorStop(0.45, `rgba(${CREAM}, 0.22)`);
	gradient.addColorStop(0.8, `rgba(${CREAM}, 0.05)`);
	gradient.addColorStop(1, `rgba(${CREAM}, 0)`);
	ctx.fillStyle = gradient;
	ctx.fillRect(-width / 2, -width / 2, width, width);
	return (columnGlow = Texture.from(element));
};

// Soft contact shadow: black, dense in the middle, feathered to nothing
// (stage integration of Pip and his camera: StageShadow.svelte).
let shadowTex: Texture | undefined;
export const getShadowTexture = () => {
	if (shadowTex) return shadowTex;
	const size = 256;
	const { element, ctx } = canvas(size, size);
	const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
	gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
	gradient.addColorStop(0.35, 'rgba(0, 0, 0, 0.75)');
	gradient.addColorStop(0.7, 'rgba(0, 0, 0, 0.22)');
	gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, size, size);
	return (shadowTex = Texture.from(element));
};

/**
 * judge round 8 (the big-win dim hid the cheering house): a vertical dim, full
 * over the upper two thirds, thinning over the bottom third where the crowd
 * cheers in the wide shot. Black, alpha only (stretched over the canvas).
 */
export const getHouseDimTexture = () => {
	if (cache.dim) return cache.dim;
	const { element, ctx } = canvas(4, 256);
	const gradient = ctx.createLinearGradient(0, 0, 0, 256);
	gradient.addColorStop(0, 'rgba(0, 0, 0, 1)');
	gradient.addColorStop(0.55, 'rgba(0, 0, 0, 1)');
	gradient.addColorStop(0.72, 'rgba(0, 0, 0, 0.4)');
	gradient.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
	ctx.fillStyle = gradient;
	ctx.fillRect(0, 0, 4, 256);
	return (cache.dim = Texture.from(element));
};
