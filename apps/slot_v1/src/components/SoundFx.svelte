<script lang="ts">
	/**
	 * Forge cues driven by the visual fx bus and the bet state (never awaited by
	 * the book flow, like the fx themselves):
	 *   symbol win  the winning symbol's own sound (hammer clang, war horn, shield boom,
	 *               anvil ring, tongs, crystal, coin, horseshoe, bellows, azure flare)
	 *   line run    a short pour of molten metal, alternating takes
	 *   big win     furnace ignition, then a giant strike on each tier up
	 *   mascot      Torvik laughs or roars when he cheers
	 *   bet − / +   a bronze ratchet tick down / up
	 */
	import { onMount } from 'svelte';
	import { stateBet } from 'state-shared';

	import { fx } from '../game/fx';
	import { sound, type SoundEffectName } from '../game/sound';

	const RANK = ['S', 'W', 'H1', 'H2', 'H3', 'H4', 'L1', 'L2', 'L3', 'L4', 'L5'];
	const play = (name: SoundEffectName) => sound.players.once.play({ name });
	let lineTake = 0;
	let lastTier = -1;

	onMount(() =>
		fx.subscribe((e) => {
			switch (e.kind) {
				case 'symbolWin': {
					const top = RANK.find((r) => e.names?.includes(r));
					if (top) play(`sym_${top}` as SoundEffectName);
					break;
				}
				case 'winLine':
					play(lineTake++ % 2 ? 'win_line_2' : 'win_line_1');
					break;
				case 'bigWinStart':
					if (lastTier < 0) play('bigwin_start');
					else if (e.tier > lastTier) play(Math.random() < 0.5 ? 'bigwin_tier_up_1' : 'bigwin_tier_up_2');
					lastTier = e.tier;
					break;
				case 'bigWinStop':
					lastTier = -1;
					break;
				case 'mascotCheer':
					play(e.durationMs > 1500 ? 'torvik_cheer' : Math.random() < 0.5 ? 'torvik_laugh_1' : 'torvik_laugh_2');
					break;
				default:
					break;
			}
		}),
	);

	let lastBet = stateBet.betAmount;
	$effect(() => {
		const b = stateBet.betAmount;
		if (b !== lastBet) play(b > lastBet ? 'ui_bet_up' : 'ui_bet_down');
		lastBet = b;
	});
</script>
