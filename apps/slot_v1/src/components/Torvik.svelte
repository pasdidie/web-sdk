<script lang="ts">
	/**
	 * Torvik, the forge master, as a hand-built Pixi rig cut from one painting
	 * (tools/assets/build_torvik.py, poses and clips in game/torvikPose.ts).
	 *
	 *   body   skinned mesh (hips, chest, head bones): breath, lean, nods, jumps, squash
	 *   arms   angle-skinned meshes (shoulder, elbow, wrist), riding the chest bone,
	 *          emerging from under the pauldron caps
	 *   face   expression patches (blink, laugh, roar, worry) cross-faded on the head bone
	 *   azure  the azure edit of every part, cross-faded in during free spins
	 *
	 * Reacts to the game (hammer strike on every spin, nod on wins, laugh, big win
	 * celebration, worry on scatter anticipation, azure in free spins, bet changes)
	 * and to the player (follows the pointer, three poke gags, idle bits every
	 * 10 to 17 s, falls asleep after 30 s).
	 * Positioned by its feet: (x, y) is the ground point under him, `height` his height.
	 */
	import * as PIXI from 'pixi.js';
	import { onDestroy } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';
	import { stateBet } from 'state-shared';

	import RIG from '../game/torvikRig.json';
	import { getContext } from '../game/context';
	import { fx } from '../game/fx';
	import { sound, type SoundEffectName } from '../game/sound';
	import { ParticleSystem, getFxTexture } from '../game/particles';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { TorvikBrain, POKES, FACES, I, mul, rotAbout, scaleAbout, move, apply, type M } from '../game/torvikPose';

	type Props = { x: number; y: number; height: number; flip?: boolean };
	const props: Props = $props();
	const app = getContextApp();
	const parent = getContextParent();
	const context = getContext();
	const reduced = prefersReducedMotion();

	type Part = { box: number[]; verts?: number[]; uvs?: number[]; indices?: number[]; weights?: number[][][]; fractions?: number[] };
	const parts = RIG.parts as Record<string, Part>;
	const J = RIG.joints as Record<string, [number, number]>;
	const FOOT_Y = parts.torvik_body.box[3] - 18;
	const FIG_H = FOOT_Y - parts.torvik_body.box[1];
	const CX = J.hip[0];

	const tex = (k: string) => (app.stateApp.loadedAssets?.[k] as PIXI.Texture | undefined) ?? PIXI.Texture.EMPTY;

	// ------------------------------------------------------------ scene graph
	const root = new PIXI.Container();
	root.pivot.set(CX, FOOT_Y);
	parent.addToParent(root);
	const sparks = new ParticleSystem(70);
	parent.addToParent(sparks.container);

	const meshOf = (p: Part, key: string, geometry?: PIXI.MeshGeometry) => {
		const g =
			geometry ??
			new PIXI.MeshGeometry({
				positions: Float32Array.from(p.verts!),
				uvs: Float32Array.from(p.uvs!),
				indices: Uint32Array.from(p.indices!),
			});
		const m = new PIXI.Mesh({ geometry: g, texture: PIXI.Texture.EMPTY });
		(m as PIXI.Mesh & { _key?: string })._key = key;
		return m;
	};
	const body = meshOf(parts.torvik_body, 'torvik_body');
	const bodyAz = meshOf(parts.torvik_body, 'torvik_azure_body', body.geometry);
	const armL = meshOf(parts.torvik_arm_l, 'torvik_arm_l');
	const armLAz = meshOf(parts.torvik_arm_l, 'torvik_azure_arm_l', armL.geometry);
	const armR = meshOf(parts.torvik_arm_r, 'torvik_arm_r');
	const armRAz = meshOf(parts.torvik_arm_r, 'torvik_azure_arm_r', armR.geometry);
	const chestLayer = (key: string) => {
		const b = parts[key.replace('azure_', '')].box;
		const s = new PIXI.Sprite(PIXI.Texture.EMPTY);
		s.position.set(b[0], b[1]);
		(s as PIXI.Sprite & { _key?: string })._key = key;
		return s;
	};
	const capL = chestLayer('torvik_cap_l');
	const capLAz = chestLayer('torvik_azure_cap_l');
	const capR = chestLayer('torvik_cap_r');
	const capRAz = chestLayer('torvik_azure_cap_r');
	const capsR = new PIXI.Container();
	capsR.addChild(capR, capRAz);
	const capsL = new PIXI.Container();
	capsL.addChild(capL, capLAz);
	const faceBox = RIG.faceBox as number[];
	const head = new PIXI.Container();
	const faceSprite = (key: string) => {
		const s = new PIXI.Sprite(PIXI.Texture.EMPTY);
		s.position.set(faceBox[0], faceBox[1]);
		(s as PIXI.Sprite & { _key?: string })._key = key;
		head.addChild(s);
		return s;
	};
	const faceBase = faceSprite('torvik_face_base');
	const faces = Object.fromEntries(FACES.map((f) => [f, faceSprite(`torvik_face_${f}`)])) as Record<string, PIXI.Sprite>;
	const faceAz = faceSprite('torvik_face_azure');
	root.addChild(body, bodyAz, armR, armRAz, capsR, armL, armLAz, capsL, head);
	head.setChildIndex(faceAz, 1);
	const textured = [body, bodyAz, armL, armLAz, armR, armRAz, capL, capLAz, capR, capRAz, faceBase, faceAz, ...Object.values(faces)] as (PIXI.Container & { _key?: string; texture: PIXI.Texture })[];

	// ------------------------------------------------------------ skinning
	const bodyRest = Float32Array.from(parts.torvik_body.verts!);
	const bodyW = parts.torvik_body.weights!;
	const setMatrix = (c: PIXI.Container, m: M) => c.setFromMatrix(new PIXI.Matrix(m[0], m[1], m[2], m[3], m[4], m[5]));

	const armState = (side: 'l' | 'r') => ({
		rest: Float32Array.from(parts[`torvik_arm_${side}`].verts!),
		fr: Float32Array.from(parts[`torvik_arm_${side}`].fractions!),
		S: J[`${side}_shoulder`],
		E: J[`${side}_elbow`],
		W: J[`${side}_wrist`],
	});
	const arms = { l: armState('l'), r: armState('r') };
	const rot = (x: number, y: number, cx: number, cy: number, a: number): [number, number] => {
		const c = Math.cos(a);
		const s = Math.sin(a);
		const dx = x - cx;
		const dy = y - cy;
		return [cx + dx * c - dy * s, cy + dx * s + dy * c];
	};
	const D = Math.PI / 180;
	/** rest point of an arm -> chest space for the given angles (ArmMesh, SLAPSTICK) */
	const armPoint = (a: (typeof arms)['l'], x: number, y: number, fs: number, fe: number, fw: number, up: number, fore: number, hand: number) => {
		if (fw > 0) [x, y] = rot(x, y, a.W[0], a.W[1], hand * D * fw);
		if (fe > 0) [x, y] = rot(x, y, a.E[0], a.E[1], fore * D * fe);
		if (fs > 0) [x, y] = rot(x, y, a.S[0], a.S[1], up * D * fs);
		return [x, y] as [number, number];
	};
	const skinArm = (mesh: PIXI.Mesh, a: (typeof arms)['l'], chest: M, up: number, fore: number, hand: number) => {
		const pos = mesh.geometry.positions as Float32Array;
		const n = a.rest.length / 2;
		for (let i = 0; i < n; i++) {
			const [x, y] = armPoint(a, a.rest[i * 2], a.rest[i * 2 + 1], a.fr[i * 3], a.fr[i * 3 + 1], a.fr[i * 3 + 2], up, fore, hand);
			pos[i * 2] = chest[0] * x + chest[2] * y + chest[4];
			pos[i * 2 + 1] = chest[1] * x + chest[3] * y + chest[5];
		}
		mesh.geometry.getBuffer('aPosition').update();
	};
	// the hammer head (rest px), for sparks on impact
	const HAMMER: [number, number] = [200, 1968];

	// ------------------------------------------------------------ brain
	const brain = new TorvikBrain();
	let chestM: M = I;
	let lastHammer = { x: 0, y: 0 };
	const play = (n: SoundEffectName) => sound.players.once.play({ name: n });
	const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

	const toParent = (x: number, y: number) => ({
		x: root.position.x + (x - CX) * root.scale.x,
		y: root.position.y + (y - FOOT_Y) * root.scale.y,
	});
	brain.onCue = (cue) => {
		if (cue === 'impact') {
			const p = toParent(lastHammer.x, lastHammer.y);
			const t = (k: string) => getFxTexture(app.stateApp.loadedAssets, k);
			sparks.spawn({
				texture: t('fx_spark'),
				x: p.x,
				y: p.y,
				spreadX: 20,
				spreadY: 10,
				count: 24,
				angle: -Math.PI / 2,
				cone: Math.PI * 0.9,
				speed: [220, 620],
				gravity: 900,
				drag: 0.4,
				life: [380, 820],
				size: [8, 18],
				tint: brain.azure > 0.5 ? [0x3fb8ff, 0xa8e4ff, 0xffffff] : [0xffd36b, 0xff7a1f, 0xfff1c9, 0x3fb8ff],
				alignToVelocity: true,
				stretch: 2.6,
				blend: 'add',
			});
			fx.emit({ kind: 'shake', intensity: 0.25, durationMs: 160 });
		} else if (cue === 'huh') play(pick(['torvik_huh_1', 'torvik_huh_2'] as SoundEffectName[]));
		else if (cue === 'grunt') play(pick(['torvik_grunt_1', 'torvik_grunt_2'] as SoundEffectName[]));
		else if (cue === 'laugh') play(pick(['torvik_laugh_1', 'torvik_laugh_2'] as SoundEffectName[]));
	};

	// ------------------------------------------------------------ frame
	let snoreIn = 4;
	const frame = (dt: number) => {
		for (const o of textured) {
			const t = tex(o._key!);
			if (o.texture !== t) o.texture = t;
		}
		if (!reduced) brain.update(dt);
		const c = brain.ch;
		const hip = J.hip;
		const neck = J.neck;
		// bones
		const sq = c.squash.x;
		const hips = mul(move(0, c.jump.x), scaleAbout(CX, FOOT_Y, 1 + sq, 1 - sq));
		const chest = mul(hips, mul(rotAbout(hip[0], hip[1], c.lean.x), scaleAbout(hip[0], hip[1], 1, 1 + c.breath.x)));
		const headM = mul(chest, mul(rotAbout(neck[0], neck[1], c.headRot.x), move(0, c.nod.x * 0.6)));
		const headNod = mul(headM, rotAbout(neck[0], neck[1] - 120, c.nod.x * 0.25));
		chestM = chest;
		const B = [hips, chest, headNod];
		const pos = body.geometry.positions as Float32Array;
		for (let i = 0; i < bodyW.length; i++) {
			const x = bodyRest[i * 2];
			const y = bodyRest[i * 2 + 1];
			let ox = 0;
			let oy = 0;
			for (const [b, w] of bodyW[i]) {
				const m = B[b];
				ox += w * (m[0] * x + m[2] * y + m[4]);
				oy += w * (m[1] * x + m[3] * y + m[5]);
			}
			pos[i * 2] = ox;
			pos[i * 2 + 1] = oy;
		}
		body.geometry.getBuffer('aPosition').update();
		skinArm(armL, arms.l, chest, c.lUp.x, c.lFore.x, c.lHand.x);
		skinArm(armR, arms.r, chest, c.rUp.x, c.rFore.x, c.rHand.x);
		setMatrix(capsL, chest);
		setMatrix(capsR, chest);
		setMatrix(head, headNod);
		const h = armPoint(arms.l, HAMMER[0], HAMMER[1], 1, 1, 1, c.lUp.x, c.lFore.x, c.lHand.x);
		lastHammer = apply(chest, h[0], h[1]);
		// faces and azure
		const az = brain.azure;
		bodyAz.alpha = armLAz.alpha = armRAz.alpha = capLAz.alpha = capRAz.alpha = az;
		bodyAz.visible = armLAz.visible = armRAz.visible = capLAz.visible = capRAz.visible = az > 0.01;
		let used = 0;
		for (const f of FACES) {
			const w = Math.min(1, brain.face[f]);
			faces[f].alpha = w;
			faces[f].visible = w > 0.01;
			used = Math.max(used, w);
		}
		// the azure face replaces the neutral one only (expressions stay readable on top)
		faceAz.alpha = az * (1 - used);
		faceAz.visible = faceAz.alpha > 0.01;
		// placement
		root.position.set(props.x, props.y);
		const k = props.height / FIG_H;
		root.scale.set(props.flip ? -k : k, k);
		sparks.update(dt * 1000);
		// sleep: a soft snore now and then
		if (brain.asleep) {
			snoreIn -= dt;
			if (snoreIn < 0) {
				snoreIn = 5 + Math.random() * 3;
				play('torvik_snore' as SoundEffectName);
			}
		}
	};

	// ------------------------------------------------------------ input
	root.eventMode = 'static';
	root.cursor = 'pointer';
	const bb = parts.torvik_body.box;
	root.hitArea = new PIXI.Rectangle(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]);
	let pokeN = 0;
	root.on('pointertap', () => {
		if (brain.clip && brain.clip.name === 'celebrate' && !brain.clip.released) return;
		brain.play(POKES[pokeN++ % POKES.length], true);
	});
	let pointerTimer: ReturnType<typeof setTimeout> | undefined;
	root.on('globalpointermove', (e: PIXI.FederatedPointerEvent) => {
		const l = root.toLocal(e.global);
		brain.pointer.x = Math.max(-1, Math.min(1, (l.x - CX) / 900)) * (props.flip ? -1 : 1);
		brain.pointer.y = Math.max(-1, Math.min(1, (l.y - J.head[1]) / 1400));
		brain.pointer.on = true;
		if (brain.asleep) brain.play('startle', true);
		brain.wake();
		clearTimeout(pointerTimer);
		pointerTimer = setTimeout(() => (brain.pointer.on = false), 2500);
	});

	// ------------------------------------------------------------ game events
	let cheerTimer: ReturnType<typeof setTimeout> | undefined;
	const unsub = fx.subscribe((e) => {
		switch (e.kind) {
			case 'forgeStrike':
				brain.play('strike');
				break;
			case 'symbolWin':
				if (!brain.clip) brain.play('nod');
				break;
			case 'mascotCheer':
				clearTimeout(cheerTimer);
				if (e.durationMs > 1500) {
					brain.play('celebrate', true);
					cheerTimer = setTimeout(() => brain.release('celebrate'), e.durationMs);
				} else brain.play('laugh');
				break;
			case 'bigWinStart':
				if (!brain.clip || brain.clip.name !== 'celebrate') brain.play('celebrate', true);
				break;
			case 'bigWinStop':
				brain.release('celebrate');
				break;
			case 'columnBeam':
				if (e.special === 'S' && (!brain.clip || brain.clip.name !== 'worry')) brain.play('worry', true);
				break;
			default:
				break;
		}
	});
	// the reels stopping ends the scatter worry
	$effect(() => {
		const spinning = context.stateGame.board.some((r) => r.reelState.motion !== 'stopped');
		if (!spinning) brain.release('worry');
	});
	$effect(() => {
		brain.azureGoal = context.stateGame.gameType === 'freegame' ? 1 : 0;
	});
	let lastBet = stateBet.betAmount;
	$effect(() => {
		const b = stateBet.betAmount;
		if (b !== lastBet && !brain.clip) brain.play(b > lastBet ? 'betUp' : 'betDown');
		lastBet = b;
	});

	// ------------------------------------------------------------ ticker
	const tick = (t: PIXI.Ticker) => frame(Math.min(t.deltaMS, 50) / 1000);
	let attached: PIXI.Ticker | undefined;
	$effect(() => {
		const ticker = app.stateApp.pixiApplication?.ticker;
		if (ticker && ticker !== attached) {
			attached?.remove(tick);
			ticker.add(tick);
			attached = ticker;
		}
	});
	onDestroy(() => {
		attached?.remove(tick);
		unsub();
		clearTimeout(cheerTimer);
		clearTimeout(pointerTimer);
		sparks.destroy();
		root.destroy({ children: true });
	});
</script>
