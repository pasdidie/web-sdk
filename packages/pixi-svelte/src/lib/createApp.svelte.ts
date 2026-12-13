import * as PIXI from 'pixi.js';

import type { LoadedAssets, Assets, RenderOptions } from './types';

export function createApp({ assets, render }: { assets: Assets; render?: RenderOptions }) {
	let lazyResolve: () => void = () => {};
	let lazyPromise = new Promise<void>((r) => (lazyResolve = r));

	const reset = () => {
		stateApp.loaded = false;
		stateApp.loadingProgress = 0;
		stateApp.loadedAssets = {};
		stateApp.pixiApplication = undefined as PIXI.Application | undefined;
		stateApp.lazyLoaded = false;
		lazyPromise = new Promise<void>((r) => (lazyResolve = r));
	};
	/** resolves once every `lazy` asset is in loadedAssets (immediately when there are none) */
	const whenLazyLoaded = () => (stateApp.lazyLoaded ? Promise.resolve() : lazyPromise);
	const markLazyLoaded = () => {
		stateApp.lazyLoaded = true;
		lazyResolve();
	};

	const stateApp = $state({
		reset,
		whenLazyLoaded,
		markLazyLoaded,
		assets,
		render: render ?? ({} as RenderOptions),
		lazyLoaded: false,
		loaded: false,
		loadingProgress: 0,
		loadedAssets: {} as LoadedAssets,
		pixiApplication: undefined as PIXI.Application | undefined,
	});

	return {
		stateApp,
	};
}

export type App = ReturnType<typeof createApp>;
