<script lang="ts">
	/**
	 * One painted stage drape animated as hanging cloth (user review: the old
	 * curtain "effect" — a sine wobble over the whole painting — looked botched).
	 * The drape is its own layer (tools/assets/build_curtains.py cuts it from the
	 * painting; the plate behind it shows the wall from a curtain-less edit).
	 * A grid mesh over the drape carries a small mass-spring sheet:
	 *   - every vertex has a freedom f: 0 at the rod it hangs from and at its
	 *     tie-backs, growing toward the hem (heavy velvet moves most at the hem);
	 *   - strong vertical coupling + softer horizontal coupling, so a push
	 *     travels down the drape and across its folds as a wave, folds compress
	 *     and stretch as neighbouring bands swing differently;
	 *   - a gentle draught (travelling bands, per-drape phase) keeps it breathing,
	 *     impulses (curtainGust: something passing, big wins, free spins start)
	 *     make it billow and settle with damping;
	 *   - the hem lifts a little as it swings (cloth length is conserved);
	 *   - on the stage side, displacement is capped near the edge so the cloth
	 *     never slides over the arch bulbs.
	 * Reduced motion: still.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { prefersReducedMotion } from '../game/animationConfig';
	import { onCurtainGust, type CurtainImpulse } from '../game/curtains';

	type Piece = { key: string; x: number; y: number; w: number; h: number; side: string; rod: number; pins: number[][] };
	type Props = { piece: Piece; ox: number; oy: number; scale: number; phase: number };

	const props: Props = $props();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();

	const P = props.piece;
	const COLS = Math.max(7, Math.round(P.w / 18));
	const ROWS = Math.max(12, Math.round(P.h / 20));
	const N = COLS * ROWS;
	const mesh = new PIXI.MeshPlane({ texture: PIXI.Texture.EMPTY, verticesX: COLS, verticesY: ROWS });
	mesh.eventMode = 'none';
	parent.addToParent(mesh);

	const smooth = (v: number, a: number, b: number) => {
		const u = Math.min(1, Math.max(0, (v - a) / (b - a)));
		return u * u * (3 - 2 * u);
	};

	// per-vertex state (art px, piece-local)
	const f = new Float32Array(N); // freedom
	const cap = new Float32Array(N); // max |dx| toward the stage
	const dx = new Float32Array(N);
	const dy = new Float32Array(N);
	const vx = new Float32Array(N);
	let rest: Float32Array | null = null;
	const towardStage = P.side === 'left' ? 1 : P.side === 'right' ? -1 : 0;
	for (let r = 0; r < ROWS; r++) {
		for (let c = 0; c < COLS; c++) {
			const i = r * COLS + c;
			const ax = P.x + (c / (COLS - 1)) * P.w;
			const ay = P.y + (r / (ROWS - 1)) * P.h;
			let fr = Math.pow(smooth(ay, P.rod, P.y + P.h), 0.85);
			for (const [px, py, pr] of P.pins) {
				const d = Math.hypot(ax - px, (ay - py) * 1.3);
				fr *= 0.15 + 0.85 * smooth(d, pr * 0.6, pr * 1.8);
			}
			f[i] = fr;
			// the edge facing the stage moves at most a few px (arch bulbs / screen)
			const u = c / (COLS - 1);
			const edge = towardStage > 0 ? u : towardStage < 0 ? 1 - u : 0;
			cap[i] = towardStage ? 3 + (1 - smooth(edge, 0.55, 1)) * 22 : 18;
		}
	}

	// impulses
	const pushes: CurtainImpulse[] = [];
	const matches = (side: string) => side === 'both' || side === P.side || (side === 'top' && P.side === 'top');
	onMount(() => onCurtainGust((i) => matches(i.side) && pushes.push(i)));

	let t = Math.random() * 10;
	const K = 7; // restoring stiffness
	const CV = 140; // vertical coupling
	const CH = 38; // horizontal coupling
	const DAMP = 2.6;
	const out = towardStage ? -towardStage : 0; // "outward" = toward the wings

	const step = (h: number) => {
		t += h;
		// draught: travelling bands, slow, small, mostly at the hem
		for (let r = 0; r < ROWS; r++) {
			for (let c = 0; c < COLS; c++) {
				const i = r * COLS + c;
				const fi = f[i];
				if (fi <= 0.001) {
					dx[i] = 0;
					vx[i] = 0;
					continue;
				}
				const left = c > 0 ? dx[i - 1] : dx[i];
				const right = c < COLS - 1 ? dx[i + 1] : dx[i];
				const up = r > 0 ? dx[i - COLS] : 0;
				const down = r < ROWS - 1 ? dx[i + COLS] : dx[i];
				const wind =
					fi *
					(30 * Math.sin(t * 0.55 + c * 0.42 + props.phase) +
						16 * Math.sin(t * 1.21 - r * 0.33 + c * 0.9 + props.phase * 1.7) +
						7 * Math.sin(t * 2.3 + r * 0.7 - c * 0.5));
				const a =
					-(K + (1 - fi) * 60) * dx[i] +
					CV * ((up + down) * 0.5 - dx[i]) +
					CH * ((left + right) * 0.5 - dx[i]) +
					wind;
				vx[i] = (vx[i] + a * h) * Math.exp(-DAMP * h);
			}
		}
		for (let i = 0; i < N; i++) {
			let v = dx[i] + vx[i] * h;
			// stage-side cap (bulbs) and overall amplitude
			const lim = cap[i];
			if (towardStage > 0 && v > lim) v = lim;
			if (towardStage < 0 && v < -lim) v = -lim;
			if (Math.abs(v) > 26) v = Math.sign(v) * 26;
			dx[i] = v;
			// cloth length conserved: the hem rises as it swings
			dy[i] = -Math.abs(v) * 0.16 * f[i];
		}
	};

	const applyPush = (p: CurtainImpulse) => {
		const dir = (p.dir >= 0 ? -out : out) || (Math.random() < 0.5 ? -1 : 1);
		for (let r = 0; r < ROWS; r++) {
			for (let c = 0; c < COLS; c++) {
				const i = r * COLS + c;
				const jitter = 0.65 + 0.35 * Math.sin(c * 1.7 + r * 0.3 + t);
				vx[i] += dir * p.strength * 95 * f[i] * jitter;
			}
		}
	};

	onMount(() => {
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const tex = app.stateApp.loadedAssets?.[P.key] as PIXI.Texture | undefined;
			if (tex && mesh.texture !== tex) {
				mesh.texture = tex;
				mesh.autoResize = true;
				rest = null;
			}
			if (mesh.texture !== PIXI.Texture.EMPTY) {
				const buf = mesh.geometry.getBuffer('aPosition');
				const pos = buf.data as Float32Array;
				if (!rest) rest = Float32Array.from(pos);
				const dt = Math.min(0.05, (now - last) / 1000);
				if (!still) {
					while (pushes.length) applyPush(pushes.shift()!);
					const sub = 3;
					for (let s = 0; s < sub; s++) step(dt / sub);
				}
				// texture px == art px (crops are 1:1 with the painting)
				const kx = mesh.texture.width / P.w;
				const ky = mesh.texture.height / P.h;
				for (let i = 0; i < N; i++) {
					pos[i * 2] = rest[i * 2] + dx[i] * kx;
					pos[i * 2 + 1] = rest[i * 2 + 1] + dy[i] * ky;
				}
				buf.update();
				if (import.meta.env.DEV) {
					let m = 0;
					for (let i = 0; i < N; i++) m = Math.max(m, Math.abs(dx[i]));
					((globalThis as any).__cloth ??= {})[P.key] = Math.round(m * 10) / 10;
				}
			}
			last = now;
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	});

	$effect(() => {
		const tex = mesh.texture;
		const k = tex && tex !== PIXI.Texture.EMPTY ? P.w / tex.width : 1;
		mesh.x = props.ox + P.x * props.scale;
		mesh.y = props.oy + P.y * props.scale;
		mesh.scale.set(props.scale * k);
	});

	$effect(() => () => {
		// the app may already be tearing down its renderer (HMR, layout switch)
		try {
			mesh.removeFromParent();
			if (!mesh.destroyed) mesh.destroy();
		} catch {
			/* already gone */
		}
	});
</script>
