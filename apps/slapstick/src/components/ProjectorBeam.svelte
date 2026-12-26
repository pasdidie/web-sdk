<script lang="ts" module>
	import type { Texture } from 'pixi.js';
	const shared: { beam?: Texture; dot?: Texture } = {};
</script>

<script lang="ts">
	/**
	 * Top right: the projection beam. In a picture palace the film comes from
	 * the booth high at the back of the hall, over the audience's heads: here it
	 * pours in from the top-right corner onto the cinema screen (the board).
	 * Only light is added, nothing is pasted on the painting:
	 *   - a soft volumetric cone with fine streaks (the light cut by the reels'
	 *     shutter), its intensity flickering at film rate (18-24 fps shutter),
	 *     stronger while the reels spin, a glow at the booth port in the corner;
	 *   - dust drifting INSIDE the beam only (motes are visible only where the
	 *     cone is lit: their alpha follows the beam profile).
	 * Reduced motion: a steady, faint beam, no dust.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount, onDestroy } from 'svelte';
	import { BaseSprite, Container } from 'pixi-svelte';
	import PixiAttach from './util/PixiAttach.svelte';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { getHaloTexture } from '../game/lightTextures';

	type Props = { from: { x: number; y: number }; to: { x: number; y: number }; spread: number };
	const props: Props = $props();
	const context = getContext();
	const still = prefersReducedMotion();
	const halo = getHaloTexture();

	// cone texture: x = along the beam (0 at the port), y = across
	const TW = 512;
	const TH = 256;
	// round 11 (B1): both canvas textures are shared by every beam and never destroyed.
	// Destroying a TextureSource that has been drawn leaves a null slot in Pixi's cached
	// batch bind groups; the next change on a sibling source in that group (TextureGC
	// unload, mip pass, resize) then threw "reading '_resourceId'" inside the render.
	const beamTexture = (shared.beam ??= (() => {
		const c = document.createElement('canvas');
		c.width = TW;
		c.height = TH;
		const ctx = c.getContext('2d')!;
		const img = ctx.createImageData(TW, TH);
		const sm = (a: number, b: number, v: number) => {
			const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
			return t * t * (3 - 2 * t);
		};
		// a few fixed streaks across the cone (the light through the shutter blades)
		const streak = (v: number) => 0.75 + 0.25 * (0.5 + 0.5 * Math.sin(v * 23.0) * Math.sin(v * 7.1 + 1.3));
		for (let x = 0; x < TW; x++) {
			const u = x / TW;
			const half = 4 + (TH / 2 - 6) * u;
			const along = sm(0, 0.03, u) * (1 - 0.55 * u) * (1 - sm(0.9, 1, u));
			for (let y = 0; y < TH; y++) {
				const off = (y + 0.5 - TH / 2) / half; // -1..1 across the cone
				const d = Math.abs(off);
				const across = 1 - sm(0.45, 1, d);
				const a = along * across * streak(off);
				const i = (y * TW + x) * 4;
				img.data[i] = 255;
				img.data[i + 1] = 248;
				img.data[i + 2] = 232;
				img.data[i + 3] = Math.round(Math.min(1, a) * 255);
			}
		}
		ctx.putImageData(img, 0, 0);
		return PIXI.Texture.from(c);
	})());

	let spinning = $state(false);
	context.eventEmitter.subscribeOnMount({
		pipMood: ({ mood }: { mood: string }) => (spinning = mood === 'crank'),
	});

	// perf (review 6): the motes are plain sprites mutated by the loop (was a Graphics
	// redrawn every frame) and only the lamp level is reactive
	let time = 0;
	let level = 0.5;
	let flicker = $state(0.5);
	type Mote = { u: number; v: number; s: number; vu: number; vv: number; ph: number; sp: PIXI.Sprite };
	const dot = (shared.dot ??= (() => {
		const c = document.createElement('canvas');
		c.width = c.height = 16;
		const g = c.getContext('2d')!;
		const r = g.createRadialGradient(8, 8, 0, 8, 8, 8);
		r.addColorStop(0, 'rgba(246, 246, 246,1)');
		r.addColorStop(0.55, 'rgba(246, 246, 246,0.9)');
		r.addColorStop(1, 'rgba(246, 246, 246,0)');
		g.fillStyle = r;
		g.fillRect(0, 0, 16, 16);
		return PIXI.Texture.from(c);
	})());
	const dustLayer = new PIXI.Container({ eventMode: 'none', visible: !still });
	const motes: Mote[] = Array.from({ length: 70 }, () => {
		const sp = new PIXI.Sprite({ texture: dot, anchor: 0.5, blendMode: 'add' });
		dustLayer.addChild(sp);
		return {
			u: Math.random(),
			v: Math.random() * 2 - 1,
			s: 0.6 + Math.random() * 1.6,
			vu: (Math.random() - 0.5) * 0.02,
			vv: (Math.random() - 0.5) * 0.05,
			ph: Math.random() * 6.28,
			sp,
		};
	});
	onDestroy(() => {
		dustLayer.destroy({ children: true });
	});

	const dx = $derived(props.to.x - props.from.x);
	const dy = $derived(props.to.y - props.from.y);
	const length = $derived(Math.hypot(dx, dy));
	const angle = $derived(Math.atan2(dy, dx));

	onMount(() => {
		if (still) return;
		let last = performance.now();
		let frame = requestAnimationFrame(function loop(now) {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			time += dt;
			const goal = spinning ? 1 : 0.72;
			level += (goal - level) * (1 - Math.exp(-3 * dt));
			// a faint film-rate shutter shimmer + slow lamp breathing (kept subtle: a strong
			// flicker read as a rendering bug)
			const f = level * (0.88 + 0.03 * Math.sin(time * 2 * Math.PI * 18) + 0.04 * Math.sin(time * 1.3));
			flicker = Math.round(f * 100) / 100;
			const L = length;
			const spread = props.spread;
			for (const m of motes) {
				m.u += m.vu * dt;
				m.v += m.vv * dt + Math.sin(time * 0.6 + m.ph) * 0.01 * dt;
				if (m.u < 0.05 || m.u > 0.95) m.vu *= -1;
				if (m.v < -1 || m.v > 1) m.vv *= -1;
				const half = (spread / 2) * (0.03 + 0.97 * m.u);
				// visible only inside the lit cone, brighter near its axis and the port
				const inBeam = Math.max(0, 1 - Math.abs(m.v) ** 2) * (1 - 0.5 * m.u);
				const tw = 0.6 + 0.4 * Math.sin(time * 3 + m.ph);
				m.sp.position.set(m.u * L, m.v * half);
				m.sp.width = m.sp.height = m.s * 2;
				m.sp.alpha = 0.4 * inBeam * tw * f;
			}
			frame = requestAnimationFrame(loop);
		});
		return () => cancelAnimationFrame(frame);
	});
</script>

<Container x={props.from.x} y={props.from.y} rotation={angle}>
	<BaseSprite texture={beamTexture} anchor={{ x: 0, y: 0.5 }} width={length} height={props.spread} alpha={Math.min(0.6, flicker * 0.62)} blendMode="add" />
	<PixiAttach object={dustLayer} />
</Container>
<!-- the booth port glowing in the corner -->
<BaseSprite texture={halo} anchor={0.5} x={props.from.x} y={props.from.y} width={props.spread * 0.55} height={props.spread * 0.55} alpha={0.2 * flicker} blendMode="add" />
