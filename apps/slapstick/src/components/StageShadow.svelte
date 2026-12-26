<script lang="ts">
	/**
	 * Grounds Monsieur Pip and his camera on the painted stage (user review:
	 * "mal intégré au décor", the boots and tripod looked pasted on the floor).
	 * Drawn on the floor BEHIND the actors, in Pip's rig units (same x / y /
	 * scale as PipPuppet: origin between his soles, 1000 units tall):
	 *   - a wide, faint occlusion pool under the figure and one under the tripod;
	 *   - a dense contact shadow under each boot and each tripod foot.
	 * The painted light comes from the bright cinema screen behind them and
	 * the lit floor in front, so the shadows sit a little forward of the feet
	 * (lower on screen) and are flat ellipses (a floor seen at a low angle).
	 * They shrink and fade with the height of a hop (game/pipMotion: written
	 * by PipPuppet) and follow the camera's judder.
	 * Camera geometry mirrors PipPuppet (CAMERA_X, camera v3 scale) and
	 * game/camera3.json (tripod feet measured on cam3_body.png, camera px).
	 */
	import { BaseSprite, Container } from 'pixi-svelte';

	import { getShadowTexture } from '../game/lightTextures';
	import { pipMotion } from '../game/pipMotion.svelte';
	import cam from '../game/camera3.json';
	import { PIP_CAMERA } from '../game/stage';

	// backing (round 7b, T11): on a phone he stands in front of the lit apron and read pale:
	// a soft shade on the set behind him, the height of the figure
	type Props = { x: number; y: number; height: number; showCamera?: boolean; backing?: boolean };
	const props: Props = $props();

	const tex = getShadowTexture();
	const scale = $derived(props.height / 1000);

	// --- camera (shared with PipPuppet: game/stage.ts PIP_CAMERA)
	const CAMERA_X = PIP_CAMERA.x;
	const CAMERA_SCALE = PIP_CAMERA.scale;
	const CAM_PX = (CAMERA_SCALE * 700) / cam.size[1];
	// tripod feet on cam3_body.png (camera px): front pairs reach y 914, the
	// two back legs stop at ~905 (further back on the floor)
	const TRIPOD_FEET = [
		[14, 914],
		[44, 912],
		[188, 906],
		[254, 904],
		[398, 913],
		[431, 914],
	].map(([fx, fy]) => ({ x: CAMERA_X + (fx - cam.size[0] / 2) * CAM_PX, y: (fy - cam.size[1]) * CAM_PX }));
	const tripodMid = (TRIPOD_FEET[0].x + TRIPOD_FEET[5].x) / 2;
	const tripodSpan = TRIPOD_FEET[5].x - TRIPOD_FEET[0].x;

	// --- Pip's boots (pip3 rig: soles at y 0, boots centred near x ±80, ~140 long)
	const BOOTS = [
		{ x: -84, w: 170 },
		{ x: 86, w: 165 },
	];
	const FORWARD = 7; // shadows a little toward the viewer

	// hop: 0 on the floor -> 1 at the top of a big jump (bob ~ -45 .. -60)
	const air = $derived(Math.min(1, Math.max(0, -pipMotion.bob / 60)));
	const kick = $derived(pipMotion.legKick);
	const lean = $derived(pipMotion.lean);
</script>

<Container x={props.x} y={props.y} scale={scale}>
	{#if props.backing}
		<BaseSprite texture={tex} anchor={0.5} x={-10} y={-470} width={620} height={1180} alpha={0.62} />
		<BaseSprite texture={tex} anchor={0.5} x={-10} y={-420} width={400} height={900} alpha={0.45} />
	{/if}
	{#if props.showCamera ?? true}
		<!-- tripod: soft pool + a dense dot under every foot -->
		<BaseSprite texture={tex} anchor={0.5} x={tripodMid} y={FORWARD} width={tripodSpan * 1.35} height={40} alpha={0.38} />
		{#each TRIPOD_FEET as f, i (i)}
			<BaseSprite
				texture={tex}
				anchor={0.5}
				x={f.x}
				y={f.y + FORWARD * 0.6}
				width={30 - pipMotion.cameraLift * 1.2}
				height={9}
				alpha={0.62 + pipMotion.cameraLift * 0.04}
			/>
		{/each}
	{/if}

	<!-- Pip (mirrored puppet: pipMotion is in its mirrored space, see PipPuppet) -->
	<Container scale={{ x: -1, y: 1 }}>
	<!-- Pip: occlusion pool under the whole figure (follows the step), then one
	     contact per boot that follows its foot and fades as it lifts -->
	<BaseSprite texture={tex} anchor={0.5} x={pipMotion.bodyX + lean * -120} y={FORWARD} width={380 * (1 - air * 0.25)} height={54 * (1 - air * 0.3)} alpha={(props.backing ? 0.72 : 0.42) * (1 - air * 0.45)} />
	{#each BOOTS as b, i (i)}
		{@const f = i === 0 ? pipMotion.footL : pipMotion.footR}
		{@const up = Math.min(1, Math.max(0, f.lift / 40))}
		<BaseSprite
			texture={tex}
			anchor={0.5}
			x={b.x + f.x}
			y={FORWARD * 0.5}
			width={b.w * (1 - up * 0.45)}
			height={30 * (1 - up * 0.5)}
			alpha={0.8 * (1 - up * 0.75)}
		/>
	{/each}
	</Container>
</Container>
