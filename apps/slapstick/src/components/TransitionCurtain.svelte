<script lang="ts" module>
	export type CurtainCallOptions = {
		title?: string;
		sub?: string;
		countdown?: boolean;
		onClosed?: () => void | Promise<void>;
	};
	// true while the main curtain is travelling or shut: stage furniture that
	// stands in front of it (the max-win plaque) steps away meanwhile
	export const curtainState = $state({ active: false });
</script>

<script lang="ts">
	/**
	 * Curtain call: the theatre's MAIN curtain closes over the stage for every
	 * scene change (free spins in / out, Premiere, Silver Reels), replacing
	 * the old black iris (review 5: "Poor animations"; the scene change was a
	 * 1.2 s black hole followed by a static plaque).
	 * Art: game/stage curtain_main_L/R, two halves of ONE Gemini edit of the
	 * theatre painting (tools/assets/build_main_curtain.py), so the curtain is
	 * painted by the same hand as the stage.
	 * Cloth: each half is a mesh of vertical fold strips. A traveler curtain
	 * gathers toward the wings when it opens: the fold strips compress (and
	 * darken, the folds deepen) instead of the picture sliding. Every row
	 * follows the rod through its own spring, stiff at the rod and soft at the
	 * hem, so the hem trails behind, overshoots when the halves meet and
	 * swings back: the weight of heavy velvet.
	 * Staging while it is closed: a painted intertitle card drops in on its
	 * (off-screen) ropes and swings to rest; an optional 3-2-1 leader
	 * countdown, then the title. The scene is switched behind the closed cloth
	 * (onClosed), then the curtain opens on the new theatre.
	 * Drawn between the board and Pip (Game.svelte): Monsieur Pip stands
	 * downstage, in FRONT of the curtain, and reacts to the countdown.
	 * Reduced motion: no cloth travel, the title card shows for a beat.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';
	import { stateBet, stateI18nDerived } from 'state-shared';

	import { getContext } from '../game/context';
	import { silverText } from '../game/textStyles';
	import { prefersReducedMotion } from '../game/animationConfig';

	// Always mounted (pixi-svelte appends late mounts ON TOP of their
	// siblings: mounted on demand, the cloth covered Pip). A new `call`
	// (fresh id) plays one curtain call.
	// onTop (the opening curtain over the loading screen): content mounted
	// later is appended above it by pixi-svelte, so keep its slot last
	type Props = { call: (CurtainCallOptions & { id: number }) | null; onfinish: () => void; onTop?: boolean };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();
	const t = stateI18nDerived.translate;

	const canvas = $derived(context.stateLayoutDerived.canvasSizes());

	// ---- cloth meshes
	const C = 22; // fold edges per half
	const R = 16; // rows
	const TEX = { L: { w: 764, h: 855 }, R: { w: 771, h: 855 } };
	type Half = { side: 'L' | 'R'; strips: { mesh: PIXI.Mesh<PIXI.MeshGeometry>; pos: Float32Array; uvs: Float32Array }[] };
	const root = new PIXI.Container();
	root.eventMode = 'none';
	parent.addToParent(root);
	const makeHalf = (side: 'L' | 'R'): Half => {
		const strips = [];
		for (let c = 0; c < C - 1; c++) {
			const pos = new Float32Array(R * 4);
			const uvs = new Float32Array(R * 4);
			const idx: number[] = [];
			for (let r = 0; r < R - 1; r++) {
				const a = r * 2;
				idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
			}
			const geometry = new PIXI.MeshGeometry({ positions: pos, uvs, indices: new Uint32Array(idx) });
			const mesh = new PIXI.Mesh({ geometry, texture: PIXI.Texture.EMPTY });
			mesh.eventMode = 'none';
			root.addChild(mesh);
			strips.push({ mesh, pos, uvs });
		}
		return { side, strips };
	};
	const halves = [makeHalf('L'), makeHalf('R')];

	// per-row spring state: value = how closed that row is (0 open .. 1 closed)
	const rowV = new Float32Array(R);
	const rowVel = new Float32Array(R);
	let target = 0; // 0 open, 1 closed (the rod)
	let rodT = 0; // eased rod position actually driven toward target
	let rodFrom = 0;
	let rodStart = 0;
	let rodDur = 1;

	const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
	const moveRod = (to: number, ms: number) => {
		rodFrom = rodT;
		target = to;
		rodStart = performance.now();
		rodDur = ms;
	};

	const layout = () => {
		const W = canvas.width;
		const H = canvas.height;
		const halfW = W / 2 + 8; // overlap at the seam
		for (const half of halves) {
			const tex = app.stateApp.loadedAssets?.[`curtain_main_${half.side}`] as PIXI.Texture | undefined;
			const info = TEX[half.side];
			// cover: keep the painting's aspect, crop the wing side, never the seam
			const fx = Math.min(1, halfW / H / (info.w / info.h));
			const gw = halfW * 0.16; // gathered width at the wing
			const nStrips = half.strips.length;
			for (let c = 0; c < nStrips; c++) {
				const s = half.strips[c];
				if (tex && s.mesh.texture !== tex) s.mesh.texture = tex;
				let ratio = 0;
				for (let r = 0; r < R; r++) {
					const p = Math.max(-0.08, Math.min(1.08, rowV[r]));
					const y = (r / (R - 1)) * H;
					for (let k = 0; k < 2; k++) {
						const u = (c + k) / (C - 1); // 0 wing .. 1 seam
						const closedX = u * halfW;
						const openX = -gw * 1.15 + u * gw;
						let x = openX + (closedX - openX) * p;
						if (half.side === 'R') x = W - x;
						const v = r * 2 + k;
						s.pos[v * 2] = x;
						s.pos[v * 2 + 1] = y;
						const tu = half.side === 'L' ? 1 - fx + u * fx : (1 - u) * fx;
						s.uvs[v * 2] = tu;
						s.uvs[v * 2 + 1] = r / (R - 1);
					}
					ratio += Math.max(0.16, Math.min(1, p)) / R;
				}
				s.mesh.geometry.getBuffer('aPosition').update();
				s.mesh.geometry.getBuffer('aUV').update();
				// gathered folds turn away from the light: darker, with a little
				// per-fold variation so the bunched cloth keeps its relief
				const shade = 0.55 + 0.45 * ratio - (1 - ratio) * 0.12 * (c % 2);
				const g = Math.round(255 * Math.max(0.35, Math.min(1, shade)));
				s.mesh.tint = (g << 16) | (g << 8) | g;
			}
		}
		const anyVisible = rowV.some((v) => v > 0.005) || target > 0;
		root.visible = anyVisible;
	};

	// ---- the hanging intertitle card
	let cardY = -2; // 0 = rest, in card heights above
	let cardRot = 0;
	let cardAlpha = 0;
	let cardVel = 0;
	let rotVel = 0;
	let cardTarget = -2;
	let line1 = '';
	let line2 = '';
	let digitPop = 1;

	// the card lives in the cloth's own root (after the meshes): a pixi-svelte
	// sibling would be stacked by mount order, under the cloth
	const CARD_RATIO = 1376 / 768;
	const card = new PIXI.Container();
	const cardInner = new PIXI.Container();
	const cardSprite = new PIXI.Sprite(PIXI.Texture.EMPTY);
	cardSprite.anchor.set(0.5);
	const txtBig = new PIXI.Text({ text: '' });
	const txtSub = new PIXI.Text({ text: '' });
	txtBig.anchor.set(0.5);
	txtSub.anchor.set(0.5);
	cardInner.addChild(cardSprite, txtBig, txtSub);
	card.addChild(cardInner);
	root.addChild(card);
	let styleKey = '';
	const layoutCard = () => {
		const W = canvas.width;
		const H = canvas.height;
		const cw = Math.min(W * (W < H ? 0.86 : 0.46), H * 0.62 * CARD_RATIO);
		const ch = cw / CARD_RATIO;
		const tex = app.stateApp.loadedAssets?.intertitle_frame as PIXI.Texture | undefined;
		if (tex && cardSprite.texture !== tex) cardSprite.texture = tex;
		cardSprite.width = cw;
		cardSprite.height = ch;
		card.x = W / 2;
		card.y = H * 0.42 + cardY * H * 0.5;
		card.rotation = cardRot;
		card.alpha = cardAlpha;
		card.visible = cardAlpha > 0;
		cardInner.y = ch * 0.1; // pivot near the top: it swings from its ropes
		const digit = /^[0-9]$/.test(line1);
		const big = digit ? ch * 0.56 : ch * (line1.length > 10 ? 0.135 : 0.19);
		const key = `${Math.round(big)}|${Math.round(ch)}|${line2.length}`;
		if (key !== styleKey) {
			styleKey = key;
			txtBig.style = silverText(big) as any;
			txtSub.style = silverText(Math.min(ch * 0.085, (cw * 0.8) / Math.max(10, line2.length) * 1.45)) as any;
		}
		if (txtBig.text !== line1) txtBig.text = line1;
		if (txtSub.text !== line2) txtSub.text = line2;
		// fit inside the card's black field whatever the language / width
		const room = cw * 0.84;
		const fitBig = txtBig.width / Math.max(0.001, txtBig.scale.x) > room ? room / (txtBig.width / txtBig.scale.x) : 1;
		const fitSub = txtSub.width / Math.max(0.001, txtSub.scale.x) > room ? room / (txtSub.width / txtSub.scale.x) : 1;
		txtBig.scale.set(digitPop * fitBig);
		txtSub.scale.set(fitSub);
		txtBig.y = !digit && line2 ? -ch * 0.1 : 0;
		txtSub.y = ch * 0.17;
		txtSub.visible = !digit && !!line2;
	};

	const sfx = (name: string) => context.eventEmitter.broadcast({ type: 'soundOnce', name } as any);
	const wait = (ms: number) => new Promise((r) => setTimeout(r, ms * (stateBet.isTurbo ? 0.6 : 1)));
	const pop = () => {
		digitPop = 1.45;
	};

	onMount(() => {
		let raf = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			// rod: eased travel
			const u = Math.min(1, (now - rodStart) / rodDur);
			rodT = rodFrom + (target - rodFrom) * easeInOut(u);
			// rows follow the rod: stiff at the top, soft and late at the hem
			for (let r = 0; r < R; r++) {
				const d = r / (R - 1);
				const k = still ? 1e6 : 420 - 300 * d;
				const zeta = 0.95 - 0.5 * d; // the hem is underdamped: it swings
				const cdamp = 2 * zeta * Math.sqrt(k);
				const a = k * (rodT - rowV[r]) - cdamp * rowVel[r];
				rowVel[r] += a * dt;
				rowV[r] += rowVel[r] * dt;
				if (still) {
					rowV[r] = rodT;
					rowVel[r] = 0;
				}
			}
			// card on its ropes: spring to its target, pendulum swing from the motion
			const ka = 140;
			const acc = ka * (cardTarget - cardY) - 2 * 0.55 * Math.sqrt(ka) * cardVel;
			cardVel += acc * dt;
			cardY += cardVel * dt;
			rotVel += (-60 * cardRot - 2.2 * rotVel - acc * 0.0045) * dt;
			cardRot += rotVel * dt;
			if (still) {
				cardY = cardTarget;
				cardRot = 0;
			}
			digitPop += (1 - digitPop) * Math.min(1, dt * 9);
			if (props.onTop && root.visible) {
				const slot = root.parent;
				const stage = slot?.parent;
				if (slot && stage && stage.children[stage.children.length - 1] !== slot) stage.addChild(slot);
			}
			layout();
			layoutCard();
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);

		return () => cancelAnimationFrame(raf);
	});

	let playing = 0;
	const play = async (call: CurtainCallOptions & { id: number }) => {
		const title = call.title ?? '';
		// 1. close: the halves travel to the centre, the hem swings in after
		sfx('sfx_slide_down');
		curtainState.active = true;
		moveRod(1, still ? 1 : 900);
		await wait(still ? 0 : 950);
		context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
		// 2. the scene changes behind the closed cloth
		await call.onClosed?.();
		// 3. the card drops in and swings to rest
		cardAlpha = 1;
		cardTarget = 0;
		if (call.countdown && !still) {
			line2 = '';
			for (const n of ['3', '2', '1']) {
				line1 = n;
				pop();
				sfx('sfx_reel_stop_1');
				context.eventEmitter.broadcast({ type: 'pipCheer' } as any);
				await wait(620);
			}
		}
		line1 = title ? t(title) : '';
		line2 = call.sub ? t(call.sub) : '';
		pop();
		if (title) {
			sfx('sfx_youwon_panel');
			await wait(still ? 900 : 1300);
		}
		// 4. the card is hauled up, the curtain opens on the new scene
		cardTarget = -2.2;
		await wait(260);
		sfx('sfx_slide_up');
		moveRod(0, still ? 1 : 1100);
		await wait(still ? 0 : 1150);
		cardAlpha = 0;
		curtainState.active = false;
		props.onfinish();
	};
	$effect(() => {
		const call = props.call;
		if (call && call.id !== playing) {
			playing = call.id;
			play(call);
		}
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

