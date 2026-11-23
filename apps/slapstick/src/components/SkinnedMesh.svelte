<script lang="ts">
	/**
	 * One painted texture drawn as a skinned mesh: each vertex follows a weighted
	 * blend of bone transforms (linear blend skinning), so the art bends as one
	 * continuous skin instead of rotating glued pieces. Mesh data from
	 * tools/assets/build_wyrm4.py (texture px). `bones` are affine matrices
	 * [a, b, c, d, tx, ty] in the same space, recomputed by the parent each frame.
	 */
	import * as PIXI from 'pixi.js';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	type Props = {
		key: string;
		verts: number[];
		indices: number[];
		/** per vertex [[bone, weight], ...]; omit to bind every vertex to `bone` */
		weights?: number[][][];
		bone?: number;
		/** texture px origin and size of this mesh's texture (uv = (v - at) / size) */
		at?: [number, number];
		size: [number, number];
		/** explicit uvs (0..1); default: from the rest positions */
		uvs?: number[];
		bones: number[][];
		tint?: number;
		alpha?: number;
		blendMode?: PIXI.BLEND_MODES;
	};

	const props: Props = $props();
	const app = getContextApp();
	const parentContext = getContextParent();

	const n = props.verts.length / 2;
	const rest = Float32Array.from(props.verts);
	const at = props.at ?? [0, 0];
	const uvs = new Float32Array(n * 2);
	for (let i = 0; i < n; i++) {
		uvs[i * 2] = props.uvs ? props.uvs[i * 2] : (rest[i * 2] - at[0]) / props.size[0];
		uvs[i * 2 + 1] = props.uvs ? props.uvs[i * 2 + 1] : (rest[i * 2 + 1] - at[1]) / props.size[1];
	}
	// flatten weights: 4 slots per vertex
	const wb = new Int8Array(n * 4).fill(-1);
	const ww = new Float32Array(n * 4);
	for (let i = 0; i < n; i++) {
		const list = props.weights?.[i] ?? [[props.bone ?? 0, 1]];
		for (let k = 0; k < Math.min(4, list.length); k++) {
			wb[i * 4 + k] = list[k][0];
			ww[i * 4 + k] = list[k][1];
		}
	}
	const positions = Float32Array.from(rest);
	const geometry = new PIXI.MeshGeometry({ positions, uvs, indices: Uint32Array.from(props.indices) });
	const mesh = new PIXI.Mesh({ geometry, texture: PIXI.Texture.EMPTY });
	mesh.eventMode = 'none';

	$effect(() => {
		const texture = app.stateApp.loadedAssets?.[props.key] as PIXI.Texture | undefined;
		if (texture && mesh.texture !== texture) mesh.texture = texture;
		mesh.tint = props.tint ?? 0xffffff;
		mesh.alpha = props.alpha ?? 1;
		mesh.blendMode = props.blendMode ?? 'normal';
		mesh.visible = mesh.alpha > 0.005 && mesh.texture !== PIXI.Texture.EMPTY;
		if (!mesh.visible) return;
		const B = props.bones;
		const pos = geometry.positions as Float32Array;
		for (let i = 0; i < n; i++) {
			const x = rest[i * 2];
			const y = rest[i * 2 + 1];
			let ox = 0;
			let oy = 0;
			for (let k = 0; k < 4; k++) {
				const b = wb[i * 4 + k];
				if (b < 0) break;
				const w = ww[i * 4 + k];
				const m = B[b];
				ox += w * (m[0] * x + m[2] * y + m[4]);
				oy += w * (m[1] * x + m[3] * y + m[5]);
			}
			pos[i * 2] = ox;
			pos[i * 2 + 1] = oy;
		}
		geometry.getBuffer('aPosition').update();
	});

	parentContext.addToParent(mesh);
	$effect(() => () => mesh.destroy());
</script>
