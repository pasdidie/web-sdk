/**
 * Gemini art used by the HTML menus (bonus buy, rules, paytable, settings).
 * Static `new URL(..., import.meta.url)` literals so Vite bundles them and
 * they keep working when the game is hosted under a sub-path.
 */
export const panelArt = {
	// nine-slice Art Deco silver frame, black lacquer inside
	frame: new URL('../../assets/sprites/slapstick/menu/panel_frame.webp', import.meta.url).href,
	// pass E: the bar's painted marquee ticket (silver rim, bulbs) as the BUY button
	button: new URL('../../assets/sprites/slapstick/ui/v5/ticket.webp', import.meta.url).href,
	// round 2 art (art director: a stock iOS toggle): the painted projector
	// switch, lever left = off, lever right with the lamp lit = on (aligned pair)
	switchOff: new URL('../../assets/sprites/slapstick/ui/r2/switch_off.webp', import.meta.url).href,
	switchOn: new URL('../../assets/sprites/slapstick/ui/r2/switch_on.webp', import.meta.url).href,
	// round 3 art (art director: CSS outline CANCEL, stock CSS circles): the
	// painted button kit in the console's silver, blank, labels in code
	btnPrimary: new URL('../../assets/sprites/slapstick/ui/r3/btn_primary.webp', import.meta.url).href,
	btnSecondary: new URL('../../assets/sprites/slapstick/ui/r3/btn_secondary.webp', import.meta.url).href,
	btnRound: new URL('../../assets/sprites/slapstick/ui/r3/btn_round.webp', import.meta.url).href,
	btnRoundPressed: new URL('../../assets/sprites/slapstick/ui/r3/btn_round_pressed.webp', import.meta.url).href,
	// round 4 art (art lead: typed boxes, CSS slider): film-strip slider track,
	// lever knob, ticket-stub chip; desaturated to the game's neutral greys
	track: new URL('../../assets/sprites/slapstick/menu/menu_filmstrip_track.webp', import.meta.url).href,
	knob: new URL('../../assets/sprites/slapstick/menu/menu_lever_knob.webp', import.meta.url).href,
	chip: new URL('../../assets/sprites/slapstick/menu/menu_ticket_chip.webp', import.meta.url).href,
	cartouche: new URL('../../assets/sprites/slapstick/ui/r3/cartouche_paytable.webp', import.meta.url).href,
};

// pass H2 (judge round 4: the cards showed a cartoon Pip in a black tuxedo,
// not the game's Pip): _v2 = the real Pip painting stood in his place
// (tools/assets/build_bonus_cards_pip.py); _v3 = Gemini edit of each card with Pip redrawn
// in the card's own pencil style (tools/assets/build_bonus_cards_v3.py)
export const bonusArt: Record<string, string> = {
	ante: new URL('../../assets/sprites/slapstick/menu/card_ante_v3.webp', import.meta.url).href,
	bonus: new URL('../../assets/sprites/slapstick/menu/card_matinee_v3.webp', import.meta.url).href,
	super: new URL('../../assets/sprites/slapstick/menu/card_premiere_v3.webp', import.meta.url).href,
	reels: new URL('../../assets/sprites/slapstick/menu/card_reels.webp', import.meta.url).href,
};

// round 6 (M1/N7): the HTML panels must paint fully populated on their first
// frame. Fetch and decode every image they use once the game is up, and keep
// the decoded elements alive so the browser does not evict them.
const kept: HTMLImageElement[] = [];
export const preloadMenuArt = (extra: string[] = []) => {
	if (kept.length) return;
	const urls = new Set([...Object.values(panelArt), ...Object.values(bonusArt), ...extra].filter(Boolean));
	for (const src of urls) {
		const img = new Image();
		img.decoding = 'sync';
		img.src = src;
		img.decode?.().catch(() => {});
		kept.push(img);
	}
};
