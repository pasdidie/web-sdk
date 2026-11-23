<script lang="ts">
	/**
	 * One painted sleeve + hand as a mesh bent by ANGLE-weighted skinning.
	 * Every vertex carries the fraction (0..1) of the shoulder, elbow and wrist
	 * rotations it follows (tools/assets/build_pip3.py arm_fractions): it is
	 * rotated by fw*wrist about the rest wrist, then fe*elbow about the rest
	 * elbow, then fs*shoulder about the shoulder. Segments are rigid (fractions
	 * 0 or 1) and the joints bend as a smooth arc. Unlike linear blending of
	 * bone matrices, a rotation never shrinks anything, so a sleeve bent 120°
	 * keeps its width instead of collapsing ("rubbery" arms in the review).
	 * Positions in rig units (same space as the body mesh).
	 */
	import * as PIXI from 'pixi.js';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	type P2 = { x: number; y: number };
	type Props = {
		key: string;
		verts: number[];
		uvs: number[];
		indices: number[];
		/** per vertex [fs, fe, fw] flattened */
		fractions: number[];
		shoulder: P2;
		elbow: P2;
		wrist: P2;
		/** rotations relative to the painted pose (radians) */
		angles: { up: number; fore: number; hand: number };
	};

	const props: Props = $props();
	const app = getContextApp();
	const parentContext = getContextParent();

	const n = props.verts.length / 2;
	const rest = Float32Array.from(props.verts);
	const fr = Float32Array.from(props.fractions);
	const geometry = new PIXI.MeshGeometry({
		positions: Float32Array.from(rest),
		uvs: Float32Array.from(props.uvs),
		indices: Uint32Array.from(props.indices),
	});
	const mesh = new PIXI.Mesh({ geometry, texture: PIXI.Texture.EMPTY });
	mesh.eventMode = 'none';

	$effect(() => {
		const texture = app.stateApp.loadedAssets?.[props.key] as PIXI.Texture | undefined;
		if (texture && mesh.texture !== texture) mesh.texture = texture;
		mesh.visible = mesh.texture !== PIXI.Texture.EMPTY;
		if (!mesh.visible) return;
		const { up, fore, hand } = props.angles;
		const S = props.shoulder;
		const E = props.elbow;
		const W = props.wrist;
		const pos = geometry.positions as Float32Array;
		for (let i = 0; i < n; i++) {
			let x = rest[i * 2];
			let y = rest[i * 2 + 1];
			const fs = fr[i * 3];
			const fe = fr[i * 3 + 1];
			const fw = fr[i * 3 + 2];
			if (fw > 0) {
				const a = hand * fw;
				const c = Math.cos(a);
				const s = Math.sin(a);
				const dx = x - W.x;
				const dy = y - W.y;
				x = W.x + dx * c - dy * s;
				y = W.y + dx * s + dy * c;
			}
			if (fe > 0) {
				const a = fore * fe;
				const c = Math.cos(a);
				const s = Math.sin(a);
				const dx = x - E.x;
				const dy = y - E.y;
				x = E.x + dx * c - dy * s;
				y = E.y + dx * s + dy * c;
			}
			if (fs > 0) {
				const a = up * fs;
				const c = Math.cos(a);
				const s = Math.sin(a);
				const dx = x - S.x;
				const dy = y - S.y;
				x = S.x + dx * c - dy * s;
				y = S.y + dx * s + dy * c;
			}
			pos[i * 2] = x;
			pos[i * 2 + 1] = y;
		}
		geometry.getBuffer('aPosition').update();
	});

	parentContext.addToParent(mesh);
	$effect(() => () => mesh.destroy());
</script>
