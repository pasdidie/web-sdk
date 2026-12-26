<script lang="ts">
	/**
	 * Framed "intertitle" panel for the info screens (rules, paytable): the
	 * Gemini Art Deco silver frame (panel_frame.png, nine-slice border-image),
	 * a title bar in Limelight, and a paged body.
	 * round 11 (C7, user: no scrolling dialogs): the body never scrolls. The
	 * content flows into CSS columns exactly as wide and tall as the body, one
	 * column per page, and a pager under it (arrows, page tabs, keyboard
	 * arrows / PageUp / PageDown / Home / End, swipe) slides from page to page.
	 * The page count follows the real layout, so every size gets pages that fit
	 * (920x520, 390x844, 1920x1080...). A child can force a new page with the
	 * class sk-page-break.
	 * Styles: menus.css (.sk-panel*, .sk-pager*).
	 */
	import type { Snippet } from 'svelte';
	import { stateI18nDerived } from 'state-shared';
	import { panelArt } from '../game/menuArt';

	// wide: on a wide body (>= 680 px) a page holds two text columns (rules: shorter
	// lines, fewer pages); the paytable keeps one full-width column per page
	type Props = { title: string; children: Snippet; wide?: boolean };
	const props: Props = $props();
	const t = stateI18nDerived.translate;

	let viewport: HTMLDivElement | undefined = $state();
	let flow: HTMLDivElement | undefined = $state();
	let endMark: HTMLSpanElement | undefined = $state();
	let page = $state(0);
	let pages = $state(1);
	let stride = $state(0);
	let cols = $state(1);

	const GAP = 48; // column gap, px (matches .sk-pages column-gap)

	const measure = () => {
		if (!viewport || !flow || !endMark) return;
		const w = flow.clientWidth;
		if (!w) return;
		const c = props.wide && w >= 680 ? 2 : 1;
		if (c !== cols) {
			cols = c;
			flow.style.columnCount = String(c); // applied now so the read below sees it
		}
		stride = w + GAP;
		// the end mark sits in the last column: its offset from the flow's left edge
		// gives the column index (both share the same transform), cols columns a page
		const colStride = (w - (c - 1) * GAP) / c + GAP;
		const x = endMark.getBoundingClientRect().left - flow.getBoundingClientRect().left;
		pages = Math.max(1, Math.floor(Math.round(x / colStride) / c) + 1);
		if (page > pages - 1) page = pages - 1;
	};
	$effect(() => {
		if (!viewport || !flow) return;
		measure();
		const ro = new ResizeObserver(measure);
		ro.observe(viewport);
		ro.observe(flow);
		// fonts and images can land after the first layout
		// (content growing into a new column does not resize the flow box, so images
		// landing late are caught by their load event and a slow re-check)
		const f = flow;
		f.addEventListener('load', measure, true);
		const iv = setInterval(measure, 700);
		document.fonts?.ready.then(measure);
		return () => (ro.disconnect(), f.removeEventListener('load', measure, true), clearInterval(iv));
	});

	const go = (p: number) => {
		page = Math.max(0, Math.min(pages - 1, p));
	};
	const onkey = (e: KeyboardEvent) => {
		const k = e.key;
		if (k === 'ArrowRight' || k === 'PageDown' || k === 'ArrowDown') go(page + 1);
		else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp') go(page - 1);
		else if (k === 'Home') go(0);
		else if (k === 'End') go(pages - 1);
		else return;
		e.preventDefault();
	};
	// a horizontal swipe on the body turns the page (touch and pen)
	let sx = 0;
	let sy = 0;
	let tracking = false;
	const down = (e: PointerEvent) => {
		if (e.pointerType === 'mouse') return;
		tracking = true;
		sx = e.clientX;
		sy = e.clientY;
	};
	const up = (e: PointerEvent) => {
		if (!tracking) return;
		tracking = false;
		const dx = e.clientX - sx;
		const dy = e.clientY - sy;
		if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) go(page + (dx < 0 ? 1 : -1));
	};
	// keep the keyboard on the pager while the panel is open
	let root: HTMLDivElement | undefined = $state();
	// (the shared Popup renders its children twice, once off screen: only the
	// copy in the popup's top layer takes the focus)
	$effect(() => {
		if (root?.closest('.top-layer')) root.focus({ preventScroll: true });
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	class="sk-panel"
	class:sk-cols-2={cols === 2}
	role="dialog"
	aria-label={props.title}
	tabindex="0"
	bind:this={root}
	onkeydown={onkey}
	style="--sk-frame: url({panelArt.frame}); --sk-cartouche: url({panelArt.cartouche}); --sk-round: url({panelArt.btnRound}); --sk-round-p: url({panelArt.btnRoundPressed})"
>
	<header class="sk-panel-head">
		<span class="sk-rule" aria-hidden="true"></span>
		<h1>{props.title}</h1>
		<span class="sk-rule sk-rule-r" aria-hidden="true"></span>
	</header>
	<div class="sk-panel-body" bind:this={viewport} onpointerdown={down} onpointerup={up} onpointercancel={() => (tracking = false)}>
		<div class="sk-pages" bind:this={flow} style="--sk-gap: {GAP}px; column-count: {cols}; transform: translate3d({-page * stride}px, 0, 0)">
			{@render props.children()}
			<span class="sk-flow-end" bind:this={endMark} aria-hidden="true"></span>
		</div>
	</div>
	<nav class="sk-pager" class:sk-pager-single={pages < 2}
		class:sk-pager-many={pages > 7} aria-label={t('Pages')}>
		<span class="sk-rule" aria-hidden="true"></span>
		<button type="button" class="sk-pager-btn sk-pager-prev" aria-label={t('Previous page')} disabled={page === 0} onclick={() => go(page - 1)}>‹</button>
		<div class="sk-pager-tabs">
			{#each Array(pages) as _, i}
				<button
					type="button"
					class="sk-pager-tab"
					class:on={i === page}
					aria-label="{t('Page')} {i + 1}"
					aria-current={i === page ? 'page' : undefined}
					onclick={() => go(i)}
				></button>
			{/each}
		</div>
		<span class="sk-pager-label">{page + 1} / {pages}</span>
		<button type="button" class="sk-pager-btn sk-pager-next" aria-label={t('Next page')} disabled={page >= pages - 1} onclick={() => go(page + 1)}>›</button>
		<span class="sk-rule sk-rule-r" aria-hidden="true"></span>
	</nav>
</div>
