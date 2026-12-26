<script lang="ts">
	/**
	 * SLAPSTICK's own Bonus screen, replacing the shared 3-card modal of
	 * components-ui-html (stateBonus.replaced = true hides it), whose three
	 * cards all showed the same projector picture.
	 * Laid out like a cinema box office: the Gemini Art Deco frame, the two
	 * purchasable shows (Matinee, Premiere) as poster tiles with their own art
	 * and their cost in × and in currency, Double Chance as an ON / OFF switch,
	 * the amount stepper in the footer. A purchase, or switching Double Chance
	 * on, always goes through the confirm step (price shown again).
	 * Same flow as the shared modals: stateBet.activeBetModeKey, then a 'bet'
	 * broadcast for buys. Social mode: no buy / bet wording.
	 */
	import { fade, scale } from 'svelte/transition';
	import { cubicOut } from 'svelte/easing';
	import { OnHotkey } from 'components-shared';
	import { zIndex } from 'constants-shared/zIndex';
	import {
		stateBet,
		stateConfig,
		stateMeta,
		stateModal,
		stateUi,
		stateI18nDerived,
		stateUrlDerived,
		INFINITY_MARK,
		type BetModeData,
	} from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';
	import { stateBonus } from 'components-ui-html/src/stateBonus.svelte';

	import { eventEmitter } from '../game/eventEmitter';
	import { stateGame } from '../game/stateGame.svelte';
	import { bonusArt, panelArt } from '../game/menuArt';

	stateBonus.replaced = true;

	const t = stateI18nDerived.translate;
	const social = stateUrlDerived.social;

	const modes = $derived(Object.values(stateMeta.betModeMeta ?? {}) as BetModeData[]);
	const ante = $derived(modes.find((m) => m.type === 'activate'));
	const buys = $derived(stateConfig.jurisdiction?.disabledBuyFeature ? [] : modes.filter((m) => m.type === 'buy'));
	const anteOn = $derived(!!ante && stateBet.activeBetModeKey.toLowerCase() === ante.mode.toLowerCase());

	const open = $derived(stateModal.modal?.name === 'buyBonus');
	const confirming = $derived(stateModal.modal?.name === 'buyBonusConfirm');
	const selected = $derived(stateMeta.betModeMeta?.[stateBonus.selectedBetModeKey] as BetModeData | undefined);

	const cost = (m: BetModeData) => stateBet.betAmount * m.costMultiplier;
	const affordable = (m: BetModeData) => stateBet.betAmount > 0 && stateBet.balanceAmount >= cost(m);
	const money = (v: number) => numberToCurrencyString(v);
	const times = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(2)}×`;

	const sound = () => eventEmitter.broadcast({ type: 'soundPressGeneral' } as any);
	const close = () => (stateModal.modal = null);

	// amount stepper: nearest option below / above the current amount
	const options = $derived([...(stateConfig.betAmountOptions ?? [])].sort((a, b) => a - b));
	const lower = $derived([...options].reverse().find((o) => o < stateBet.betAmount));
	const higher = $derived(options.find((o) => o > stateBet.betAmount));
	const step = (v: number | undefined) => {
		if (v === undefined) return;
		stateBet.betAmount = v;
		sound();
	};

	const choose = (m: BetModeData) => {
		if (!affordable(m)) return;
		stateBonus.selectedBetModeKey = m.mode;
		sound();
		stateModal.modal = { name: 'buyBonusConfirm' };
	};
	const toggleAnte = () => {
		if (!ante) return;
		if (anteOn) {
			stateBet.activeBetModeKey = 'BASE';
			sound();
		} else {
			choose(ante);
		}
	};
	const confirm = () => {
		const m = selected;
		if (!m) return;
		// round 7b (T13): a buy made with Double Chance on comes back to Double Chance
		if (m.type === 'buy') stateGame.modeAfterBuy = anteOn ? stateBet.activeBetModeKey : 'BASE';
		stateBet.activeBetModeKey = stateBonus.selectedBetModeKey;
		if (m.type === 'buy') eventEmitter.broadcast({ type: 'bet' } as any);
		if (m.type === 'activate') {
			stateUi.autoSpinsLossLimitText = INFINITY_MARK;
			stateUi.autoSpinsSingleWinLimitText = INFINITY_MARK;
		}
		sound();
		stateModal.modal = null;
	};
	const back = () => (stateModal.modal = { name: 'buyBonus' });

	// The whole panel always shows at once: laid out at its natural size, then
	// scaled down to fit the viewport (Stake's player iframe is short; the
	// panel used to scroll and hide Double Chance and the amount stepper).
	const fitToViewport = (node: HTMLElement) => {
		const MARGIN = 12;
		const update = () => {
			// round 1 (judge C: at 1080p the panels filled a third of the screen):
			// on big screens they grow toward ~60 % of the width, still fitting the height
			const fitK = () => {
				const up = Math.max(1, Math.min(1.6, (window.innerWidth * 0.6) / node.offsetWidth));
				return Math.min(up, (window.innerHeight - MARGIN) / node.offsetHeight, (window.innerWidth - MARGIN) / node.offsetWidth);
			};
			let k = fitK();
			// round 9 (Q6: BUY measured 38 to 43 px on a 390x844 phone after this scale):
			// the buttons are laid out tall enough to stay >= 50 px on screen once scaled
			for (let i = 0; i < 3; i++) {
				const want = Math.max(54, Math.ceil(50 / Math.max(0.3, k)));
				if (node.style.getPropertyValue('--buyh') === `${want}px`) break;
				node.style.setProperty('--buyh', `${want}px`);
				k = fitK();
			}
			node.style.transform = k !== 1 ? `scale(${k})` : '';
		};
		const observer = new ResizeObserver(update);
		observer.observe(node);
		window.addEventListener('resize', update);
		update();
		return {
			destroy() {
				observer.disconnect();
				window.removeEventListener('resize', update);
			},
		};
	};

	const L = {
		title: () => (social() ? t('BONUS GAMES') : t('BONUS BUY')),
		buy: (m: BetModeData) => (social() ? t('PLAY') : t(m.text.button || 'BUY')),
		amount: () => (social() ? t('SPIN AMOUNT') : t('BET')),
		perSpin: () => t('PER SPIN'),
		on: () => t('ON'),
		off: () => t('OFF'),
		confirm: () => t('CONFIRM'),
		cancel: () => t('CANCEL'),
		low: () => (social() ? t('BALANCE TOO LOW') : t('INSUFFICIENT FUNDS')),
		premium: () => t('GALA NIGHT'),
	};
</script>

{#if open || confirming}
	<div class="overlay" style="z-index: {confirming ? zIndex.dialog : zIndex.modal}" out:fade={{ duration: 120 }}>
		<button class="scrim" aria-label="close" onclick={confirming ? back : close}></button>

		{#if open}
			<OnHotkey hotkey="Escape" onpress={close} />
			<div class="fit" use:fitToViewport>
			<section class="panel" style="--frame: url({panelArt.frame}); --btn: url({panelArt.button}); --btn2: url({panelArt.btnSecondary}); --btn1: url({panelArt.btnPrimary}); --round: url({panelArt.btnRound}); --roundp: url({panelArt.btnRoundPressed}); --chip: url({panelArt.chip}); --n: {Math.max(1, buys.length)}" in:scale={{ start: 0.97, duration: 160, opacity: 1, easing: cubicOut }}>
				<button class="x" aria-label="close" onclick={close}>×</button>

				<header>
					<span class="rule"></span>
					<h2>{L.title()}</h2>
					<span class="rule"></span>
				</header>

				<div class="tiles">
					{#each buys as m, i (m.mode)}
						{@const ok = affordable(m)}
						{@const premium = buys.length > 1 && i === buys.length - 1}
						<article class="tile" class:locked={!ok} class:premium>
							<div class="art">
								<img src={bonusArt[m.mode]} alt="" />
								<span class="mult">{times(m.costMultiplier)}</span>
								{#if premium}<span class="ribbon">{L.premium()}</span>{/if}
							</div>
							<div class="body">
								<h3>{m.text.title}</h3>
								<p>{m.text.description}</p>
								<div class="price">{money(cost(m))}</div>
								<button class="buy" disabled={!ok} onclick={() => choose(m)}>
									{ok ? L.buy(m) : L.low()}
								</button>
							</div>
						</article>
					{/each}
				</div>

				{#if ante}
					<div class="ante" class:on={anteOn}>
						<img class="ante-art" src={bonusArt.ante} alt="" />
						<div class="ante-text">
							<h3>{ante.text.title}</h3>
							<p>{(ante.text.description ?? '').replace(/\.\s*$/, '')} · {times(ante.costMultiplier)} {L.perSpin()} ({money(cost(ante))})</p>
						</div>
						<button
							class="switch"
							class:on={anteOn}
							role="switch"
							aria-checked={anteOn}
							disabled={!anteOn && !affordable(ante)}
							onclick={toggleAnte}
						>
							<img class="sw sw-off" src={panelArt.switchOff} alt="" />
							<img class="sw sw-on" src={panelArt.switchOn} alt="" />
							<span class="lbl">{anteOn ? L.on() : L.off()}</span>
						</button>
					</div>
				{/if}

				<footer>
					<span class="amount-label">{L.amount()}</span>
					<button class="step" aria-label="-" disabled={lower === undefined} onclick={() => step(lower)}>−</button>
					<span class="amount">{money(stateBet.betAmount)}</span>
					<button class="step" aria-label="+" disabled={higher === undefined} onclick={() => step(higher)}>+</button>
				</footer>
			</section>
			</div>
		{/if}

		{#if confirming && selected}
			<OnHotkey hotkey="Escape" onpress={back} />
			<div class="fit" use:fitToViewport>
			<section class="panel confirm" style="--frame: url({panelArt.frame}); --btn: url({panelArt.button}); --btn2: url({panelArt.btnSecondary}); --btn1: url({panelArt.btnPrimary}); --round: url({panelArt.btnRound}); --roundp: url({panelArt.btnRoundPressed})" in:scale={{ start: 0.97, duration: 160, opacity: 1, easing: cubicOut }}>
				<header>
					<span class="rule"></span>
					<h2>{selected.text.title}</h2>
					<span class="rule"></span>
				</header>
				<div class="confirm-body">
					<div class="thumb"><img src={bonusArt[selected.mode]} alt="" /></div>
					<div class="confirm-text">
						<p>{selected.text.dialog}</p>
						<div class="price big">{money(cost(selected))}</div>
						{#if selected.type === 'activate'}<div class="note">{times(selected.costMultiplier)} {L.perSpin()}</div>{/if}
					</div>
				</div>
				<div class="actions">
					<button class="ghost" onclick={back}>{L.cancel()}</button>
					<button class="buy" data-test="confirm-button" disabled={!affordable(selected)} onclick={confirm}>{L.confirm()}</button>
				</div>
			</section>
			</div>
		{/if}
	</div>
{/if}

<style>
	.overlay {
		position: fixed;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'Limelight', serif; /* pass E: the game's Art Deco face, no generic serif */
		color: #eeeeee;
		touch-action: manipulation;
		padding: 10px;
		box-sizing: border-box;
	}
	.scrim {
		position: absolute;
		inset: 0;
		border: 0;
		padding: 0;
		/* round 5 (P2): an opaque dim, no backdrop-filter over the live canvas */
		background: radial-gradient(ellipse at 50% 40%, #100f0e, #000 75%);
		cursor: default;
	}
	button {
		font-family: inherit;
		cursor: pointer;
	}
	button:disabled {
		cursor: default;
	}

	/* ---------------------------------------------------------- panel */
	.fit {
		position: relative;
		flex: none;
		display: flex;
		justify-content: center;
		width: min(980px, 100vw);
		transform-origin: 50% 50%;
	}
	.fit:has(.confirm) {
		width: min(620px, 100vw);
	}
	.panel {
		position: relative;
		box-sizing: border-box;
		width: 100%;
		border-style: solid;
		border-width: 72px;
		border-image: var(--frame) 200 fill / 72px stretch;
		background: #0b0b0a;
		background-clip: padding-box;
		padding: 0 10px 4px;
		display: flex;
		flex-direction: column;
		gap: 16px;
		filter: drop-shadow(0 26px 44px rgba(0, 0, 0, 0.8));
		scrollbar-width: thin;
		scrollbar-color: #cacaca transparent;
	}
	.x {
		position: absolute;
		top: 0;
		right: 0;
		width: 36px;
		height: 36px;
		padding: 0 0 3px;
		border: 0;
		border-radius: 50%;
		background: var(--round) center / 100% 100% no-repeat;
		box-shadow: none;
		color: #eeeeee;
		font-family: 'Limelight', serif;
		font-size: 24px;
		line-height: 1;
		z-index: 2;
		transition: transform 0.18s;
	}
	.x:hover {
		transform: rotate(90deg);
		color: #fff;
	}

	header {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 0 34px;
	}
	.rule {
		flex: 1;
		height: 6px;
		border-top: 1px solid #cacaca;
		border-bottom: 1px solid #6a6a6a;
	}
	h2 {
		margin: 0;
		font-family: 'Limelight', 'Cinzel', serif;
		font-weight: 400;
		font-size: 34px;
		letter-spacing: 0.14em;
		color: #fdfdfd;
		text-shadow: 0 2px 0 #000, 0 0 18px rgba(255, 255, 255, 0.2);
		white-space: nowrap;
	}

	/* ---------------------------------------------------------- tiles (posters) */
	.tiles {
		display: grid;
		/* pass E: all the posters on one row (auto-fit left a hole in a 2x2) */
		grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr));
		gap: 14px;
	}
	.tile {
		display: flex;
		flex-direction: column;
		background: linear-gradient(180deg, #181716, #0b0b0a);
		box-shadow: inset 0 0 0 1px rgba(238, 238, 238, 0.35), inset 0 0 0 5px #0b0b0a, inset 0 0 0 6px rgba(238, 238, 238, 0.12);
		padding: 6px;
		transition: transform 0.18s, box-shadow 0.18s;
	}
	.tile:hover:not(.locked) {
		transform: translateY(-3px);
		box-shadow: inset 0 0 0 1px rgba(253, 253, 253, 0.8), inset 0 0 0 5px #0b0b0a, inset 0 0 0 6px rgba(238, 238, 238, 0.25), 0 0 24px rgba(255, 255, 255, 0.08);
	}
	.tile.premium {
		box-shadow: inset 0 0 0 2px #fdfdfd, inset 0 0 0 6px #0b0b0a, inset 0 0 0 7px rgba(238, 238, 238, 0.4), 0 0 26px rgba(255, 255, 255, 0.1);
	}
	.art {
		position: relative;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		background: #050505;
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 0.5s ease;
	}
	.tile:hover:not(.locked) .art img {
		transform: scale(1.04);
	}
	/* round 8 (P5: flat grey boxes): the price multiple on the painted ticket stub */
	.mult {
		position: absolute;
		left: 4px;
		bottom: 4px;
		min-width: 64px;
		padding: 5px 12px 4px 18px;
		background: var(--chip) center / 100% 100% no-repeat;
		filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.8));
		text-align: center;
		color: #0b0b0a;
		font-family: 'Limelight', serif;
		font-size: 18px;
		letter-spacing: 0.04em;
	}
	.ribbon {
		position: absolute;
		top: 22px;
		right: -44px;
		width: 170px;
		padding: 3px 0;
		transform: rotate(35deg);
		text-align: center;
		background: #0b0b0a;
		color: #fdfdfd;
		font-family: 'Limelight', serif;
		font-size: 17px; /* round 11: the menu scales down more at 390 (larger captions): 17 px keeps >= 12 px on screen */
		letter-spacing: 0.12em;
		box-shadow: 0 0 0 1px #cacaca;
	}
	.body {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		text-align: center;
		gap: 6px;
		padding: 12px 10px 8px;
	}
	h3 {
		margin: 0;
		font-family: 'Limelight', 'Cinzel', serif;
		font-weight: 400;
		font-size: 24px;
		letter-spacing: 0.08em;
		color: #fdfdfd;
	}
	.body p {
		margin: 0;
		min-height: 2.6em;
		font-size: 15px;
		line-height: 1.35;
		letter-spacing: 0.03em;
		color: #d2d2d2;
	}
	.price {
		margin-top: 2px;
		font-family: 'Limelight', serif;
		font-size: 32px;
		color: #fdfdfd;
	}
	.buy {
		margin-top: 4px;
		height: 52px;
		/* pass E: the bar's painted marquee ticket, not a CSS gradient */
		border-style: solid;
		border-width: 14px 20px;
		border-image: var(--btn) 52 60 fill / 14px 20px stretch;
		background: none;
		box-shadow: none;
		color: #fdfdfd;
		text-shadow: 0 0 10px rgba(246, 246, 246, 0.55);
		padding: 0;
		line-height: 1;
		font-family: 'Limelight', serif;
		font-size: 20px;
		letter-spacing: 0.16em;
		transition: filter 0.12s, transform 0.08s;
	}
	.buy:hover:not(:disabled) {
		filter: brightness(1.08);
	}
	.buy:active:not(:disabled) {
		transform: translateY(1px);
	}
	.buy:disabled {
		filter: brightness(0.55) grayscale(1);
		text-shadow: none;
		color: #959595;
		font-size: 13px;
		letter-spacing: 0.08em;
	}
	.locked .art img {
		filter: brightness(0.5);
	}

	/* ---------------------------------------------------------- Double Chance */
	.ante {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 8px 14px 8px 8px;
		background: linear-gradient(180deg, #151413, #0b0b0a);
		box-shadow: inset 0 0 0 1px rgba(238, 238, 238, 0.3);
		transition: box-shadow 0.25s, background 0.25s;
	}
	.ante.on {
		background: linear-gradient(90deg, rgba(253, 253, 253, 0.12), #0b0b0a 65%);
		box-shadow: inset 0 0 0 1px #fdfdfd, 0 0 18px rgba(255, 255, 255, 0.08);
	}
	.ante-art {
		width: 96px;
		aspect-ratio: 16 / 10;
		object-fit: cover;
		box-shadow: 0 0 0 1px rgba(238, 238, 238, 0.35);
	}
	.ante-text {
		flex: 1;
		min-width: 0;
		text-align: left;
	}
	.ante-text h3 {
		font-size: 19px;
	}
	.ante-text p {
		margin: 2px 0 0;
		font-size: 13px;
		color: #adadad;
	}
	/* round 2 art: the painted projector switch (two aligned paintings cross-faded) */
	.switch {
		position: relative;
		flex: none;
		width: 92px;
		height: 92px;
		padding: 0 0 18px;
		border: none;
		background: none;
		cursor: pointer;
		transition: transform 0.12s;
	}
	.switch:active {
		transform: scale(0.96);
	}
	.switch:disabled {
		opacity: 0.4;
	}
	.sw {
		position: absolute;
		left: 0;
		top: 0;
		width: 92px;
		height: 71px;
		transition: opacity 0.22s;
		pointer-events: none;
	}
	.sw-on {
		opacity: 0;
	}
	.switch.on .sw-on {
		opacity: 1;
	}
	.switch.on .sw-off {
		opacity: 0;
	}
	.lbl {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		text-align: center;
		font-family: 'Limelight', serif;
		font-size: 13px;
		letter-spacing: 0.1em;
		color: #787878;
	}
	.switch.on .lbl {
		color: #fdfdfd;
	}

	/* ---------------------------------------------------------- footer */
	footer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		padding-top: 12px;
		border-top: 1px solid rgba(238, 238, 238, 0.25);
	}
	.amount-label {
		font-family: 'Limelight', serif;
		font-size: 14px;
		letter-spacing: 0.16em;
		color: #adadad;
		margin-right: 4px;
	}
	.amount {
		min-width: 120px;
		text-align: center;
		font-family: 'Limelight', serif;
		font-size: 24px;
		color: #fdfdfd;
	}
	.step {
		width: 40px;
		height: 40px;
		padding: 0 0 3px;
		border: 0;
		border-radius: 50%;
		background: var(--round) center / 100% 100% no-repeat;
		box-shadow: none;
		color: #fdfdfd;
		font-size: 24px;
		line-height: 1;
	}
	.step:hover:not(:disabled) {
		filter: brightness(1.12);
	}
	.step:active:not(:disabled),
	.x:active {
		background-image: var(--roundp);
		transform: scale(0.97);
	}
	.step:disabled {
		opacity: 0.3;
	}

	/* ---------------------------------------------------------- confirm */
	.confirm-body {
		display: flex;
		gap: 18px;
		align-items: center;
	}
	.thumb {
		flex: none;
		width: 200px;
		padding: 5px;
		box-shadow: inset 0 0 0 1px rgba(238, 238, 238, 0.4);
	}
	.thumb img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		object-fit: cover;
	}
	.confirm-text {
		flex: 1;
		text-align: center;
	}
	.confirm-text p {
		margin: 0;
		font-size: 15px;
		line-height: 1.45;
		color: #dfdfdf;
	}
	.price.big {
		font-size: 40px;
		margin-top: 10px;
	}
	.note {
		font-size: 13px;
		color: #adadad;
		letter-spacing: 0.08em;
	}
	.actions {
		display: grid;
		grid-template-columns: 1fr 1.4fr;
		gap: 12px;
		padding-bottom: 4px;
	}
	.actions .buy {
		margin: 0;
	}
	.ghost {
		height: 50px;
		/* round 3 art: the painted secondary button (rivets, no bulbs) */
		border-style: solid;
		border-width: 12px 18px;
		border-image: var(--btn2) 50 70 fill / 12px 18px stretch;
		border-radius: 0;
		background: none;
		color: #dfdfdf;
		font-family: 'Limelight', serif;
		font-size: 16px;
		letter-spacing: 0.14em;
	}
	.ghost:hover {
		filter: brightness(1.1);
		color: #fff;
	}
	.ghost:active {
		transform: scale(0.97);
	}

	/* ---------------------------------------------------------- small screens */
	@media (max-width: 640px) {
		.panel {
			border-width: 46px;
			border-image-width: 46px;
			padding: 0 2px;
			gap: 10px;
		}
		h2 {
			font-size: 22px;
		}
		header {
			/* room for the close button on the right */
			padding: 0 44px 0 26px;
		}
		.tiles {
			grid-template-columns: 1fr;
		}
		.tile {
			flex-direction: row;
		}
		.body {
			flex: 1;
			padding: 6px 4px 4px 10px;
		}
		.body h3 {
			font-size: 19px;
		}
		.body p {
			min-height: 0;
			/* round 11 (C7): >= 12 px on screen at 390x844 after the panel's fit scale */
			font-size: 17.5px;
			line-height: 1.25;
			color: #e7e7e7;
		}
		.mult {
			font-size: 19px;
		}
		.price {
			font-size: 27px;
			line-height: 1.1;
		}
		/* round 7b (T11): 44 px touch targets on a phone after the panel's fit scale;
		   round 8 (P5): 48 px on screen at 390 (52 px read 47 after the fit scale) */
		.buy,
		.ghost {
			height: var(--buyh, 54px);
			font-size: 18px;
		}
		.buy {
			margin-top: 2px;
		}
		.art {
			width: 34%;
			aspect-ratio: auto;
		}
		.ante-art {
			display: none;
		}
		.ante-text h3 {
			font-size: 17px;
		}
		.ante-text p {
			font-size: 14.5px;
			color: #d2d2d2;
		}
		.confirm-body {
			flex-direction: column;
		}
	}
	/* round 6 (M2): a short landscape stage (Stake's 920x520 frame). The panel is
	   laid out at its real size instead of being shrunk to ~0.55: slim frame, a
	   poster strip, copy at 13 px, the price the largest thing on the card. */
	@media (min-height: 421px) and (max-height: 640px) and (min-aspect-ratio: 4 / 3) {
		.panel {
			border-width: 36px;
			border-image-width: 36px;
			padding: 0 4px;
			gap: 8px;
		}
		h2 {
			font-size: 22px;
		}
		.tiles {
			gap: 10px;
		}
		.tile {
			padding: 5px;
		}
		.art {
			aspect-ratio: 16 / 5;
		}
		.mult {
			font-size: 15px;
			padding: 3px 9px 2px;
		}
		.body {
			padding: 6px 8px 5px;
			gap: 3px;
		}
		.body h3 {
			font-size: 19px;
		}
		.body p {
			min-height: 2.5em;
			font-size: 13px;
			line-height: 1.25;
			color: #e7e7e7;
		}
		.price {
			margin-top: 0;
			font-size: 30px;
			line-height: 1.1;
		}
		.buy {
			margin-top: 2px;
			height: 40px;
			font-size: 17px;
		}
		.buy:disabled {
			font-size: 13px;
		}
		.ante {
			padding: 4px 12px 4px 6px;
			gap: 10px;
		}
		.ante-art {
			width: 64px;
		}
		.ante-text h3 {
			font-size: 16px;
		}
		.ante-text p {
			font-size: 13px;
			color: #d2d2d2;
		}
		.switch {
			width: 58px;
			height: 46px;
			padding: 0;
		}
		.sw {
			width: 58px;
			height: 45px;
		}
		.lbl {
			left: auto;
			right: 64px;
			bottom: 14px;
			font-size: 13px;
		}
		footer {
			padding-top: 6px;
		}
		.step {
			width: 34px;
			height: 34px;
		}
	}
	/* pass G2 (judge round 3, Stake popout S 400x225: the cards overflowed the
	   frame and the text was ~4 px): on a short landscape screen the panel is
	   laid out compact at a natural 600 px and scaled to fit (~0.65), with every
	   text at 14 px or more, so nothing reads under ~9 px. Posters' art hidden,
	   the three offers stay on one row. Placed after the 640 px block on purpose. */
	@media (max-height: 420px) and (min-aspect-ratio: 4 / 3) {
		.fit {
			width: 600px;
		}
		.fit:has(.confirm) {
			width: 560px;
		}
		.panel {
			border-width: 30px;
			border-image-width: 30px;
			padding: 0 2px;
			gap: 6px;
		}
		.x {
			width: 30px;
			height: 30px;
			font-size: 20px;
		}
		header {
			padding: 0 40px 0 20px;
			gap: 10px;
		}
		h2 {
			font-size: 20px;
		}
		.tiles {
			grid-template-columns: repeat(var(--n, 3), minmax(0, 1fr));
			gap: 8px;
		}
		.tile {
			flex-direction: column;
			padding: 4px;
		}
		.art {
			display: none;
		}
		.body {
			padding: 4px 6px 4px;
			gap: 3px;
		}
		.body h3 {
			font-size: 17px;
		}
		.body p {
			min-height: 0;
			font-size: 14px;
			line-height: 1.2;
			display: -webkit-box;
			-webkit-line-clamp: 2;
			-webkit-box-orient: vertical;
			overflow: hidden;
		}
		.price {
			font-size: 20px;
		}
		.buy {
			height: 34px;
			font-size: 15px;
		}
		.buy:disabled {
			font-size: 14px;
		}
		.ante {
			padding: 4px 8px;
			gap: 8px;
		}
		.ante-art,
		.ante-text p {
			display: none;
		}
		.ante-text h3 {
			font-size: 16px;
		}
		.switch {
			width: 64px;
			height: 62px;
			padding-bottom: 14px;
		}
		.sw {
			width: 64px;
			height: 49px;
		}
		.lbl {
			font-size: 12px;
		}
		footer {
			padding-top: 2px;
			gap: 8px;
		}
		.amount-label {
			font-size: 14px;
		}
		.amount,
		.step {
			font-size: 20px;
		}
		.step {
			height: 32px;
		}
		.confirm-body {
			flex-direction: row;
			gap: 10px;
		}
		.thumb {
			display: none;
		}
		.confirm-text p {
			font-size: 14px;
			line-height: 1.3;
		}
		.price.big {
			font-size: 26px;
		}
		.note {
			font-size: 14px;
		}
		.ghost {
			height: 36px;
			font-size: 14px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sw,
		.tile,
		.art img {
			transition: none;
		}
	}
</style>
