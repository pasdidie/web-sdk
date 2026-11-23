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
	import { onMount, untrack } from 'svelte';
	import { Spring } from 'svelte/motion';
	import { Rectangle } from 'pixi.js';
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
	// camera stands at Pip's screen-left, lens towards the screen, close
	// enough that his hand can follow the crank handle all the way round
	const CAMERA_X = -290;
	// Crank axle = the round knob on the camera box's side panel
	// (camera_body.png 366x700 anchored at its feet: knob centre ~(161, 210) px
	// -> rig units), and the boss screw of camera_crank_arm.png (249x415, screw
	// ~(79, 60) px; compose_rig.py removed the sheet's gear disc, which orbited
	// the screw and sat off the knob).
	const CRANK_HUB = { x: (161 - 183) * CAMERA_SCALE, y: (210 - 700) * CAMERA_SCALE };
	const CRANK_PIVOT = { x: 79 / 249, y: 60 / 415 };
	const CRANK_SCALE = 0.19;
	// handle grip of camera_crank_arm.png relative to its boss screw (px)
	const CRANK_HANDLE = { x: 180 - 79, y: 365 - 60 };
	// Inside the curled fist of arm_R_grip (96x351, anchored at its shoulder),
	// and the matching handle points of the two umbrella sprites.
	// Arms are two pieces each (compose_rig.py split_arm): the forearm turns
	// under the round elbow cap drawn on the sleeve, like a paper puppet's
	// brad. Vectors in piece px: shoulder -> elbow (U_*) and elbow -> hand
	// (F_*, palm of arm_L / fist of arm_R_grip); anchors = elbow / size.
	const U_L = { x: 37 - 54, y: 145 - 15.76 };
	const F_L = { x: 50 - 37, y: 335 - 145 };
	const ELBOW_ANCHOR_L = { x: 37 / 108, y: 145 / 394 };
	const U_R = { x: 61 - 48, y: 140 - 14.04 };
	const ELBOW_ANCHOR_R = { x: 61 / 96, y: 140 / 351 };
	// inside the curled fist of the grip forearm, relative to its elbow
	const GRIP = { x: 52 - 61, y: 330 - 140 };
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

	// Hat tip (winSmall): the hand reaches the brim, lifts the hat, puts it
	// back and lets go (seconds).
	const TIP_REACH = 0.3;
	const TIP_LIFT_END = 1.0;
	const TIP_TOTAL = 1.3;
	const TIP_LIFT = 55;
	// where the hand takes the brim, relative to the hat anchor (pip_hat_v2
	// at scale 0.46: left tip of the brim)
	const HAT_GRAB = { x: -88, y: -6 };

	// Per-mood pose targets (radians / sheet px) and how long the mood holds
	// before Pip falls back to idle (0 = until the next mood).
	type Pose = {
		head: HeadKey;
		lean: number; // whole body rotation around the feet
		armCrank: number; // screen-left arm, turns the camera crank / tips the hat
		armUmbrella: number; // screen-right arm, holds the umbrella
		elbowCrank: number; // forearm bend of each arm (relative to the upper arm)
		elbowUmbrella: number;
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
		elbowCrank: -0.1,
		elbowUmbrella: 0.1,
		hatLift: 0,
		hatTilt: -0.1,
		umbrellaOpen: false,
		holdMs: 0,
	};
	// Rotation sign: + swings an arm towards screen-left, - towards screen-right.
	// The crank (IK on the handle) and the hat tip (IK on the brim) are not
	// poses: see crankIk / tip below.
	const POSES: Record<PipMood, Pose> = {
		idle: IDLE,
		crank: { ...IDLE, lean: -0.05 },
		anticipation: { ...IDLE, head: 'surprised', lean: 0.06, armUmbrella: -0.45, elbowUmbrella: -0.7 },
		winSmall: { ...IDLE, head: 'sly', holdMs: TIP_TOTAL * 1000 },
		// "ta-da": the umbrella hand presents the screen, the other on the hip
		winMedium: { ...IDLE, head: 'sly', lean: 0.04, armCrank: 0.55, elbowCrank: -1.7, armUmbrella: -1.25, elbowUmbrella: -0.45, holdMs: 1600 },
		winBig: { ...IDLE, head: 'ecstatic', armCrank: 2.3, elbowCrank: 0.55, armUmbrella: -2.6, elbowUmbrella: -0.35, umbrellaOpen: true },
		freeSpins: { ...IDLE, head: 'surprised', lean: 0.06, armUmbrella: -1.3, elbowUmbrella: -0.6 },
		shrug: { ...IDLE, head: 'worried', armCrank: 0.04, elbowCrank: 0.55, armUmbrella: -0.18, elbowUmbrella: -0.75, holdMs: 1300 },
		// wind-up: crank arm cocked back over the shoulder, body leaning
		// away; THROW_RELEASE swaps to the follow-through (PieGag.svelte
		// launches the pie at the same moment)
		throwPie: { ...IDLE, head: 'sly', armCrank: 2.6, elbowCrank: 1.0, lean: 0.1, armUmbrella: 0.3, hatTilt: 0.15, holdMs: 0 },
	};
	const THROW_RELEASE_MS = 380;
	const FOLLOW_THROUGH: Pose = { ...IDLE, head: 'ecstatic', armCrank: -1.25, elbowCrank: -0.35, lean: -0.12, armUmbrella: -0.4, hatTilt: -0.3, umbrellaOpen: false, holdMs: 900 };

	// Limbs are light and snappy, the body is heavier and slower. Damping
	// kept high enough that a pose change reads as one gesture with a single
	// soft overshoot, not a wobble (reviewers: "transitions not smooth").
	const limb = { stiffness: 0.12, damping: 0.55 };
	const body = { stiffness: 0.07, damping: 0.6 };
	const lean = new Spring(IDLE.lean, body);
	const armCrank = new Spring(IDLE.armCrank, limb);
	const armUmbrella = new Spring(IDLE.armUmbrella, limb);
	const elbowCrank = new Spring(IDLE.elbowCrank, limb);
	const elbowUmbrella = new Spring(IDLE.elbowUmbrella, limb);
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
	let tipT = $state(-1); // seconds into the hat tip, -1 = not tipping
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
		elbowCrank.set(pose.elbowCrank);
		elbowUmbrella.set(pose.elbowUmbrella);
		hatLift.set(pose.hatLift);
		hatTilt.set(pose.hatTilt);
		// a tip in progress always finishes (the hat must go back on the head)
		if (next === 'winSmall' && !still && (tipT < 0 || tipT > TIP_LIFT_END)) tipT = 0;
		clearTimeout(revertTimer);
		if (next === 'throwPie') {
			revertTimer = setTimeout(() => {
				setHead(FOLLOW_THROUGH.head);
				lean.set(FOLLOW_THROUGH.lean);
				armCrank.set(FOLLOW_THROUGH.armCrank);
				armUmbrella.set(FOLLOW_THROUGH.armUmbrella);
				elbowCrank.set(FOLLOW_THROUGH.elbowCrank);
				elbowUmbrella.set(FOLLOW_THROUGH.elbowUmbrella);
				hatTilt.set(FOLLOW_THROUGH.hatTilt);
				// the throw jolts the hat: it hops off the head and lands back
				hatLift.set(28).then(() => hatLift.set(0));
				revertTimer = setTimeout(() => setMood('idle'), FOLLOW_THROUGH.holdMs);
			}, THROW_RELEASE_MS * (stateBet.isTurbo ? 0.6 : 1)); // same release as PieGag
			return;
		}
		if (pose.holdMs) revertTimer = setTimeout(() => setMood('idle'), pose.holdMs);
	};

	context.eventEmitter.subscribeOnMount({
		pipMood: ({ mood: next }) => setMood(next),
	});

	// ---------------------------------------------------------------- the player plays with Pip
	// Approved games' mascots react to the PLAYER, not only to book events
	// (reviews: "the character could be more interactive"). Pip follows the
	// pointer with his head, answers a poke with a gag, comments a bet change
	// and fills long idle moments with little bits of business.
	const sfx = (name: 'sfx_honk' | 'sfx_slide_up' | 'sfx_slide_down' | 'pno_bet_up' | 'pno_bet_down') =>
		context.eventEmitter.broadcast({ type: 'soundOnce', name });
	// head roll / body lean towards the pointer (eased in the frame loop)
	let lookTarget = 0;
	let look = $state(0);
	// one-shot jolt (startle hop), springs back to 0
	const jolt = new Spring(0, { stiffness: 0.18, damping: 0.42 });
	let lastPoke = 0;
	let lastInteraction = 0;
	let pokeIndex = 0;
	let nextIdleAct = 12;
	let gagTimer: ReturnType<typeof setTimeout> | undefined;

	const quick = (pose: Partial<Pose>, holdMs: number) => {
		// a short pose that only plays while Pip has nothing else to do
		if (mood !== 'idle') return false;
		const p = { ...IDLE, ...pose };
		setHead(p.head);
		lean.set(p.lean);
		armCrank.set(p.armCrank);
		armUmbrella.set(p.armUmbrella);
		elbowCrank.set(p.elbowCrank);
		elbowUmbrella.set(p.elbowUmbrella);
		hatTilt.set(p.hatTilt);
		openAmount.set(p.umbrellaOpen ? 1 : 0);
		clearTimeout(gagTimer);
		gagTimer = setTimeout(() => mood === 'idle' && setMood('idle'), holdMs);
		return true;
	};
	const GAGS: (() => void)[] = [
		// startled: honk, jump, hat flies up
		() => {
			if (!quick({ head: 'surprised', lean: -0.08, armCrank: 0.5, elbowCrank: -0.9, armUmbrella: -0.6, elbowUmbrella: -0.5 }, 900)) return;
			sfx('sfx_honk');
			jolt.set(-55).then(() => jolt.set(0));
			hatLift.set(60).then(() => hatLift.set(0));
		},
		// polite hat tip to the player
		() => {
			if (mood !== 'idle') return;
			sfx('sfx_slide_up');
			setMood('winSmall');
		},
		// umbrella twirl: pops it open over his head, then folds it
		() => {
			if (!quick({ head: 'ecstatic', armUmbrella: -2.4, elbowUmbrella: -0.3, umbrellaOpen: true, lean: 0.05 }, 1300)) return;
			sfx('sfx_slide_up');
		},
		// mock offence: "do you mind?"
		() => {
			if (!quick({ head: 'worried', lean: 0.1, armCrank: 0.04, elbowCrank: 0.55, armUmbrella: -0.18, elbowUmbrella: -0.75 }, 1100)) return;
			sfx('sfx_slide_down');
		},
	];
	const poke = () => {
		const now = performance.now();
		lastInteraction = time;
		if (now - lastPoke < 700 || mood !== 'idle' || still) return;
		lastPoke = now;
		GAGS[pokeIndex++ % GAGS.length]();
	};
	// silent bits of business while the player reads the screen
	const idleAct = () => {
		const acts = [
			() => setMood('winSmall'), // hat tip to the audience
			() => quick({ head: 'sly', lean: 0.07, armUmbrella: -0.5, elbowUmbrella: -0.9 }, 1600), // eyes the reels
			() => quick({ head: 'ecstatic', armUmbrella: -2.4, elbowUmbrella: -0.3, umbrellaOpen: true }, 1200),
			() => {
				swingVelocity += 9; // umbrella twirl at the wrist
			},
		];
		acts[Math.floor(Math.random() * acts.length)]();
	};
	// bet changed by the player: a nod up, a wince down
	let lastBet: number | undefined;
	$effect(() => {
		const bet = stateBet.betAmount;
		untrack(() => {
			if (lastBet !== undefined && bet !== lastBet) {
				lastInteraction = time;
				const up = bet > lastBet;
				sfx(up ? 'pno_bet_up' : 'pno_bet_down');
				if (up) {
					if (quick({ head: 'sly', lean: 0.05 }, 700)) hatLift.set(16).then(() => hatLift.set(0));
				} else quick({ head: 'worried', lean: -0.04 }, 700);
			}
			lastBet = bet;
		});
	});
	onMount(() => {
		const onMove = (e: PointerEvent) => {
			// Pip stands left of the board: pointer far right -> he leans and
			// tilts his head towards it, pointer above -> chin up
			const nx = e.clientX / Math.max(1, window.innerWidth);
			const ny = e.clientY / Math.max(1, window.innerHeight);
			lookTarget = Math.max(-1, Math.min(1, (nx - 0.25) * 2.2)) * 0.11 - (0.5 - ny) * 0.06;
		};
		window.addEventListener('pointermove', onMove);
		return () => {
			window.removeEventListener('pointermove', onMove);
			clearTimeout(gagTimer);
		};
	});
	const HIT = new Rectangle(-200, -900, 400, 900);

	// dev only: window.__pip('winBig') to inspect each pose by hand
	if (import.meta.env.DEV) (window as any).__pip = setMood;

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
			look = approach(look, mood === 'idle' || mood === 'crank' ? lookTarget : 0, 4, dt);
			if (!still && mood === 'idle' && time > nextIdleAct) {
				if (time - lastInteraction > 5) idleAct();
				nextIdleAct = time + 10 + Math.random() * 7;
			}
			if (tipT >= 0) tipT = tipT + dt > TIP_TOTAL ? -1 : tipT + dt;
			if (headFade >= 1 && prevHead) prevHead = null;
			if (!still) {
				// keep the umbrella hanging (partly) plumb whatever the arm does
				const armWorld = armR.a1 + armR.a2 + bodyRot;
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
	const bob = $derived(-hopBig * 45 * wBig - hopMed * 30 * wMed + Math.sin(time * 2.1) * 3 * wCalm + jolt.current);
	// Squash on each landing of a hop (bob back near 0), stretch at take-off.
	const squashOf = (phase: number) => Math.max(0, 0.25 - phase) * 0.32 - phase * 0.03;
	const squash = $derived(squashOf(hopBig) * wBig + squashOf(hopMed) * wMed);
	const sway = $derived(Math.sin(time * 4.5) * 0.06 * wBig + Math.sin(time * 0.7) * 0.015 * (1 - wBig));
	// legs splay outwards in the air and close on landing (positive = the
	// left leg's foot moves out to screen-left, the right one mirrors it;
	// the old signed sine crossed the legs into an X every other hop)
	const legKick = $derived(hopBig * 0.16 * wBig + hopMed * 0.1 * wMed);
	// whole-body rotation (pose lean + sway + a little of the pointer look)
	const bodyRot = $derived(lean.current + sway + look * 0.3);
	const headTilt = $derived(Math.sin(time * 0.9) * 0.04 + 0.12 * wShrug + look);
	// Moustache twitch: a short burst every ~4.5s, constant when excited.
	const twitchPhase = $derived(time % 4.5);
	const moustacheRot = $derived(
		Math.sin(time * 28) * 0.08 * wExcite + (twitchPhase < 0.35 ? Math.sin(twitchPhase * 60) * 0.1 : 0) * (1 - wExcite),
	);
	const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
	// Hat tip timeline: reach (hand travels to the brim), lift and put back
	// (hat and hand move together), release (hand goes back to its pose).
	const tipW = $derived(tipT < 0 ? 0 : Math.min(smooth(tipT / TIP_REACH), 1 - smooth((tipT - TIP_LIFT_END) / (TIP_TOTAL - TIP_LIFT_END))));
	const tipLift = $derived(tipT > TIP_REACH && tipT < TIP_LIFT_END ? Math.sin((Math.PI * (tipT - TIP_REACH)) / (TIP_LIFT_END - TIP_REACH)) : 0);
	// on a big win the hat hops off the head a beat after each jump and lands back
	const hatHop = $derived(Math.max(0, Math.sin(time * 9 - 0.9)) * 22 * wBig);
	const hatY = $derived(-142 - hatLift.current - TIP_LIFT * tipLift - hatHop);
	const hatRot = $derived(hatTilt.current - 0.35 * tipLift);

	type Vec = { x: number; y: number };
	type ArmAngles = { a1: number; a2: number };
	const rot = (v: Vec, a: number): Vec => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });
	const angleOf = (v: Vec) => Math.atan2(v.y, v.x);
	// same angle as a, unwrapped next to ref (so blends never spin the long way)
	const near = (a: number, ref: number) => a + Math.round((ref - a) / (2 * Math.PI)) * 2 * Math.PI;
	const lerp = (a: number, b: number, w: number) => a + (b - a) * w;

	// Two-bone IK: shoulder-relative target -> upper / forearm rotations.
	// elbow 'down' keeps the upper arm hanging (its rounded top stays under
	// the coat's shoulder), 'out' swings it to screen-left (hat tip).
	const L1 = Math.hypot(U_L.x, U_L.y);
	const L2 = Math.hypot(F_L.x, F_L.y);
	const solveLeft = (target: Vec, ref: ArmAngles, elbowSide: 'down' | 'out'): ArmAngles => {
		const dist = Math.min(Math.max(Math.hypot(target.x, target.y), Math.abs(L1 - L2) + 1), L1 + L2 - 1);
		const bend = Math.acos((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist));
		const base = angleOf(target);
		const candidates = [base + bend, base - bend].map((upperDir) => {
			const a1 = upperDir - angleOf(U_L);
			const elbow = rot(U_L, a1);
			const reach = { x: target.x - elbow.x, y: target.y - elbow.y };
			return { a1, a2: angleOf(reach) - angleOf(F_L) - a1, score: elbowSide === 'down' ? -elbow.y : elbow.x };
		});
		const pick = candidates[0].score <= candidates[1].score ? candidates[0] : candidates[1];
		const a1 = near(pick.a1, ref.a1);
		return { a1, a2: near(pick.a2, ref.a2) };
	};

	// body container transform (puppet coords -> body coords), for IK targets
	// that live outside it (the crank handle)
	const toBody = (p: Vec): Vec => {
		const local = rot({ x: p.x, y: p.y - bob }, -bodyRot);
		return { x: local.x / (1 + squash * 0.6), y: local.y / (1 - squash) };
	};
	const SHOULDER_L = { x: -90, y: -606 };
	const crankHandle = $derived.by(() => {
		const handle = rot({ x: CRANK_HANDLE.x * CRANK_SCALE, y: CRANK_HANDLE.y * CRANK_SCALE }, crankAngle);
		return { x: CAMERA_X + CRANK_HUB.x + handle.x, y: CRANK_HUB.y + handle.y };
	});
	const hatGrab = $derived.by(() => {
		const onHat = rot(HAT_GRAB, hatRot);
		const inHead = rot({ x: onHat.x, y: hatY + onHat.y }, headTilt);
		return { x: inHead.x, y: NECK_Y + inHead.y };
	});

	const armL = $derived.by(() => {
		let angles: ArmAngles = { a1: armCrank.current, a2: elbowCrank.current };
		const cranking = wCrank > 0.001 && (props.showCamera ?? true);
		if (cranking) {
			const h = toBody(crankHandle);
			const ik = solveLeft({ x: h.x - SHOULDER_L.x, y: h.y - SHOULDER_L.y }, angles, 'down');
			angles = { a1: lerp(angles.a1, ik.a1, wCrank), a2: lerp(angles.a2, ik.a2, wCrank) };
		}
		if (tipW > 0.001) {
			const ik = solveLeft({ x: hatGrab.x - SHOULDER_L.x, y: hatGrab.y - SHOULDER_L.y }, angles, 'out');
			angles = { a1: lerp(angles.a1, ik.a1, tipW), a2: lerp(angles.a2, ik.a2, tipW) };
		}
		return angles;
	});
	const armR = $derived({ a1: armUmbrella.current, a2: elbowUmbrella.current });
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
		<!-- the camera judders a little while cranked, its front reel turns -->
		<Container x={CAMERA_X} y={0}>
			<Container y={-Math.abs(Math.sin(crankAngle * 2)) * 2.2 * wCrank} rotation={Math.sin(crankAngle * 3) * 0.006 * wCrank}>
				<Sprite key="pip_camera_body" anchor={{ x: 0.5, y: 1 }} scale={CAMERA_SCALE} />
				<Sprite
					key="pip_camera_reel"
					anchor={0.5}
					x={(214 - 183) * CAMERA_SCALE}
					y={(75 - 700) * CAMERA_SCALE}
					scale={CAMERA_SCALE}
					rotation={crankAngle * 0.7}
				/>
			</Container>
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

	<Container
		rotation={bodyRot}
		y={bob}
		scale={{ x: 1 + squash * 0.6, y: 1 - squash }}
		eventMode="static"
		cursor="pointer"
		hitArea={HIT}
		onpointertap={poke}
	>

		<!-- both arms hang BEHIND the torso: their rounded sleeve tops hide under the coat's shoulders -->
		<!-- crank arm (screen left): turns the camera crank, tips the hat -->
		<Container x={-SHOULDER_X} y={shoulderY} rotation={armL.a1}>
			<Container x={U_L.x} y={U_L.y} rotation={armL.a2}>
				<Sprite key="pip_arm_L_fore" anchor={ELBOW_ANCHOR_L} />
			</Container>
			<Sprite key="pip_arm_L_upper" anchor={{ x: 0.5, y: 0.04 }} />
		</Container>

		<!-- umbrella arm (screen right): umbrella behind the fist, crook in the hand -->
		<Container x={SHOULDER_X} y={shoulderY} rotation={armR.a1}>
			<Container x={U_R.x} y={U_R.y} rotation={armR.a2}>
				<!-- held aloft: canopy kept upright whatever the arm angle; both
				     umbrellas stay mounted (see the head slots) and cross-fade -->
				<Sprite
					key="pip_umbrella_open"
					anchor={UMBRELLA_OPEN_HANDLE}
					x={GRIP.x}
					y={GRIP.y}
					scale={0.55 * Math.max(0, 0.35 + 0.65 * openAmount.current)}
					alpha={openA}
					rotation={-armR.a1 - armR.a2 - bodyRot + sway + 0.15 + Math.sin(time * 4.5) * 0.08 * openA}
					visible={openA > 0.01}
				/>
				<Sprite key="pip_umbrella" anchor={UMBRELLA_HANDLE} x={GRIP.x} y={GRIP.y} rotation={swing} alpha={1 - openA} visible={openA < 0.99} />
				<Sprite key="pip_arm_R_grip_fore" anchor={ELBOW_ANCHOR_R} />
			</Container>
			<Sprite key="pip_arm_R_grip_upper" anchor={{ x: 0.5, y: 0.04 }} />
		</Container>
		<Sprite key="pip_torso" anchor={{ x: 0.5, y: 0 }} y={-700} scale={{ x: 1, y: 1 + breathe }} />

		<!-- legs + boots IN FRONT of the torso: a tailcoat's tails hang behind the
		     legs, and drawn behind, the dark coat lining between the tails cut the
		     trousers off at the hips. leg_*_front.png = leg minus its waistband
		     (top 84 px), top edge feathered into the checked seat of the torso. -->
		<Container x={-38} y={-448} rotation={legKick}>
			<Sprite key="pip_leg_L_front" anchor={{ x: 0.5, y: 0 }} y={84} />
			<Sprite key="pip_boot_L" anchor={{ x: 0.6, y: 0.75 }} x={-12} y={400} />
		</Container>
		<Container x={38} y={-448} rotation={-legKick}>
			<Sprite key="pip_leg_R_front" anchor={{ x: 0.5, y: 0 }} y={84} />
			<Sprite key="pip_boot_R" anchor={{ x: 0.4, y: 0.75 }} x={12} y={400} />
		</Container>

		<!-- head in front of the torso, chin tucked into the collar (the torso piece has an empty collar) -->
		<Container x={0} y={NECK_Y} rotation={headTilt}>
			<!-- both head slots stay mounted: pixi-svelte appends a sprite mounted
			     later by an {#if} on top of its siblings, which drew the
			     cross-faded head over the moustache and the hat -->
			<Sprite key={HEADS[prevHead ?? head]} anchor={{ x: 0.5, y: 0.97 }} scale={HEAD_SCALE * headPop} alpha={prevHead ? 1 - headFade : 0} />
			<Sprite key={HEADS[head]} anchor={{ x: 0.5, y: 0.97 }} scale={HEAD_SCALE * headPop} alpha={prevHead ? headFade : 1} />
			<!-- expression heads are drawn without moustache so it can twitch on its own -->
			<Sprite key="pip_moustache" anchor={{ x: 0.5, y: 0.3 }} y={-62} rotation={moustacheRot} scale={0.95} />

			<!-- pip_hat_v2.png: front view, brim seen from above (the old piece showed its inside and looked like it floated) -->
			<Sprite
				key="pip_hat"
				anchor={{ x: 0.5, y: 0.88 }}
				y={hatY}
				scale={0.46}
				rotation={hatRot}
			/>
		</Container>

	</Container>
</Container>
