/** App-level UI state for the bespoke bar and HTML panels. */
const prefersReduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** play speed: 0 normal, 1 quick, 2 turbo (persisted on this device) */
export type SpeedLevel = 0 | 1 | 2;
export const SPEED_NAMES = ['NORMAL', 'QUICK', 'TURBO'] as const;
const savedSpeed = (() => {
	try {
		const v = Number(localStorage.getItem('glowmaw_speed'));
		return (v === 1 || v === 2 ? v : 0) as SpeedLevel;
	} catch {
		return 0 as SpeedLevel;
	}
})();

let msgTimer: ReturnType<typeof setTimeout> | undefined;

export const stateUiGame = $state({
	modal: null as null | 'buy' | 'auto' | 'info' | 'settings' | 'bet',
	anteOn: false,
	speed: savedSpeed as SpeedLevel,
	setSpeed(v: SpeedLevel) {
		stateUiGame.speed = v;
		try {
			localStorage.setItem('glowmaw_speed', String(v));
		} catch {}
	},
	message: '',
	reducedMotion: !!prefersReduced,
	uiVisible: true,
	sceneReady: false,
	started: false,
	spin: () => {},
	flashMessage(text: string, ms = 2200) {
		stateUiGame.message = text;
		clearTimeout(msgTimer);
		msgTimer = setTimeout(() => (stateUiGame.message = ''), ms);
	},
});
