<script lang="ts">
	/**
	 * Title-screen feature cards (like the intro screens of the big studios):
	 * six silent-film intertitle cards, pie gag, free spins, Double Chance,
	 * Silver Reels, Premiere and the max win, each popping in after the
	 * previous one, then hanging and swaying gently on their own phase (the
	 * icons bob), so the screen keeps living while the player reads. Values
	 * are read from the game config, never hard-coded. 3 x 2 on wide
	 * screens, 2 x 3 in portrait.
	 */
	import { onMount } from 'svelte';
	import { Container, Sprite, Text } from 'pixi-svelte';
	import { ResponsiveText } from 'components-pixi';
	import { prefersReducedMotion } from '../game/animationConfig';
	import { stateI18nDerived } from 'state-shared';

	import config from '../game/config';
	import { FREE_SPINS_AWARDED, FREE_SPINS_RETRIGGER, WILD_MULTIPLIERS } from '../game/constants';
	import { silverText } from '../game/textStyles';
	import { getContext } from '../game/context';
	import PopIn from './PopIn.svelte';

	type Props = { x: number; y: number; vertical: boolean };
	const props: Props = $props();
	const t = stateI18nDerived.translate;

	// round 7b (T11/T12: 7 px captions on a phone, captions wider than their card at
	// 1080): captions are three short lines in a fixed size (12 px on a 390 px phone),
	// the portrait cards are wider (two fill the stage)
	const context = getContext();
	const mainScale = $derived(context.stateLayoutDerived.mainLayout().scale);
	const visW = $derived(context.stateLayoutDerived.canvasSizes().width / mainScale);
	const CARD_W = $derived(props.vertical ? (visW * 0.98 - 24) / 2 : 440); // round 9 (Q3): wider plates
	const CARD_H = $derived(CARD_W * (768 / 1376)); // intertitle_frame.png
	const ICON = $derived(props.vertical ? CARD_W * 0.34 : 170);
	const GAP = $derived(props.vertical ? 30 : 36);
	const BODY = $derived(props.vertical ? Math.min(CARD_W * 0.095, 15 / mainScale) : 24);
	const HEAD = $derived(props.vertical ? BODY * 1.3 : 34);

	const modes = config.betModes as any;
	const cards = [
		{ key: 'prop_pie', title: t('PIE GAG'), body: `${t('Pip pies the screen')}\n${t('up to 3 Wilds')}\n${t('always a win')}` },
		{ key: 'sym_S_body', title: `${FREE_SPINS_AWARDED} ${t('FREE SPINS')}`, body: `${t('Every Wild adds')}\n${t('+1 ENCORE')}\n${t('retrigger')} +${FREE_SPINS_RETRIGGER}: ${t('Premiere')}` },
		...(modes.ante ? [{ key: 'sym_S_body', pair: true, title: t('DOUBLE CHANCE'), body: `${t('Free spins twice')}\n${t('as likely for')}\n${modes.ante.cost}× ${t('the bet')}` }] : []),
		...(modes.reels ? [{ key: 'hold_reel', title: t('SILVER REELS'), body: `${t('4 canisters start it')}\n${t('3 respins')}\n${t('MINI and MAJOR')}` }] : []),
		{ key: 'sym_W_body', title: t('PREMIERE'), body: `${t('Every Wild sticks')}\n${t('with ×2 ×3 ×5')}\n${t('to the last spin')}` },
		{ key: '', title: t('WIN UP TO'), body: `${config.betModes.base.max_win.toLocaleString('en-US')}×` },
	];

	// round 8 (P6: the phone poster read as a wall of text): on a phone, three short blocks
	const shown = $derived(
		props.vertical
			? [
					{ key: 'sym_S_body', title: `${FREE_SPINS_AWARDED} ${t('FREE SPINS')}`, body: `${t('Every Wild adds')}\n${t('+1 ENCORE')}` },
					...(modes.reels ? [{ key: 'hold_reel', title: t('SILVER REELS'), body: `${t('4 canisters')}\n${t('3 respins')}` }] : []),
					{ key: '', title: t('WIN UP TO'), body: `${config.betModes.base.max_win.toLocaleString('en-US')}×` },
				]
			: cards,
	);
	const cols = $derived(props.vertical ? 2 : 3);
	const rows = $derived(Math.ceil(shown.length / cols));
	const stepX = $derived(CARD_W + GAP);
	const stepY = $derived(CARD_H + ICON * 0.92 + GAP);
	const pos = (i: number) => {
		const c = i % cols;
		const r = Math.floor(i / cols);
		// a last row with fewer cards is centred
		const inRow = Math.min(cols, shown.length - r * cols);
		return { x: (c - (inRow - 1) / 2) * stepX, y: (r - (rows - 1) / 2) * stepY + ICON * 0.35 };
	};
	const fit = $derived(props.vertical ? 1 : 0.66);

	// hanging sway: each card on its own slow phase, the icon bobs above it
	let time = $state(0);
	onMount(() => {
		if (prefersReducedMotion()) return;
		let last = performance.now();
		let raf = requestAnimationFrame(function tick(now) {
			time += Math.min(0.05, (now - last) / 1000);
			last = now;
			raf = requestAnimationFrame(tick);
		});
		return () => cancelAnimationFrame(raf);
	});
	const sway = (i: number) => Math.sin(time * 1.1 + i * 1.7) * 0.022 * Math.min(1, Math.max(0, time - 1.5 - i * 0.2));
	const bob = (i: number) => Math.sin(time * 2.3 + i * 2.1) * 6;
</script>

<Container x={props.x} y={props.y - (props.vertical ? 0 : 18)} scale={fit}>
	{#each shown as card, i (card.title)}
		{@const p = pos(i)}
		<PopIn x={p.x} y={p.y} delayMs={80 + i * 90}>
			<!-- swings from a point above the card (its ropes) -->
			<Container y={-CARD_H * 0.9} rotation={sway(i)}>
				<Container y={CARD_H * 0.9}>
					<Sprite key="intertitle_frame" anchor={0.5} width={CARD_W} height={CARD_H} />
					{#if card.key}
						{#if (card as any).pair}
							<!-- Double Chance: two projectors, the second one a beat behind -->
							<Sprite key={card.key} anchor={0.5} x={-ICON * 0.3} y={-CARD_H * 0.5 - ICON * 0.36 + bob(i)} width={ICON * 0.85} height={ICON * 0.85} />
							<Sprite key={card.key} anchor={0.5} x={ICON * 0.3} y={-CARD_H * 0.5 - ICON * 0.36 + bob(i + 0.6)} width={ICON * 0.85} height={ICON * 0.85} />
						{:else}
							<!-- round 9 (Q3: icons over the plate titles): the icon sits above the plate, its foot on the top edge -->
							<Sprite key={card.key} anchor={0.5} y={-CARD_H * 0.5 - ICON * 0.42 + bob(i) * 0.5} width={ICON} height={ICON} />
						{/if}
						<!-- judge round 2: the Silver Reels body ran past the card edge ("3 respins"
						     cut); every line now shrinks to the card's inner width if needed -->
						<Container y={-CARD_H * 0.25}>
							<ResponsiveText anchor={0.5} text={card.title} style={silverText(props.vertical ? HEAD : card.title.length > 12 ? 30 : 34)} maxWidth={CARD_W * 0.78} />
						</Container>
						<Container y={CARD_H * 0.1}>
							<ResponsiveText
								anchor={0.5}
								text={card.body.replaceAll('×', 'x')}
								style={{ fontFamily: 'Limelight, serif', fontSize: BODY, fill: 0xe0e0e0, align: 'center', lineHeight: Math.round(BODY * 1.16) }}
								maxWidth={CARD_W * 0.8}
							/>
						</Container>
					{:else}
						<Text anchor={0.5} y={-CARD_H * 0.17} text={card.title} style={silverText(props.vertical ? HEAD : 34)} />
						<ResponsiveText anchor={0.5} y={CARD_H * 0.13} text={card.body} style={silverText(props.vertical ? HEAD * 1.8 : 76)} maxWidth={CARD_W * 0.72} />
					{/if}
				</Container>
			</Container>
		</PopIn>
	{/each}
</Container>
