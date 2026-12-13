import type { EmitterEventBoard } from '../components/Board.svelte';
import type { EmitterEventBoardFrame } from '../components/BoardFrame.svelte';
import type { EmitterEventFreeSpinIntro } from '../components/FreeSpinIntro.svelte';
import type { EmitterEventFreeSpinCounter } from '../components/FreeSpinCounter.svelte';
import type { EmitterEventFreeSpinOutro } from '../components/FreeSpinOutro.svelte';
import type { EmitterEventWin } from '../components/Win.svelte';
import type { EmitterEventSound } from '../components/Sound.svelte';
import type { EmitterEventTransition } from '../components/Transition.svelte';
import type { EmitterEventPip } from '../components/PipPuppet.svelte';
import type { EmitterEventPieGag } from '../components/PieGag.svelte';
import type { EmitterEventStickyWilds } from '../components/StickyWilds.svelte';
import type { EmitterEventHold } from '../components/HoldAndWin.svelte';
import type { EmitterEventAudience } from '../components/Audience.svelte';
import type { EmitterEventPipDizzy } from '../components/PipDizzy.svelte';
import type { EmitterEventEncore } from '../components/EncoreMeter.svelte';
import type { EmitterEventCanisterCollect } from '../components/CanisterCollect.svelte';

export type EmitterEventGame =
	| EmitterEventBoard
	| EmitterEventBoardFrame
	| EmitterEventWin
	| EmitterEventFreeSpinIntro
	| EmitterEventFreeSpinCounter
	| EmitterEventFreeSpinOutro
	| EmitterEventSound
	| EmitterEventTransition
	| EmitterEventPip
	| EmitterEventPieGag
	| EmitterEventStickyWilds
	| EmitterEventHold
	| EmitterEventAudience
	| EmitterEventPipDizzy
	| EmitterEventEncore
	| EmitterEventCanisterCollect;
