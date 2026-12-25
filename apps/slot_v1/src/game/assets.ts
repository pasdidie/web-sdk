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
	sound: {
		type: 'audio',
		src: new URL('../../assets/audio/sounds.json', import.meta.url).href,
		preload: true,
	},

	// Real Gemini-generated + chroma-keyed assets (see stake-slot/docs/ASSETS.md).
	// Each is its own standalone sprite for now - packing into a real
	// spritesheet is a later pipeline step (docs/ASSETS.md "reste a faire").
	// Azure Anvil rework (Gemini lots R1/R2, tools/assets/rework_r1.py)
	// Gemini lot R2 (tools/assets/rework_r2.py)
	icon_increase: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_increase.webp', import.meta.url).href },
	icon_decrease: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_decrease.webp', import.meta.url).href },
	icon_menu: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_menu.webp', import.meta.url).href },
	icon_turbo: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_turbo.webp', import.meta.url).href },
	icon_autoSpin: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_autoSpin.webp', import.meta.url).href },
	icon_soundOn: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_soundOn.webp', import.meta.url).href },
	icon_soundOff: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_soundOff.webp', import.meta.url).href },
	icon_info: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_info.webp', import.meta.url).href },
	icon_settings: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_settings.webp', import.meta.url).href },
	icon_payTable: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_payTable.webp', import.meta.url).href },
	icon_menuExit: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_menuExit.webp', import.meta.url).href },
	icon_stop: { type: 'sprite', src: new URL('../../assets/sprites/aa/icon_stop.webp', import.meta.url).href },
	bigwin_t1: { type: 'sprite', src: new URL('../../assets/sprites/aa/bigwin_t1.webp', import.meta.url).href },
	bigwin_t2: { type: 'sprite', src: new URL('../../assets/sprites/aa/bigwin_t2.webp', import.meta.url).href },
	bigwin_t3: { type: 'sprite', src: new URL('../../assets/sprites/aa/bigwin_t3.webp', import.meta.url).href },
	bigwin_t4: { type: 'sprite', src: new URL('../../assets/sprites/aa/bigwin_t4.webp', import.meta.url).href },
	badge_x2: { type: 'sprite', src: new URL('../../assets/sprites/aa/badge_x2.webp', import.meta.url).href },
	badge_x3: { type: 'sprite', src: new URL('../../assets/sprites/aa/badge_x3.webp', import.meta.url).href },
	badge_x5: { type: 'sprite', src: new URL('../../assets/sprites/aa/badge_x5.webp', import.meta.url).href },
	badge_x10: { type: 'sprite', src: new URL('../../assets/sprites/aa/badge_x10.webp', import.meta.url).href },
	fs_plate: { type: 'sprite', src: new URL('../../assets/sprites/aa/fs_plate.webp', import.meta.url).href },
	bonus_intro: { type: 'sprite', src: new URL('../../assets/sprites/aa/bonus_intro.webp', import.meta.url).href },
	// Torvik rig parts (tools/assets/build_torvik.py)
	torvik_arm_l: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_arm_l.webp', import.meta.url).href },
	torvik_arm_r: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_arm_r.webp', import.meta.url).href },
	torvik_azure_arm_l: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_azure_arm_l.webp', import.meta.url).href },
	torvik_azure_arm_r: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_azure_arm_r.webp', import.meta.url).href },
	torvik_azure_cap_l: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_azure_cap_l.webp', import.meta.url).href },
	torvik_azure_cap_r: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_azure_cap_r.webp', import.meta.url).href },
	torvik_azure_body: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_azure_body.webp', import.meta.url).href },
	torvik_body: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_body.webp', import.meta.url).href },
	torvik_cap_l: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_cap_l.webp', import.meta.url).href },
	torvik_cap_r: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_cap_r.webp', import.meta.url).href },
	torvik_body_glow: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_body_glow.webp', import.meta.url).href },
	torvik_arm_l_glow: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_arm_l_glow.webp', import.meta.url).href },
	torvik_arm_l_flame: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_arm_l_flame.webp', import.meta.url).href },
	torvik_arm_r_glow: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_arm_r_glow.webp', import.meta.url).href },
	torvik_cap_l_glow: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_cap_l_glow.webp', import.meta.url).href },
	torvik_cap_r_glow: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_cap_r_glow.webp', import.meta.url).href },
	torvik_face_azure: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_azure.webp', import.meta.url).href },
	torvik_face_base: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_base.webp', import.meta.url).href },
	torvik_face_eyes_closed: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_eyes_closed.webp', import.meta.url).href },
	torvik_face_laugh: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_laugh.webp', import.meta.url).href },
	torvik_face_roar: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_roar.webp', import.meta.url).href },
	torvik_face_worry: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik/torvik_face_worry.webp', import.meta.url).href },
	// per-light pieces of the lit paintings (tools/assets/bg_lights.py)
	bg_base_far_l0: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l0.webp', import.meta.url).href },
	bg_base_far_l1: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l1.webp', import.meta.url).href },
	bg_base_far_l2: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l2.webp', import.meta.url).href },
	bg_base_far_l3: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l3.webp', import.meta.url).href },
	bg_base_far_l4: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l4.webp', import.meta.url).href },
	bg_base_far_l5: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l5.webp', import.meta.url).href },
	bg_base_far_l6: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l6.webp', import.meta.url).href },
	bg_base_far_l7: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l7.webp', import.meta.url).href },
	bg_base_far_l8: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l8.webp', import.meta.url).href },
	bg_base_far_l9: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l9.webp', import.meta.url).href },
	bg_base_far_l10: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_far_l10.webp', import.meta.url).href },
	bg_base_mid_l0: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l0.webp', import.meta.url).href },
	bg_base_mid_l1: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l1.webp', import.meta.url).href },
	bg_base_mid_l2: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l2.webp', import.meta.url).href },
	bg_base_mid_l3: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l3.webp', import.meta.url).href },
	bg_base_mid_l4: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l4.webp', import.meta.url).href },
	bg_base_mid_l5: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l5.webp', import.meta.url).href },
	bg_base_mid_l6: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l6.webp', import.meta.url).href },
	bg_base_mid_l7: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l7.webp', import.meta.url).href },
	bg_base_mid_l8: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l8.webp', import.meta.url).href },
	bg_base_mid_l9: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_base_mid_l9.webp', import.meta.url).href },
	bg_free_far_l0: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l0.webp', import.meta.url).href },
	bg_free_far_l1: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l1.webp', import.meta.url).href },
	bg_free_far_l2: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l2.webp', import.meta.url).href },
	bg_free_far_l3: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l3.webp', import.meta.url).href },
	bg_free_far_l4: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l4.webp', import.meta.url).href },
	bg_free_far_l5: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l5.webp', import.meta.url).href },
	bg_free_far_l6: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l6.webp', import.meta.url).href },
	bg_free_far_l7: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l7.webp', import.meta.url).href },
	bg_free_far_l8: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l8.webp', import.meta.url).href },
	bg_free_far_l9: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l9.webp', import.meta.url).href },
	bg_free_far_l10: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l10.webp', import.meta.url).href },
	bg_free_far_l11: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l11.webp', import.meta.url).href },
	bg_free_far_l12: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l12.webp', import.meta.url).href },
	bg_free_far_l13: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l13.webp', import.meta.url).href },
	bg_free_far_l14: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l14.webp', import.meta.url).href },
	bg_free_far_l15: { type: 'sprite', src: new URL('../../assets/sprites/aa/lights/bg_free_far_l15.webp', import.meta.url).href },
	bg_base_far_off: { type: 'sprite', src: new URL('../../assets/sprites/aa/bg_base_far_off.webp', import.meta.url).href },
	bg_base_mid_off: { type: 'sprite', src: new URL('../../assets/sprites/aa/bg_base_mid_off.webp', import.meta.url).href },
	bg_free_far_off: { type: 'sprite', src: new URL('../../assets/sprites/aa/bg_free_far_off.webp', import.meta.url).href },
	door_l: { type: 'sprite', src: new URL('../../assets/sprites/aa/door_l.webp', import.meta.url).href },
	door_r: { type: 'sprite', src: new URL('../../assets/sprites/aa/door_r.webp', import.meta.url).href },
	fx_azure: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_azure.webp', import.meta.url).href },
	fx_burst: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_burst.webp', import.meta.url).href },
	fx_embers: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_embers.webp', import.meta.url).href },
	fx_impact: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_impact.webp', import.meta.url).href },
	fx_molten: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_molten.webp', import.meta.url).href },
	fx_smoke: { type: 'sprite', src: new URL('../../assets/sprites/aa/fx_smoke.webp', import.meta.url).href },
	torvik_full: { type: 'sprite', src: new URL('../../assets/sprites/aa/torvik_full.webp', import.meta.url).href },
	ui_bar: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_bar.webp', import.meta.url).href },
	ui_btn_1: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_btn_1.webp', import.meta.url).href },
	ui_btn_2: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_btn_2.webp', import.meta.url).href },
	ui_btn_3: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_btn_3.webp', import.meta.url).href },
	ui_btn_4: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_btn_4.webp', import.meta.url).href },
	ui_buy: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_buy.webp', import.meta.url).href },
	ui_pill_1: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_pill_1.webp', import.meta.url).href },
	ui_pill_2: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_pill_2.webp', import.meta.url).href },
	ui_pill_3: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_pill_3.webp', import.meta.url).href },
	ui_spin_disc: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_spin_disc.webp', import.meta.url).href },
	ui_spin_ring: { type: 'sprite', src: new URL('../../assets/sprites/aa/ui_spin_ring.webp', import.meta.url).href },
	// Pre-blurred spin strip (tools/assets/make_blur.py)
	sym_H1_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H1_blur.webp', import.meta.url).href },
	sym_H2_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H2_blur.webp', import.meta.url).href },
	sym_H3_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H3_blur.webp', import.meta.url).href },
	sym_H4_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H4_blur.webp', import.meta.url).href },
	sym_L1_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L1_blur.webp', import.meta.url).href },
	sym_L2_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L2_blur.webp', import.meta.url).href },
	sym_L3_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L3_blur.webp', import.meta.url).href },
	sym_L4_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L4_blur.webp', import.meta.url).href },
	sym_L5_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L5_blur.webp', import.meta.url).href },
	sym_W_body_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_W_body_blur.webp', import.meta.url).href },
	sym_S_body_blur: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_S_body_blur.webp', import.meta.url).href },
	sym_H1: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H1.png', import.meta.url).href },
	sym_H2: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H2.png', import.meta.url).href },
	sym_H3: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H3.png', import.meta.url).href },
	sym_H4: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_H4.png', import.meta.url).href },
	sym_L1: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L1.png', import.meta.url).href },
	sym_L2: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L2.png', import.meta.url).href },
	sym_L3: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L3.png', import.meta.url).href },
	sym_L4: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L4.png', import.meta.url).href },
	sym_L5: { type: 'sprite', src: new URL('../../assets/sprites/gemini/sym_L5.png', import.meta.url).href },
	sym_W_body: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/sym_W_body.png', import.meta.url).href,
	},
	sym_W_aura: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/sym_W_aura.png', import.meta.url).href,
	},
	sym_S_body: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/sym_S_body.png', import.meta.url).href,
	},
	sym_S_aura: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/sym_S_aura.png', import.meta.url).href,
	},
	badge_mult: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/badge_mult.png', import.meta.url).href,
	},
	banner_frame: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/banner_frame.png', import.meta.url).href,
	},
	frame_reels: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/frame_reels.png', import.meta.url).href,
	},
	logo3d: { type: 'sprites', src: new URL('../../assets/sprites/aa/anim/logo3d.json', import.meta.url).href },
	logo: { type: 'sprite', src: new URL('../../assets/sprites/gemini/logo.png', import.meta.url).href },
	bigwin_frame: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bigwin_frame.png', import.meta.url).href,
	},
	fx_spark: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_spark.png', import.meta.url).href },
	fx_flame: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_flame.png', import.meta.url).href },
	fx_ring: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_ring.png', import.meta.url).href },
	fx_rays: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_rays.png', import.meta.url).href },
	fx_beam: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_beam.png', import.meta.url).href },
	fx_coin: { type: 'sprite', src: new URL('../../assets/sprites/gemini/fx_coin.png', import.meta.url).href },
	mascot_idle: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/mascot_idle.png', import.meta.url).href,
	},
	mascot_cheer: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/mascot_cheer.png', import.meta.url).href,
	},
	panel_frame: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/panel_frame.png', import.meta.url).href,
	},
	fx_particle: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/fx_particle.png', import.meta.url).href,
	},
	bg_base_far: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_base_far.png', import.meta.url).href,
	},
	bg_base_mid: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_base_mid.png', import.meta.url).href,
	},
	bg_base_near: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_base_near.png', import.meta.url).href,
	},
	bg_free_far: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_free_far.png', import.meta.url).href,
	},
	bg_free_mid: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_free_mid.png', import.meta.url).href,
	},
	bg_free_near: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/bg_free_near.png', import.meta.url).href,
	},
	ui_button: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/ui_button.png', import.meta.url).href,
	},
	bet: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/ui_button_bet.png', import.meta.url).href,
	},
	buyBonus: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/ui_button_buybonus.png', import.meta.url).href,
	},
	base_ticker: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/ui_ticker_panel.png', import.meta.url).href,
	},
	title_logo: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/title_logo.png', import.meta.url).href,
	},
	title_hero: {
		type: 'sprite',
		src: new URL('../../assets/sprites/gemini/title_hero.png', import.meta.url).href,
	},
} as const;
