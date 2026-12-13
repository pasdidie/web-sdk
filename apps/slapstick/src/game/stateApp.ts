import { createApp } from 'pixi-svelte';

import assets from './assets';

// perf (review 6 "Performance issues"): cap the backing store at 2x DPR (a DPR 3 phone
// renders 56% fewer pixels) and drop MSAA: every edge here comes from texture alpha.
export const { stateApp } = createApp({ assets, render: { maxResolution: 2, antialias: false } });
