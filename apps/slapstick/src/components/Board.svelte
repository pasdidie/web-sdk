<script lang="ts" module>
	import type { RawSymbol, Position } from '../game/types';

	export type EmitterEventBoard =
		| { type: 'boardSettle'; board: RawSymbol[][] }
		| { type: 'boardShow' }
		| { type: 'boardHide' }
		| {
				type: 'boardWithAnimateSymbols';
				symbolPositions: Position[];
		  };
</script>

<script lang="ts">
	import { Tween } from 'svelte/motion';
	import { waitForResolve } from 'utils-shared/wait';
	import { BoardContext } from 'components-shared';

	import { getContext } from '../game/context';
	import BoardContainer from './BoardContainer.svelte';
	import BoardMask from './BoardMask.svelte';
	import BoardBase from './BoardBase.svelte';
	import WinLine from './WinLine.svelte';
	import StickyWilds from './StickyWilds.svelte';
	import HoldAndWin from './HoldAndWin.svelte';
	import WinLineOverlay from './WinLineOverlay.svelte';
	import { Container } from 'pixi-svelte';
	import { curtainState } from './TransitionCurtain.svelte';

	const context = getContext();

	// dev only: window.__symwin('H2') fills the screen with a symbol and plays its win
	if (import.meta.env.DEV)
		(window as any).__symwin = (name: string) => {
			context.stateGame.board.forEach((reel) =>
				reel.reelState.symbols.forEach((sym, row) => {
					if (row < 1 || row > 3) return;
					sym.rawSymbol = name === 'W' ? { name: 'W', wild: true } : { name } as any;
					sym.symbolState = 'win';
				}),
			);
		};

	// dev only: window.__cap(name, ms, every) grabs canvas frames right after
	// render (ticker priority -50) and POSTs them to a local receiver (:8831)
	if (import.meta.env.DEV)
		(window as any).__cap = (name: string, ms = 3000, every = 120, scale = 0.5) =>
			new Promise<number>((done) => {
				const app = context.stateApp.pixiApplication;
				if (!app) return done(0);
				const start = performance.now();
				let last = -1e9;
				let n = 0;
				const off = document.createElement('canvas');
				const grab = () => {
					const t = performance.now() - start;
					if (t > ms) {
						app.ticker.remove(grab);
						return done(n);
					}
					if (t - last < every) return;
					last = t;
					const src = app.canvas as HTMLCanvasElement;
					off.width = Math.round(src.width * scale);
					off.height = Math.round(src.height * scale);
					off.getContext('2d')!.drawImage(src, 0, 0, off.width, off.height);
					const idx = n++;
					off.toBlob(
						(b) =>
							b &&
							fetch(`http://127.0.0.1:${(window as any).__capPort ?? 8831}/f?name=${name}_${String(idx).padStart(3, '0')}_${Math.round(t)}.jpg`, {
								method: 'POST',
								mode: 'no-cors',
								body: b,
							}),
						'image/jpeg',
						0.8,
					);
				};
				app.ticker.add(grab, undefined, -50);
			});

	let show = $state(true);

	context.eventEmitter.subscribeOnMount({
		stopButtonClick: () => context.stateGameDerived.enhancedBoard.stop(),
		boardSettle: ({ board }) => context.stateGameDerived.enhancedBoard.settle(board),
		boardShow: () => (show = true),
		boardHide: () => (show = false),
		boardWithAnimateSymbols: async ({ symbolPositions }) => {
			const getPromises = () =>
				symbolPositions.map(async (position) => {
					const reelSymbol = context.stateGame.board[position.reel].reelState.symbols[position.row];
					reelSymbol.symbolState = 'win';
					await waitForResolve((resolve) => (reelSymbol.oncomplete = resolve));
					reelSymbol.symbolState = 'postWinStatic';
				});

			await Promise.all(getPromises());
		},
	});

	// round 7 (T3a: a stray symbol row showed at floor level as the cloth parted): the
	// board stays hidden until the curtain is 60 % open, then comes in over 200 ms
	const boardIn = new Tween(1, { duration: 200 });
	$effect(() => {
		// round 10 (R3: a black board ~0.6 s at the Silver Reels entry): the Silver
		// Reels plate shows as soon as the cloth starts to part (the reels lie under it)
		// (every feature: the base / free spins board too, it showed black for ~0.5 s)
		if (curtainState.opening) boardIn.set(1, { duration: context.stateGame.holdActive ? 0 : 160 });
		else if (curtainState.covered) boardIn.set(0, { duration: 0 });
		else if (curtainState.closing) boardIn.set(0, { duration: 120 });
		else boardIn.target = 1;
	});
	$effect(() => {
		curtainState.boardA = boardIn.current;
	});

	context.stateGameDerived.enhancedBoard.readyToSpinEffect();
</script>

{#if show}
	<!-- round 1: hidden while the curtain is fully closed (ribbons peeked under its hem) -->
	<Container visible={!curtainState.covered || curtainState.opening} alpha={boardIn.current}>
	<BoardContext animate={false}>
		<BoardContainer>
			<BoardMask />
			<BoardBase />
		</BoardContainer>
	</BoardContext>

	<BoardContext animate={true}>
		<BoardContainer>
			<WinLine />
			<BoardBase />
			<StickyWilds />
			<WinLineOverlay layer="lines" />
			<HoldAndWin />
		</BoardContainer>
	</BoardContext>
	</Container>
{/if}
