<script lang="ts">
	/**
	 * Win confetti (user request: "confettis lors des gains j'aime bien"): torn
	 * ticket stubs and curls of film from one Gemini painting
	 * (tools/assets/build_audience_fx.py -> fx_conf_*), never generic particles.
	 * Each piece falls with air drag, sways, spins and flutters (its width
	 * follows a cosine: the stub turns over as it falls).
	 *
	 * mode 'stage' (drawn BEHIND the board, so it never covers a symbol or an
	 *   amount): small wins puff a few pieces, medium wins two bursts from the
	 *   top corners of the frame.
	 * mode 'card' (inside the big-win / free spins end card, behind the card
	 *   and over the darkened house): rains from the top for as long as `emit`,
	 *   denser each tier (tier 0 = BRAVO ... 4 = GRAND FINALE).
	 * Canvas px. Reduced motion: nothing.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { FRAME_GEOM } from '../game/stateGame.svelte';
	import { prefersReducedMotion } from '../game/animationConfig';
	import LAYOUT from '../game/audience.json';

	type Props = { mode: 'stage' | 'card'; emit?: boolean; tier?: number; /** round 8 (P2): a change fires one burst from the frame's top corners */ burstKey?: number; /** round 11 (B2): burst from these canvas points instead of the frame's top corners */ origin?: { l: { x: number; y: number }; r: { x: number; y: number } } };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();

	const root = new PIXI.Container();
	root.eventMode = 'none';
	parent.addToParent(root);

	const KEYS = LAYOUT.confetti.map((c) => c.key);
	const MAX = 150;
	type Piece = { s: PIXI.Sprite; x: number; y: number; vx: number; vy: number; rot: number; vr: number; ph: number; vph: number; size: number; life: number };
	const pieces: Piece[] = [];

	const canvas = () => context.stateLayoutDerived.canvasSizes();
	const tex = (key: string) => app.stateApp.loadedAssets?.[key] as PIXI.Texture | undefined;

	const spawn = (x: number, y: number, vx: number, vy: number) => {
		if (still || pieces.length >= MAX) return;
		const t = tex(KEYS[Math.floor(Math.random() * KEYS.length)]);
		if (!t) return;
		const s = new PIXI.Sprite(t);
		s.anchor.set(0.5);
		root.addChild(s);
		const c = canvas();
		const size = Math.min(c.width, c.height) * (0.045 + Math.random() * 0.035);
		pieces.push({ s, x, y, vx, vy, rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 5, ph: Math.random() * 6.28, vph: 4 + Math.random() * 6, size, life: 0 });
	};

	// board -> canvas px
	const frameTop = () => {
		const main = context.stateLayoutDerived.mainLayout();
		const c = canvas();
		const b = context.stateGameDerived.boardLayout();
		const toC = (mx: number, my: number) => ({ x: c.width / 2 + (mx - main.width / 2) * main.scale, y: c.height / 2 + (my - main.height / 2) * main.scale });
		const halfW = FRAME_GEOM.visibleW * 0.46 * b.scale;
		const top = b.y - FRAME_GEOM.visibleH * 0.46 * b.scale;
		return { l: toC(b.x - halfW, top), r: toC(b.x + halfW, top), k: main.scale };
	};

	const burst = (n: number) => {
		const f = props.origin ?? frameTop();
		const c = canvas();
		const v = Math.min(c.width, c.height);
		for (let i = 0; i < n; i++) {
			const fromLeft = i % 2 === 0;
			const o = fromLeft ? f.l : f.r;
			const dir = fromLeft ? -1 : 1;
			spawn(o.x, o.y, dir * v * (0.15 + Math.random() * 0.35), -v * (0.35 + Math.random() * 0.45));
		}
	};

	if (props.mode === 'stage') {
		context.eventEmitter.subscribeOnMount({
			winUpdate: (e) => {
				if ((e as any).quiet) return;
				const type = e.winLevelData?.type;
				if (type === 'medium') burst(22);
				else if (type === 'small' && e.amount > 0) burst(4);
			},
			// judge round 13: the Silver Reels FULL HOUSE gets its own shower
			holdCollect: (e: any) => {
				if (e?.fullHouse) burst(48);
			},
		});
	}

	let lastBurst = 0;
	$effect(() => {
		const k = props.burstKey ?? 0;
		if (k > lastBurst) {
			lastBurst = k;
			burst(70);
		}
	});

	const RATE = [10, 14, 19, 25, 36];
	let acc = 0;

	onMount(() => {
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const c = canvas();
			const v = Math.min(c.width, c.height);
			if (props.mode === 'card' && props.emit && !still) {
				acc += dt * RATE[Math.max(0, Math.min(4, props.tier ?? 0))];
				while (acc >= 1) {
					acc -= 1;
					spawn(Math.random() * c.width, -v * 0.06, (Math.random() - 0.5) * v * 0.1, v * (0.05 + Math.random() * 0.1));
				}
			}
			const g = v * 0.9; // gravity
			for (let i = pieces.length - 1; i >= 0; i--) {
				const p = pieces[i];
				p.life += dt;
				// air drag: paper reaches a slow terminal speed and drifts
				p.vy += g * dt;
				p.vx *= Math.exp(-dt * 1.6);
				p.vy *= Math.exp(-dt * 2.4);
				p.ph += p.vph * dt;
				p.rot += p.vr * dt;
				p.x += (p.vx + Math.sin(p.ph * 0.5) * v * 0.04) * dt;
				p.y += p.vy * dt;
				const k = p.size / Math.max(p.s.texture.width, p.s.texture.height);
				p.s.position.set(p.x, p.y);
				p.s.rotation = p.rot;
				// the flutter: the stub turns over as it falls
				p.s.scale.set(k * Math.cos(p.ph), k);
				p.s.alpha = Math.min(1, p.life * 6);
				if (p.y > c.height + v * 0.1 || p.life > 9) {
					p.s.destroy();
					pieces.splice(i, 1);
				}
			}
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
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
