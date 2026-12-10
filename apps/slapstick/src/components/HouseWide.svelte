<script lang="ts">
	/**
	 * The wide shot's house (bonus features, game/houseCam.svelte.ts): the calm
	 * house painting behind the stage view, and the cheering crowd faded in by
	 * cells on top (game/houseCrowd.ts). layer 'back': the room and every cell
	 * but the front row, under the theatre paintings (they fade out early in the
	 * move). layer 'front': the front-row heads and balcony rail as their own
	 * depth plane (they move faster during the move: parallax) with their cells,
	 * drawn over the stage (the heads are in front of it). Canvas px.
	 */
	import * as PIXI from 'pixi.js';
	import { onMount } from 'svelte';
	import { getContextApp, getContextParent } from 'pixi-svelte';

	import { getContext } from '../game/context';
	import { houseRect, houseShot } from '../game/stage';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { cells, crowd, crowdTick, crowdReact, cellJump } from '../game/houseCrowd';
	import HOUSE from '../game/house.json';

	type Props = { layer: 'back' | 'front' };
	const props: Props = $props();

	const context = getContext();
	const app = getContextApp();
	const parent = getContextParent();
	const still = prefersReducedMotion();
	const front = props.layer === 'front';
	const PARALLAX = front ? 0.22 : 0;

	const root = new PIXI.Container();
	root.eventMode = 'none';
	root.visible = false;
	// back: between the black canvas (-3) and the theatre paintings (-2, -1)
	if (!front) root.zIndex = -2.5;
	parent.addToParent(root);
	const tex = (key: string) => app.stateApp.loadedAssets?.[key] as PIXI.Texture | undefined;

	const plate = new PIXI.Sprite(PIXI.Texture.EMPTY);
	root.addChild(plate);
	const mine = HOUSE.cells.map((c, i) => ({ art: c, state: cells[i], sprite: new PIXI.Sprite(PIXI.Texture.EMPTY) })).filter((c) => (c.art.group === 'front') === front);
	for (const c of mine) root.addChild(c.sprite);

	// the back layer owns the crowd's reactions
	if (!front)
		context.eventEmitter.subscribeOnMount({
			pipMood: ({ mood }) => {
				if (mood === 'anticipation') crowdReact('lean');
				else if (mood === 'winSmall') crowdReact('small');
				else if (mood === 'winMedium') crowdReact('medium');
				else if (mood === 'winBig') crowdReact('big');
				else if (mood === 'freeSpins') crowdReact('ovation');
				else if (mood === 'idle') crowdReact('settle');
			},
			holdRespin: ({ newCoins }) => {
				if (newCoins?.length) crowdReact(newCoins.length > 1 ? 'ovation' : 'medium');
			},
			holdCollect: ({ fullHouse }) => crowdReact(fullHouse ? 'ovation' : 'medium'),
		});

	onMount(() => {
		let frame = 0;
		let last = performance.now();
		const tick = (now: number) => {
			const dt = Math.min(0.05, (now - last) / 1000);
			last = now;
			const canvas = context.stateLayoutDerived.canvasSizes();
			const shot = houseShot(canvas);
			// the crowd lives once the camera has (nearly) arrived
			if (!front) crowdTick(dt, !!shot && shot.t >= 0.97, still);
			const r = houseRect(canvas, PARALLAX);
			root.visible = !!r && !!tex('house_plate');
			if (r && root.visible) {
				if (front) {
					const t = tex('house_near');
					if (t && plate.texture !== t) plate.texture = t;
					plate.position.set(r.x, r.y + HOUSE.nearY * r.k + crowd.lean * -5 * r.k);
					plate.width = r.w;
					plate.height = (HOUSE.height - HOUSE.nearY) * r.k;
				} else {
					const t = tex('house_plate');
					if (t && plate.texture !== t) plate.texture = t;
					plate.position.set(r.x, r.y);
					plate.width = r.w;
					plate.height = r.h;
				}
				for (const c of mine) {
					const t = tex(c.art.key);
					if (t && c.sprite.texture !== t) c.sprite.texture = t;
					c.sprite.alpha = c.state.level;
					c.sprite.visible = c.state.level > 0.01;
					const lean = c.state.front ? crowd.lean * -5 : crowd.lean * -2;
					c.sprite.position.set(r.x + c.art.x * r.k, r.y + (c.art.y + cellJump(c.state) + lean) * r.k);
					c.sprite.width = c.art.w * r.k;
					c.sprite.height = c.art.h * r.k;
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
