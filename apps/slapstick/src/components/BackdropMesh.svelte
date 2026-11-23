<script lang="ts">
	/**
	 * The painted backdrop as a fine grid mesh (MeshPlane) so its curtains can
	 * breathe: only the curtain regions (art px rectangles measured on each
	 * painting, feathered at their edges) sway, more at the hem than at the rod
	 * where they hang, like heavy velvet in a draught. Everything else in the
	 * painting stays exactly in place (the board, Pip and the camera are fitted
	 * onto it). Reduced motion: still image.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { prefersReducedMotion } from '../game/animationConfig';

	type Region = { x0: number; y0: number; x1: number; y1: number; amp: number; phase: number; rodY?: number };
	type Props = { key: string; x: number; y: number; width: number; height: number; artW: number; artH: number; regions: Region[] };

	const props: Props = $props();
	const app = getContextApp();
	const parent = getContextParent();

	const COLS = 48;
	const ROWS = 28;
	const mesh = new PIXI.MeshPlane({ texture: PIXI.Texture.EMPTY, verticesX: COLS, verticesY: ROWS });
	mesh.eventMode = 'none';
	parent.addToParent(mesh);

	let rest: Float32Array | null = null;
	let weights: Float32Array | null = null;

	const smooth = (v: number, a: number, b: number) => {
		const u = Math.min(1, Math.max(0, (v - a) / (b - a)));
		return u * u * (3 - 2 * u);
	};

	const setup = () => {
		const tex = app.stateApp.loadedAssets?.[props.key] as PIXI.Texture | undefined;
		if (!tex) return false;
		if (mesh.texture !== tex) {
			mesh.texture = tex;
			rest = null;
		}
		if (!rest) {
			// MeshPlane builds its grid over the texture size once a texture is set
			mesh.autoResize = true;
			const pos = mesh.geometry.getBuffer('aPosition').data as Float32Array;
			rest = Float32Array.from(pos);
			weights = new Float32Array(pos.length / 2 * 3); // weight, amp, phase-ish
			const kx = props.artW / tex.width;
			const ky = props.artH / tex.height;
			for (let i = 0; i < pos.length / 2; i++) {
				const ax = rest[i * 2] * kx;
				const ay = rest[i * 2 + 1] * ky;
				let w = 0;
				let amp = 0;
				let ph = 0;
				for (const r of props.regions) {
					const feather = 24;
					const inX = smooth(ax, r.x0, r.x0 + feather) * (1 - smooth(ax, r.x1 - feather, r.x1));
					const rod = r.rodY ?? r.y0;
					const hang = smooth(ay, rod, r.y1); // 0 at the rod, 1 at the hem
					const inY = smooth(ay, r.y0, r.y0 + feather) * (1 - smooth(ay, r.y1, r.y1 + feather));
					const ww = inX * inY * (0.15 + 0.85 * hang);
					if (ww > w) {
						w = ww;
						amp = r.amp / kx;
						ph = r.phase;
					}
				}
				weights[i * 3] = w;
				weights[i * 3 + 1] = amp;
				weights[i * 3 + 2] = ph;
			}
		}
		return true;
	};

	$effect(() => {
		mesh.x = props.x - props.width / 2;
		mesh.y = props.y - props.height / 2;
		const tex = mesh.texture;
		if (tex && tex !== PIXI.Texture.EMPTY) {
			mesh.scale.set(props.width / tex.width, props.height / tex.height);
		}
	});

	onMount(() => {
		let frame = 0;
		let t = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			t += dt;
			if (setup() && rest && weights) {
				mesh.scale.set(props.width / mesh.texture.width, props.height / mesh.texture.height);
				if (!prefersReducedMotion()) {
					const buf = mesh.geometry.getBuffer('aPosition');
					const pos = buf.data as Float32Array;
					const n = pos.length / 2;
					for (let i = 0; i < n; i++) {
						const w = weights[i * 3];
						if (w <= 0.001) continue;
						const amp = weights[i * 3 + 1];
						const ph = weights[i * 3 + 2];
						const y = rest[i * 2 + 1];
						// two slow waves: the drape swells and a ripple runs down the folds
						const s = Math.sin(t * 0.55 + ph + y * 0.004) * 0.7 + Math.sin(t * 1.3 + ph * 2 + y * 0.011) * 0.3;
						pos[i * 2] = rest[i * 2] + s * amp * w;
						pos[i * 2 + 1] = rest[i * 2 + 1] + Math.abs(s) * amp * 0.15 * w;
					}
					buf.update();
				}
			}
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			mesh.removeFromParent();
			try {
				mesh.destroy({ texture: false });
			} catch {
				/* a MeshPlane whose texture never arrived has no listener to remove */
			}
		};
	});
</script>
