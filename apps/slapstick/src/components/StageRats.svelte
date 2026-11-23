<script lang="ts">
	/**
	 * Theatre rats (user: "des petits rats qui passent sur la scène en courant
	 * de temps en temps, dans les deux sens, apparition et disparition smooth
	 * depuis derrière les rideaux"). Mounted in BackgroundSprite's
	 * `behindCurtains` slot: drawn between the painted wall and the curtain
	 * cloth, so a rat really slips out from behind one drape and vanishes
	 * behind the other (it brushes the cloth: curtainGust), behind the
	 * footlights, the board frame and Pip.
	 * Engraved run cycle (Gemini, tools/assets/build_rats.py -> rats/rat_run.png,
	 * 8 frames aligned on the feet). A run: scurry across the boards with the
	 * stride rate tied to speed, a soft contact shadow, sometimes a stop to sniff
	 * (head bobs, frame held) and either carry on or dart back. Random every
	 * 25-60 s, never during win / feature screens nor in free spins (that
	 * theatre's floor is under the desk), none with reduced motion.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { BaseSprite, Container, Graphics, getContextApp } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { STAGES, PORTRAIT_BASE } from '../game/stage';
	import { curtainGust } from '../game/curtains';
	import meta from '../game/rats.json';
	import curtains from '../game/curtains.json';

	type BgRect = { x: number; y: number; w: number; h: number; artW: number; artH: number };
	const context = getContext();
	// mounted in Game.svelte ABOVE the backdrop + its lights and the board frame,
	// below Pip: computes the same "cover" rect as BackgroundSprite
	const portraitLayout = $derived(context.stateLayoutDerived.layoutType() === 'portrait');
	const props = $derived.by(() => {
		const canvas = context.stateLayoutDerived.canvasSizes();
		const theatre: 'base' | 'free' | 'portrait' = context.stateGame.gameType === 'freegame' ? 'free' : portraitLayout ? 'portrait' : 'base';
		const artW = theatre === 'portrait' ? 768 : 1376;
		const artH = theatre === 'portrait' ? 1376 : 768;
		const ratio = artW / artH;
		const byWidth = { width: canvas.width, height: canvas.width / ratio };
		const size = byWidth.height >= canvas.height ? byWidth : { width: canvas.height * ratio, height: canvas.height };
		const rect: BgRect = { x: canvas.width / 2 - size.width / 2, y: canvas.height / 2 - size.height / 2, w: size.width, h: size.height, artW, artH };
		return { theatre, rect };
	});
	const app = getContextApp();
	const still = prefersReducedMotion();

	const BG_NAME = { base: 'bg_theatre', free: 'bg_free', portrait: 'bg_theatre_portrait' } as const;
	const floorY = $derived(props.theatre === 'portrait' ? PORTRAIT_BASE.floorY : props.theatre === 'free' ? STAGES.freegame.floorY : STAGES.basegame.floorY);
	// lowest drape on each side: the rat starts / ends in the middle of its foot
	const wings = $derived.by(() => {
		const pieces = (curtains as any)[BG_NAME[props.theatre]].pieces as { side: string; x: number; y: number; w: number; h: number }[];
		const low = (side: string) => pieces.filter((p) => p.side === side).sort((a, b) => b.y + b.h - (a.y + a.h))[0];
		const l = low('left');
		const r = low('right');
		return { left: l.x + l.w * 0.45, leftEdge: l.x + l.w, right: r.x + r.w * 0.55, rightEdge: r.x };
	});
	// landscape free spins: the painted floor sits under the control desk, so no
	// rats there (they would run unseen); base and portrait theatres only
	const active = $derived(props.theatre !== 'free' && context.stateGame.gameType !== 'freegame');
	// art px -> canvas px
	const k = $derived(props.rect.w / props.rect.artW);
	const RAT_H = 46; // art px, nose-to-feet height of the running rat (Pip is ~380): reads at game size

	// frames cut from the sheet
	let frames = $state<PIXI.Texture[]>([]);
	$effect(() => {
		const tex = app.stateApp.loadedAssets?.rat_run as PIXI.Texture | undefined;
		if (!tex || frames.length) return;
		frames = Array.from({ length: meta.frames }, (_, i) => new PIXI.Texture({ source: tex.source, frame: new PIXI.Rectangle(i * meta.cellW, 0, meta.cellW, meta.cellH) }));
	});

	type Rat = { x: number; dir: 1 | -1; speed: number; phase: number; alpha: number; stop: number; sniff: number; plan: 'cross' | 'dart'; stopAt: number; done: boolean; gusted: Set<string> };
	let rat = $state<Rat | null>(null);
	let busy = 0;
	let nextAt = 0;

	context.eventEmitter.subscribeOnMount({
		winShow: () => (busy += 1),
		winHide: () => (busy = Math.max(0, busy - 1)),
		freeSpinIntroShow: () => (busy += 1),
		freeSpinIntroHide: () => (busy = Math.max(0, busy - 1)),
		freeSpinOutroShow: () => (busy += 1),
		freeSpinOutroHide: () => (busy = Math.max(0, busy - 1)),
	});

	const launch = (dir: 1 | -1) => {
		const w = wings;
		const stopAt = Math.random() < 0.45 ? w.leftEdge + (w.rightEdge - w.leftEdge) * (0.3 + Math.random() * 0.4) : NaN;
		rat = {
			x: dir === 1 ? w.left : w.right,
			dir,
			speed: 330 + Math.random() * 90,
			phase: 0,
			alpha: 0,
			stop: 0,
			sniff: 0,
			plan: Math.random() < 0.3 ? 'dart' : 'cross',
			stopAt,
			done: false,
			gusted: new Set(),
		};
	};

	// dev only: window.__rat('ltr' | 'rtl') (dropped from production builds)
	if (import.meta.env.DEV)
		(window as any).__rat = (d: 'ltr' | 'rtl' = 'ltr') => {
			if (active) launch(d === 'ltr' ? 1 : -1);
		};

	onMount(() => {
		if (still) return;
		let last = performance.now();
		nextAt = last + 8000 + Math.random() * 12000;
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const r = rat;
			if (!r) {
				if (active && busy === 0 && now > nextAt) launch(Math.random() < 0.5 ? 1 : -1);
				if (now > nextAt) nextAt = now + 25000 + Math.random() * 35000;
			} else {
				const w = wings;
				// a stop: decelerate onto the mark, sniff, then carry on or dart back
				if (!Number.isNaN(r.stopAt) && r.stop === 0 && (r.x - r.stopAt) * r.dir >= 0) r.stop = 0.9 + Math.random() * 0.8;
				if (r.stop > 0) {
					r.stop -= dt;
					r.sniff += dt;
					if (r.stop <= 0) {
						r.stop = -1;
						r.stopAt = NaN;
						if (r.plan === 'dart') r.dir = (r.dir * -1) as 1 | -1;
					}
				} else {
					r.x += r.dir * r.speed * dt;
					r.phase += dt * r.speed * 0.034; // stride rate follows speed
				}
				// the cloth stirs as it slips past a drape's foot
				for (const [side, edge] of [['left', w.leftEdge], ['right', w.rightEdge]] as const) {
					if (!r.gusted.has(side) && Math.abs(r.x - edge) < 30) {
						r.gusted.add(side);
						curtainGust(side, 0.3, r.dir * (side === 'left' ? 1 : -1));
					}
				}
				// smooth in / out: fades while still under the cloth
				// drawn above the cloth now: it fades in / out across the foot of the
				// drape (from the drape's middle to its inner edge), as if slipping
				// out from behind it
				const fromL = (r.x - w.left) / Math.max(1, w.leftEdge - w.left);
				const fromR = (w.right - r.x) / Math.max(1, w.right - w.rightEdge);
				const vis = Math.max(0, Math.min(1, fromL, fromR));
				r.alpha = vis * vis * (3 - 2 * vis);
				if ((r.dir === 1 && r.x >= w.right) || (r.dir === -1 && r.x <= w.left)) rat = null;
				else rat = { ...r };
			}
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const scale = $derived((RAT_H * k) / (meta.cellH - 6));
	const fIndex = $derived(rat ? (rat.stop > 0 ? 1 : Math.floor(rat.phase) % meta.frames) : 0);
	// a sniff: little head-up bobs while stopped
	const bob = $derived(rat && rat.stop > 0 ? Math.sin(rat.sniff * 18) * 0.035 : 0);
</script>

{#if rat && frames.length}
	{@const x = props.rect.x + rat.x * k}
	{@const y = props.rect.y + (floorY - 6) * k}
	<Container {x} {y} alpha={rat.alpha}>
		<Graphics
			draw={(g) => {
				g.ellipse(0, 0, meta.cellW * 0.34 * scale, 5 * k).fill({ color: 0x000000, alpha: 0.32 });
			}}
		/>
		<Container scale={{ x: scale * rat.dir, y: scale }} rotation={-bob * rat.dir}>
			<!-- toned down to the stage's greys (the engraving came out paper-white) -->
			<BaseSprite texture={frames[fIndex]} anchor={{ x: 0.5, y: meta.footY / meta.cellH }} tint={0x9c968a} />
		</Container>
	</Container>
{/if}
