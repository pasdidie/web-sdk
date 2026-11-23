<script lang="ts" module>
	export type Theatre = 'base' | 'free' | 'portrait';
	export type BgRect = { x: number; y: number; w: number; h: number; artW: number; artH: number };
</script>

<script lang="ts">
	/**
	 * Living theatre (Stake review 4: "the background is too static"). Drawn on
	 * top of the painted backdrop, in its own coordinates (art px of the
	 * background -> canvas through the same cover rect), behind the board frame:
	 *   - marquee bulbs (tools: Gemini engraved bulb, stage/bulb.png) mounted
	 *     along the proscenium's ornamental band, measured on each painting;
	 *     chase / twinkle / wave patterns, all lit in gala mode (free spins),
	 *     brighter and faster during wins;
	 *   - slow sweeping light beams (free spins: over the painted spotlights);
	 *   - dust motes drifting and twinkling in the light;
	 *   - the projector's flicker spilling around the screen.
	 * The curtains themselves breathe in BackdropMesh.svelte. Reduced motion:
	 * bulbs lit steady, nothing moves.
	 */
	import { onMount } from 'svelte';
	import { BaseSprite, Container, Graphics, Sprite } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getBeamTexture, getHaloTexture } from '../game/lightTextures';

	type Props = { theatre: Theatre; rect: BgRect };
	const props: Props = $props();
	const context = getContext();
	const still = prefersReducedMotion();
	const halo = getHaloTexture();
	const beamTex = getBeamTexture();

	type P = [number, number];
	const mirror = (pts: P[], W: number): P[] => pts.map(([x, y]) => [W - x, y]);
	const arc = (cx: number, cy: number, r: number, a0: number, a1: number, n: number): P[] =>
		Array.from({ length: n + 1 }, (_, i) => {
			const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
			return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
		});
	// centre line of each proscenium's ornamental band (art px), left half; mirrored
	const LEFT_PATHS: Record<Theatre, P[]> = {
		base: [[305, 575], [305, 187], ...arc(407, 187, 102, 180, 270, 10), [688, 85]],
		free: [[124, 640], [124, 420], [128, 262], [172, 214], [250, 166], [338, 122], [436, 90], [534, 70], [622, 60], [688, 56]],
		portrait: [[58, 1120], [58, 460], [95, 340], [170, 265], [270, 215], [384, 198]],
	};
	const SPACING: Record<Theatre, number> = { base: 34, free: 38, portrait: 40 };
	const BULB_H: Record<Theatre, number> = { base: 25, free: 27, portrait: 30 };

	const resample = (pts: P[], step: number): P[] => {
		const out: P[] = [pts[0]];
		let carry = 0;
		for (let i = 1; i < pts.length; i++) {
			const [x0, y0] = pts[i - 1];
			const [x1, y1] = pts[i];
			const seg = Math.hypot(x1 - x0, y1 - y0);
			let d = step - carry;
			while (d <= seg) {
				out.push([x0 + ((x1 - x0) * d) / seg, y0 + ((y1 - y0) * d) / seg]);
				d += step;
			}
			carry = seg - (d - step);
		}
		return out;
	};
	// one path from the left pillar foot over the top to the right pillar foot
	const bulbs = $derived.by(() => {
		const left = resample(LEFT_PATHS[props.theatre], SPACING[props.theatre]);
		const right = mirror(left, props.rect.artW).reverse();
		// drop the duplicate at the centre line
		const all = [...left, ...right.filter(([x]) => Math.abs(x - props.rect.artW / 2) > SPACING[props.theatre] * 0.4)];
		return all;
	});

	const sx = $derived(props.rect.w / props.rect.artW);
	const toX = (px: number) => props.rect.x + px * sx;
	const toY = (py: number) => props.rect.y + py * sx;

	// win excitement: brighter / faster bulbs and beams
	let excite = $state(0);
	let exciteTarget = 0;
	context.eventEmitter.subscribeOnMount({
		winShow: () => (exciteTarget = 1),
		winHide: () => (exciteTarget = 0),
	});

	let time = $state(0);
	type Mote = { x: number; y: number; vx: number; vy: number; p: number; r: number };
	let motes: Mote[] = [];
	const seedMotes = () => {
		motes = Array.from({ length: 46 }, () => ({
			x: Math.random() * props.rect.artW,
			y: Math.random() * props.rect.artH * 0.8,
			vx: (Math.random() - 0.5) * 6,
			vy: -3 - Math.random() * 6,
			p: Math.random() * Math.PI * 2,
			r: 0.8 + Math.random() * 1.6,
		}));
	};
	seedMotes();

	onMount(() => {
		if (still) return;
		let last = performance.now();
		let frame = requestAnimationFrame(function tick(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			time += dt;
			const goal = Math.max(exciteTarget, context.stateGame.winSpotlight ? 0.8 : 0);
			excite += (goal - excite) * (1 - Math.exp(-4 * dt));
			for (const m of motes) {
				m.x += m.vx * dt;
				m.y += m.vy * dt;
				if (m.y < -10 || m.x < -10 || m.x > props.rect.artW + 10) {
					m.y = props.rect.artH * (0.55 + Math.random() * 0.3);
					m.x = Math.random() * props.rect.artW;
				}
			}
			frame = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(frame);
	});

	const gala = $derived(props.theatre === 'free');
	// brightness of bulb i (0..1)
	const lit = (i: number) => {
		if (still) return 0.85;
		const speed = 6 + excite * 10;
		if (gala) {
			// everything on, a wave of extra light running over the arch
			const wave = 0.5 + 0.5 * Math.sin(i * 0.45 - time * (3 + excite * 5));
			return 0.62 + 0.38 * wave;
		}
		// marquee chase (1 in 3) with a rare twinkle; during wins: all on + chase
		const chase = (i + Math.floor(time * speed)) % 3 === 0 ? 1 : 0.18;
		const twinkle = Math.sin(i * 12.9898 + time * 0.9) > 0.985 ? 0.6 : 0;
		return Math.min(1, Math.max(chase, twinkle, excite * 0.75));
	};

	const bulbH = $derived(BULB_H[props.theatre] * sx);
	const bulbW = $derived(bulbH * (90 / 136));

	// beams: [art x, art y, rotation (rad), length (art px), width]
	const BEAMS: Record<Theatre, number[][]> = {
		base: [
			[150, -20, 0.55, 760, 230],
			[1226, -20, -0.55, 760, 230],
		],
		free: [
			[40, 0, 0.62, 820, 210],
			[330, -10, 0.22, 700, 160],
			[1046, -10, -0.22, 700, 160],
			[1336, 0, -0.62, 820, 210],
		],
		portrait: [
			[60, 120, 0.35, 900, 220],
			[708, 120, -0.35, 900, 220],
		],
	};
	const beamAlpha = (k: number) => (still ? 0.06 : (gala ? 0.1 : 0.06) + 0.04 * Math.sin(time * 0.7 + k * 1.7) + excite * 0.1);
	const beamSweep = (k: number) => (still ? 0 : Math.sin(time * 0.23 + k * 2.1) * 0.09);

	// projector spill around the screen (flicker like an old arc lamp)
	const SCREEN: Record<Theatre, number[]> = {
		base: [388, 168, 990, 550],
		free: [357, 248, 1020, 628],
		portrait: [160, 450, 610, 830],
	};
	const flicker = $derived(still ? 0.05 : 0.05 + 0.025 * Math.sin(time * 23) * Math.sin(time * 7.3) + (Math.sin(time * 1.3) > 0.97 ? 0.04 : 0));

	const drawMotes = (g: import('pixi.js').Graphics) => {
		if (still) return;
		for (const m of motes) {
			const tw = 0.35 + 0.65 * Math.max(0, Math.sin(time * 1.6 + m.p));
			g.circle(toX(m.x), toY(m.y), m.r * sx).fill({ color: 0xfff6e0, alpha: (0.12 + excite * 0.1) * tw });
		}
	};
</script>

<!-- projector spill: a soft light around the cinema screen -->
<BaseSprite
	texture={halo}
	anchor={0.5}
	x={toX((SCREEN[props.theatre][0] + SCREEN[props.theatre][2]) / 2)}
	y={toY((SCREEN[props.theatre][1] + SCREEN[props.theatre][3]) / 2)}
	width={(SCREEN[props.theatre][2] - SCREEN[props.theatre][0]) * sx * 1.5}
	height={(SCREEN[props.theatre][3] - SCREEN[props.theatre][1]) * sx * 1.6}
	alpha={flicker}
	blendMode="add"
/>

<!-- sweeping light beams -->
{#each BEAMS[props.theatre] as b, k (k)}
	<Container x={toX(b[0])} y={toY(b[1])} rotation={b[2] + beamSweep(k)}>
		<BaseSprite texture={beamTex} anchor={{ x: 0.5, y: 0 }} width={b[4] * sx} height={b[3] * sx} alpha={beamAlpha(k)} blendMode="add" />
	</Container>
{/each}

<Graphics draw={(g) => drawMotes(g)} blendMode="add" />

<!-- marquee bulbs on the proscenium band -->
{#each bulbs as [bx, by], i (i)}
	{@const l = lit(i)}
	<BaseSprite texture={halo} anchor={0.5} x={toX(bx)} y={toY(by) - bulbH * 0.12} width={bulbH * (1.8 + l * 1.8)} height={bulbH * (1.8 + l * 1.8)} alpha={0.1 + l * 0.45} blendMode="add" />
	<Sprite key="stage_bulb" anchor={{ x: 0.5, y: 0.62 }} x={toX(bx)} y={toY(by)} width={bulbW} height={bulbH} tint={l > 0.5 ? 0xffffff : 0x8f8a80} />
	<!-- hot filament core over the glass -->
	<BaseSprite texture={halo} anchor={0.5} x={toX(bx)} y={toY(by) - bulbH * 0.14} width={bulbH * 0.75} height={bulbH * 0.75} alpha={l * l * 0.95} blendMode="add" />
{/each}
