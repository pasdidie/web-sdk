import { Howler } from 'howler';

import { type LoadedAudio } from 'pixi-svelte';
import { stateSoundDerived } from 'state-shared';

import { createPlayer, type Player } from './createPlayer.svelte';
import { createPlayMusic } from './createPlayMusic.svelte';
import { createPlayLoop } from './createPlayLoop.svelte';
import { createPlayOnce } from './createPlayOnce.svelte';
import type { FadeOptions, RateOptions, StopOptions } from './types';

/**
 * A Howl stand-in that sends the stream names (and the ids they return) to one html5
 * Howl per track and everything else to the sprite Howl. Howler ids are global, so an
 * id always identifies its owner. Only the methods the players call are routed.
 */
function routeStreams(sprite: Howl, streams: Record<string, { src: string[]; loop?: boolean }>): Howl {
	const tracks: Record<string, Howl> = {};
	const owner = new Map<number, Howl>();
	const track = (name: string) =>
		(tracks[name] ??= new Howl({ src: streams[name].src, html5: true, loop: streams[name].loop ?? true, preload: true }));
	const of = (id?: number) => (id === undefined ? sprite : (owner.get(id) ?? sprite));
	const router = {
		play: (x?: string | number) => {
			if (typeof x === 'string' && streams[x]) {
				const h = track(x);
				const id = h.play();
				owner.set(id, h);
				return id;
			}
			return typeof x === 'number' ? of(x).play(x) : sprite.play(x as string | undefined);
		},
		pause: (id?: number) => (of(id).pause(id), router),
		stop: (id?: number) => (of(id).stop(id), router),
		volume: (...a: [number?, number?]) => (a[1] === undefined ? sprite.volume(...(a as [])) : of(a[1]).volume(a[0] as number, a[1])),
		fade: (from: number, to: number, duration: number, id?: number) => (of(id).fade(from, to, duration, id), router),
		rate: (...a: [number?, number?]) => (a[1] === undefined ? sprite.rate(...(a as [])) : of(a[1]).rate(a[0] as number, a[1])),
		on: (...a: Parameters<Howl['on']>) => (sprite.on(...a), router),
		off: (...a: Parameters<Howl['off']>) => (sprite.off(...a), router),
		once: (...a: Parameters<Howl['once']>) => (sprite.once(...a), router),
		unload: () => {
			sprite.unload();
			Object.values(tracks).forEach((h) => h.unload());
		},
	};
	return router as unknown as Howl;
}

function createSound<TSoundName extends string>() {
	type PlayMusic = ReturnType<typeof createPlayMusic<TSoundName>>['play'];
	type PlayLoop = ReturnType<typeof createPlayLoop<TSoundName>>['play'];
	type PlayOnce = ReturnType<typeof createPlayOnce<TSoundName>>['play'];

	let loadedAudio: LoadedAudio<TSoundName>;
	let audioContextState = $state<AudioContext['state']>('running');
	let visibilityState = $state<DocumentVisibilityState>('visible');
	let players: {
		music: Player<TSoundName, PlayMusic>;
		loop: Player<TSoundName, PlayLoop>;
		once: Player<TSoundName, PlayOnce>;
	};

	const load = (loadedAudioValue: LoadedAudio<TSoundName>) => {
		// loadedAudio
		loadedAudio = loadedAudioValue;

		const spriteHowl = new Howl({
			src: loadedAudio.src,
			sprite: loadedAudio.sprite,
			volume: 1,
		});
		// opt-in (sounds.json "streams"): long music plays from its own streamed html5 Howl,
		// so it is never decoded into memory; every other game keeps the single sprite Howl
		const howl = loadedAudio.streams ? routeStreams(spriteHowl, loadedAudio.streams) : spriteHowl;
		// players
		players = {
			music: createPlayer<TSoundName, PlayMusic>({ loadedAudio, loop: true, howl, createPlay: createPlayMusic<TSoundName> }), // prettier-ignore
			loop: createPlayer<TSoundName, PlayLoop>({ loadedAudio, loop: true, howl, createPlay: createPlayLoop<TSoundName> }), // prettier-ignore
			once: createPlayer<TSoundName, PlayOnce>({ loadedAudio, loop: false, howl, createPlay: createPlayOnce<TSoundName> }), //  prettier-ignore
		};

		// audioContextState and visibilityState
		const onAudioContextChange = () => (audioContextState = Howler.ctx.state);
		const onVisibilityStateChange = () => (visibilityState = document.visibilityState);

		Howler.ctx.addEventListener('statechange', onAudioContextChange);
		document.addEventListener('visibilitychange', onVisibilityStateChange);

		const destroy = () => {
			Howler.ctx.removeEventListener('statechange', onAudioContextChange);
			document.removeEventListener('visibilitychange', onVisibilityStateChange);

			if (players) {
				players.music.howl.unload();
				players.loop.howl.unload();
				players.once.howl.unload();
			}
		};

		return {
			destroy,
		};
	};

	const stop = (stopOptions: StopOptions<TSoundName>) => {
		if (players) {
			players.music.stop(stopOptions);
			players.loop.stop(stopOptions);
			players.once.stop(stopOptions);
		}
	};

	const fade = async (fadeOptions: FadeOptions<TSoundName>) => {
		if (players) {
			const getPromises = () => [
				players.music.fade(fadeOptions),
				players.loop.fade(fadeOptions),
				players.once.fade(fadeOptions),
			];

			await Promise.all(getPromises());
		}
	};

	const rate = (rateOptions: RateOptions<TSoundName>) => {
		if (players) {
			players.music.rate(rateOptions);
			players.loop.rate(rateOptions);
			players.once.rate(rateOptions);
		}
	};

	const disable = () => {
		Howler.volume(0);
		Howler.mute(true);
	};

	const enable = () => {
		Howler.volume(1);
		Howler.mute(false);
	};

	const enableEffect = () => {
		$effect(() => {
			if (audioContextState === 'running' && visibilityState === 'visible') {
				enable();
			} else {
				disable();
			}
		});
	};


	const volumeMusicEffect = () => {
		if (players) {
			players.music.volume(stateSoundDerived.volumeMusic());
		}
	};

	const volumeLoopEffect = () => {
		if (players) {
			players.loop.volume(stateSoundDerived.volumeSoundEffect());
		}
	};

	const volumeOnceEffect = () => {
		if (players) {
			players.once.volume(stateSoundDerived.volumeSoundEffect());
		}
	};

	const volumeEffect = () => {
		$effect(() => {
			volumeMusicEffect();
		});

		$effect(() => {
			volumeLoopEffect();
		});

		$effect(() => {
			volumeOnceEffect();
		});
	};

	return {
		load,
		stop,
		fade,
		rate,
		volumeEffect,
		enableEffect,
		get players() {
			return players;
		},
	};
}

export { createSound };
