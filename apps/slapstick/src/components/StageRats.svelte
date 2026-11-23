<script lang="ts">
	/**
	 * Theatre rat v2 (user: the engraved rat was "trop réaliste", and it faded
	 * out in front of the drape instead of slipping behind it). An original
	 * 1920s rubber-hose cartoon rat on four legs, animated in code as a little
	 * puppet (tools/assets/build_rats.py -> rats/rat_*.png + game/rats.json):
	 * far legs, tail, body, near legs, each pinned at its joint.
	 * - gallop: legs swing in a rotary gallop, the body bobs and squashes /
	 *   stretches with the stride, pitches a little, the tail whips behind with a
	 *   lag (follow-through);
	 * - sometimes it skids to a stop (body leans back, front legs braced, dust
	 *   puff), turns its head to grin at the audience, then either scurries on
	 *   or does a startled hop and dashes back the way it came;
	 * - fully opaque: it runs INTO the curtain region and must be hidden by the
	 *   cloth (the mount point in Game.svelte decides the layer order).
	 * Random every 25-60 s, never during win / feature screens nor in landscape
	 * free spins (that theatre's floor is under the desk), none with reduced motion.
	 */
	import { onMount } from 'svelte';
	import { Container, Graphics, Sprite } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { STAGES, PORTRAIT_BASE } from '../game/stage';
	import { curtainGust } from '../game/curtains';
	import rig from '../game/rats.json';
	import curtains from '../game/curtains.json';

	type BgRect = { x: number; y: number; w: number; h: number; artW: number; artH: number };
	const context = getContext();
	// computes the same "cover" rect as BackgroundSprite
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
	const still = prefersReducedMotion();

	const BG_NAME = { base: 'bg_theatre', free: 'bg_free', portrait: 'bg_theatre_portrait' } as const;
	const floorY = $derived(props.theatre === 'portrait' ? PORTRAIT_BASE.floorY : props.theatre === 'free' ? STAGES.freegame.floorY : STAGES.basegame.floorY);
	// lowest drape on each side: the rat starts / ends deep inside its foot,
	// fully covered by the cloth
	const wings = $derived.by(() => {
		const pieces = (curtains as any)[BG_NAME[props.theatre]].pieces as { side: string; x: number; y: number; w: number; h: number }[];
		const low = (side: string) => pieces.filter((p) => p.side === side).sort((a, b) => b.y + b.h - (a.y + a.h))[0];
		const l = low('left');
		const r = low('right');
		return { left: l.x + l.w * 0.3, leftEdge: l.x + l.w, right: r.x + r.w * 0.7, rightEdge: r.x };
	});
	const active = $derived(props.theatre !== 'free' && context.stateGame.gameType !== 'freegame');
	const k = $derived(props.rect.w / props.rect.artW); // art px -> canvas px

	// ---- rig (texture px of the parts)
	const B = rig.body;
	const LF = rig.legFront;
	const LH = rig.legHind;
	const T = rig.tail;
	const LEG = 0.62; // the sheet's legs are drawn long: rubber-hose but rat-sized
	const legLenF = (LF.foot[1] - LF.top[1]) * LEG;
	const legLenH = (LH.foot[1] - LH.top[1]) * LEG;
	// body origin so the feet touch the ground (y = 0) under the hip/shoulder
	const GROUND = Math.max(B.shoulder[1] + legLenF, B.hip[1] + legLenH);
	const MID_X = (B.hip[0] + B.shoulder[0]) / 2;
	const RAT_H = 46; // art px, ear tip to feet
	const scale = $derived((RAT_H * k) / GROUND);

	type Mode = 'run' | 'skid' | 'look' | 'hop';
	type Rat = {
		x: number;
		dir: 1 | -1;
		speed: number;
		v: number; // current speed (eases in / out)
		phase: number;
		mode: Mode;
		t: number; // time in mode
		stopAt: number;
		plan: 'cross' | 'dart';
		gusted: Set<string>;
		dust: { x: number; t: number }[];
	};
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

	const launch = (dir: 1 | -1, force?: 'cross' | 'dart') => {
		const w = wings;
		const stopAt = force || Math.random() < 0.55 ? w.leftEdge + (w.rightEdge - w.leftEdge) * (0.25 + Math.random() * 0.5) : NaN;
		const speed = 240 + Math.random() * 60; // art px/s: readable at game size
		rat = {
			x: dir === 1 ? w.left : w.right,
			dir,
			speed,
			v: speed,
			phase: 0,
			mode: 'run',
			t: 0,
			stopAt,
			plan: force ?? (Math.random() < 0.35 ? 'dart' : 'cross'),
			gusted: new Set(),
			dust: [],
		};
	};

	// dev only: window.__rat('ltr' | 'rtl') (dropped from production builds)
	if (import.meta.env.DEV)
		(window as any).__rat = (d: 'ltr' | 'rtl' = 'ltr', stop?: 'cross' | 'dart') => {
			if (active) launch(d === 'ltr' ? 1 : -1, stop);
		};

	const SKID = 0.32;
	const LOOK = 0.9;
	const HOP = 0.42;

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
				r.t += dt;
				if (r.mode === 'run') {
					r.v += (r.speed - r.v) * Math.min(1, dt * 6);
					if (!Number.isNaN(r.stopAt) && (r.x - r.stopAt) * r.dir >= 0) {
						r.mode = 'skid';
						r.t = 0;
						r.dust.push({ x: r.x, t: 0 });
					}
				} else if (r.mode === 'skid') {
					r.v = r.speed * Math.max(0, 1 - r.t / SKID) ** 2; // brakes hard, slides a bit
					if (r.t >= SKID) {
						r.mode = 'look';
						r.t = 0;
					}
				} else if (r.mode === 'look') {
					r.v = 0;
					if (r.t >= LOOK) {
						r.stopAt = NaN;
						if (r.plan === 'dart') {
							r.mode = 'hop';
							r.t = 0;
							r.dir = (r.dir * -1) as 1 | -1;
							r.dust.push({ x: r.x, t: 0 });
						} else {
							r.mode = 'run';
							r.t = 0;
							r.v = r.speed * 0.4;
						}
					}
				} else if (r.mode === 'hop') {
					r.v = r.t > HOP * 0.5 ? r.speed * 0.6 : 0;
					if (r.t >= HOP) {
						r.mode = 'run';
						r.t = 0;
						r.speed *= 1.15; // flees faster
					}
				}
				r.x += r.dir * r.v * dt;
				r.phase += dt * r.v * 0.045; // stride rate follows speed
				for (const d of r.dust) d.t += dt;
				r.dust = r.dust.filter((d) => d.t < 0.6);
				// the cloth stirs as it slips past a drape's foot
				for (const [side, edge] of [['left', w.leftEdge], ['right', w.rightEdge]] as const) {
					if (!r.gusted.has(side) && Math.abs(r.x - edge) < 30) {
						r.gusted.add(side);
						curtainGust(side, 0.3, r.dir * (side === 'left' ? 1 : -1));
					}
				}
				if ((r.dir === 1 && r.x >= w.right) || (r.dir === -1 && r.x <= w.left)) rat = null;
				else rat = { ...r };
			}
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	// ---- pose from the state
	const pose = $derived.by(() => {
		const r = rat;
		if (!r) return null;
		const p = r.phase * Math.PI * 2;
		const running = r.mode === 'run' ? Math.min(1, r.v / (r.speed * 0.5)) : 0;
		// rotary gallop: front pair and hind pair half a cycle apart, near/far offset
		const swingF = 0.75 * running;
		const swingH = 0.85 * running;
		let fNear = Math.sin(p) * swingF;
		let fFar = Math.sin(p + 0.7) * swingF;
		let hNear = Math.sin(p + Math.PI) * swingH;
		let hFar = Math.sin(p + Math.PI + 0.7) * swingH;
		let bob = -Math.abs(Math.sin(p)) * 7 * running;
		let squash = Math.cos(2 * p) * 0.07 * running; // >0 stretched (airborne), <0 squashed (landing)
		let pitch = Math.sin(p) * 0.09 * running;
		let tail = -0.15 + Math.sin(p - 1.3) * 0.38 * running;
		let look = false;
		if (r.mode === 'skid') {
			const u = Math.min(1, r.t / SKID);
			fNear = fFar = -0.55; // front legs braced forward
			hNear = hFar = 0.35;
			pitch = -0.22 * (1 - u * 0.4);
			squash = -0.1 * (1 - u);
			tail = -0.15 + Math.sin(r.t * 30) * 0.4 * (1 - u); // whips on the brake
		} else if (r.mode === 'look') {
			look = true;
			const u = Math.min(1, r.t / 0.15);
			fNear = fFar = hNear = hFar = 0;
			pitch = -0.05 * (1 - u);
			bob = Math.sin(r.t * 7) * 1.2; // little breaths
			tail = -0.25 + Math.sin(r.t * 5) * 0.25; // tail flick
		} else if (r.mode === 'hop') {
			const u = r.t / HOP;
			const air = Math.sin(Math.min(1, u * 1.6) * Math.PI);
			bob = -air * 30;
			squash = u < 0.15 ? -0.14 : air * 0.12;
			fNear = fFar = 0.9 * air;
			hNear = hFar = -0.9 * air;
			tail = -0.6 * air;
			look = u < 0.3;
		}
		return { fNear, fFar, hNear, hFar, bob, squash, pitch, tail, look };
	});
</script>

{#if rat && pose}
	{@const x = props.rect.x + rat.x * k}
	{@const y = props.rect.y + (floorY - 6) * k}
	<!-- contact shadow (shrinks while the rat is in the air) and skid dust -->
	<Graphics
		{x}
		{y}
		draw={(g) => {
			const lift = Math.min(1, -pose.bob / 30);
			g.ellipse(0, 0, (B.size[0] * 0.38 * (1 - lift * 0.4)) * scale, 4.5 * k).fill({ color: 0x000000, alpha: 0.3 * (1 - lift * 0.6) });
			for (const d of rat.dust) {
				const u = d.t / 0.6;
				for (let i = 0; i < 4; i++) {
					const dx = (d.x - rat.x) * k - rat.dir * (8 + i * 7 + u * 26) * k;
					g.circle(dx, -(3 + i * 2 + u * 10) * k, (3 + i * 1.5 + u * 7) * k).fill({ color: 0xd8d2c4, alpha: 0.32 * (1 - u) });
				}
			}
		}}
	/>
	<Container {x} {y} scale={{ x: scale * rat.dir, y: scale }}>
		<Container y={pose.bob} rotation={pose.pitch} scale={{ x: 1 + pose.squash * 0.6, y: 1 - pose.squash }}>
			<Container x={-MID_X} y={-GROUND}>
				<!-- far legs, a shade darker -->
				<Sprite key="rat_legFront" anchor={{ x: LF.top[0] / LF.size[0], y: LF.top[1] / LF.size[1] }} x={B.shoulder[0] + 6} y={B.shoulder[1]} scale={LEG} rotation={pose.fFar} tint={0x8f8a80} />
				<Sprite key="rat_legHind" anchor={{ x: LH.top[0] / LH.size[0], y: LH.top[1] / LH.size[1] }} x={B.hip[0] + 6} y={B.hip[1]} scale={LEG} rotation={pose.hFar} tint={0x8f8a80} />
				<!-- tail from the rump, drawn trailing behind (mirrored sheet tail) -->
				<Container x={B.tailRoot[0]} y={B.tailRoot[1]} rotation={pose.tail}>
					<Sprite key="rat_tail" anchor={{ x: T.root[0] / T.size[0], y: T.root[1] / T.size[1] }} scale={{ x: -0.85, y: 0.85 }} tint={0xb9b3a6} />
				</Container>
				<!-- body: profile while running, grinning at the audience when it stops -->
				<Sprite key="rat_body" alpha={pose.look ? 0 : 1} tint={0xb9b3a6} />
				<Sprite key="rat_look" alpha={pose.look ? 1 : 0} tint={0xb9b3a6} />
				<!-- near legs -->
				<Sprite key="rat_legHind" anchor={{ x: LH.top[0] / LH.size[0], y: LH.top[1] / LH.size[1] }} x={B.hip[0]} y={B.hip[1]} scale={LEG} rotation={pose.hNear} tint={0xb9b3a6} />
				<Sprite key="rat_legFront" anchor={{ x: LF.top[0] / LF.size[0], y: LF.top[1] / LF.size[1] }} x={B.shoulder[0]} y={B.shoulder[1]} scale={LEG} rotation={pose.fNear} tint={0xb9b3a6} />
			</Container>
		</Container>
	</Container>
{/if}
