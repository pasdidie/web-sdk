export default {
	loader: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/loader/loader.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/loader/loader.json', import.meta.url).href,
			scale: 2,
		},
		preload: true,
	},
	pressToContinueText: {
		type: 'sprites',
		src: new URL('../../assets/sprites/pressToContinueText/MM_pressanywhere.json', import.meta.url).href,
		preload: true,
	},
	H1: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/h1.json', import.meta.url).href,
			scale: 2,
		},
	},
	H2: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/h2.json', import.meta.url).href,
			scale: 2,
		},
	},
	H3: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/h3.json', import.meta.url).href,
			scale: 2,
		},
	},
	H4: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/h4.json', import.meta.url).href,
			scale: 2,
		},
	},
	H5: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/h5.json', import.meta.url).href,
			scale: 2,
		},
	},
	L1: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/l1.json', import.meta.url).href,
			scale: 2,
		},
	},
	L2: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/l2.json', import.meta.url).href,
			scale: 2,
		},
	},
	L3: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/l3.json', import.meta.url).href,
			scale: 2,
		},
	},
	L4: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols/symbols.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols/l4.json', import.meta.url).href,
			scale: 2,
		},
	},
	M: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols2/symbols2.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols2/M.json', import.meta.url).href,
			scale: 2,
		},
	},
	S: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols2/symbols2.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols2/S.json', import.meta.url).href,
			scale: 2,
		},
	},
	explosion: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols3/symbols3.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols3/explosion.json', import.meta.url).href,
			scale: 2,
		},
	},
	W: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/symbols3/symbols3.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/symbols3/W.json', import.meta.url).href,
			scale: 2,
		},
	},
	reelsFrame: {
		type: 'sprites',
		src: new URL('../../assets/sprites/reelsFrame/reels_frame.json', import.meta.url).href,
	},
	payFrame: {
		type: 'sprite',
		src: new URL('../../assets/sprites/payFrame/payFrame.png', import.meta.url).href,
	},
	anticipation: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/anticipation/anticipation.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/anticipation/anticipation.json', import.meta.url).href,
			scale: 2,
		},
	},
	goldFont: {
		type: 'font',
		src: new URL('../../assets/fonts/goldFont/mm_gold.xml', import.meta.url).href,
	},
	goldBlur: {
		type: 'font',
		src: new URL('../../assets/fonts/goldBlur/miningfont_gold_blur.xml', import.meta.url).href,
	},
	silverFont: {
		type: 'font',
		src: new URL('../../assets/fonts/silverFont/mm_silver.xml', import.meta.url).href,
	},
	purpleFont: {
		type: 'font',
		src: new URL('../../assets/fonts/purpleFont/mm_purple.xml', import.meta.url).href,
	},
	bigwin: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/bigwin/big_wins.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/bigwin/mm_bigwin.json', import.meta.url).href,
			scale: 2,
		},
	},
	globalMultiplier: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/globalMultiplier/multiframe.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/globalMultiplier/multiframe.json', import.meta.url).href,
			scale: 2,
		},
	},
	fsIntro: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/fsIntro/fs_screen.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/fsIntro/fs_screen.json', import.meta.url).href,
			scale: 2,
		},
	},
	fsIntroNumber: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/fsIntro/fs_screen.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/fsIntro/fs_screen_number.json', import.meta.url).href,
			scale: 2,
		},
	},
	fsOutroNumber: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/fsIntro/fs_screen.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/fsIntro/fs_total_number.json', import.meta.url).href,
			scale: 2,
		},
	},
	foregroundAnimation: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/foregroundAnimation/mm_bg.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/foregroundAnimation/mm_bg.json', import.meta.url).href,
			scale: 2,
		},
		preload: true,
	},
	foregroundFeatureAnimation: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/foregroundFeatureAnimation/mm_bg_feature.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/foregroundFeatureAnimation/mm_bg_feature.json', import.meta.url).href,
			scale: 2,
		},
		preload: true,
	},
	tumble_multiplier: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/tumbleWin/tumble_win.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/tumbleWin/tumble_multiplier.json', import.meta.url).href,
			scale: 2,
		},
	},
	tumble_win: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/tumbleWin/tumble_win.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/tumbleWin/tumble_win.json', import.meta.url).href,
			scale: 2,
		},
	},
	reelhouse: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/reelhouse/reelhouse_glow.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/reelhouse/reelhouse_glow.json', import.meta.url).href,
			scale: 2,
		},
	},
	progressBar: {
		type: 'sprites',
		src: new URL('../../assets/sprites/progressBar/progressBar.json', import.meta.url).href,
		preload: true,
	},
	freeSpins: {
		type: 'sprites',
		src: new URL('../../assets/sprites/freeSpins/freeSpins.json', import.meta.url).href,
	},
	winSmall: {
		type: 'sprites',
		src: new URL('../../assets/sprites/winSmall/MM_Localisation_winsmall.json', import.meta.url).href,
	},
	clusterWin: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/clusterWin/clusterpay.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/clusterWin/clusterpay.json', import.meta.url).href,
			scale: 2,
		},
	},
	transition: {
		type: 'spine',
		src: {
			atlas: new URL('../../assets/spines/transition/transition.atlas', import.meta.url).href,
			skeleton: new URL('../../assets/spines/transition/transition.json', import.meta.url).href,
			scale: 2,
		},
	},
	symbolsStatic: {
		type: 'sprites',
		src: new URL('../../assets/sprites/symbolsStatic/symbolsStatic.json', import.meta.url).href,
	},
	// Silver Reels hold & win coins (tools/assets/build_hold_reels.py)
	hold_reel: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/hold/hold_reel.png', import.meta.url).href },
	hold_reel_x2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/hold/hold_reel_x2.png', import.meta.url).href },
	// win shower: cinema particles (reel token, ticket, star, film can), tools/assets/build_particles.py
	coins: {
		type: 'spriteSheet',
		src: new URL('../../assets/sprites/cinema_particles/cinema_particles.json', import.meta.url).href,
	},
	sound: {
		type: 'audio',
		src: new URL('../../assets/audio/sounds.json', import.meta.url).href,
		preload: true,
	},

	// Slapstick art: Gemini renders processed by tools/assets (keyed + film-toned),
	// exported by tools/assets/export_to_web.py. pip_* = Monsieur Pip puppet pieces.
	sym_H1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_H1.png', import.meta.url).href },
	sym_H2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_H2.png', import.meta.url).href },
	sym_H3: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_H3.png', import.meta.url).href },
	// symbol win gestures cut from their own art (tools/assets/build_symbol_parts.py)
	part_H1_base: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H1_base.png', import.meta.url).href },
	part_H1_light0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H1_light0.png', import.meta.url).href },
	part_H1_light1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H1_light1.png', import.meta.url).href },
	part_H1_spin0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H1_spin0.png', import.meta.url).href },
	part_H1_spin1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H1_spin1.png', import.meta.url).href },
	part_H2_base: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H2_base.png', import.meta.url).href },
	part_H2_stick: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_H2_stick.png', import.meta.url).href },
	part_L1_base: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L1_base.png', import.meta.url).href },
	part_L1_light0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L1_light0.png', import.meta.url).href },
	part_L1_over: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L1_over.png', import.meta.url).href },
	part_L1_spin0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L1_spin0.png', import.meta.url).href },
	part_L2_k0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L2_k0.png', import.meta.url).href },
	part_L2_k1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L2_k1.png', import.meta.url).href },
	part_L2_k2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L2_k2.png', import.meta.url).href },
	part_L2_k3: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_L2_k3.png', import.meta.url).href },
	part_S_body_base: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_S_body_base.png', import.meta.url).href },
	part_S_body_light0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_S_body_light0.png', import.meta.url).href },
	part_S_body_light1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_S_body_light1.png', import.meta.url).href },
	part_S_body_spin0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_S_body_spin0.png', import.meta.url).href },
	part_S_body_spin1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/parts/part_S_body_spin1.png', import.meta.url).href },
	sym_L1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_L1.png', import.meta.url).href },
	sym_L2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_L2.png', import.meta.url).href },
	sym_L3: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_L3.png', import.meta.url).href },
	sym_W_body: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_W_body.png', import.meta.url).href },
	sym_W_aura: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_W_aura.png', import.meta.url).href },
	sym_S_body: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_S_body.png', import.meta.url).href },
	sym_S_aura: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_S_aura.png', import.meta.url).href },
	sym_ribbon: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_ribbon.png', import.meta.url).href },
	reel_strip: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/reel_strip.png', import.meta.url).href },
	badge_mult: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/badge_mult.png', import.meta.url).href },
	intertitle_frame: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/intertitle_frame.png', import.meta.url).href },
	banner_frame: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/intertitle_frame.png', import.meta.url).href },
	frame_screen: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/frame_screen.png', import.meta.url).href },
	logo_mark: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/logo_mark.png', import.meta.url).href },
	title_logo: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/title_logo.png', import.meta.url).href },
	prop_pie: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/prop_pie.png', import.meta.url).href },
	fx_splat: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/fx_splat.png', import.meta.url).href },
	sticky_frame: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sticky_frame.png', import.meta.url).href },
	// thin-ring version (tools/assets/thin_sticky_frame.py): its opening clears the whole cell
	sticky_frame_thin: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sticky_frame_thin.png', import.meta.url).href },
	fx_confetti: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/fx_confetti.png', import.meta.url).href },
	fx_particle: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/fx_confetti.png', import.meta.url).href },

	// stage curtains as cloth layers (tools/assets/build_curtains.py): plate behind, one texture per drape, front overlay
	bg_theatre_plate: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_plate.png', import.meta.url).href },
	bg_theatre_curtain_0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_curtain_0.png', import.meta.url).href },
	bg_theatre_curtain_1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_curtain_1.png', import.meta.url).href },
	bg_free_plate: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_plate.png', import.meta.url).href },
	bg_free_curtain_0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_curtain_0.png', import.meta.url).href },
	bg_free_curtain_1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_curtain_1.png', import.meta.url).href },
	bg_free_curtain_2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_curtain_2.png', import.meta.url).href },
	bg_free_front: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_front.png', import.meta.url).href },
	bg_theatre_portrait_plate: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_plate.png', import.meta.url).href },
	bg_theatre_portrait_curtain_0: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_curtain_0.png', import.meta.url).href },
	bg_theatre_portrait_curtain_1: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_curtain_1.png', import.meta.url).href },
	bg_theatre_portrait_curtain_2: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_curtain_2.png', import.meta.url).href },
	bg_theatre_portrait_curtain_3: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_curtain_3.png', import.meta.url).href },
	// painted theatre lights (tools/assets/build_stage_lights.py): additive per-bulb light patches
	// top of the machine: hanging marquee sign (tools/assets/build_marquee.py)
	marquee_sign: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/marquee_sign.png', import.meta.url).href },
	marquee_lights: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/marquee_lights.png', import.meta.url).href },
	stage_lights_bg_theatre: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_lights.png', import.meta.url).href },
	stage_lights_bg_free: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_free_lights.png', import.meta.url).href },
	stage_lights_bg_theatre_portrait: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/stage/bg_theatre_portrait_lights.png', import.meta.url).href },
	bg_theatre: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/bg_theatre.png', import.meta.url).href },
	bg_theatre_portrait: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/bg_theatre_portrait.png', import.meta.url).href },
	bg_free: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/bg_free.png', import.meta.url).href },
	title_hero: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/bg_theatre.png', import.meta.url).href },
	bonus_illustration: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/sym_S_body.png', import.meta.url).href },
	pip_umbrella_open: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/pip_umbrella_open.png', import.meta.url).href },
	ui_button: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_button_buybonus.png', import.meta.url).href },
	bet: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_button_bet.png', import.meta.url).href },
	buyBonus: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_button_buybonus.png', import.meta.url).href },
	base_ticker: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_ticker_panel.png', import.meta.url).href },
	// UI v3 skin (setUiSkin in Game.svelte): console plate, spinning reel, ticket labels, engraved icons
	// bet bar v4 (tools/assets/build_ui_buttons.py): Gemini button set + three-layer spin
	ui5_menu: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/menu.png', import.meta.url).href },
	ui5_autoSpin: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/autoSpin.png', import.meta.url).href },
	ui5_turbo: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/turbo.png', import.meta.url).href },
	ui5_decrease: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/decrease.png', import.meta.url).href },
	ui5_increase: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/increase.png', import.meta.url).href },
	ui5_soundOn: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/soundOn.png', import.meta.url).href },
	ui5_soundOff: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/soundOff.png', import.meta.url).href },
	ui5_info: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/info.png', import.meta.url).href },
	ui5_settings: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/settings.png', import.meta.url).href },
	ui5_blank: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/blank.png', import.meta.url).href },
	ui5_buyBonus: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/buyBonus.png', import.meta.url).href },
	ui5_ticket: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/ticket.png', import.meta.url).href },
	ui5_spinRing: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/spinRing.png', import.meta.url).href },
	ui5_spinReel: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/spinReel.png', import.meta.url).href },
	ui5_spinHub: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/spinHub.png', import.meta.url).href },
	ui5_bulb: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/bulb.png', import.meta.url).href },
	ui5_lights: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/v5/lights.png', import.meta.url).href },
	ui_console: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_console.png', import.meta.url).href },
	ui_reel: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/ui_reel.png', import.meta.url).href },
	icon_increase: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_increase.png', import.meta.url).href },
	icon_decrease: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_decrease.png', import.meta.url).href },
	icon_menu: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_menu.png', import.meta.url).href },
	icon_turbo: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_turbo.png', import.meta.url).href },
	icon_autoSpin: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_autoSpin.png', import.meta.url).href },
	icon_soundOn: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_soundOn.png', import.meta.url).href },
	icon_soundOff: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_soundOff.png', import.meta.url).href },
	icon_settings: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_settings.png', import.meta.url).href },
	icon_info: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_info.png', import.meta.url).href },
	icon_payTable: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_payTable.png', import.meta.url).href },
	icon_menuExit: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_menuExit.png', import.meta.url).href },
	icon_spin: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/ui/icons/icon_spin.png', import.meta.url).href },
	// two-piece arms (tools/assets/compose_rig.py split_arm)
	// Pip v3: one painting (tools/assets/build_pip3.py): body + arms as skinned meshes, heads/hat/umbrella sprites
	pip3_body: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_body.png', import.meta.url).href },
	pip3_arm_L: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_arm_L.png', import.meta.url).href },
	pip3_arm_R: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_arm_R.png', import.meta.url).href },
	pip3_hat: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_hat.png', import.meta.url).href },
	pip3_umbrella: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_umbrella.png', import.meta.url).href },
	pip3_head_neutral: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_head_neutral.png', import.meta.url).href },
	pip3_head_sly: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_head_sly.png', import.meta.url).href },
	pip3_head_surprised: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_head_surprised.png', import.meta.url).href },
	pip3_head_ecstatic: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_head_ecstatic.png', import.meta.url).href },
	pip3_head_worried: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig3/pip3_head_worried.png', import.meta.url).href },
	// camera v3 (tools/assets/build_camera3.py): holed reels that turn inside their painted rims
	cam3_body: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_body.png', import.meta.url).href },
	cam3_reel_front: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_reel_front.png', import.meta.url).href },
	cam3_reel_back: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_reel_back.png', import.meta.url).href },
	cam3_light_front: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_light_front.png', import.meta.url).href },
	cam3_light_back: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_light_back.png', import.meta.url).href },
	cam3_belt: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/cam3_belt.png', import.meta.url).href },
	// crank v3 (tools/assets/build_crank3.py): turning arm + free handle
	crank3_arm: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/crank3_arm.png', import.meta.url).href },
	crank3_handle: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/crank3_handle.png', import.meta.url).href },
	// stage rats run cycle (tools/assets/build_rats.py)
	rat_body: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rats/rat_body.png', import.meta.url).href },
	rat_look: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rats/rat_look.png', import.meta.url).href },
	rat_legFront: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rats/rat_legFront.png', import.meta.url).href },
	rat_legHind: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rats/rat_legHind.png', import.meta.url).href },
	rat_tail: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rats/rat_tail.png', import.meta.url).href },
	pip_camera_crank: { type: 'sprite', src: new URL('../../assets/sprites/slapstick/rig/camera_crank_arm.png', import.meta.url).href },
} as const;
