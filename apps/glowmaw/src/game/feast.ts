/**
 * ABYSS FEAST catches: [free spins, Lure start]. Mirror of game_config.py `fs_catch["feast"]` (the math draws one
 * per round; the client only stages it as a shell pick). Keep both in step.
 */
export const FEAST_CATCHES: readonly (readonly [number, number])[] = [
	[12, 50],
	[8, 100],
	[4, 250],
];
export const feastCatchText = () => FEAST_CATCHES.map(([s, l]) => `${s} spins at ×${l}`).join(', ').replace(/, ([^,]*)$/, ' or $1');
