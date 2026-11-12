<script lang="ts" module>
	export type PipMood =
		| 'idle'
		| 'crank'
		| 'anticipation'
		| 'winSmall'
		| 'winMedium'
		| 'winBig'
		| 'freeSpins'
		| 'shrug'
		| 'throwPie';

	export type EmitterEventPip = { type: 'pipMood'; mood: PipMood };
</script>

<script lang="ts">
	/**
	 * Monsieur Pip, cut-out puppet (docs/CONCEPT.md section 2).
	 *
	 * Every piece is a separate Gemini PNG (tools/assets split_sheets.py ->
	 * rig/*.png). Coordinates below are in "sheet pixels" of the parts sheet,
	 * origin at the feet, y up = negative; the whole puppet is scaled by
	 * `height` / PUPPET_HEIGHT. Motion = pose targets reached through springs
	 * (Spring: a limb overshoots and settles like a real gesture instead of
	 * a linear tween) + continuous oscillations from one rAF clock.
	 * Hops land with a squash of the whole body (squash and stretch).
	 * The articulated arm pieces of the parts sheet are not used (the
	 * upper-arm piece reads as a loose sausage); both arms swing at the shoulder.
	 * The umbrella arm is arm_R_grip (tools/assets/compose_rig.py: arm_R with the
	 * curled hand of arm_R_lower): the umbrella is drawn behind it, its crook in
	 * the fist, and hangs from the grip on a damped spring so it swings behind
	 * every arm move instead of being glued to the arm.
	 * Expression heads come from a different sheet (bigger scale) and are
	 * scaled down by HEAD_SCALE to match the body.
	 */
	import { onMount } from 'svelte';
	import { Spring } from 'svelte/motion';
	import { Container, Sprite } from 'pixi-svelte';
	import { stateBet } from 'state-shared';

	import { getContext } from '../game/context';
	import { prefersReducedMotion } from '../game/animationConfig';

	type Props = { x: number; y: number; height: number; showCamera?: boolean };
	const props: Props = $props();
	const context = getContext();

	const PUPPET_HEIGHT = 1000;
	const HEAD_SCALE = 145 / 253;
	const CAMERA_SCALE = 0.62 * (938 / 700); // camera_body was exported at 700px max side
	const CAMERA_X = -340; // camera stands at Pip's screen-left, lens towards the screen
	// Crank axle = the round knob on the camera box's side panel
	// (camera_body.png 366x700 anchored at its feet: knob centre ~(161, 210) px
	// -> rig units), and the boss screw of camera_crank_arm.png (249x415, screw
	// ~(79, 60) px; compose_rig.py removed the sheet's gear disc, which orbited
	// the screw and sat off the knob).
	const CRANK_HUB = { x: (161 - 183) * CAMERA_SCALE, y: (210 - 700) * CAMERA_SCALE };
	const CRANK_PIVOT = { x: 79 / 249, y: 60 / 415 };
	const CRANK_SCALE = 0.34;
	// Inside the curled fist of arm_R_grip (96x351, anchored at its shoulder),
	// and the matching handle points of the two umbrella sprites.
	const GRIP = { x: 4, y: 316 };
	const UMBRELLA_HANDLE = { x: 49 / 77, y: 65 / 368 };
	const UMBRELLA_OPEN_HANDLE = { x: 0.5, y: 570 / 700 };
	// Umbrella pendulum: how much it hangs towards gravity vs follows the
	// wrist, spring stiffness and damping (critically damped ~ 2*sqrt(K)).
	const SWING_GRAVITY = 0.6;
	const SWING_K = 48;
	const SWING_DAMPING = 5.5;

	const HEADS = {
		neutral: 'pip_head_neutral',
		sly: 'pip_head_sly',
		surprised: 'pip_head_surprised',
		ecstatic: 'pip_head_ecstatic',
		worried: 'pip_head_worried',
	} as const;
	type HeadKey = keyof typeof HEADS;

	// Per-mood pose targets (radians / sheet px) and how long the mood holds
	// before Pip falls back to idle (0 = until the next mood).
	type Pose = {
		head: HeadKey;
		lean: number; // whole body rotation around the feet
		armCrank: number; // screen-left arm, turns the camera crank / tips the hat
		armUmbrella: number; // screen-right arm, holds the umbrella
		hatLift: number;
		hatTilt: number;
		umbrellaOpen: boolean;
		holdMs: number;
	};
	const IDLE: Pose = {
		head: 'neutral',
		lean: 0,
		armCrank: 0.1,
		armUmbrella: -0.08,
		hatLift: 0,
		hatTilt: -0.1,
		umbrellaOpen: false,
		holdMs: 0,
	};
	// Rotation sign: + swings an arm towards screen-left, - towards screen-right.
	const POSES: Record<PipMood, Pose> = {
		idle: IDLE,
		crank: { ...IDLE, armCrank: 0.45, lean: -0.03 },
		anticipation: { ...IDLE, head: 'surprised', lean: 0.1, armUmbrella: -0.5 },
		winSmall: { ...IDLE, head: 'sly', hatLift: 70, hatTilt: -0.45, armCrank: 2.75, holdMs: 1100 },
		winMedium: { ...IDLE, head: 'sly', lean: -0.05, armCrank: 0.6, armUmbrella: -0.6, holdMs: 1600 },
		winBig: { ...IDLE, head: 'ecstatic', armCrank: 2.3, armUmbrella: -2.6, hatLift: 40, hatTilt: 0.2, umbrellaOpen: true },
		freeSpins: { ...IDLE, head: 'surprised', lean: 0.08, armUmbrella: -1.5 },
		shrug: { ...IDLE, head: 'worried', armCrank: 0.4, armUmbrella: -0.4, holdMs: 1300 },
		// wind-up: crank arm swung right back over the shoulder, body leaning
		// away; THROW_RELEASE swaps to the follow-through (PieGag.svelte
		// launches the pie at the same moment)
		throwPie: { ...IDLE, head: 'sly', armCrank: 2.9, lean: 0.12, armUmbrella: 0.3, hatTilt: 0.15, holdMs: 0 },
	};
	const THROW_RELEASE_MS = 380;
	const FOLLOW_THROUGH: Pose = { ...IDLE, head: 'ecstatic', armCrank: -1.35, lean: -0.14, armUmbrella: -0.5, hatLift: 25, hatTilt: -0.3, umbrellaOpen: false, holdMs: 900 };

	// Limbs are light and snappy, the body is heavier and slower. Damping
	// kept high enough that a pose change reads as one gesture with a single
	// soft overshoot, not a wobble (reviewers: "transitions not smooth").
	const limb = { stiffness: 0.12, damping: 0.55 };
	const body = { stiffness: 0.07, damping: 0.6 };
	const lean = new Spring(IDLE.lean, body);
	const armCrank = new Spring(IDLE.armCrank, limb);
	const armUmbrella = new Spring(IDLE.armUmbrella, limb);
	const hatLift = new Spring(IDLE.hatLift, { stiffness: 0.12, damping: 0.3 });
	const hatTilt = new Spring(IDLE.hatTilt, limb);

	const still = prefersReducedMotion();
	let mood = $state<PipMood>('idle');
	let head = $state<HeadKey>('neutral');
	// previous expression, cross-faded out under the new one (no hard cut)
	let prevHead = $state<HeadKey | null>(null);
	let headFade = $state(1); // 0 -> 1 while the new head fades in
	// 0 = closed umbrella, 1 = open canopy; eased so it blooms / folds
	const openAmount = new Spring(0, { stiffness: 0.16, damping: 0.5 });
	// Blend weights of the mood-specific loops (hops, kicks, crank, shrug...),
	// eased every frame so switching mood fades one loop into the next
	// instead of jumping (a hop at 45px used to snap back to 0 on idle).
	let wBig = $state(0);
	let wMed = $state(0);
	let wCrank = $state(0);
	let wShrug = $state(0);
	let wExcite = $state(0);
	let crankSpeed = 0; // rad/s, spins up and winds down
	let time = $state(0);
	let crankAngle = $state(0);
	let swing = $state(0); // closed umbrella angle relative to the arm
	let swingVelocity = 0;
	let lastFlourish = 0;
	let revertTimer: ReturnType<typeof setTimeout> | undefined;

	const setHead = (next: HeadKey) => {
		if (next === head) return;
		prevHead = head;
		head = next;
		headFade = still ? 1 : 0;
	};

	const setMood = (next: PipMood) => {
		const pose = POSES[next];
		mood = next;
		setHead(pose.head);
		openAmount.set(pose.umbrellaOpen ? 1 : 0, still ? { instant: true } : undefined);
		lean.set(pose.lean);
		armCrank.set(pose.armCrank);
		armUmbrella.set(pose.armUmbrella);
		hatLift.set(pose.hatLift);
		hatTilt.set(pose.hatTilt);
		clearTimeout(revertTimer);
		if (next === 'throwPie') {
			revertTimer = setTimeout(() => {
				setHead(FOLLOW_THROUGH.head);
				lean.set(FOLLOW_THROUGH.lean);
				armCrank.set(FOLLOW_THROUGH.armCrank);
				armUmbrella.set(FOLLOW_THROUGH.armUmbrella);
				hatLift.set(FOLLOW_THROUGH.hatLift);
				hatTilt.set(FOLLOW_THROUGH.hatTilt);
				revertTimer = setTimeout(() => setMood('idle'), FOLLOW_THROUGH.holdMs);
			}, THROW_RELEASE_MS * (stateBet.isTurbo ? 0.6 : 1)); // same release as PieGag
			return;
		}
		if (pose.holdMs) revertTimer = setTimeout(() => setMood('idle'), pose.holdMs);
	};

	context.eventEmitter.subscribeOnMount({
		pipMood: ({ mood: next }) => setMood(next),
	});

	// frame-rate independent exponential approach
	const approach = (value: number, target: number, rate: number, dt: number) =>
		still ? target : value + (target - value) * (1 - Math.exp(-rate * dt));

	onMount(() => {
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			if (!still) time += dt;
			crankSpeed = approach(crankSpeed, mood === 'crank' ? 9 : 0, 5, dt);
			crankAngle += dt * crankSpeed;
			wBig = approach(wBig, mood === 'winBig' ? 1 : 0, 6, dt);
			wMed = approach(wMed, mood === 'winMedium' ? 1 : 0, 6, dt);
			wCrank = approach(wCrank, mood === 'crank' ? 1 : 0, 6, dt);
			wShrug = approach(wShrug, mood === 'shrug' ? 1 : 0, 6, dt);
			wExcite = approach(wExcite, mood === 'winBig' || mood === 'anticipation' ? 1 : 0, 8, dt);
			if (headFade < 1) headFade = Math.min(1, headFade + dt / 0.16);
			if (headFade >= 1 && prevHead) prevHead = null;
			if (!still) {
				// keep the umbrella hanging (partly) plumb whatever the arm does
				const armWorld = armUmbrella.current + lean.current + sway;
				const target = -armWorld * SWING_GRAVITY;
				swingVelocity += (SWING_K * (target - swing) - SWING_DAMPING * swingVelocity) * dt;
				swing += swingVelocity * dt;
				// idle flourish every ~8s: a flick of the wrist sends it swinging
				if (mood === 'idle' && time - lastFlourish > 8) {
					lastFlourish = time;
					swingVelocity += 5;
				}
			}
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(revertTimer);
		};
	});

	// Continuous motion layered on top of the eased pose. Each mood loop is
	// computed all the time and mixed by its eased weight.
	const breathe = $derived(Math.sin(time * 2.1) * 0.012);
	const hopBig = $derived(Math.abs(Math.sin(time * 9)));
	const hopMed = $derived(Math.max(0, Math.sin(time * 6)));
	const wCalm = $derived(Math.max(0, 1 - wBig - wMed));
	const bob = $derived(-hopBig * 45 * wBig - hopMed * 30 * wMed + Math.sin(time * 2.1) * 3 * wCalm);
	// Squash on each landing of a hop (bob back near 0), stretch at take-off.
	const squashOf = (phase: number) => Math.max(0, 0.25 - phase) * 0.32 - phase * 0.03;
	const squash = $derived(squashOf(hopBig) * wBig + squashOf(hopMed) * wMed);
	const sway = $derived(Math.sin(time * 4.5) * 0.06 * wBig + Math.sin(time * 0.7) * 0.015 * (1 - wBig));
	const legKick = $derived(Math.sin(time * 9) * 0.3 * wBig + hopMed * 0.35 * wMed);
	const headTilt = $derived(Math.sin(time * 0.9) * 0.04 + 0.12 * wShrug);
	// Moustache twitch: a short burst every ~4.5s, constant when excited.
	const twitchPhase = $derived(time % 4.5);
	const moustacheRot = $derived(
		Math.sin(time * 28) * 0.08 * wExcite + (twitchPhase < 0.35 ? Math.sin(twitchPhase * 60) * 0.1 : 0) * (1 - wExcite),
	);
	// The crank arm follows the crank wheel while cranking.
	const crankSwing = $derived(Math.sin(crankAngle) * 0.25 * wCrank);
	// head swap: a small nod masks the cross-fade
	const headPop = $derived(1 + Math.sin(headFade * Math.PI) * 0.04);
	// umbrella: canopy blooms from the fist, the closed one fades as it opens
	const openA = $derived(Math.max(0, Math.min(1, openAmount.current)));

	const scale = $derived(props.height / PUPPET_HEIGHT);
	// Shoulder pivots sit inside the coat's shoulders (torso.png is ~±85 px
	// wide there), so only the sleeve below the shoulder seam shows.
	const SHOULDER_X = 90;
	const shoulderY = -606;
	const NECK_Y = -655;
</script>

<Container x={props.x} y={props.y} scale={scale} zIndex={2}>
	{#if props.showCamera ?? true}
		<!-- Hand-cranked camera on its tripod, crank turns while the reels spin -->
		<Container x={CAMERA_X} y={0}>
			<Sprite key="pip_camera_body" anchor={{ x: 0.5, y: 1 }} scale={CAMERA_SCALE} />
			<Sprite
				key="pip_camera_crank"
				anchor={CRANK_PIVOT}
				x={CRANK_HUB.x}
				y={CRANK_HUB.y}
				scale={CRANK_SCALE}
				rotation={crankAngle}
			/>
		</Container>
	{/if}

	<Container rotation={lean.current + sway} y={bob} scale={{ x: 1 + squash * 0.6, y: 1 - squash }}>
		<!-- legs + boots -->
		<Container x={-38} y={-448} rotation={-legKick}>
			<Sprite key="pip_leg_L" anchor={{ x: 0.5, y: 0 }} />
			<Sprite key="pip_boot_L" anchor={{ x: 0.6, y: 0.75 }} x={-12} y={400} />
		</Container>
		<Container x={38} y={-448} rotation={legKick}>
			<Sprite key="pip_leg_R" anchor={{ x: 0.5, y: 0 }} />
			<Sprite key="pip_boot_R" anchor={{ x: 0.4, y: 0.75 }} x={12} y={400} />
		</Container>

		<!-- both arms hang BEHIND the torso: their rounded sleeve tops hide under the coat's shoulders -->
		<!-- crank arm (screen left): turns the camera crank, tips the hat -->
		<Container x={-SHOULDER_X} y={shoulderY} rotation={armCrank.current + crankSwing}>
			<Sprite key="pip_arm_L" anchor={{ x: 0.5, y: 0.04 }} />
		</Container>

		<!-- umbrella arm (screen right): umbrella behind the fist, crook in the hand -->
		<Container x={SHOULDER_X} y={shoulderY} rotation={armUmbrella.current}>
			{#if openA > 0.01}
				<!-- held aloft: canopy kept upright whatever the arm angle -->
				<Sprite
					key="pip_umbrella_open"
					anchor={UMBRELLA_OPEN_HANDLE}
					x={GRIP.x}
					y={GRIP.y}
					scale={0.55 * Math.max(0, 0.35 + 0.65 * openAmount.current)}
					alpha={openA}
					rotation={-armUmbrella.current - lean.current + 0.15 + Math.sin(time * 4.5) * 0.08 * openA}
				/>
			{/if}
			{#if openA < 0.99}
				<Sprite key="pip_umbrella" anchor={UMBRELLA_HANDLE} x={GRIP.x} y={GRIP.y} rotation={swing} alpha={1 - openA} />
			{/if}
			<Sprite key="pip_arm_R_grip" anchor={{ x: 0.5, y: 0.04 }} />
		</Container>
		<Sprite key="pip_torso" anchor={{ x: 0.5, y: 0 }} y={-700} scale={{ x: 1, y: 1 + breathe }} />

		<!-- head in front of the torso, chin tucked into the collar (the torso piece has an empty collar) -->
		<Container x={0} y={NECK_Y} rotation={headTilt}>
			{#if prevHead}
				<Sprite key={HEADS[prevHead]} anchor={{ x: 0.5, y: 0.97 }} scale={HEAD_SCALE * headPop} alpha={1 - headFade} />
			{/if}
			<Sprite key={HEADS[head]} anchor={{ x: 0.5, y: 0.97 }} scale={HEAD_SCALE * headPop} alpha={headFade} />
			<!-- expression heads are drawn without moustache so it can twitch on its own -->
			<Sprite key="pip_moustache" anchor={{ x: 0.5, y: 0.3 }} y={-62} rotation={moustacheRot} scale={0.95} />

			<!-- pip_hat_v2.png: front view, brim seen from above (the old piece showed its inside and looked like it floated) -->
			<Sprite
				key="pip_hat"
				anchor={{ x: 0.5, y: 0.88 }}
				y={-142 - hatLift.current}
				scale={0.46}
				rotation={hatTilt.current}
			/>
		</Container>

	</Container>
</Container>
