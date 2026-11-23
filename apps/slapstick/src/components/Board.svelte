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
	import WinLine from './WinLine.svelte';
	import StickyWilds from './StickyWilds.svelte';
	import HoldAndWin from './HoldAndWin.svelte';
	import WinLineOverlay from './WinLineOverlay.svelte';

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
			<WinLine />
			<BoardBase />
			<StickyWilds />
			<WinLineOverlay />
			<HoldAndWin />
		</BoardContainer>
	</BoardContext>
{/if}
