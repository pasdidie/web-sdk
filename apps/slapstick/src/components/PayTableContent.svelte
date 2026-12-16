<script lang="ts">
	/**
	 * Paytable screen. Every value comes from game/config.ts (a straight copy
	 * of the math-generated config_fe_slapstick.json via tools/sync_fe_config.py),
	 * nothing is hand-typed. Laid out in the framed InfoPanel: symbol cards
	 * sorted by value with the win for the current amount, Wild / Scatter
	 * feature cards, the 5 paylines drawn as tiny 3x3 frames, the modes.
	 * Static strings go through stateI18nDerived.translate(), social-safe
	 * wording via stateUrlDerived.social() (same convention as GameRulesContent).
	 * Styles: menus.css (.sk-*).
	 */
	import { stateBet, stateI18nDerived, stateUrlDerived } from 'state-shared';
	import { numberToCurrencyString } from 'utils-shared/amount';

	import config from '../game/config';
	import { FREE_SPINS_AWARDED, FREE_SPINS_RETRIGGER, WILD_MULTIPLIERS } from '../game/constants';
	import assets from '../game/assets';
	import { bonusArt } from '../game/menuArt';
	import InfoPanel from './InfoPanel.svelte';

	const t = stateI18nDerived.translate;
	const social = stateUrlDerived.social;

	const NAMES: Record<string, string> = {
		H1: 'Camera',
		H2: 'Clapperboard',
		H3: 'Megaphone',
		L1: 'Film reel',
		L2: 'Popcorn',
		L3: 'Ticket',
	};

	type SymbolEntry = { name: string; pay: number; special: string[] };
	const allSymbols: SymbolEntry[] = Object.entries(config.symbols).map(([name, data]) => {
		const table = ((data as any).paytable ?? []) as { [count: string]: number }[];
		const pay = table.length ? Object.values(table[0])[0] : 0;
		return { name, pay, special: (data as any).special_properties ?? [] };
	});
	const byValue = (a: SymbolEntry, b: SymbolEntry) => b.pay - a.pay;
	const highSymbols = allSymbols.filter((s) => s.name.startsWith('H')).sort(byValue);
	const lowSymbols = allSymbols.filter((s) => s.name.startsWith('L')).sort(byValue);
	const wild = allSymbols.find((s) => s.special.includes('wild'));

	const iconSrc = (name: string) => {
		if (name === 'W') return (assets as any).sym_W_body.src;
		if (name === 'S') return (assets as any).sym_S_body.src;
		return (assets as any)[`sym_${name}`].src;
	};

	const cash = (mult: number) => numberToCurrencyString(stateBet.betAmount * mult);
	const pct = (rtp: number) => (rtp * 100).toFixed(2);
	const num = (n: number) => Number(n).toLocaleString('en-US');

	const paylines = Object.entries(config.paylines).map(([id, rows]) => ({ id, rows: rows as number[] }));
	const lit = (rows: number[], cell: number) => rows[cell % 3] === Math.floor(cell / 3);

	const modes = [
		{ key: 'ante', name: 'Double Chance', cost: config.betModes.ante.cost, rtp: config.betModes.ante.rtp, max: config.betModes.ante.max_win },
		{ key: 'bonus', name: 'Matinee', cost: config.betModes.bonus.cost, rtp: config.betModes.bonus.rtp, max: config.betModes.bonus.max_win },
		{ key: 'super', name: 'Premiere', cost: config.betModes.super.cost, rtp: config.betModes.super.rtp, max: config.betModes.super.max_win },
		...((config.betModes as any).reels
			? [{ key: 'reels', name: 'Silver Reels', cost: (config.betModes as any).reels.cost, rtp: (config.betModes as any).reels.rtp, max: (config.betModes as any).reels.max_win }]
			: []),
	];
</script>

<InfoPanel title={social() ? t('WIN TABLE') : t('PAYTABLE')}>
	<p class="sk-lead">
		{t('3 matching symbols on a line, left to right. Values are multiples of the')}
		{social() ? t('spin amount') : t('total bet')}{t(', shown here for the current amount.')}
	</p>

	<h2 class="sk-section">{t('High symbols')}</h2>
	<div class="sk-pay-grid">
		{#each highSymbols as sym, i (sym.name)}
			<div class="sk-pay-card sk-high" style="--i: {i}">
				<img src={iconSrc(sym.name)} alt={t(NAMES[sym.name])} />
				<span class="sk-pay-name">{t(NAMES[sym.name])}</span>
				<span class="sk-mult"><small>3×</small>{sym.pay}×</span>
				<span class="sk-cash">{cash(sym.pay)}</span>
			</div>
		{/each}
	</div>

	<h2 class="sk-section">{t('Low symbols')}</h2>
	<div class="sk-pay-grid">
		{#each lowSymbols as sym, i (sym.name)}
			<div class="sk-pay-card" style="--i: {i + 3}">
				<img src={iconSrc(sym.name)} alt={t(NAMES[sym.name])} />
				<span class="sk-pay-name">{t(NAMES[sym.name])}</span>
				<span class="sk-mult"><small>3×</small>{sym.pay}×</span>
				<span class="sk-cash">{cash(sym.pay)}</span>
			</div>
		{/each}
	</div>

	<h2 class="sk-section">{t('Special symbols')}</h2>
	{#if wild}
		<div class="sk-card sk-feature">
			<img class="sk-feature-art" src={iconSrc('W')} alt="Wild" />
			<div>
				<h2>{t("Wild: Pip's top hat")}</h2>
				<p>{t('The Wild substitutes for all symbols except Scatter and Film canister. Three Wilds on a line:')} <strong>{wild.pay}×</strong> ({cash(wild.pay)}).</p>
				<p class="sk-note">{t('Matinee free spins: every Wild that lands adds +1 to the ENCORE multiplier for the rest of the round. Premiere: each Wild carries a multiplier; several on the same line add up.')}</p>
				<ul class="sk-chips">
					<li>{t('ENCORE')} +1</li>
					{#each WILD_MULTIPLIERS as m}<li>×{m}</li>{/each}
				</ul>
			</div>
		</div>
	{/if}
	<div class="sk-card sk-feature">
		<img class="sk-feature-art" src={iconSrc('S')} alt="Scatter" />
		<div>
			<h2>{t('Scatter: the projector')}</h2>
			<p>{t('Lands anywhere and is not part of a line.')} <strong>3</strong> {t('Scatters start')} <strong>{FREE_SPINS_AWARDED}</strong> {t('free spins.')}</p>
			<p class="sk-note">{t('3 Scatters during the free spins add')} +{FREE_SPINS_RETRIGGER} {t('spins.')} {t('In the Matinee they also turn the rest of the round into the Premiere: every new Wild sticks with ×2, ×3 or ×5 until the last spin, and the ENCORE multiplier is kept and still grows.')}</p>
		</div>
	</div>

	<div class="sk-card sk-feature">
		<img class="sk-feature-art" src={iconSrc('C')} alt="Film canister" />
		<div>
			<h2>{t('Film canister')}</h2>
			<p>{t(`Carries a value from ${config.hold.minValue}× to ${config.hold.maxValue}×, MINI ${config.hold.prizes.mini}× or MAJOR ${config.hold.prizes.major}×, and is not part of a line.`)} <strong>{config.hold.trigger}</strong> {t('or more start Silver Reels, where the values pay.')}</p>
			<p class="sk-note">{t(`In Silver Reels a Double Feature doubles the values in its row, a Projectionist collects every value on the screen, and a full screen adds ${config.hold.fullHouse}×.`)}</p>
			<p class="sk-note">{t('1 to 3 canisters with 1 or 2 Scatters: the projector collects them and pays their values. One feature per spin.')}</p>
		</div>
	</div>

	<h2 class="sk-section">{t('Paylines')}</h2>
	<div class="sk-lines">
		{#each paylines as line (line.id)}
			<div class="sk-line">
				<div class="sk-line-grid">
					{#each Array(9) as _, cell}<span class:on={lit(line.rows, cell)}></span>{/each}
				</div>
				<span>{t('Line')} {line.id}</span>
			</div>
		{/each}
	</div>

	<h2 class="sk-section">{t('Features')}</h2>
	<div class="sk-modes">
		{#each modes as mode (mode.key)}
			<div class="sk-mode">
				<img src={bonusArt[mode.key]} alt="" />
				<strong>{t(mode.name)}</strong>
				<dl>
					<dt>{t('Cost')}</dt><dd>{mode.cost}×</dd>
					<dt>RTP</dt><dd>{pct(mode.rtp)}%</dd>
					<dt>{t('Max win')}</dt><dd>{num(mode.max)}×</dd>
				</dl>
			</div>
		{/each}
	</div>
	<p class="sk-note" style="text-align: center; margin-top: 1rem;">
		{t('Base game RTP:')} {pct(config.betModes.base.rtp)}% · {t('Max win:')} {num(config.betModes.base.max_win)}×
	</p>
</InfoPanel>
