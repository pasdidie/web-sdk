<script lang="ts">
	/**
	 * Owns the imperative Pixi scene (scene/Scene.ts): creates it once the
	 * assets are loaded, ticks it, keeps it sized to the window, feeds the
	 * bespoke UI bar with live state and routes its buttons to the shared bet state.
	 */
	import * as PIXI from 'pixi.js';
	import { assets as assetBase } from '$app/paths';
	import { onDestroy } from 'svelte';
	import { stateBet, stateBetDerived, stateConfig, stateSound, stateUrlDerived, stateUi } from 'state-shared';

	import { getContext } from '../game/context';
	import { sceneRef } from '../game/sceneRef';
	import { formatCurrency, bookToCurrency, formatBook } from '../game/format';
	import { t, isSocial as socialText } from '../game/text';
	import { stateUiGame } from '../game/stateUiGame.svelte';
	import config from '../game/config';
	import { Scene } from '../scene/Scene';
	import { UiBar } from '../scene/UiBar';
	import { anim } from '../scene/anim';
	import { loadDeferredArt } from '../scene/textures';
	import { deferredArt, domPrefetch } from '../game/assets';

	type Props = { started: boolean };
	const props: Props = $props();
	const context = getContext();

	let scene: Scene | null = null;
	let bar: UiBar | null = null;
	let attached: PIXI.Ticker | null = null;

	const sfx = (name: string, o?: { volume?: number; rate?: number }) => context.eventEmitter.broadcast({ type: 'soundOnce', name, rate: o?.rate });
	const reduced = () => stateUiGame.reducedMotion;

	const idle = () => context.stateXstateDerived.isIdle();
	const press = () => context.eventEmitter.broadcast({ type: 'soundPressGeneral' });

	const isReplay = () => stateUi.config.mode === 'replay';
	let replayBet: any = null;
	const spinAction = () => {
		context.eventEmitter.broadcast({ type: 'soundPressBet' });
		if (stateUiGame.modal) return;
		if (isReplay()) {
			// watch the same event again (Engine [173]); never a wallet call
			if (idle() && replayBet) {
				stateBet.betToResume = structuredClone(replayBet);
				context.eventEmitter.broadcast({ type: 'resumeBet' });
			}
			return;
		}
		if (idle()) {
			if (!stateBetDerived.isBetCostAvailable()) {
				stateUiGame.flashMessage(t.insufficient());
				return;
			}
			if (stateBetDerived.activeBetMode()?.type === 'buy') stateBet.activeBetModeKey = stateUiGame.anteOn ? 'ante' : 'base';
			context.eventEmitter.broadcast({ type: 'bet' });
		} else {
			if (stateBetDerived.hasAutoBetCounter()) stateBet.autoSpinsCounter = 0;
			context.eventEmitter.broadcast({ type: 'stopButtonClick' });
			scene?.stop();
		}
	};
	stateUiGame.spin = spinAction;

	const stepBet = (dir: 1 | -1) => {
		press();
		const opts = [...stateConfig.betAmountOptions].sort((a, b) => a - b);
		const cur = stateBet.betAmount;
		const next = dir > 0 ? opts.find((o) => o > cur + 1e-9) : [...opts].reverse().find((o) => o < cur - 1e-9);
		if (next !== undefined) stateBetDerived.setBetAmount(next);
	};

	const toggleAnte = () => {
		press();
		stateUiGame.anteOn = !stateUiGame.anteOn;
		stateBet.activeBetModeKey = stateUiGame.anteOn ? 'ante' : 'base';
	};

	const actions = {
		spin: spinAction,
		betUp: () => stepBet(1),
		betDown: () => stepBet(-1),
		betMenu: () => idle() && (press(), (stateUiGame.modal = 'bet')),
		turbo: () => (press(), stateBetDerived.updateIsTurbo(!stateBet.isTurbo, { persistent: true })),
		auto: () => {
			press();
			if (stateBetDerived.hasAutoBetCounter()) stateBet.autoSpinsCounter = 0;
			else stateUiGame.modal = 'auto';
		},
		sound: () => {
			press();
			stateSound.volumeValueMaster = stateSound.volumeValueMaster === 0 ? 75 : 0;
		},
		menu: () => (press(), (stateUiGame.modal = 'settings')),
		info: () => (press(), (stateUiGame.modal = 'info')),
		buy: () => (press(), (stateUiGame.modal = 'buy')),
		ante: toggleAnte,
	};

	$effect(() => {
		if (isReplay() && stateBet.betToResume && !replayBet) replayBet = structuredClone($state.snapshot(stateBet.betToResume));
	});

	const replayCost = () => {
		const mode = stateBet.activeBetModeKey.toLowerCase() as keyof typeof config.betModes;
		return (config.betModes[mode]?.cost ?? 1) as number;
	};

	const uiState = () => {
		const opts = stateConfig.betAmountOptions;
		const min = Math.min(...opts);
		const max = Math.max(...opts);
		const isIdle = idle();
		const auto = stateBet.autoSpinsCounter;
		const cost = stateBetDerived.betCost();
		return {
			layout: scene!.layoutType,
			balance: formatCurrency(stateBet.balanceAmount),
			bet: isReplay() ? formatCurrency(stateBet.betAmount * replayCost()) : formatCurrency(stateUiGame.anteOn ? cost : stateBet.betAmount),
			betLabel: isReplay() ? (replayCost() > 1 ? `${socialText() ? 'TOTAL PLAY' : 'REAL COST'} · ${replayCost()}×` : t.bet()) : t.bet(),
			win: formatBook(stateBet.winBookEventAmount),
			idle: isIdle,
			canBet: stateBetDerived.isBetCostAvailable(),
			spinMode: (isIdle ? 'spin' : 'stop') as 'spin' | 'stop',
			autoCount: auto,
			turbo: stateBet.isTurbo,
			sound: stateSound.volumeValueMaster > 0,
			anteOn: stateUiGame.anteOn,
			anteCost: stateUiGame.anteOn ? 'ON · 1.25×' : 'OFF',
			anteLabel: t.anteTitle(),
			buyLabel: t.buy(),
			showFeatures: !scene!.inFreeSpins && stateUiGame.uiVisible,
			featureDisabled: false,
			hideAutoplay: stateConfig.jurisdiction.disabledAutoplay,
			hideTurbo: stateConfig.jurisdiction.disabledTurbo,
			hideBuy: stateConfig.jurisdiction.disabledBuyFeature,
			minBet: stateBet.betAmount <= min + 1e-9,
			maxBet: stateBet.betAmount >= max - 1e-9,
			// replay: the tab steps aside while the SPIN WIN plaque (which sits on it) is up; the bar keeps
			// showing REAL COST meanwhile
			message: isReplay()
				? scene!.banner.visible
					? ''
					: `REPLAY · ${t.bet()} ${formatCurrency(stateBet.betAmount)}${replayCost() > 1 ? ` · ${socialText() ? 'TOTAL PLAY' : 'REAL COST'} ${formatCurrency(stateBet.betAmount * replayCost())}` : ''}`
				: stateUiGame.message,
			replay: isReplay(),
			freeSpins: scene!.inFreeSpins,
			fsLeft: scene!.fsLeft,
			dim: !!stateUiGame.modal || !stateUiGame.uiVisible,
		};
	};

	const tick = (ticker: PIXI.Ticker) => {
		if (!scene) return;
		const app = context.stateApp.pixiApplication!;
		scene.resize(app.screen.width, app.screen.height);
		anim.speed = stateBet.isTurbo ? 1.6 : 1;
		anim.reducedMotion = reduced();
		scene.update(ticker.deltaMS);
		// the bar shows FREE SPINS LEFT itself except in replay (side plaque only then)
		scene.barShowsFsLeft = !!bar && !isReplay();
		if (bar) {
			bar.root.visible = props.started;
			bar.update(uiState(), Math.min(ticker.deltaMS, 50));
			// the win transfer flies to wherever the bar put its WIN value
			scene.place.winReadout = bar.winAnchor();
		}
	};

	$effect(() => {
		const app = context.stateApp.pixiApplication;
		if (!app || scene || !context.stateApp.loaded) return;
		scene = new Scene({
			sfx: (name, o) => sfx(name, o),
			music: (name) => context.eventEmitter.broadcast({ type: 'soundMusic', name }),
			formatAmount: formatBook,
			formatCurrency,
			bookToCurrency,
			turbo: () => stateBet.isTurbo,
			reducedMotion: reduced,
			autoplay: () => stateBetDerived.hasAutoBetCounter(),
			maxWin: config.betModes.base.max_win,
			wincapX: config.betModes.base.max_win,
			betWord: t.bet(),
		});
		// phones report devicePixelRatio 3: rendering every additive layer at 3x is the classic cause of
		// mobile stutter. 2x is visually identical at slot-UI sizes and ~44 % fewer pixels.
		if (app.renderer.resolution > 2) app.renderer.resize(app.screen.width, app.screen.height, 2);
		scene.setAssets(context.stateApp.loadedAssets as Record<string, unknown>);
		// first load: always the 1080p loop (bg_far still until its first frame); the 4K one is an
		// after-interactive upgrade (see the effect below), never part of the blocking load
		scene.bg.startVideo(`${assetBase}/assets/glowmaw/bg_loop.mp4`);
		bar = new UiBar(actions);
		bar.refreshArt();
		scene.uiLayer.addChild(bar.root);
		app.stage.addChild(scene.root);
		app.ticker.add(tick);
		attached = app.ticker;
		sceneRef.resolve(scene);
		if (import.meta.env.DEV) Object.assign(window as any, { __scene: scene, __app: app, __anim: anim });
		stateUiGame.sceneReady = true;
		startDeferredArt();
	});

	// Background art (game/assets.ts deferredArt): win sheets, big-win plaque, Lure art, fallbacks.
	// Starts as soon as the scene is up (splash "TAP TO DIVE IN" already usable); each piece is
	// picked up on its next use via hasArt()/symbolAnim(); the two plaques/meters are refreshed here.
	let deferredDone = $state(false);
	const startDeferredArt = () => {
		const s = scene!;
		loadDeferredArt(deferredArt, (key) => {
			if (key === 'ui_bigwin') s.bigWin.refreshArt();
			else if (key === 'ui_lure') s.lure.refreshArt();
		}).finally(() => {
			deferredDone = true;
			for (const url of domPrefetch) new Image().src = url;
		});
	};

	// 4K loop only for large / high-density screens, only once the player is in (tapped through the
	// splash) and the deferred art is in, and not on data-saver / slow links. Crossfades in place.
	let upgraded = false;
	$effect(() => {
		if (upgraded || !scene || !props.started || !deferredDone) return;
		upgraded = true;
		const px = Math.max(window.screen.width, window.screen.height) * (window.devicePixelRatio || 1);
		const net = (navigator as any).connection;
		const slow = net?.saveData || /(^|-)2g|3g/.test(net?.effectiveType ?? '');
		if (px < 2200 || slow) return;
		const s = scene;
		setTimeout(() => s.bg.upgradeVideo(`${assetBase}/assets/glowmaw/bg_loop_4k.mp4`), 1500);
	});

	context.eventEmitter.subscribeOnMount({
		uiHide: () => (stateUiGame.uiVisible = false),
		uiShow: () => (stateUiGame.uiVisible = true),
	});

	onDestroy(() => {
		attached?.remove(tick);
		scene?.root.destroy({ children: true });
	});
</script>
