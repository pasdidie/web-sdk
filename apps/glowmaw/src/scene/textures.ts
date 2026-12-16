/**
 * Texture access for the scene: loaded art first (keys from game/assets.ts),
 * procedural FX textures (soft glows, sparks, rings, bubbles, plankton) drawn
 * once on canvases, and labelled placeholders while a piece of art is missing.
 */
import * as PIXI from 'pixi.js';
import animMeta from '../game/anims.json';

let loaded: Record<string, unknown> = {};
/** deferred art that already arrived: survives a later setLoadedAssets() with the blocking set */
const late: Record<string, unknown> = {};
const cache = new Map<string, PIXI.Texture>();

export const setLoadedAssets = (assets: Record<string, unknown> | undefined) => {
	loaded = { ...(assets ?? {}), ...late };
	// art is drawn well below its native size (UI kit, Maw layers, symbols): mipmaps keep it smooth
	// instead of shimmering / aliased when scaled down
	for (const [key, v] of Object.entries(loaded)) {
		if (!(v instanceof PIXI.Texture) || key.startsWith('anim_')) continue;
		const src = v.source;
		if (src.autoGenerateMipmaps) continue;
		src.autoGenerateMipmaps = true;
		src.style.mipmapFilter = 'linear';
		src.updateMipmaps();
	}
};

/**
 * Late art (game/assets.ts `deferredArt`, fetched after the splash): merged into the loaded set.
 * Everything that reads it goes through hasArt()/tex()/symbolAnim() at use time, so a piece that
 * arrives late is simply picked up by the next symbol / plaque / meter that asks for it.
 */
export const addLoadedAssets = (extra: Record<string, unknown>) => {
	for (const [key, v] of Object.entries(extra)) {
		if (!(v instanceof PIXI.Texture)) continue;
		if (!key.startsWith('anim_') && !v.source.autoGenerateMipmaps) {
			v.source.autoGenerateMipmaps = true;
			v.source.style.mipmapFilter = 'linear';
			v.source.updateMipmaps();
		}
		loaded[key] = v;
		late[key] = v;
	}
};

export const hasArt = (key: string) => loaded[key] instanceof PIXI.Texture;

const canvasTex = (key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) => {
	const cached = cache.get(key);
	if (cached) return cached;
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!);
	const tex = PIXI.Texture.from(cv);
	cache.set(key, tex);
	return tex;
};

const radial = (c: CanvasRenderingContext2D, s: number, stops: [number, string][]) => {
	const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
	for (const [o, col] of stops) g.addColorStop(o, col);
	c.fillStyle = g;
	c.fillRect(0, 0, s, s);
};

export const fx = {
	glow: () =>
		canvasTex('fx_glow', 256, 256, (c) =>
			radial(c, 256, [
				[0, 'rgba(255,255,255,1)'],
				[0.18, 'rgba(255,255,255,0.75)'],
				[0.45, 'rgba(255,255,255,0.22)'],
				[1, 'rgba(255,255,255,0)'],
			]),
		),
	/** soft pill-shaped glow (the outer bioluminescent aura of the pill buttons) */
	pillGlow: () =>
		canvasTex('fx_pill', 512, 224, (c) => {
			c.filter = 'blur(26px)';
			c.fillStyle = 'rgba(255,255,255,1)';
			c.beginPath();
			c.roundRect(64, 64, 384, 96, 48);
			c.fill();
			c.filter = 'none';
		}),
	softGlow: () =>
		canvasTex('fx_soft', 256, 256, (c) =>
			radial(c, 256, [
				[0, 'rgba(255,255,255,0.55)'],
				[0.5, 'rgba(255,255,255,0.18)'],
				[1, 'rgba(255,255,255,0)'],
			]),
		),
	spark: () =>
		canvasTex('fx_spark', 64, 64, (c) =>
			radial(c, 64, [
				[0, 'rgba(255,255,255,1)'],
				[0.25, 'rgba(255,255,255,0.9)'],
				[0.6, 'rgba(255,255,255,0.15)'],
				[1, 'rgba(255,255,255,0)'],
			]),
		),
	streak: () =>
		canvasTex('fx_streak', 32, 128, (c) => {
			const g = c.createLinearGradient(0, 0, 0, 128);
			g.addColorStop(0, 'rgba(255,255,255,0)');
			g.addColorStop(0.5, 'rgba(255,255,255,1)');
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.beginPath();
			c.ellipse(16, 64, 7, 64, 0, 0, Math.PI * 2);
			c.fill();
		}),
	/** Soft vertical light band, rotated and swept across symbol art (masked) on wins. */
	shine: () =>
		canvasTex('fx_shine', 64, 256, (c) => {
			const g = c.createLinearGradient(0, 0, 64, 0);
			g.addColorStop(0, 'rgba(255,255,255,0)');
			g.addColorStop(0.42, 'rgba(255,255,255,0.55)');
			g.addColorStop(0.5, 'rgba(255,255,255,1)');
			g.addColorStop(0.58, 'rgba(255,255,255,0.55)');
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, 64, 256);
		}),
	ring: () =>
		canvasTex('fx_ring', 256, 256, (c) => {
			const g = c.createRadialGradient(128, 128, 80, 128, 128, 128);
			g.addColorStop(0, 'rgba(255,255,255,0)');
			g.addColorStop(0.7, 'rgba(255,255,255,0.9)');
			g.addColorStop(0.82, 'rgba(255,255,255,0.35)');
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, 256, 256);
		}),
	bubble: () =>
		canvasTex('fx_bubble', 64, 64, (c) => {
			const g = c.createRadialGradient(32, 32, 18, 32, 32, 31);
			g.addColorStop(0, 'rgba(255,255,255,0.05)');
			g.addColorStop(0.8, 'rgba(255,255,255,0.35)');
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.beginPath();
			c.arc(32, 32, 31, 0, Math.PI * 2);
			c.fill();
			c.fillStyle = 'rgba(255,255,255,0.85)';
			c.beginPath();
			c.ellipse(22, 20, 6, 4, -0.6, 0, Math.PI * 2);
			c.fill();
		}),
	beam: () =>
		canvasTex('fx_beam', 128, 512, (c) => {
			const g = c.createLinearGradient(0, 0, 128, 0);
			g.addColorStop(0, 'rgba(255,255,255,0)');
			g.addColorStop(0.5, 'rgba(255,255,255,0.9)');
			g.addColorStop(1, 'rgba(255,255,255,0)');
			c.fillStyle = g;
			c.fillRect(0, 0, 128, 512);
			const v = c.createLinearGradient(0, 0, 0, 512);
			v.addColorStop(0, 'rgba(0,0,0,1)');
			v.addColorStop(0.25, 'rgba(0,0,0,0)');
			v.addColorStop(0.75, 'rgba(0,0,0,0)');
			v.addColorStop(1, 'rgba(0,0,0,1)');
			c.globalCompositeOperation = 'destination-out';
			c.fillStyle = v;
			c.fillRect(0, 0, 128, 512);
		}),
	rays: () =>
		canvasTex('fx_rays', 512, 512, (c) => {
			c.translate(256, 256);
			const n = 24;
			for (let i = 0; i < n; i++) {
				c.rotate((Math.PI * 2) / n);
				const g = c.createLinearGradient(0, 0, 0, -256);
				g.addColorStop(0, 'rgba(255,255,255,0.0)');
				g.addColorStop(0.15, 'rgba(255,255,255,0.7)');
				g.addColorStop(1, 'rgba(255,255,255,0)');
				c.fillStyle = g;
				c.beginPath();
				c.moveTo(0, 0);
				c.lineTo(-8 - (i % 3) * 6, -256);
				c.lineTo(8 + (i % 3) * 6, -256);
				c.closePath();
				c.fill();
			}
			// soften: radial fade so rays dissolve, no hard wedge edges
			c.setTransform(1, 0, 0, 1, 0, 0);
			c.globalCompositeOperation = 'destination-in';
			const r = c.createRadialGradient(256, 256, 0, 256, 256, 256);
			r.addColorStop(0, 'rgba(0,0,0,1)');
			r.addColorStop(0.7, 'rgba(0,0,0,0.6)');
			r.addColorStop(1, 'rgba(0,0,0,0)');
			c.fillStyle = r;
			c.fillRect(0, 0, 512, 512);
		}),
	/** feathered iris hole: clear inside, opaque from ~0.97 of the radius (the hard cut sits under the opaque rim) */
	irisSoft: () =>
		canvasTex('fx_iris_soft', 512, 512, (c) =>
			radial(c, 512, [
				[0, 'rgba(255,255,255,0)'],
				[0.5, 'rgba(255,255,255,0)'],
				[0.72, 'rgba(255,255,255,0.35)'],
				[0.88, 'rgba(255,255,255,0.8)'],
				[0.97, 'rgba(255,255,255,1)'],
				[1, 'rgba(255,255,255,1)'],
			]),
		),
	/** edge aura: clear in the middle, light toward the borders (tinted + additive: the Lure Bait aura) */
	aura: () =>
		canvasTex('fx_aura', 512, 512, (c) =>
			radial(c, 512, [
				[0, 'rgba(255,255,255,0)'],
				[0.42, 'rgba(255,255,255,0.05)'],
				[0.7, 'rgba(255,255,255,0.4)'],
				[1, 'rgba(255,255,255,0.95)'],
			]),
		),
	vignette: () =>
		canvasTex('fx_vignette', 512, 512, (c) =>
			radial(c, 512, [
				[0, 'rgba(0,0,0,0)'],
				[0.55, 'rgba(0,0,0,0.05)'],
				[0.85, 'rgba(0,0,0,0.6)'],
				[1, 'rgba(0,0,0,0.95)'],
			]),
		),
};

const PLACEHOLDER_COLORS: Record<string, string> = {
	H1: '#ffb84a', H2: '#e8344e', H3: '#9b5cff', H4: '#2fe0a8',
	L1: '#ff4d8d', L2: '#4dff7a', L3: '#4da6ff', L4: '#ff9a3c', L5: '#c77dff',
	S: '#e9fbff', M: '#3ff5e6',
};

/** Loaded art for `key`, or a labelled glowing disc placeholder. */
export const tex = (key: string, label?: string): PIXI.Texture => {
	const t = loaded[key];
	if (t instanceof PIXI.Texture) return t;
	const name = label ?? key.replace(/^sym_/, '');
	const col = PLACEHOLDER_COLORS[name] ?? '#3ff5e6';
	return canvasTex('ph_' + key, 256, 256, (c) => {
		const g = c.createRadialGradient(110, 100, 10, 128, 128, 120);
		g.addColorStop(0, '#ffffff');
		g.addColorStop(0.35, col);
		g.addColorStop(1, '#05101e');
		c.fillStyle = g;
		c.beginPath();
		c.arc(128, 128, 112, 0, Math.PI * 2);
		c.fill();
		c.lineWidth = 10;
		c.strokeStyle = '#02060f';
		c.stroke();
		c.fillStyle = '#02060f';
		c.font = '900 italic 84px "Exo 2", sans-serif';
		c.textAlign = 'center';
		c.textBaseline = 'middle';
		c.fillText(name, 128, 134);
	});
};

const blurCache = new Map<PIXI.Texture, { tex: PIXI.Texture; k: number }>();
/**
 * Vertical motion-blur variant of a texture, drawn once on a canvas and cached: N copies
 * offset along Y, summed with 'lighter' at alpha 1/N (= an exact box average of the
 * premultiplied pixels). Downscaled (blur hides the detail). `k` multiplies the sprite
 * scale used for the original texture so both cover the same width.
 */
export const motionBlurTex = (t: PIXI.Texture): { tex: PIXI.Texture; k: number } => {
	const hit = blurCache.get(t);
	if (hit) return hit;
	const res = t.source.resolution || 1;
	const src = t.source.resource as CanvasImageSource | undefined;
	const f = t.frame;
	const sw = f.width * res;
	const sh = f.height * res;
	if (!src || !sw || !sh) return { tex: t, k: 1 };
	const ds = Math.min(1, 200 / Math.max(sw, sh));
	const w = Math.max(1, Math.ceil(sw * ds));
	const h = Math.max(1, Math.ceil(sh * ds));
	const L = Math.round(h * 0.2);
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h + L * 2;
	const c = cv.getContext('2d')!;
	c.globalCompositeOperation = 'lighter';
	const N = 14;
	c.globalAlpha = 1 / N;
	for (let i = 0; i < N; i++) {
		const off = -L + (2 * L * i) / (N - 1);
		c.drawImage(src, f.x * res, f.y * res, sw, sh, 0, L + off, w, h);
	}
	const out = { tex: PIXI.Texture.from(cv), k: f.width / w };
	blurCache.set(t, out);
	return out;
};

/** Video sprite-sheet animations (tools/assets/video_sprites.py): frames of `anim_<SYM>_<kind>` when loaded. */
export type AnimMeta = { frames: number; cols: number; cell: number; fps: number; ref: [number, number, number, number] };
const animCache = new Map<string, { meta: AnimMeta; frames: PIXI.Texture[] } | null>();
export const symbolAnim = (sym: string, kind = 'win') => {
	const key = `anim_${sym}_${kind}`;
	if (animCache.has(key)) return animCache.get(key)!;
	const meta = (animMeta as Record<string, AnimMeta>)[key];
	const sheet = loaded[key];
	if (!meta || !(sheet instanceof PIXI.Texture)) return null; // not cached: art may still be loading
	const frames: PIXI.Texture[] = [];
	for (let i = 0; i < meta.frames; i++) {
		const x = (i % meta.cols) * meta.cell;
		const y = Math.floor(i / meta.cols) * meta.cell;
		frames.push(new PIXI.Texture({ source: sheet.source, frame: new PIXI.Rectangle(x, y, meta.cell, meta.cell) }));
	}
	const entry = { meta, frames };
	animCache.set(key, entry);
	return entry;
};

/**
 * Background fetch of the deferred art (after the scene is up): a few at a time so it never
 * starves the 1080p loop / audio, each piece merged as soon as it decodes. Failures are logged and
 * skipped (the coded fallback stays). Resolves when the whole queue is done.
 */
export const loadDeferredArt = async (list: { key: string; src: string }[], onLoaded: (key: string) => void, concurrency = 3) => {
	let next = 0;
	const worker = async () => {
		while (next < list.length) {
			const { key, src } = list[next++];
			try {
				const t = await PIXI.Assets.load<PIXI.Texture>(src);
				addLoadedAssets({ [key]: t });
				onLoaded(key);
			} catch (e) {
				console.warn('[glowmaw] deferred art failed', key, e);
			}
		}
	};
	await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
};
