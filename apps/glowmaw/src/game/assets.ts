import { assets as base } from '$app/paths';
import manifest from './assetManifest.json';

/**
 * Art exported by tools/assets/export_web.py into static/assets/glowmaw/
 * (manifest key -> file). Anything missing falls back to a coded placeholder.
 *
 * Load split (first load speed): only what the first screen draws blocks the loading bar.
 * - DOM_ONLY: drawn by Svelte panels as CSS/<img> (Intro cards, Buy panel), never as Pixi textures.
 * - DEFERRED: fetched in the background once the scene is up (SceneHost -> loadDeferredArt):
 *   symbol WIN sprite sheets (static win FX until they land), big-win plaque, free-spins Lure art,
 *   and legacy / fallback-only pieces. Every consumer reads them through hasArt()/tex()/symbolAnim()
 *   at use time, so a late arrival is just picked up on the next use.
 * New keys default to blocking (safe).
 */
const DOM_ONLY = (key: string) => /^(intro_|buy_)/.test(key);
const DEFERRED = (key: string) =>
	/^anim_/.test(key) ||
	/^mascot/.test(key) || // MascotMesh legacy rig: only if the maw_* layers are missing
	['ui_bigwin', 'ui_lure', 'ui_plaque', 'ui_console', 'ui_console_tablet', 'ui_spin', 'ui_btn', 'ui_feature'].includes(key);
/** order inside the background queue: small, soon-visible pieces first, then the base-game win sheets */
const DEFERRED_PRIORITY = (key: string) => (/^ui_(bigwin|lure)$/.test(key) ? 0 : /^anim_/.test(key) ? 1 : 2);

const src = (file: string) => `${base}/assets/glowmaw/${file}`;
const entries = Object.entries(manifest as Record<string, string>).filter(([key]) => !DOM_ONLY(key));

const art = Object.fromEntries(entries.filter(([key]) => !DEFERRED(key)).map(([key, file]) => [key, { type: 'sprite' as const, src: src(file) }]));

/** Background art queue, highest priority first. */
export const deferredArt: { key: string; src: string }[] = entries
	.filter(([key]) => DEFERRED(key))
	.map(([key, file]) => ({ key, src: src(file) }))
	.sort((a, b) => DEFERRED_PRIORITY(a.key) - DEFERRED_PRIORITY(b.key));

/** DOM-only art (Buy panel cards): warmed into the HTTP cache at the end of the background queue */
export const domPrefetch: string[] = Object.entries(manifest as Record<string, string>)
	.filter(([key]) => /^buy_/.test(key))
	.map(([, file]) => src(file));

export default {
	...art,
	sound: {
		type: 'audio',
		src: new URL('../../assets/audio/sounds.json', import.meta.url).href,
		preload: true,
	},
} as any;
