<script lang="ts">
	/**
	 * One painted stage drape animated as hanging velvet (user review: the
	 * previous cloth "isn't properly worked", a gust barely moved it and the
	 * idle read as a faint warp of the whole picture).
	 * The drape is its own layer (tools/assets/build_curtains.py) and is cut
	 * into vertical FOLD STRIPS along its painted creases
	 * (tools/assets/build_curtain_folds.py -> piece.folds). Each strip is a
	 * mesh (2 vertex columns x many rows) sharing its edge vertices with its
	 * neighbours, so the cloth never tears.
	 * Physics: every fold edge is a vertical chain of masses (pinned at the rod
	 * and at the tie-backs, freest at the hem), coupled to the edges beside
	 * it more weakly than along itself: a push travels down and ACROSS the
	 * folds with a phase delay, neighbouring folds swing differently so the
	 * strips between them open and close like an accordion. Idle draught =
	 * per-fold phases (the drape breathes, hem ~6-10 art px); impulses
	 * (curtainGust: a rat brushing past, big wins, free spins start) make it
	 * billow and settle. The hem lifts as it swings (cloth length conserved).
	 * Shading: a strip that closes (its fold deepens / turns away) darkens.
	 * The stage-side edge stays within a few px (never over the arch bulbs).
	 * Reduced motion: still.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { prefersReducedMotion } from '../game/animationConfig';
	import { onCurtainGust, type CurtainImpulse } from '../game/curtains';

	type Piece = { key: string; x: number; y: number; w: number; h: number; side: string; rod: number; pins: number[][]; folds?: number[] };
	type Props = { piece: Piece; ox: number; oy: number; scale: number; phase: number };

	const props: Props = $props();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();

	const P = props.piece;
	const edges = P.folds && P.folds.length >= 2 ? P.folds : [0, P.w * 0.25, P.w * 0.5, P.w * 0.75, P.w];
	const C = edges.length; // vertex columns (fold edges)
	const R = Math.max(14, Math.round(P.h / 14)); // vertex rows
	const N = R * C;

	const root = new PIXI.Container();
	root.eventMode = 'none';
	parent.addToParent(root);

	const smooth = (v: number, a: number, b: number) => {
		const u = Math.min(1, Math.max(0, (v - a) / (b - a)));
		return u * u * (3 - 2 * u);
	};

	// ---- per-vertex constants (art px, piece-local)
	const ys = Array.from({ length: R }, (_, r) => (r / (R - 1)) * P.h);
	const f = new Float32Array(N); // freedom: 0 pinned .. 1 free
	const cap = new Float32Array(N); // max |dx| toward the stage
	const towardStage = P.side === 'left' ? 1 : P.side === 'right' ? -1 : 0;
	const top = P.side === 'top';
	for (let r = 0; r < R; r++) {
		for (let c = 0; c < C; c++) {
			const i = r * C + c;
			const ax = P.x + edges[c];
			const ay = P.y + ys[r];
			let fr = Math.pow(smooth(ay, P.rod, P.y + P.h), 0.8);
			for (const [px, py, pr] of P.pins) {
				// tie-back: pinned around the cord, the drape below flares out again
				const d = Math.hypot(ax - px, (ay - py) * 1.25);
				// the cord and its tassel hang from the tie-back: held firmly
				fr *= 0.04 + 0.96 * smooth(d, pr * 1.1, pr * 3.2);
			}
			if (top) fr *= 0.45; // a valance: shorter, stiffer
			f[i] = fr;
			const u = edges[c] / P.w;
			const edge = towardStage > 0 ? u : towardStage < 0 ? 1 - u : 0;
			cap[i] = towardStage ? 2 + (1 - smooth(edge, 0.6, 1)) * 40 : 16;
		}
	}
	// each fold edge has its own phase (neighbours out of step -> accordion)
	const colPhase = Float32Array.from({ length: C }, (_, c) => c * 0.9 + Math.sin(c * 2.17) * 0.8);

	// ---- state
	const dx = new Float32Array(N);
	const vx = new Float32Array(N);
	const dy = new Float32Array(N);

	// ---- strip meshes (2 columns each), uvs from the painting
	type Strip = { mesh: PIXI.Mesh<PIXI.MeshGeometry>; c: number; pos: Float32Array };
	const strips: Strip[] = [];
	for (let c = 0; c < C - 1; c++) {
		const pos = new Float32Array(R * 2 * 2);
		const uvs = new Float32Array(R * 2 * 2);
		const idx: number[] = [];
		for (let r = 0; r < R; r++) {
			for (let k = 0; k < 2; k++) {
				const v = r * 2 + k;
				const x = edges[c + k];
				pos[v * 2] = x;
				pos[v * 2 + 1] = ys[r];
				uvs[v * 2] = x / P.w;
				uvs[v * 2 + 1] = ys[r] / P.h;
			}
			if (r < R - 1) {
				const a = r * 2;
				idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
			}
		}
		const geometry = new PIXI.MeshGeometry({ positions: pos, uvs, indices: new Uint32Array(idx) });
		const mesh = new PIXI.Mesh({ geometry, texture: PIXI.Texture.EMPTY });
		mesh.eventMode = 'none';
		root.addChild(mesh);
		strips.push({ mesh, c, pos });
	}

	// ---- impulses
	const pushes: CurtainImpulse[] = [];
	const matches = (side: string) => side === 'both' || side === P.side;
	onMount(() => onCurtainGust((i) => matches(i.side) && pushes.push(i)));

	let t = Math.random() * 20;
	const K = 5.5; // restoring stiffness (heavy velvet: slow return)
	const CV = 170; // coupling along a fold (strong: the fold moves as one)
	const CH = 26; // coupling across folds (weak: folds lag each other)
	const DAMP = 1.9;
	const out = towardStage ? -towardStage : top ? 0 : 0; // outward = toward the wings

	const step = (h: number) => {
		t += h;
		for (let r = 0; r < R; r++) {
			const hemW = ys[r] / P.h;
			for (let c = 0; c < C; c++) {
				const i = r * C + c;
				const fi = f[i];
				if (fi <= 0.002) {
					dx[i] = 0;
					vx[i] = 0;
					continue;
				}
				const left = c > 0 ? dx[i - 1] : dx[i];
				const right = c < C - 1 ? dx[i + 1] : dx[i];
				const up = r > 0 ? dx[i - C] : 0;
				const down = r < R - 1 ? dx[i + C] : dx[i];
				// draught: a slow swell of the whole drape + per-fold flutter
				const ph = colPhase[c] + props.phase;
				const draught =
					fi *
					(46 * Math.sin(t * 0.42 + props.phase) +
						38 * Math.sin(t * 0.83 + ph) +
						14 * Math.sin(t * 1.7 + ph * 1.6 - hemW * 2.2));
				const a =
					-(K + (1 - fi) * 70) * dx[i] +
					CV * ((up + down) * 0.5 - dx[i]) +
					CH * ((left + right) * 0.5 - dx[i]) +
					draught;
				vx[i] = (vx[i] + a * h) * Math.exp(-DAMP * h);
			}
		}
		for (let i = 0; i < N; i++) {
			let v = dx[i] + vx[i] * h;
			const lim = cap[i];
			if (towardStage > 0 && v > lim) v = lim;
			if (towardStage < 0 && v < -lim) v = -lim;
			if (Math.abs(v) > 36) v = Math.sign(v) * 36;
			if (v !== dx[i] + vx[i] * h) vx[i] *= 0.5;
			dx[i] = v;
			dy[i] = -Math.abs(v) * 0.2 * f[i];
		}
	};

	const applyPush = (p: CurtainImpulse) => {
		const dir = (p.dir >= 0 ? -out : out) || (Math.random() < 0.5 ? -1 : 1);
		for (let r = 0; r < R; r++) {
			for (let c = 0; c < C; c++) {
				const i = r * C + c;
				// the push arrives fold after fold (phase delay across the drape)
				const delay = 0.55 + 0.45 * Math.cos(c * 0.8 + t);
				vx[i] += dir * p.strength * 150 * f[i] * delay;
			}
		}
	};

	const tints = new Float32Array(C - 1).fill(1);

	onMount(() => {
		let frame = 0;
		let last = performance.now();
		let acc = 1;
		const tick = (now: number) => {
			const tex = app.stateApp.loadedAssets?.[P.key] as PIXI.Texture | undefined;
			if (tex) for (const s of strips) if (s.mesh.texture !== tex) s.mesh.texture = tex;
			// perf (review 6): heavy velvet moves slowly, 30 Hz is plenty; nothing at all
			// while the drape is off screen (hidden theatre)
			acc += Math.min(0.05, (now - last) / 1000);
			last = now;
			if (acc < 1 / 30 || !root.worldVisible) {
				frame = requestAnimationFrame(tick);
				return;
			}
			const dt = Math.min(0.066, acc);
			acc = 0;
			if (!still && tex) {
				while (pushes.length) applyPush(pushes.shift()!);
				const sub = 2;
				for (let s = 0; s < sub; s++) step(dt / sub);
			}
			for (const s of strips) {
				const c = s.c;
				let closing = 0;
				for (let r = 0; r < R; r++) {
					for (let k = 0; k < 2; k++) {
						const i = r * C + c + k;
						const v = r * 2 + k;
						s.pos[v * 2] = edges[c + k] + dx[i];
						s.pos[v * 2 + 1] = ys[r] + dy[i];
					}
					const w = edges[c + 1] - edges[c];
					closing += (dx[r * C + c] - dx[r * C + c + 1]) / w;
				}
				s.mesh.geometry.getBuffer('aPosition').update();
				// a strip whose fold closes turns away from the light: darker
				const target = 1 - Math.min(0.24, Math.max(0, closing / R) * 2.4);
				tints[c] += (target - tints[c]) * 0.25;
				const g = Math.round(255 * tints[c]);
				s.mesh.tint = (g << 16) | (g << 8) | g;
			}
			if (import.meta.env.DEV) {
				let m = 0;
				for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(dx[i]));
				((globalThis as any).__cloth ??= {})[P.key] = Math.round(m * 10) / 10;
			}
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		root.x = props.ox + P.x * props.scale;
		root.y = props.oy + P.y * props.scale;
		root.scale.set(props.scale);
	});

	$effect(() => () => {
		try {
			root.removeFromParent();
			if (!root.destroyed) root.destroy({ children: true });
		} catch {
			/* renderer already torn down */
		}
	});
</script>
