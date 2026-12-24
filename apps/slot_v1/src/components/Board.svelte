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
	import { waitForResolve } from 'utils-shared/wait';
	import { BoardContext } from 'components-shared';

	import { getContext } from '../game/context';
	import BoardContainer from './BoardContainer.svelte';
	import BoardMask from './BoardMask.svelte';
	import BoardBase from './BoardBase.svelte';
	import FxLayer from './FxLayer.svelte';
	import LineWinAmount from './LineWinAmount.svelte';
	import { fx } from '../game/fx';
	import { getSymbolX } from '../game/utils';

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
			const reels = context.stateGame.board;
			const points = symbolPositions.map((position) => ({
				x: getSymbolX(position.reel),
				y: reels[position.reel].reelState.symbols[position.row].symbolY(),
			}));
			const names = symbolPositions.map(
				(position) => reels[position.reel].reelState.symbols[position.row].rawSymbol.name,
			);
			const isScatterWin = names.includes('S');
			const special = isScatterWin || names.includes('W');
			fx.emit({ kind: 'symbolWin', points, special, names });
			if (!isScatterWin) {
				const linePoints = [...points].sort((a, b) => a.x - b.x);
				fx.emit({ kind: 'winLine', points: linePoints, durationMs: 1100 });
			} else {
				fx.emit({ kind: 'shake', intensity: 6, durationMs: 320 });
			}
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

	context.stateGameDerived.enhancedBoard.readyToSpinEffect();
</script>

{#if show}
	<BoardContext animate={false}>
		<BoardContainer>
			<BoardMask />
			<BoardBase />
		</BoardContainer>
	</BoardContext>

	<BoardContext animate={true}>
		<BoardContainer>
			<BoardBase />
			<FxLayer />
			<LineWinAmount />
		</BoardContainer>
	</BoardContext>
{/if}
