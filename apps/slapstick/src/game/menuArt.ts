/**
 * Gemini art used by the HTML menus (bonus buy, rules, paytable, settings).
 * Static `new URL(..., import.meta.url)` literals so Vite bundles them and
 * they keep working when the game is hosted under a sub-path.
 */
export const panelArt = {
	// nine-slice Art Deco silver frame, black lacquer inside
	frame: new URL('../../assets/sprites/slapstick/menu/panel_frame.png', import.meta.url).href,
	// pass E: the bar's painted marquee ticket (silver rim, bulbs) as the BUY button
	button: new URL('../../assets/sprites/slapstick/ui/v5/ticket.png', import.meta.url).href,
};

export const bonusArt: Record<string, string> = {
	ante: new URL('../../assets/sprites/slapstick/menu/card_ante.jpg', import.meta.url).href,
	bonus: new URL('../../assets/sprites/slapstick/menu/card_matinee.jpg', import.meta.url).href,
	super: new URL('../../assets/sprites/slapstick/menu/card_premiere.jpg', import.meta.url).href,
	reels: new URL('../../assets/sprites/slapstick/menu/card_reels.jpg', import.meta.url).href,
};
