<script lang="ts">
	import { isSocial } from '../game/text';
	/**
	 * Bespoke HTML panels in the GLOWMAW look: buy feature (with cost confirmation), autoplay setup
	 * (confirmation), bet levels, settings, game info (paytable / features / rules / controls, in PAGES)
	 * and RGS errors. Social wording when social=true.
	 *
	 * No panel ever scrolls (user 2026-12-15, and the Popout S guideline): every panel is laid out on a
	 * fixed design canvas (px below are design px) and the whole canvas is scaled to fit the window.
	 * Three canvases: `frame` (big landscape: buy / info inside the machine's carved frame), `land`
	 * (short landscape down to Popout S 400x225) and `port` (portrait phones).
	 */
	import {
		stateBet,
		stateBetDerived,
		stateConfig,
		stateModal,
		stateSound,
		stateUi,
		AUTO_SPINS_TEXT_OPTIONS,
		AUTO_SPINS_TEXT_OPTION_MAP,
		AUTO_SPINS_LOSS_LIMIT_MULTIPLIER_MAP,
		AUTO_SPINS_SINGLE_WIN_LIMIT_MULTIPLIER_MAP,
		LOSS_LIMIT_TEXT_OPTIONS,
		SINGLE_WIN_LIMIT_TEXT_OPTIONS,
	} from 'state-shared';
	import { getContextEventEmitter } from 'utils-event-emitter';

	import config from '../game/config';
	import { formatCurrency } from '../game/format';
	import { FEAST_CATCHES, feastCatchText } from '../game/feast';
	import { stateUiGame, SPEED_NAMES, type SpeedLevel } from '../game/stateUiGame.svelte';
	import { assetUrl } from './assetUrl';

	const SPEED_HINT = ['Full show: every reaction and transition.', 'Snappier reels and shorter celebrations.', 'Fastest reels, essential animations only.'];

	const { eventEmitter } = getContextEventEmitter<any>();
	const social = $derived(isSocial());
	const W = (bet: string, play: string) => (social ? play : bet);

	const close = () => {
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		stateUiGame.modal = null;
		confirming = null;
	};

	type BuyMode = 'bonus' | 'super' | 'feast';
	let confirming = $state<BuyMode | null>(null);

	// ---------------------------------------------------------------- fit
	let vw = $state(typeof window === 'undefined' ? 1280 : window.innerWidth);
	let vh = $state(typeof window === 'undefined' ? 720 : window.innerHeight);
	type Mode = 'frame' | 'land' | 'port';
	const mode: Mode = $derived(vw < vh ? 'port' : vh >= 640 && vw >= 900 ? 'frame' : 'land');
	type Kind = 'error' | 'buy' | 'confirm' | 'auto' | 'bet' | 'settings' | 'info';
	/** design canvases [w, h]; big panels get the machine frame on large landscape views */
	const DIM: Record<Kind, { frame?: [number, number]; land: [number, number]; port: [number, number] }> = {
		buy: { frame: [1080, 805], land: [960, 520], port: [430, 790] },
		info: { frame: [1080, 805], land: [960, 520], port: [430, 790] },
		confirm: { land: [640, 370], port: [410, 430] },
		auto: { land: [720, 480], port: [410, 660] },
		bet: { land: [700, 420], port: [410, 640] },
		settings: { land: [680, 480], port: [410, 620] },
		error: { land: [600, 340], port: [400, 400] },
	};
	// frame.webp is 1600x1304 with its opening at 125,177 1350x1006: the art overhangs the panel by these shares
	const FRAME_X = 1600 / 1350;
	const FRAME_Y = 1304 / 1006;
	const kind: Kind | null = $derived(
		stateModal.modal?.name === 'error' ? 'error' : stateUiGame.modal === 'buy' ? (confirming ? 'confirm' : 'buy') : (stateUiGame.modal as Kind | null),
	);
	const fit = $derived.by(() => {
		if (!kind) return null;
		const d = DIM[kind];
		const framed = mode === 'frame' && !!d.frame;
		const [w, h] = framed ? d.frame! : mode === 'port' ? d.port : d.land;
		const s = framed ? Math.min((vw * 0.985) / (w * FRAME_X), (vh * 0.985) / (h * FRAME_Y), 1.3) : Math.min((vw * 0.97) / w, (vh * 0.97) / h, 1.3);
		// the frame's crest makes it taller above the panel than below: centre the whole frame, not the panel
		const dy = framed ? ((177 - (1304 - 177 - 1006)) / 1006 / 2) * h * s : 0;
		return { w, h, s, framed, dy };
	});

	// ---------------------------------------------------------------- buy
	/** vol: volatility on a 5-pearl scale (shown on each card) */
	const buyCards: { mode: BuyMode; name: string; text: string; img: string; vol: number; volLabel: string }[] = [
		{ mode: 'bonus', name: 'FEEDING FRENZY', text: '12 to 20 free spins. Glow Orbs feed the Lure multiplier.', img: 'buy_frenzy', vol: 3, volLabel: 'HIGH' },
		{ mode: 'super', name: 'SUPER FRENZY', text: '12 to 20 free spins. The Lure starts at ×25.', img: 'buy_super', vol: 4, volLabel: 'VERY HIGH' },
		{ mode: 'feast', name: 'ABYSS FEAST', text: `Open a shell: ${feastCatchText()}.`, img: 'buy_feast', vol: 5, volLabel: 'EXTREME' },
	];
	const cardOf = (mode: BuyMode) => buyCards.find((c) => c.mode === mode)!;
	const costOf = (mode: BuyMode) => stateBet.betAmount * config.betModes[mode].cost;
	const canAfford = (mode: BuyMode) => costOf(mode) <= stateBet.balanceAmount;
	const confirmBuy = () => {
		if (!confirming || !canAfford(confirming)) return;
		stateBet.activeBetModeKey = confirming;
		stateUiGame.modal = null;
		confirming = null;
		eventEmitter.broadcast({ type: 'soundPressBet' });
		eventEmitter.broadcast({ type: 'bet' });
	};

	// bet stepper inside the buy panel: feature prices follow the bet, so the player can pick the
	// bet right here instead of closing the panel (levels = every level the RGS offers)
	const betIndex = $derived(stateConfig.betAmountOptions.findIndex((v) => Math.abs(v - stateBet.betAmount) < 1e-9));
	const stepBet = (dir: -1 | 1) => {
		const opts = stateConfig.betAmountOptions;
		const i = betIndex < 0 ? 0 : betIndex;
		const next = opts[Math.max(0, Math.min(opts.length - 1, i + dir))];
		if (next === undefined || next === stateBet.betAmount) return;
		stateBetDerived.setBetAmount(next);
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};

	// ---------------------------------------------------------------- autoplay
	const startAuto = () => {
		if (!stateBetDerived.isBetCostAvailable()) return;
		stateBet.autoSpinsCounter = AUTO_SPINS_TEXT_OPTION_MAP[stateUi.autoSpinsText];
		stateBet.autoSpinsLossLimitAmount = stateBet.betAmount * AUTO_SPINS_LOSS_LIMIT_MULTIPLIER_MAP[stateUi.autoSpinsLossLimitText];
		stateBet.autoSpinsSingleWinLimitAmount = stateBet.betAmount * AUTO_SPINS_SINGLE_WIN_LIMIT_MULTIPLIER_MAP[stateUi.autoSpinsSingleWinLimitText];
		if (stateBetDerived.activeBetMode()?.type === 'buy') stateBet.activeBetModeKey = stateUiGame.anteOn ? 'ante' : 'base';
		stateUiGame.modal = null;
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
		eventEmitter.broadcast({ type: 'autoBet' });
	};

	// ---------------------------------------------------------------- info (pages, never a scroll)
	type Tab = 'symbols' | 'features' | 'rules' | 'controls';
	const PAGES: Tab[] = ['symbols', 'symbols', 'features', 'features', 'features', 'rules', 'rules', 'rules', 'controls', 'controls'];
	const TABS: { key: Tab; label: () => string }[] = [
		{ key: 'symbols', label: () => W('PAYTABLE', 'SYMBOL WINS') },
		{ key: 'features', label: () => 'FEATURES' },
		{ key: 'rules', label: () => 'RULES' },
		{ key: 'controls', label: () => 'CONTROLS' },
	];
	let page = $state(0);
	const goTab = (t: Tab) => {
		page = PAGES.indexOf(t);
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};
	const turn = (dir: -1 | 1) => {
		const next = Math.max(0, Math.min(PAGES.length - 1, page + dir));
		if (next === page) return;
		page = next;
		eventEmitter.broadcast({ type: 'soundPressGeneral' });
	};
	const PAY_ORDER = ['H1', 'H2', 'H3', 'H4', 'L1', 'L2', 'L3', 'L4', 'L5'];
	const NAMES: Record<string, string> = { H1: 'Golden Nautilus', H2: 'Vampire Squid', H3: 'Crown Jelly', H4: 'Sea Dragon', L1: 'Ruby Urchin', L2: 'Emerald Star', L3: 'Sapphire Shell', L4: 'Amber Crystal', L5: 'Amethyst Shard' };
	const payFor = (sym: string, n: number) => {
		const table = (config.symbols as any)[sym]?.paytable as Record<string, number>[] | null;
		const row = table?.find((r) => Object.keys(r)[0] === String(n));
		return row ? Object.values(row)[0] : 0;
	};
	const amountFor = (x: number) => formatCurrency(stateBet.betAmount * x);
	const modes = $derived([
		{ key: 'base', name: 'Base game', cost: config.betModes.base.cost },
		{ key: 'ante', name: 'Lure Bait', cost: config.betModes.ante.cost },
		{ key: 'bonus', name: 'Feeding Frenzy', cost: config.betModes.bonus.cost },
		{ key: 'super', name: 'Super Frenzy', cost: config.betModes.super.cost },
		{ key: 'feast', name: 'Abyss Feast', cost: config.betModes.feast.cost },
	] as const);
	const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

	// ---------------------------------------------------------------- bet levels
	const pickBet = (v: number) => {
		stateBetDerived.setBetAmount(v);
		close();
	};
	/** every level the RGS offers must fit without a scroll: the grid grows columns with the count */
	const betGrid = $derived.by(() => {
		const n = stateConfig.betAmountOptions.length;
		const port = mode === 'port';
		const cols = port ? (n <= 15 ? 3 : n <= 28 ? 4 : 5) : n <= 12 ? 4 : n <= 20 ? 5 : n <= 30 ? 6 : n <= 42 ? 7 : 8;
		const rows = Math.max(1, Math.ceil(n / cols));
		const [areaW, areaH] = port ? [344, 470] : [628, 270];
		const gap = 8;
		const h = Math.min(54, (areaH - gap * (rows - 1)) / rows);
		const w = (areaW - gap * (cols - 1)) / cols;
		const longest = Math.max(...stateConfig.betAmountOptions.map((v) => formatCurrency(v).length), 1);
		const font = Math.max(8, Math.min(19, h * 0.42, (w - 22) / (longest * 0.6)));
		return { cols, h, font, gap };
	});

	// errors from the shared RGS layer
	const error = $derived(stateModal.modal?.name === 'error' ? (stateModal.modal as any).error : null);

	const onKey = (e: KeyboardEvent) => {
		if (!kind || kind === 'error') return;
		if (e.key === 'Escape') close();
		else if (kind === 'info' && e.key === 'ArrowRight') turn(1);
		else if (kind === 'info' && e.key === 'ArrowLeft') turn(-1);
	};
</script>

<svelte:window bind:innerWidth={vw} bind:innerHeight={vh} onkeydown={onKey} />

{#snippet betbar()}
	<div class="betbar">
		<span class="betbar-label">{W('YOUR BET', 'YOUR PLAY')}</span>
		<button class="rnd" aria-label="lower" disabled={betIndex <= 0} onclick={() => stepBet(-1)}>−</button>
		<span class="betbar-value">{formatCurrency(stateBet.betAmount)}</span>
		<button class="rnd" aria-label="higher" disabled={betIndex >= stateConfig.betAmountOptions.length - 1} onclick={() => stepBet(1)}>+</button>
	</div>
{/snippet}

{#if kind && fit}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="veil m-{mode}"
		style="--frame: url({assetUrl('frame')}); --plaque: url({assetUrl('ui2_plaque')}); --pill: url({assetUrl('ui2_toggle')}); --gold: url({assetUrl('ui2_buy')}); --orb: url({assetUrl('ui2_btn')})"
		onclick={(e) => e.target === e.currentTarget && kind !== 'error' && close()}
	>
		<div class="fit" style="width: {fit.w * fit.s}px; height: {fit.h * fit.s}px; margin-top: {fit.dy}px">
			<div class="stage k-{kind}" class:framed={fit.framed} class:plaque={!fit.framed} style="width: {fit.w}px; height: {fit.h}px; transform: scale({fit.s})">
				{#if kind !== 'error'}<button class="rnd x" onclick={close} aria-label="close">✕</button>{/if}
				{#if kind === 'error'}
					<h2>CONNECTION PROBLEM</h2>
					<p class="lead">Sorry, something went wrong. Please reload the game to continue any unfinished round.</p>
					{#if error}<p class="err">{error?.error ?? ''} {error?.message ?? (typeof error === 'string' ? error : '')}</p>{/if}
					<div class="row end"><button class="cta" onclick={() => location.reload()}>RELOAD</button></div>
				{:else if kind === 'buy'}
					<div class="head">
						<h2>{W('BUY FEATURE', 'GET FEATURE')}</h2>
						{@render betbar()}
					</div>
					<p class="hint">{W('Prices are a multiple of your bet. Change the bet here and the prices update.', 'Each feature is a multiple of your play amount. Change it here and the amounts update.')}</p>
					<div class="buy-grid">
						{#each buyCards as c}
							<button class="buy-card" class:poor={!canAfford(c.mode)} onclick={() => (confirming = c.mode)}>
								<div class="buy-art" style="background-image: url({assetUrl(c.img)})"></div>
								<div class="buy-body">
									<h3>{c.name}</h3>
									<div class="vol" title="Volatility">
										<span class="vol-pearls">{#each [1, 2, 3, 4, 5] as i}<i class:on={i <= c.vol}></i>{/each}</span>
										<span class="vol-label">{c.volLabel}</span>
									</div>
									<p>{c.text}</p>
									<div class="price">{formatCurrency(costOf(c.mode))}</div>
									<div class="mult">
										{#if canAfford(c.mode)}{config.betModes[c.mode].cost} × {formatCurrency(stateBet.betAmount)} {W('bet', 'play')}{:else}<span class="poor-note">{W('Balance too low at this bet', 'Balance too low at this amount')}</span>{/if}
									</div>
								</div>
							</button>
						{/each}
					</div>
				{:else if kind === 'confirm' && confirming}
					<h2>{cardOf(confirming).name}</h2>
					<p class="lead">
						{W('Buy', 'Play')} {cardOf(confirming).name} for
						<b class="hot">{formatCurrency(costOf(confirming))}</b> ({config.betModes[confirming].cost}× your {W('bet', 'play')})?
					</p>
					<p class="hint">{cardOf(confirming).text}</p>
					{@render betbar()}
					<p class="warn">{#if !canAfford(confirming)}{W('Insufficient balance for this feature.', 'Not enough balance for this feature.')}{/if}</p>
					<div class="row end">
						<button class="ghost" onclick={() => (confirming = null)}>BACK</button>
						<button class="cta" disabled={!canAfford(confirming)} onclick={confirmBuy}>{W('BUY', 'PLAY')} · {formatCurrency(costOf(confirming))}</button>
					</div>
				{:else if kind === 'auto'}
					<h2>AUTOPLAY</h2>
					<h4>NUMBER OF SPINS</h4>
					<div class="chips" style="--n: {AUTO_SPINS_TEXT_OPTIONS.length}; --np: {Math.ceil(AUTO_SPINS_TEXT_OPTIONS.length / 2)}">
						{#each AUTO_SPINS_TEXT_OPTIONS as o}
							<button class="chip" class:on={stateUi.autoSpinsText === o} onclick={() => (stateUi.autoSpinsText = o)}>{o}</button>
						{/each}
					</div>
					<h4>STOP IF LOSS EXCEEDS ({W('× BET', '× PLAY')})</h4>
					<div class="chips" style="--n: {LOSS_LIMIT_TEXT_OPTIONS.length}; --np: {Math.ceil(LOSS_LIMIT_TEXT_OPTIONS.length / 2)}">
						{#each LOSS_LIMIT_TEXT_OPTIONS as o}
							<button class="chip" class:on={stateUi.autoSpinsLossLimitText === o} onclick={() => (stateUi.autoSpinsLossLimitText = o)}>{o}</button>
						{/each}
					</div>
					<h4>STOP IF A SINGLE WIN EXCEEDS ({W('× BET', '× PLAY')})</h4>
					<div class="chips" style="--n: {SINGLE_WIN_LIMIT_TEXT_OPTIONS.length}; --np: {Math.ceil(SINGLE_WIN_LIMIT_TEXT_OPTIONS.length / 2)}">
						{#each SINGLE_WIN_LIMIT_TEXT_OPTIONS as o}
							<button class="chip" class:on={stateUi.autoSpinsSingleWinLimitText === o} onclick={() => (stateUi.autoSpinsSingleWinLimitText = o)}>{o}</button>
						{/each}
					</div>
					<div class="row end"><button class="cta" disabled={!stateBetDerived.isBetCostAvailable()} onclick={startAuto}>START AUTOPLAY</button></div>
				{:else if kind === 'bet'}
					<h2>{W('BET', 'PLAY AMOUNT')}</h2>
					<!-- every level the RGS offers (betMenuOptions is the shared "most used" subset) -->
					<div class="bets" style="grid-template-columns: repeat({betGrid.cols}, 1fr); gap: {betGrid.gap}px; --bh: {betGrid.h}px; --bf: {betGrid.font}px">
						{#each stateConfig.betAmountOptions as v}
							<button class="chip" class:on={Math.abs(stateBet.betAmount - v) < 1e-9} disabled={v * stateBetDerived.betCost() / Math.max(stateBet.betAmount, 1e-9) > stateBet.balanceAmount} onclick={() => pickBet(v)}>{formatCurrency(v)}</button>
						{/each}
					</div>
				{:else if kind === 'settings'}
					<h2>SETTINGS</h2>
					<label class="slider">MASTER<input type="range" min="0" max="100" bind:value={stateSound.volumeValueMaster} /></label>
					<label class="slider">MUSIC<input type="range" min="0" max="100" bind:value={stateSound.volumeValueMusic} /></label>
					<label class="slider">EFFECTS<input type="range" min="0" max="100" bind:value={stateSound.volumeValueSoundEffect} /></label>
					{#if !stateConfig.jurisdiction.disabledTurbo}
						<div class="speed">
							<span>GAME SPEED</span>
							<div class="chips" style="--n: 3">
								{#each SPEED_NAMES as name, i}
									<button class="chip" class:on={stateUiGame.speed === i} onclick={() => stateUiGame.setSpeed(i as SpeedLevel)}>{name}</button>
								{/each}
							</div>
							<small>{SPEED_HINT[stateUiGame.speed]}</small>
						</div>
					{/if}
					<label class="toggle"><input type="checkbox" bind:checked={stateUiGame.reducedMotion} /><span>REDUCE MOTION <small>no shake, fewer particles, calmer background</small></span></label>
					<div class="row end">
						<button class="ghost" onclick={() => ((stateUiGame.modal = 'info'), (page = 0))}>GAME INFO</button>
					</div>
					<p class="ver">Glowmaw · math v1.1</p>
				{:else if kind === 'info'}
					<div class="head">
						<h2>GAME INFO</h2>
						<div class="tabs">
							{#each TABS as t}
								<button class="chip" class:on={PAGES[page] === t.key} onclick={() => goTab(t.key)}>{t.label()}</button>
							{/each}
						</div>
					</div>
					<div class="page p{page}">
						{#if page === 0}
							<p class="lead">Symbols {W('pay', 'win')} anywhere on the grid when 8 or more of the same kind land. Values for the current {W('bet', 'play')} of {formatCurrency(stateBet.betAmount)}.</p>
							<div class="pays">
								{#each PAY_ORDER as s}
									<div class="pay">
										<div class="sym" style="background-image: url({assetUrl('sym_' + s)})"></div>
										<div class="nm">{NAMES[s]}</div>
										<div class="lines">
											<span>12-30</span><b>{amountFor(payFor(s, 12))}</b>
											<span>10-11</span><b>{amountFor(payFor(s, 10))}</b>
											<span>8-9</span><b>{amountFor(payFor(s, 8))}</b>
										</div>
									</div>
								{/each}
							</div>
						{:else if page === 1}
							<div class="special">
								<div class="sym" style="background-image: url({assetUrl('sym_S')})"></div>
								<p><b>ABYSS PEARL (SCATTER)</b><br />4, 5 or 6+ Pearls anywhere after the tumbles trigger 12, 15 or 20 free spins. During free spins, 3 or more Pearls add 5 more spins.</p>
							</div>
							<div class="special">
								<div class="sym" style="background-image: url({assetUrl('orb_2')})"></div>
								<p><b>GLOW ORB</b><br />Carries a multiplier from ×2 to ×500. Orbs never dissolve and stay on the grid while it tumbles.</p>
							</div>
							<div class="special">
								<div class="sym" style="background-image: url({assetUrl('orb_4')})"></div>
								<p><b>THE LURE</b><br />In free spins Maw swallows every Glow Orb and adds its value to the Lure. Every winning free spin is multiplied by the Lure.</p>
							</div>
						{:else if page === 2}
							<h4>TUMBLES</h4>
							<p>After every win the winning symbols dissolve, the remaining symbols fall down and new symbols fill the gaps. This repeats as long as new wins form. All wins of a spin are added together.</p>
							<h4>GLOW ORBS IN THE BASE GAME</h4>
							<p>When the tumbles of a spin end with a win, the values of every Glow Orb on the grid are added together and the total multiplies the win of that spin.</p>
						{:else if page === 3}
							<h4>FEEDING FRENZY FREE SPINS</h4>
							<p>4, 5 or 6+ Abyss Pearls award 12, 15 or 20 free spins. Maw swallows every Glow Orb that lands and adds its value to the <b>Lure</b>. The Lure never resets during the feature, and every winning free spin is multiplied by its current value. 3 or more Pearls during the feature award 5 more free spins, with no limit on retriggers.</p>
							<h4>LURE BAIT</h4>
							<p>Turn on Lure Bait to play at 1.25× your {W('bet', 'play')} per spin for about double the chance to trigger Feeding Frenzy. Wins are calculated on the base {W('bet', 'play')}.</p>
						{:else if page === 4}
							<h4>{W('BUY FEATURE', 'GET FEATURE')}</h4>
							<p><b>Feeding Frenzy</b> · {config.betModes.bonus.cost}× the {W('bet', 'play')}. Starts the free spins straight away with 12, 15 or 20 spins.</p>
							<p><b>Super Frenzy</b> · {config.betModes.super.cost}× the {W('bet', 'play')}. The same free spins with the Lure starting at ×25.</p>
							<p><b>Abyss Feast</b> · {config.betModes.feast.cost}× the {W('bet', 'play')}. Three shells hide {#each FEAST_CATCHES as c, i}{i ? (i === FEAST_CATCHES.length - 1 ? ' and ' : ', ') : ''}{c[0]} free spins with the Lure at ×{c[1]}{/each}. The catch of the round is drawn when the feature starts and the shell you open reveals it: the pick does not change the result. Retriggers add 5 spins. Extreme volatility: most rounds return less than they were played for and a few return a lot.</p>
							<p>{W('A confirmation showing the cost is always displayed before a feature is bought.', 'A confirmation is always shown before a feature starts.')}</p>
						{:else if page === 5}
							<h4>RETURN TO PLAYER AND MAX WIN</h4>
							<table>
								<thead><tr><th>Mode</th><th>{W('Cost', 'Play ×')}</th><th>RTP</th><th>Max win</th></tr></thead>
								<tbody>
									{#each modes as m}
										<tr><td>{m.name}</td><td>{m.cost}×</td><td>{pct(config.betModes[m.key].rtp)}</td><td>{config.betModes[m.key].max_win.toLocaleString('en-US')}×</td></tr>
									{/each}
								</tbody>
							</table>
						{:else if page === 6}
							<h4>HOW WINS WORK</h4>
							<ul>
								<li>The grid has 6 reels and 5 rows. Wins {W('pay', 'count')} anywhere: 8 or more identical symbols on the grid form a win, regardless of position.</li>
								<li>Only the highest win per symbol counts in each tumble. Wins of different symbols in the same tumble are added.</li>
								<li>Free spins are played at the {W('bet', 'play')} that triggered them.</li>
								<li>The maximum win is {config.betModes.base.max_win.toLocaleString('en-US')}× the base {W('bet', 'play')} in every mode. When it is reached the round ends immediately and the win is awarded.</li>
							</ul>
						{:else if page === 7}
							<h4>GENERAL</h4>
							<ul>
								<li>Malfunction voids all wins and plays.</li>
								<li>A consistent internet connection is required. In the event of a disconnection, reload the game to finish any uncompleted rounds.</li>
								<li>The expected return is calculated over many plays.</li>
								<li>The game display is not representative of any physical device and is for illustrative purposes only.</li>
								<li>Winnings are settled according to the amount received from the Remote Game Server and not from events within the web browser.</li>
								<li>TM and © 2026 Engine.</li>
							</ul>
						{:else if page === 8}
							<table class="controls">
								<tbody>
									<tr><td>SPIN</td><td>Starts a spin (space bar does the same). While a spin plays, press again to stop the reels quickly.</td></tr>
									<tr><td>+ / −</td><td>Raise or lower the {W('bet', 'play amount')}. Tap the amount to choose from all levels.</td></tr>
									<tr><td>AUTOPLAY</td><td>Opens the autoplay setup (number of spins and stop limits). Press again to stop autoplay.</td></tr>
									<tr><td>SPEED</td><td>Cycles the game speed: NORMAL (full show), QUICK (snappier), TURBO (fastest).</td></tr>
									<tr><td>LURE BAIT</td><td>Toggles the 1.25× mode with about double the free spin chance.</td></tr>
								</tbody>
							</table>
						{:else}
							<table class="controls">
								<tbody>
									<tr><td>{W('BUY', 'GET')} BONUS</td><td>Opens the feature menu. {W('A cost confirmation', 'A confirmation')} is always shown first.</td></tr>
									<tr><td>SOUND</td><td>Mutes or restores all sound and music.</td></tr>
									<tr><td>MENU</td><td>Settings: volume of music and effects, game speed, reduce motion, game info.</td></tr>
									<tr><td>INFO</td><td>Opens this game information. Use the arrows or the tabs to turn the pages.</td></tr>
								</tbody>
							</table>
						{/if}
					</div>
					<div class="pager">
						<button class="rnd" aria-label="previous page" disabled={page === 0} onclick={() => turn(-1)}><span class="arr l"></span></button>
						<span class="dots">{#each PAGES as _, i}<i class:on={i === page}></i>{/each}</span>
						<span class="count">{page + 1} / {PAGES.length}</span>
						<button class="rnd" aria-label="next page" disabled={page === PAGES.length - 1} onclick={() => turn(1)}><span class="arr"></span></button>
					</div>
				{/if}
			</div>
		</div>
	</div>
{/if}

<style>
	.veil {
		position: fixed;
		inset: 0;
		z-index: 60;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		background: radial-gradient(ellipse at center, rgba(3, 18, 36, 0.72), rgba(0, 2, 8, 0.9));
		backdrop-filter: blur(3px);
		font-family: 'Exo 2', sans-serif;
		color: #e9fbff;
		animation: fade 0.18s ease-out;
	}
	.fit { position: relative; flex: none; animation: pop 0.3s cubic-bezier(0.2, 1.3, 0.4, 1); }
	/* ---- the design canvas: fixed px, scaled as a whole; nothing in it scrolls ---- */
	.stage {
		position: absolute;
		left: 0;
		top: 0;
		transform-origin: 0 0;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 10px;
		overflow: hidden;
		font-size: 16px;
	}
	/* small panels and short views: the UI kit's coral plaque frames the whole panel */
	.stage.plaque {
		border-style: solid;
		border-width: 34px 30px 26px;
		border-image: var(--plaque) 120 130 90 130 / 34px 30px 26px stretch;
		background: linear-gradient(180deg, rgba(10, 44, 64, 0.97), rgba(3, 12, 26, 0.985)) padding-box;
		padding: 6px 16px 12px;
		filter: drop-shadow(0 0 18px rgba(63, 245, 230, 0.25)) drop-shadow(0 8px 16px rgba(0, 0, 0, 0.55));
	}
	/* big landscape views: buy / info sit inside the machine's own carved frame (same scale on every side) */
	.stage.framed {
		overflow: visible;
		font-size: 24px;
		padding: 26px 36px 20px;
		gap: 14px;
		background: radial-gradient(ellipse at 50% 0%, rgba(20, 70, 96, 0.96), rgba(4, 16, 32, 0.975) 55%, rgba(2, 6, 16, 0.985));
		box-shadow: inset 0 0 60px rgba(0, 0, 0, 0.6);
	}
	.stage.framed::after {
		content: '';
		position: absolute;
		pointer-events: none;
		left: -9.26%;
		right: -9.26%;
		top: -17.59%;
		bottom: -12.03%;
		background: var(--frame) center / 100% 100% no-repeat;
		filter: drop-shadow(0 0 22px rgba(63, 245, 230, 0.28)) drop-shadow(0 10px 24px rgba(0, 0, 0, 0.6));
		animation: frameglow 4.5s ease-in-out infinite;
	}
	.m-port .stage { font-size: 15px; }

	h2 { margin: 0; text-align: center; font-weight: 900; font-style: italic; letter-spacing: 0.08em; font-size: 1.75em; line-height: 1.15; color: #9ffcf3; text-shadow: 0 0 14px rgba(63, 245, 230, 0.9); }
	h3 { margin: 0; font-size: 1.25em; line-height: 1.1; letter-spacing: 0.05em; font-weight: 900; font-style: italic; color: #9ffcf3; text-shadow: 0 0 10px rgba(63, 245, 230, 0.75); }
	h4 { margin: 0.5em 0 0.15em; font-weight: 800; letter-spacing: 0.12em; font-size: 0.9em; color: #8fe9ff; }
	p, li, td { text-wrap: pretty; margin: 0; font-size: 1em; line-height: 1.4; font-weight: 600; color: #d4ecf4; }
	.lead { text-align: center; }
	.hot { color: #ffd27a; font-size: 1.2em; }
	.warn, .err { color: #ff8aa8; text-align: center; min-height: 1.4em; }
	button { font-family: inherit; cursor: pointer; }
	button:disabled { cursor: not-allowed; }

	/* painted pieces from the UI kit: round orb buttons, pill chips, the golden call to action */
	.rnd {
		flex: none;
		width: 2.6em;
		height: 2.6em;
		padding: 0 0 0.12em;
		border: none;
		background: var(--orb) center / 100% 100% no-repeat;
		color: #e9fbff;
		font-size: 1.05em;
		font-weight: 900;
		line-height: 1;
		transition: transform 0.12s, filter 0.12s;
	}
	.rnd:hover:not(:disabled) { transform: scale(1.08); filter: brightness(1.3) drop-shadow(0 0 6px rgba(63, 245, 230, 0.8)); }
	.rnd:active:not(:disabled) { transform: scale(0.95); }
	.rnd:disabled { opacity: 0.35; }
	.x { position: absolute; right: 6px; top: 4px; z-index: 3; font-size: 0.95em; }
	.framed .x { right: 16px; top: 14px; }
	.chip, .ghost, .cta {
		box-sizing: border-box;
		min-width: 0;
		border-style: solid;
		border-color: transparent;
		border-width: 0.62em 1em;
		border-image: var(--pill) 100 150 fill / 0.62em 1em stretch;
		background: none;
		padding: 0 0.2em;
		height: 2.6em;
		font-size: 0.95em;
		line-height: 1.3;
		font-weight: 900;
		font-style: italic;
		letter-spacing: 0.06em;
		white-space: nowrap;
		color: #cfeef5;
		transition: transform 0.12s, filter 0.12s;
	}
	.chip:hover:not(:disabled), .ghost:hover { transform: translateY(-1px); filter: brightness(1.25) drop-shadow(0 0 6px rgba(63, 245, 230, 0.7)); }
	.chip:active:not(:disabled), .ghost:active, .cta:active:not(:disabled) { transform: scale(0.96); }
	.chip.on { border-image-source: var(--gold); border-image-slice: 80 150 fill; color: #fff; text-shadow: 0 1px 0 #3a1a00, 0 0 8px #3a1a00; filter: drop-shadow(0 0 7px rgba(255, 190, 90, 0.75)); }
	.chip:disabled, .cta:disabled { opacity: 0.35; }
	.cta { border-image-source: var(--gold); border-image-slice: 80 150 fill; height: 3em; font-size: 1.1em; color: #fff; text-shadow: 0 1px 0 #3a1a00, 0 0 8px #3a1a00; filter: drop-shadow(0 0 10px rgba(255, 190, 90, 0.6)); animation: ctaglow 2.6s ease-in-out infinite; }
	.cta:hover:not(:disabled) { transform: translateY(-2px) scale(1.02); }
	.ghost { height: 3em; font-size: 1em; }
	.row { display: flex; gap: 12px; }
	.row > * { flex: 1; }
	.row.end { margin-top: auto; }

	/* chips in even rows: --n columns on landscape */
	.chips { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 6px; }
	.m-port .chips { grid-template-columns: repeat(var(--np, var(--n)), 1fr); }
	.bets { display: grid; margin: auto 0; }
	.bets .chip { height: var(--bh); font-size: var(--bf); border-width: calc(var(--bh) * 0.24) calc(var(--bh) * 0.38); border-image-width: calc(var(--bh) * 0.24) calc(var(--bh) * 0.38); padding: 0; }

	/* ---- bet stepper ---- */
	.betbar { display: flex; align-items: center; justify-content: center; gap: 12px; margin: 0 auto; }
	.betbar-label { font-weight: 800; letter-spacing: 0.14em; font-size: 0.8em; color: #8fe9ff; }
	.betbar-value { min-width: 6.2em; text-align: center; font-weight: 900; font-style: italic; font-size: 1.45em; color: #fff; text-shadow: 0 0 12px rgba(63, 245, 230, 0.8); white-space: nowrap; }
	.hint { text-align: center; font-size: 0.82em; color: #8fb8c8; margin-top: -4px; }

	/* ---- buy ---- */
	.head { display: flex; align-items: center; justify-content: center; gap: 28px; padding-right: 44px; }
	.m-port .head { flex-direction: column; gap: 8px; padding-right: 0; }
	.framed .head { padding-right: 70px; }
	.buy-grid { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
	.buy-card {
		min-width: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		text-align: center;
		color: #e9fbff;
		font-size: 1em;
		border-style: solid;
		border-width: 26px 22px 20px;
		border-image: var(--plaque) 120 130 90 130 / 26px 22px 20px stretch;
		background: linear-gradient(180deg, rgba(48, 14, 66, 0.95), rgba(10, 3, 22, 0.98)) padding-box;
		filter: drop-shadow(0 0 10px rgba(255, 63, 180, 0.25));
		padding: 2px 6px 6px;
		transition: transform 0.18s, filter 0.18s;
		animation: cardglow 3.4s ease-in-out infinite;
	}
	.buy-card:nth-child(2) { animation-delay: -1.1s; }
	.buy-card:nth-child(3) { animation-delay: -2.2s; }
	.buy-card:hover { transform: translateY(-4px); filter: drop-shadow(0 0 20px rgba(255, 63, 180, 0.7)); }
	.buy-card:active { transform: scale(0.98); }
	.buy-card.poor { opacity: 0.55; }
	.buy-art { flex: 1 1 0; min-height: 60px; border-radius: 8px; background: #120420 center / cover no-repeat; }
	.buy-body { flex: none; display: flex; flex-direction: column; align-items: center; gap: 3px; padding-top: 6px; }
	.buy-card p { font-size: 0.86em; line-height: 1.3; height: 3.9em; overflow: hidden; }
	.framed .buy-card p { height: 5.2em; }
	.price { font-size: 1.75em; line-height: 1.1; font-weight: 900; font-style: italic; color: #fff; text-shadow: 0 0 12px #ff3fb4; white-space: nowrap; }
	.mult { font-size: 0.75em; font-weight: 700; letter-spacing: 0.08em; color: #ffb3e1; white-space: nowrap; }
	.poor-note { color: #ff8aa8; }
	.vol { display: flex; gap: 8px; align-items: center; justify-content: center; }
	.vol-pearls { display: flex; gap: 4px; }
	.vol-pearls i { width: 0.6em; height: 0.6em; border-radius: 50%; background: rgba(255, 255, 255, 0.14); }
	.vol-pearls i.on { background: radial-gradient(circle at 35% 35%, #fff, #ffb3e1 45%, #ff3fb4); box-shadow: 0 0 6px #ff3fb4; }
	.vol-label { font-size: 0.7em; font-weight: 900; letter-spacing: 0.14em; color: #ffb3e1; }
	.framed .buy-grid { gap: 20px; }
	.framed .buy-card { border-width: 34px 28px 26px; border-image-width: 34px 28px 26px; padding: 4px 8px 10px; }
	.framed .buy-body { gap: 6px; padding-top: 10px; }
	/* portrait: the three cards stacked, art on the left */
	.m-port .buy-grid { grid-template-columns: 1fr; gap: 8px; }
	.m-port .buy-card { flex-direction: row; align-items: center; gap: 10px; text-align: left; border-width: 22px 20px 18px; border-image-width: 22px 20px 18px; padding: 0 4px 2px; }
	.m-port .buy-art { flex: none; width: 34%; align-self: stretch; min-height: 0; }
	.m-port .buy-body { flex: 1; align-items: flex-start; padding-top: 0; gap: 2px; }
	.m-port .buy-card p { height: 3.9em; }
	.m-port .price { font-size: 1.5em; }

	/* ---- info ---- */
	.tabs { display: flex; gap: 6px; justify-content: center; }
	.tabs .chip { font-size: 0.82em; padding: 0 0.5em; }
	.m-port .tabs { display: grid; grid-template-columns: 1fr 1fr; width: 100%; }
	.page { flex: 1; min-height: 0; display: flex; flex-direction: column; justify-content: center; gap: 8px; overflow: hidden; }
	.pager { flex: none; display: flex; align-items: center; justify-content: center; gap: 16px; }
	.pager .rnd { font-size: 1.2em; padding: 0; }
	.arr { display: inline-block; width: 0.5em; height: 0.5em; border: solid #e9fbff; border-width: 0.16em 0.16em 0 0; transform: translateX(-0.1em) rotate(45deg); }
	.arr.l { transform: translateX(0.1em) rotate(-135deg); }
	.dots { display: flex; gap: 6px; }
	.dots i { width: 8px; height: 8px; border-radius: 50%; background: rgba(159, 252, 243, 0.25); transition: transform 0.15s, background 0.15s; }
	.dots i.on { background: #9ffcf3; box-shadow: 0 0 8px #3ff5e6; transform: scale(1.35); }
	.count { font-size: 0.8em; font-weight: 800; letter-spacing: 0.1em; color: #8fb8c8; min-width: 3.6em; text-align: center; }
	.pays { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
	.pay { display: grid; grid-template-columns: 3.9em 1fr; grid-template-rows: auto 1fr; gap: 0 8px; padding: 5px 8px; border-radius: 14px; background: rgba(4, 22, 40, 0.75); }
	.pay .sym { grid-row: span 2; align-self: center; }
	.sym { width: 3.9em; height: 3.9em; flex: none; background: center / contain no-repeat; filter: drop-shadow(0 0 6px rgba(63, 245, 230, 0.4)); }
	.nm { font-weight: 800; font-size: 0.8em; letter-spacing: 0.06em; color: #8fe9ff; white-space: nowrap; }
	.lines { display: grid; grid-template-columns: auto 1fr; gap: 0 8px; font-size: 0.85em; line-height: 1.25; }
	.lines span { color: #8fb8c8; font-weight: 700; }
	.lines b { color: #fff; text-align: right; white-space: nowrap; }
	.special { display: flex; gap: 14px; align-items: center; padding: 8px 12px; border-radius: 14px; background: rgba(4, 22, 40, 0.75); }
	.special b { color: #ffd27a; letter-spacing: 0.06em; }
	table { width: 100%; border-collapse: collapse; }
	th { text-align: left; font-size: 0.8em; letter-spacing: 0.1em; color: #8fe9ff; padding: 0.35em 0.4em; border-bottom: 1px solid rgba(63, 245, 230, 0.3); }
	td { padding: 0.35em 0.4em; border-bottom: 1px solid rgba(63, 245, 230, 0.12); }
	.controls td:first-child { font-weight: 900; color: #9ffcf3; white-space: nowrap; width: 1%; padding-right: 1em; }
	ul { margin: 0; padding-left: 1.2em; display: flex; flex-direction: column; gap: 0.3em; }
	.framed .page { gap: 14px; padding: 0 20px; }
	.framed .pays { gap: 14px; }
	.framed .pay { padding: 10px 12px; }
	/* review 6: paytable read too small at player size; the framed page has room for it */
	.framed .pay { grid-template-columns: 4.2em 1fr; }
	.framed .nm { font-size: 0.92em; }
	.framed .lines { font-size: 1em; line-height: 1.3; }
	.framed .buy-card p { font-size: 0.95em; }
	.m-port .pays { grid-template-columns: 1fr; gap: 4px; }
	.m-port .pay { grid-template-columns: 2.9em 7.4em 1fr; grid-template-rows: auto; align-items: center; padding: 2px 8px; }
	.m-port .pay .sym { width: 2.9em; height: 2.9em; grid-row: auto; }
	.m-port .nm { white-space: normal; line-height: 1.15; }
	.m-port .lines { font-size: 0.8em; line-height: 1.2; }
	.m-port .special { gap: 10px; padding: 8px; }
	.m-port .page { font-size: 0.93em; }
	.m-port .lead { font-size: 0.9em; }

	/* ---- settings / autoplay ---- */
	.slider { display: grid; grid-template-columns: 6.5em 1fr; align-items: center; font-weight: 800; font-size: 0.88em; letter-spacing: 0.1em; color: #8fe9ff; height: 2em; }
	input[type='range'] { accent-color: #3ff5e6; width: 100%; margin: 0; }
	.speed { display: grid; gap: 4px; font-weight: 800; font-size: 0.88em; letter-spacing: 0.1em; color: #8fe9ff; }
	.speed small { font-weight: 500; letter-spacing: 0; opacity: 0.8; font-size: 0.85em; color: #d4ecf4; }
	.toggle { display: flex; gap: 10px; align-items: center; font-weight: 800; font-size: 0.88em; letter-spacing: 0.08em; color: #8fe9ff; }
	.toggle small { display: block; font-weight: 500; letter-spacing: 0; font-size: 0.85em; color: #d4ecf4; opacity: 0.8; }
	input[type='checkbox'] { flex: none; width: 20px; height: 20px; accent-color: #3ff5e6; margin: 0; }
	.ver { text-align: center; font-size: 0.72em; color: #5d8796; }
	.k-auto h4 { margin-top: 0.3em; }
	.k-auto .chip { font-size: 0.85em; padding: 0; }

	@keyframes frameglow { 50% { filter: drop-shadow(0 0 34px rgba(63, 245, 230, 0.45)) drop-shadow(0 10px 24px rgba(0, 0, 0, 0.6)); } }
	@keyframes cardglow { 50% { filter: drop-shadow(0 0 16px rgba(255, 63, 180, 0.5)); } }
	@keyframes ctaglow { 50% { filter: drop-shadow(0 0 16px rgba(255, 210, 120, 0.9)); } }
	@keyframes fade { from { opacity: 0; } }
	@keyframes pop { from { transform: scale(0.88); opacity: 0; } }
	@media (prefers-reduced-motion: reduce) {
		.buy-card, .cta, .stage.framed::after { animation: none; }
	}
</style>
