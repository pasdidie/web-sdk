import * as PIXI from 'pixi.js';

import { anim, ease, sleep, rand } from './anim';
import { Background } from './Background';
import { BoardView, cellX, cellY, effectiveAnticipation, type Position, type WinEntry, type RevealEvent } from './BoardView';
import { Mascot } from './Mascot';
import { WinBanner, LureMeter, FsCounter, MaxWinPlaque, BigWin, FsPanel, Transition, makeText, type FsKind } from './Overlays';
import { Plaque } from './Plaque';
import { ShellPick } from './ShellPick';
import { FEAST_CATCHES } from '../game/feast';
import { Sweep } from './UiBar';
import { ParticleSystem } from './particles';
import { BOARD_W, BOARD_H, C, COLORS } from './theme';
import { fx, tex, hasArt, setLoadedAssets } from './textures';
import type { RawSymbol } from './SymbolView';

export type LayoutType = 'desktop' | 'landscape' | 'portrait' | 'tablet';

export type SceneHooks = {
	sfx: (name: string, opts?: { volume?: number; rate?: number }) => void;
	music: (name: 'bgm_main' | 'bgm_freespin' | 'bgm_bigwin') => void;
	formatAmount: (bookAmount: number) => string; // book amount (x100 of bet) -> currency text
	formatCurrency: (v: number) => string;
	bookToCurrency: (bookAmount: number) => number;
	turbo: () => boolean;
	/** 0 normal, 1 quick, 2 turbo */
	speed: () => number;
	reducedMotion: () => boolean;
	autoplay: () => boolean;
	/** replay mode: the game makes the player's picks */
	replay?: () => boolean;
	maxWin: number;
	wincapX: number;
	betWord: string;
};

const STAGE: Record<LayoutType, { w: number; h: number }> = {
	desktop: { w: 1600, h: 900 },
	landscape: { w: 1600, h: 900 },
	portrait: { w: 900, h: 1600 },
	tablet: { w: 1200, h: 1200 },
};

export const layoutTypeFor = (w: number, h: number): LayoutType => {
	const r = w / Math.max(1, h);
	if (r >= 1.3) return Math.min(w, h) <= 480 ? 'landscape' : 'desktop';
	if (r <= 0.8) return 'portrait';
	return 'tablet';
};

export type Placement = {
	board: { x: number; y: number; s: number };
	mascot: { x: number; y: number; h: number };
	logo: { x: number; y: number; s: number };
	banner: { x: number; y: number; s: number };
	lure: { x: number; y: number; s: number };
	fsCounter: { x: number; y: number; s: number };
	maxWin: { x: number; y: number; s: number } | null;
	/** WIN readout of the console (stage coords): target of the win transfer */
	winReadout: { x: number; y: number };
};

const PLACEMENT: Record<LayoutType, Placement> = {
	desktop: {
		// frame ~733 px wide: the left column gets ~300 px of air, Maw ~530 px on the right
		board: { x: 700, y: 388, s: 1.04 },
		mascot: { x: 1300, y: 404, h: 290 },
		logo: { x: 152, y: 108, s: 0.95 },
		banner: { x: 700, y: 712, s: 1 },
		lure: { x: 1265, y: 165, s: 1 },
		fsCounter: { x: 152, y: 292, s: 0.92 },
		maxWin: { x: 152, y: 292, s: 0.92 },
		winReadout: { x: 1130, y: 835 },
	},
	landscape: {
		board: { x: 704, y: 372, s: 1.0 },
		mascot: { x: 1328, y: 364, h: 284 },
		logo: { x: 152, y: 100, s: 0.95 },
		banner: { x: 704, y: 690, s: 1.02 },
		lure: { x: 1265, y: 150, s: 1 },
		fsCounter: { x: 152, y: 300, s: 1.0 },
		maxWin: { x: 152, y: 300, s: 0.98 },
		winReadout: { x: 1108, y: 832 },
	},
	portrait: {
		board: { x: 450, y: 765, s: 1.22 }, // frame art (1600 wide for a 1350 hole) must fit the 900 stage
		mascot: { x: 505, y: 278, h: 320 },
		logo: { x: 450, y: 78, s: 1.15 },
		banner: { x: 450, y: 1132, s: 1.05 },
		lure: { x: 118, y: 268, s: 0.8 },
		fsCounter: { x: 770, y: 150, s: 0.85 },
		maxWin: { x: 128, y: 262, s: 0.72 },
		winReadout: { x: 628, y: 1534 },
	},
	tablet: {
		board: { x: 600, y: 548, s: 1.15 },
		mascot: { x: 935, y: 112, h: 185 },
		logo: { x: 205, y: 74, s: 0.85 },
		banner: { x: 600, y: 912, s: 0.95 },
		lure: { x: 560, y: 92, s: 0.62 },
		fsCounter: { x: 205, y: 172, s: 0.8 },
		maxWin: { x: 560, y: 92, s: 0.6 },
		winReadout: { x: 812, y: 1143 },
	},

};

export class Scene {
	readonly root = new PIXI.Container();
	readonly stage = new PIXI.Container(); // design-space content
	readonly bg = new Background();
	readonly frameLayer = new PIXI.Container();
	readonly boardWrap = new PIXI.Container();
	readonly board: BoardView;
	readonly mascot = new Mascot();
	readonly logo = new PIXI.Sprite();
	private logoFallback = makeText('GLOWMAW', 64, { aqua: true, glow: COLORS.cyan });
	readonly banner: WinBanner;
	readonly lure = new LureMeter();
	readonly fsCounter = new FsCounter();
	readonly maxWin: MaxWinPlaque;
	readonly flyLayer = new PIXI.Container();
	private flyFx = new ParticleSystem(200);
	readonly uiLayer = new PIXI.Container(); // UI bar lives here (added by the app)
	readonly bigWin: BigWin;
	readonly fsPanel: FsPanel;
	readonly shellPick = new ShellPick();
	private picking = false;
	readonly transition = new Transition();
	private frame = new PIXI.Container();
	private frameArt = new PIXI.Sprite();
	/** additive copy of the frame: its cyan veins breathe; pearls on the frame twinkle */
	private frameGlow = new PIXI.Sprite();
	private pearls: PIXI.Sprite[] = [];
	private logoSweep: Sweep | null = null;
	private logoY = 0;
	private liveT = 0;
	private frameFallback = new Plaque(COLORS.cyan, '__none__');
	private orbSumText = makeText('', 90, { gold: true, glow: COLORS.amber });
	private flashG = new PIXI.Graphics();
	layoutType: LayoutType = 'desktop';
	place: Placement = PLACEMENT.desktop;
	k = 1;
	screenW = 1;
	screenH = 1;
	private shakeAmt = 0;
	private shakeT = 0;
	private idleT = 0;
	inFreeSpins = false;
	private fsTotal = 0;
	private fsEntryBoard: RawSymbol[][] | null = null;
	private fsCurrent = 0;
	/** free spins still to play (UI bar FS mode) */
	get fsLeft() {
		return Math.max(0, this.fsTotal - this.fsCurrent);
	}
	/**
	 * The console bar carries FREE SPINS LEFT in free spins on every layout (not in replay, where it
	 * stays in replay mode): the side plaque is then hidden so the count is shown once.
	 */
	private fsInBar = true;
	set barShowsFsLeft(v: boolean) {
		if (v === this.fsInBar) return;
		this.fsInBar = v;
		this.fsCounter.root.visible = this.inFreeSpins && !v;
	}
	private lastSpinWin = 0;
	private deadStreak = 0;
	private anticipation: number[] = [];
	private superMode = false;
	/** tumble index within the current spin (pitch + punch escalation) */
	private tumbleStep = 0;
	/** scatters landed in the current spin (escalating land cue) */
	private scatterSeen = 0;
	private frenzyShown = -1;
	/** camera: extra zoom around a global focus point (transitions); the UI bar is counter-scaled to stay put */
	private cam = { z: 1, x: 0, y: 0 };
	private stageBase = { x: 0, y: 0 };

	constructor(private hooks: SceneHooks) {
		this.board = new BoardView({
			sfx: hooks.sfx,
			shake: (a, ms) => this.shake(a, ms),
			formatWin: (v) => hooks.formatAmount(v),
			turbo: hooks.turbo,
			reducedMotion: hooks.reducedMotion,
			onSpecialLand: (s, r, row) => this.onSpecialLand(s.raw, r, row),
			onReelStop: (r) => this.onReelStop(r),
		});
		this.mascot.onSfx = (name) => hooks.sfx(name, { volume: 0.45 });
		// a tap in the open water: Maw's eye snaps to it (and he is awake again)
		this.bg.onTap = (g) => {
			this.mascot.activity();
			this.mascot.spotted(g, 0.3);
		};
		this.mascot.onTap = (kind) => hooks.sfx(kind === 'snap' ? 'sfx_maw_chomp' : kind === 'bubbles' ? 'sfx_maw_gulp' : 'sfx_maw_open', { volume: 0.45 });
		this.banner = new WinBanner(hooks.formatCurrency, hooks.sfx);
		this.banner.onImpact = () => {
			// no full-screen wash: the banner itself glows and punches (WinBanner.slam), sparks stay local
			this.shake(6, 300);
			const at = this.root.toLocal(this.banner.root.toGlobal(new PIXI.Point(0, 0)));
			this.flyFx.spawn({ texture: fx.spark(), x: at.x, y: at.y, spreadX: 120 * this.k, count: 26, speed: [160, 460], drag: 0.1, life: [400, 800], size: [12 * this.k, 28 * this.k], tint: [COLORS.amber, 0xffffff, COLORS.cyan] });
		};
		this.maxWin = new MaxWinPlaque(hooks.maxWin, hooks.betWord);
		this.bigWin = new BigWin(hooks.formatCurrency, {
			sfx: hooks.sfx,
			shake: (a, ms) => this.shake(a, ms),
			onTier: (i) => {
				this.mascot.celebrate(i);
				// from MEGA up Maw roars for real (authored clip; ignored while one is playing)
				if (i >= 2) void this.mascot.roar(1000);
				this.bg.erupt(1 + i * 0.5);
				this.bg.ripple({ x: this.screenW / 2, y: this.screenH * 0.46 }, 1.4 + i * 0.5);
				this.bg.current(i % 2 ? 1 : -1, 0.8 + i * 0.3);
				this.bg.winGlow(1 + i * 0.15);
			},
			flash: (c) => this.flash(c, 0.35),
		});
		this.fsPanel = new FsPanel(hooks.formatCurrency);
		this.logo.anchor.set(0.5);
		this.frameArt.anchor.set(0.5);
		this.frameGlow.blendMode = 'add';
		this.frameGlow.alpha = 0;
		this.frame.addChild(this.frameFallback, this.frameArt, this.frameGlow);
		// frame pearls (frame-art px): four corners + the crest
		for (const [x, y] of [
			[69, 126],
			[1527, 126],
			[69, 1231],
			[1527, 1231],
			[799, 119],
		]) {
			const sp = new PIXI.Sprite(fx.spark());
			sp.anchor.set(0.5);
			sp.blendMode = 'add';
			(sp as any).art = { x, y, ph: Math.random() * 6 };
			sp.alpha = 0;
			this.pearls.push(sp);
			this.frame.addChild(sp);
		}
		this.boardWrap.addChild(this.board.root);
		this.frameLayer.addChild(this.frame);
		// Maw above the board: its lure rests on the frame rim (it used to slip under the board's edge)
		this.stage.addChild(this.frameLayer, this.boardWrap, this.mascot.root, this.logoFallback, this.logo, this.maxWin.root, this.lure.root, this.fsCounter.root, this.banner.root, this.uiLayer);
		this.orbSumText.alpha = 0;
		this.flyLayer.addChild(this.flyFx.container, this.orbSumText);
		this.root.addChild(this.bg.root, this.stage, this.flyLayer, this.bigWin.root, this.fsPanel.root, this.shellPick.root, this.transition.root, this.flashG);
		this.shellPick.sfx = (n, o) => this.hooks.sfx(n, o);
		this.flashG.alpha = 0;
		this.flashG.blendMode = 'add';
	}

	setAssets(assets: Record<string, unknown> | undefined) {
		setLoadedAssets(assets);
		this.bg.refreshArt();
		this.mascot.refreshArt();
		this.banner.refreshArt();
		this.fsCounter.refreshArt();
		this.maxWin.refreshArt();
		this.bigWin.refreshArt();
		this.fsPanel.refreshArt();
		this.lure.refreshArt();
		this.logo.texture = hasArt('logo') ? tex('logo') : PIXI.Texture.EMPTY;
		this.logoFallback.visible = !hasArt('logo');
		this.frameArt.texture = hasArt('frame') ? tex('frame') : PIXI.Texture.EMPTY;
		this.frameGlow.texture = this.frameArt.texture;
		if (!this.logoSweep && hasArt('logo')) {
			this.logoSweep = new Sweep(tex('logo'), 7000, 0.7);
			this.logo.addChild(this.logoSweep);
		}
		this.frameFallback.visible = !hasArt('frame');
		this.board.settle(this.board.cells.map((r) => r.map((s) => s.raw)));
		this.resize(this.screenW, this.screenH, true);
	}

	resize(w: number, h: number, force = false) {
		if (!force && w === this.screenW && h === this.screenH) return;
		this.screenW = w;
		this.screenH = h;
		this.layoutType = layoutTypeFor(w, h);
		const st = STAGE[this.layoutType];
		this.k = Math.min(w / st.w, h / st.h);
		this.stage.scale.set(this.k);
		this.stage.position.set((w - st.w * this.k) / 2, (h - st.h * this.k) / 2);
		this.stageBase = { x: this.stage.x, y: this.stage.y };
		this.bg.resize(w, h);
		const p = (this.place = PLACEMENT[this.layoutType]);
		this.board.root.pivot.set(BOARD_W / 2, BOARD_H / 2);
		this.boardWrap.position.set(p.board.x, p.board.y);
		this.boardWrap.scale.set(p.board.s);
		this.frame.position.set(p.board.x, p.board.y);
		if (this.frameArt.texture !== PIXI.Texture.EMPTY) {
			// align the art's transparent opening (measured from frame.png) on the board, plus a small gap
			const f = FRAME_FIT;
			const bw = BOARD_W * p.board.s + f.pad * 2;
			const bh = BOARD_H * p.board.s + f.pad * 2;
			const sx = bw / f.holeW;
			const sy = bh / f.holeH;
			this.frameArt.anchor.set(0, 0);
			this.frameArt.scale.set(sx, sy);
			this.frameArt.position.set(-bw / 2 - f.holeX * sx, -bh / 2 - f.holeY * sy);
			this.frameGlow.anchor.set(0, 0);
			this.frameGlow.scale.copyFrom(this.frameArt.scale);
			this.frameGlow.position.copyFrom(this.frameArt.position);
			for (const sp of this.pearls) {
				const a = (sp as any).art;
				sp.position.set(this.frameArt.x + a.x * sx, this.frameArt.y + a.y * sy);
				sp.scale.set((sx * 90) / 64);
			}
		}
		this.frameFallback.resize(BOARD_W * p.board.s + 34, BOARD_H * p.board.s + 34);
		this.mascot.root.position.set(p.mascot.x, p.mascot.y);
		this.mascot.setHeight(p.mascot.h);
		this.mawH = p.mascot.h;
		{
			// roaming room between spins: the visible stage right of the frame (left of it when Maw sits left),
			// never over the board; in fish units around his post
			const k = p.mascot.h / 613;
			const vx0 = -this.stage.x / this.k;
			const vx1 = (w - this.stage.x) / this.k;
			const vy0 = -this.stage.y / this.k;
			const vy1 = (h - this.stage.y) / this.k;
			const half = (BOARD_W * p.board.s) / 2 + FRAME_FIT.pad + 70 * p.board.s;
			const halfH = (BOARD_H * p.board.s) / 2 + FRAME_FIT.pad + 70 * p.board.s;
			const right = p.mascot.x > p.board.x;
			const besideBoard = Math.abs(p.mascot.x - p.board.x) > half;
			let x0 = p.mascot.x;
			let x1 = p.mascot.x;
			if (besideBoard && right) {
				x0 = Math.min(p.mascot.x, p.board.x + half + 560 * k);
				x1 = Math.max(p.mascot.x, vx1 - 570 * k);
			} else if (besideBoard) {
				x0 = Math.min(p.mascot.x, vx0 + 420 * k);
				x1 = Math.max(p.mascot.x, p.board.x - half - 560 * k);
			} else {
				x0 = Math.min(p.mascot.x, vx0 + 560 * k);
				x1 = Math.max(p.mascot.x, vx1 - 560 * k);
			}
			let y0 = Math.min(p.mascot.y, vy0 + 330 * k);
			// stay clear of the bet bar / spin button under him
			let y1 = Math.max(p.mascot.y, Math.min(vy1 - 360 * k, p.mascot.y + 200 * k));
			if (!besideBoard) y1 = Math.min(y1, Math.max(p.mascot.y, p.board.y - halfH - 300 * k));
			this.mascot.setRoamLocal((x0 - p.mascot.x) / k, (x1 - p.mascot.x) / k, (y0 - p.mascot.y) / k, (y1 - p.mascot.y) / k);
		}
		// tablet: Maw sits ~14 px under the stage top, so its head (and lure) may barely rise
		this.mascot.headroom = this.layoutType === 'tablet' ? 0.04 : 0.22;
		const logoTex = this.logo.texture;
		if (logoTex !== PIXI.Texture.EMPTY) this.logo.scale.set((300 * p.logo.s) / logoTex.width);
		this.logo.position.set(p.logo.x, p.logo.y);
		this.logoY = p.logo.y;
		this.logoFallback.position.set(p.logo.x, p.logo.y);
		this.logoFallback.scale.set(p.logo.s);
		const set = (c: PIXI.Container, q: { x: number; y: number; s: number }) => {
			c.position.set(q.x, q.y);
			c.scale.set(q.s);
		};
		set(this.banner.root, p.banner);
		this.banner.baseScale = p.banner.s;
		set(this.lure.root, p.lure);
		this.lure.baseScale = p.lure.s;
		set(this.fsCounter.root, p.fsCounter);
		this.fsCounter.baseScale = p.fsCounter.s;
		if (p.maxWin) set(this.maxWin.root, p.maxWin);
		this.maxWin.root.visible = !!p.maxWin && !this.inFreeSpins;
		const cx = st.w / 2;
		const cy = st.h * (this.layoutType === 'portrait' ? 0.45 : 0.46);
		const sk = this.k;
		this.bigWin.layout(w, h, this.stage.x + cx * sk, this.stage.y + cy * sk, sk * (this.layoutType === 'portrait' ? 1.05 : 1));
		this.fsPanel.layout(w, h, this.stage.x + cx * sk, this.stage.y + cy * sk, sk * (this.layoutType === 'portrait' ? 1.1 : 1));
		this.shellPick.layout(w, h, this.stage.x + cx * sk, this.stage.y + cy * sk, sk * (this.layoutType === 'portrait' ? 0.82 : 1));
		this.transition.layout(w, h);
		this.flashG.clear().rect(0, 0, w, h).fill(0xffffff);
	}

	update(dt: number) {
		anim.update(dt);
		const real = Math.min(dt, 50);
		this.bg.reduced = this.mascot.reduced = this.hooks.reducedMotion();
		this.mascot.speed = this.hooks.speed();
		// Maw's lure lights the painted glints and opens the anemones near it
		this.bg.setLight(this.mascot.root.alpha > 0.5 && this.mascot.root.visible ? this.mascot.lurePoint() : null, 0.7 + this.mascot.excitement * 0.6);
		{
			const m = this.mascot.root;
			const shown = m.alpha > 0.5 && m.visible;
			this.bg.setBody(shown ? this.mascot.centreGlobal() : null, shown ? this.mascot.lurePoint() : null, this.mawH * m.worldTransform.a, 0.6 + this.mascot.excitement);
		}
		this.bg.update(real);
		this.board.update(real);
		this.mascot.update(real);
		this.lure.update(real);
		this.maxWin.update(real);
		this.flyFx.update(real);
		this.liveTick(real);
		// free-spins mood follows the background grade: frame and tiles tint magenta-violet
		const fz = this.bg.frenzyLevel;
		if (fz !== this.frenzyShown) {
			this.frenzyShown = fz;
			const ch = (a: number, b: number) => Math.round(a + (b - a) * fz);
			this.frameArt.tint = (ch(255, 0xff) << 16) | (ch(255, 0x9a) << 8) | ch(255, 0xf0);
			this.board.setMood(fz);
		}
		// screen shake
		if (this.shakeT > 0 && !this.hooks.reducedMotion()) {
			this.shakeT -= real;
			const a = this.shakeAmt * Math.max(0, this.shakeT / 300);
			this.stage.pivot.set(rand(-a, a), rand(-a, a));
		} else this.stage.pivot.set(0, 0);
		this.applyCamera();
		// idle sparkle so the grid is never dead still
		this.idleT += real;
		if (this.idleT > 380 && !this.board.spinning) {
			this.idleT = 0;
			this.board.randomSparkle();
		}
	}

	/** small ambient life on the static pieces: logo float + glint, frame veins breathe, pearls twinkle */
	private liveTick(dt: number) {
		const reduced = this.hooks.reducedMotion();
		this.liveT += dt / 1000;
		const t = this.liveT;
		if (!reduced) this.logo.y = this.logoY + Math.sin(t * 0.9) * 4;
		if (this.logoSweep && this.logo.texture !== PIXI.Texture.EMPTY) this.logoSweep.update(dt, this.logo.texture.width, this.logo.texture.height);
		this.frameGlow.visible = this.frameArt.texture !== PIXI.Texture.EMPTY;
		const bait = this.bg.baitLevel;
		this.frameGlow.alpha = reduced ? 0 : 0.06 + 0.06 * (0.5 + 0.5 * Math.sin(t * 1.15)) * (1 + this.bg.frenzyLevel + bait * 1.6) + bait * 0.08;
		this.frameGlow.tint = this.bg.frenzyLevel > 0.5 ? 0xff6ad5 : bait > 0.5 ? 0xb07bff : 0x5ff6ff;
		for (const sp of this.pearls) {
			const a = (sp as any).art;
			const k = Math.max(0, Math.sin(t * 1.7 + a.ph));
			sp.alpha = reduced ? 0 : k ** 6 * 0.9;
			sp.rotation = t * 0.6 + a.ph;
		}
	}

	shake(amount: number, ms = 250) {
		this.shakeAmt = Math.max(this.shakeAmt * (this.shakeT > 0 ? 1 : 0), amount);
		this.shakeT = Math.max(this.shakeT, ms);
	}

	/** zoom the world (background + stage) by z around a global point; the bar keeps its place and size */
	setCamera(z: number, focus?: PIXI.PointData) {
		this.cam.z = z;
		if (focus) {
			this.cam.x = focus.x;
			this.cam.y = focus.y;
		}
	}
	private applyCamera() {
		const { z, x, y } = this.cam;
		const b = this.stageBase;
		if (Math.abs(z - 1) < 1e-4) {
			this.stage.scale.set(this.k);
			this.stage.position.set(b.x, b.y);
			this.bg.root.scale.set(1);
			this.bg.root.position.set(0, 0);
			this.uiLayer.scale.set(1);
			this.uiLayer.position.set(0, 0);
			return;
		}
		this.stage.scale.set(this.k * z);
		this.stage.position.set(x + (b.x - x) * z, y + (b.y - y) * z);
		// the parallax backdrop zooms a little less (depth)
		const zb = 1 + (z - 1) * 0.6;
		this.bg.root.scale.set(zb);
		this.bg.root.position.set(x - x * zb, y - y * zb);
		// counter-transform the UI bar so it stays exactly where it was
		this.uiLayer.scale.set(1 / z);
		this.uiLayer.position.set((b.x - this.stage.x) / (this.k * z), (b.y - this.stage.y) / (this.k * z));
	}
	/** a short camera punch toward a point (impacts, big win entry) */
	punch(amount = 0.04, ms = 380, at?: PIXI.PointData) {
		if (this.hooks.reducedMotion()) return;
		const f = at ?? { x: this.screenW / 2, y: this.screenH / 2 };
		this.setCamera(1, f);
		void anim.tween({ duration: ms, ease: ease.linear }, (t) => {
			const k = t < 0.25 ? ease.outCubic(t / 0.25) : 1 - ease.inOutQuad((t - 0.25) / 0.75);
			this.setCamera(1 + amount * k);
		});
	}

	/** game speed changed from the bar: Maw is blown back by the current, the corals lean */
	speedChanged(level: number) {
		this.mascot.speedChanged(level);
		if (level > 0) this.bg.current(-1, 0.6 + level * 0.4);
	}
	betChanged(dir: number, level: number) {
		this.mascot.betChanged(dir, level);
		if (dir > 0) this.bg.winGlow(0.25 + level * 0.4);
	}
	anteToggled(on: boolean) {
		this.mascot.featureToggled(on);
		this.setBait(on);
		if (on) {
			// the bait lights up: a violet wave leaves the lure and the whole trench takes the aura
			this.bg.ripple(this.mascot.lurePoint(), 1.4);
			this.flash(COLORS.violet, 0.28, 520);
		}
	}
	/** Lure Bait state (also called on load when the mode is already on): violet aura through the decor */
	setBait(on: boolean) {
		this.bg.setBait(on);
	}

	flash(color = 0xffffff, alpha = 0.6, ms = 450) {
		if (this.hooks.reducedMotion()) alpha *= 0.3;
		this.flashG.tint = color;
		// a swell, never a one-frame white: quick eased rise (90 ms), long fall; softer than before (review 6)
		alpha *= 0.6;
		const rise = Math.min(0.25, 90 / ms);
		anim.tween({ duration: ms + 90, ease: ease.linear }, (t) => {
			this.flashG.alpha = t < rise ? alpha * ease.inOutSine(t / rise) : alpha * (1 - ease.outCubic((t - rise) / (1 - rise)));
		});
	}

	/** board-local -> scene root coordinates */
	boardToRoot(p: { x: number; y: number }) {
		return this.root.toLocal(this.board.root.toGlobal(new PIXI.Point(p.x, p.y)));
	}

	/** board cell (padded row index) -> global point, for Maw's gaze */
	private cellGlobal(reel: number, row: number) {
		return this.board.root.toGlobal(new PIXI.Point(cellX(reel), cellY(row)));
	}

	private onReelStop(r: number) {
		const next = (this.anticipation[r + 1] ?? 0) > 0;
		// a tease holds the whole trench's breath: rays dim, glints fade, the water almost stops
		if (next) this.bg.setTension(0.5 + 0.12 * r);
		this.mascot.reelStop(this.cellGlobal(next ? r + 1 : r, 3), next);
	}

	private onSpecialLand(raw: RawSymbol, reel: number, row: number) {
		this.mascot.spotted(this.cellGlobal(reel, row), raw.name === 'M' ? 1 : 0.6);
		if (raw.name === 'S') {
			// each further pearl lands a step higher and louder, and every pearl already down pulses with it
			const n = this.scatterSeen++;
			this.hooks.sfx('sfx_scatter_land', { rate: Math.min(1.6, 1 + 0.12 * n) });
			this.board.columnFlash(reel, COLORS.cyan, 0.45);
			this.board.specialImpact(reel, row, 'pearl');
			this.bg.ripple(this.cellGlobal(reel, row), 0.5 + n * 0.25);
			if (n > 0) this.board.visible((s, r, rw) => s.raw.name === 'S' && !(r === reel && rw === row) && s.pulse(1));
			this.shake(1.2 + n * 0.8, 160);
			this.mascot.flare(0.6 + n * 0.15);
		} else if (raw.name === 'M') {
			this.hooks.sfx('sfx_orb_land');
			this.board.columnFlash(reel, COLORS.violet);
			this.board.specialImpact(reel, row, 'orb');
			this.shake(1.6, 140);
		}
	}

	// ------------------------------------------------------------------ events

	preSpin() {
		this.banner.hide();
		this.mascot.crouch();
		// Maw's dart pushes a current through the trench toward the board
		if (this.hooks.speed() < 2) this.bg.current(this.place.mascot.x > this.place.board.x ? -1 : 1, 0.7);
		return this.board.preSpin();
	}

	stop() {
		// while the ABYSS FEAST shells wait, the spin button / space bar opens one
		if (this.picking) {
			this.shellPick.pickForPlayer();
			return;
		}
		this.board.stop();
	}

	async reveal(ev: RevealEvent) {
		this.lastSpinWin = 0;
		this.tumbleStep = 0;
		this.scatterSeen = 0;
		this.banner.hide();
		if (ev.gameType === 'freegame' && !this.inFreeSpins) this.enterFreeSpinsVisual();
		// same reels the board teases (RGS array, minus reels where one more pearl changes nothing)
		this.anticipation = effectiveAnticipation(ev).map(Number);
		this.mascot.excitement = this.anticipation.some(Boolean) ? 0.8 : this.inFreeSpins ? 0.5 : 0.1;
		const teased = this.anticipation.some(Boolean);
		await this.board.spin(ev);
		this.bg.setTension(0);
		this.anticipation = [];
		this.mascot.relax();
		if (teased) {
			const pearls = ev.board.reduce((a, col) => a + col.slice(1, -1).filter((s) => s?.name === 'S').length, 0);
			this.mascot.settled(pearls >= (ev.gameType === 'freegame' ? 3 : 4));
		}
		this.mascot.excitement = this.inFreeSpins ? 0.5 : 0.1;
	}

	private mawH = 400;
	async winInfo(ev: { totalWin: number; wins: WinEntry[] }) {
		this.mascot.flare(0.7);
		const sizes = ev.wins.map((w) => w.positions.length);
		const isBig = Math.max(...sizes) >= 12;
		// Maw snaps at the swarm
		// Maw lunges at the biggest swarm and bites it
		const big = ev.wins.reduce((a, w) => (w.positions.length > (a?.positions.length ?? 0) ? w : a), ev.wins[0]);
		if (big?.positions.length) {
			const n = big.positions.length;
			const cx = big.positions.reduce((a, p) => a + p.reel, 0) / n;
			const cy = big.positions.reduce((a, p) => a + p.row, 0) / n;
			const at = this.board.root.toGlobal(new PIXI.Point(cellX(cx), cellY(cy)));
			this.mascot.bite(at);
			// the bite sends a ring of water through the corals
			this.bg.ripple(at, 0.5 + Math.min(1.2, n / 14));
			this.bg.winGlow(0.3 + Math.min(0.6, n / 20));
		}
		if (isBig) this.shake(3, 200);
		await this.board.showWins(ev.wins, this.tumbleStep);
	}

	async updateTumbleWin(amount: number) {
		this.lastSpinWin = amount;
		this.banner.setLabel(this.inFreeSpins ? 'SPIN WIN' : 'WIN');
		// the swarm values fly into the banner while it counts up
		const target = this.board.topLayer.toLocal(this.banner.root.toGlobal(new PIXI.Point(0, 0)));
		const fly = this.board.flyLabels(target, this.hooks.turbo() ? 220 : 340);
		await sleep(this.hooks.turbo() ? 120 : 200);
		const step = this.tumbleStep++;
		this.mascot.cascade(step);
		await Promise.all([fly, this.banner.setAmount(this.hooks.bookToCurrency(amount), true, step)]);
	}

	async tumbleBoard(ev: { explodingSymbols: Position[]; newSymbols: RawSymbol[][] }) {
		await this.board.tumble(ev.explodingSymbols, ev.newSymbols);
	}

	/** Base game: orbs light up one by one, their values fly together into a sum that slams onto the win. */
	async boardMultiplier(ev: { multInfo: { positions: (Position & { multiplier: number })[] }; winInfo: { tumbleWin: number; boardMult: number; totalWin: number } }) {
		const pos = ev.multInfo.positions;
		const k = this.hooks.turbo() ? 0.5 : 1;
		// the sum builds in the middle of the board, over the dimmed grid, so it reads on its own
		const target = this.boardToRoot({ x: BOARD_W / 2, y: BOARD_H / 2 });
		this.orbSumText.position.copyFrom(target);
		this.board.visible((s) => s.setDim(!s.isOrb));
		let sum = 0;
		this.hooks.sfx('sfx_orb_charge');
		for (let i = 0; i < pos.length; i++) {
			const p = pos[i];
			const s = this.board.symbolAt(p);
			if (!s) continue;
			s.pulse(1);
			await this.flyOrb(p, target, 420 * k, false);
			sum += p.multiplier;
			this.orbSumText.text = `×${sum}`;
			this.hooks.sfx('sfx_orb_add', { rate: Math.min(1.5, 1 + 0.1 * i) });
			// every addition thumps a bit harder; the first one grows out of the orb's light (no one-frame pop)
			const big = 1.5 + 0.12 * i;
			const first = i === 0;
			if (first) this.orbSumText.alpha = 0;
			anim.tween({ duration: first ? 320 : 260, ease: ease.linear }, (t) => {
				if (first) {
					const u = Math.min(1, t / 0.35);
					this.orbSumText.alpha = ease.outQuad(u);
					this.orbSumText.scale.set(this.k * (t < 0.35 ? 0.6 + (big - 0.6) * ease.outQuad(u) : big - (big - 1.1) * ease.outBack((t - 0.35) / 0.65)));
				} else this.orbSumText.scale.set(this.k * (big - (big - 1.1) * ease.outBack(t)));
			});
			if (!first) this.orbSumText.alpha = 1;
			this.shake(1.5 + i * 0.6, 120);
		}
		await sleep(260 * k);
		// the sum itself flies down and stamps onto the banner; the win then counts up to the multiplied total
		const from = this.root.toGlobal(this.orbSumText.position);
		this.orbSumText.alpha = 0;
		await this.banner.slam(ev.winInfo.boardMult, this.hooks.bookToCurrency(ev.winInfo.totalWin), from);
		this.board.visible((s) => s.setDim(false));
	}

	/** Free spins: every orb on the board flies into Maw's mouth; the Lure grows. */
	async lureCollect(ev: { positions: (Position & { multiplier: number })[]; added: number; lure: number }) {
		if (!ev.positions.length) {
			// super frenzy start: meter already lit
			this.lure.set(ev.lure);
			await this.lure.bump(ev.lure);
			return;
		}
		const k = this.hooks.turbo() ? 0.55 : 1;
		this.mascot.open(0.85);
		this.mascot.excitement = 1;
		this.hooks.sfx('sfx_maw_open');
		let lure = ev.lure - ev.added;
		const mouth = this.root.toLocal(this.mascot.mouthPoint());
		const flights = ev.positions.map(async (p, i) => {
			await sleep(i * 160 * k);
			const s = this.board.symbolAt(p);
			if (s) s.taken = true;
			this.mascot.lookAt(this.cellGlobal(p.reel, p.row), 300, 2);
			await this.flyOrb(p, mouth, 620 * k, true, s);
			lure += p.multiplier;
			this.lure.bump(lure);
			this.hooks.sfx('sfx_maw_gulp');
			this.mascot.flare(1);
			this.shake(2.5, 140);
		});
		await Promise.all(flights);
		await this.mascot.chomp();
		this.hooks.sfx('sfx_maw_chomp');
		this.lure.set(ev.lure);
		this.mascot.excitement = 0.5;
	}

	/** Free spins: the Lure multiplies the spin win. */
	async lureApply(ev: { lure: number; baseWin: number; totalWin: number }) {
		const from = this.root.toLocal(this.lure.root.toGlobal(new PIXI.Point(0, 0)));
		const to = this.root.toLocal(this.banner.root.toGlobal(new PIXI.Point(150, 0)));
		this.mascot.flare(1.4);
		this.hooks.sfx('sfx_lure_beam');
		await this.beam(from, to, COLORS.magenta, this.hooks.turbo() ? 220 : 420);
		this.shake(5, 260);
		// no full-screen wash: slam() glows and punches the win plaque locally
		await this.banner.slam(ev.lure, this.hooks.bookToCurrency(ev.totalWin), this.root.toGlobal(from));
	}

	private async flyOrb(p: Position, to: PIXI.PointData, ms: number, swallow: boolean, symbol = this.board.symbolAt(p)) {
		if (!symbol) return;
		const ghost = symbol.makeGhost();
		const from = this.boardToRoot(this.board.cellCenter(p));
		ghost.position.copyFrom(from);
		ghost.scale.set(this.k * this.place.board.s);
		this.flyLayer.addChild(ghost);
		const base = ghost.scale.x;
		const ctrl = { x: (from.x + to.x) / 2 + rand(-80, 80) * this.k, y: Math.min(from.y, to.y) - 160 * this.k };
		const tint = symbol.tint;
		await anim.tween({ duration: ms, ease: ease.inOutCubic }, (t) => {
			const a = (1 - t) * (1 - t);
			const b = 2 * (1 - t) * t;
			const c = t * t;
			ghost.x = a * from.x + b * ctrl.x + c * to.x;
			ghost.y = a * from.y + b * ctrl.y + c * to.y;
			ghost.scale.set(base * (swallow ? 1 + 0.4 * Math.sin(t * Math.PI) - 0.6 * t * t : 1 + 0.3 * Math.sin(t * Math.PI)));
			if (Math.random() < 0.6)
				this.flyFx.spawn({ texture: fx.spark(), x: ghost.x, y: ghost.y, count: 1, speed: [10, 50], life: [300, 600], size: [10 * this.k, 22 * this.k], tint: [tint, 0xffffff] });
		});
		this.flyFx.spawn({ texture: fx.spark(), x: to.x, y: to.y, count: 14, speed: [100, 300], drag: 0.1, life: [300, 700], size: [10 * this.k, 26 * this.k], tint: [tint, 0xffffff] });
		ghost.destroy({ children: true });
	}

	/**
	 * A wisp of bioluminescence drifting from `from` to `to` on a curve, trailing glow motes and bubbles
	 * (no straight beam: hard light lines read as lasers, off-theme for the abyss).
	 */
	private async beam(from: PIXI.PointData, to: PIXI.PointData, tint: number, ms: number) {
		const halo = new PIXI.Sprite(fx.glow());
		const core = new PIXI.Sprite(fx.glow());
		for (const s of [halo, core]) {
			s.anchor.set(0.5);
			s.blendMode = 'add';
			this.flyLayer.addChild(s);
		}
		halo.tint = tint;
		core.tint = 0xffffff;
		const k = this.k;
		const side = Math.random() < 0.5 ? -1 : 1;
		const mx = (from.x + to.x) / 2;
		const my = (from.y + to.y) / 2;
		const dx = to.x - from.x;
		const dy = to.y - from.y;
		const len = Math.hypot(dx, dy) || 1;
		// control point off the straight line: a soft arc
		const ctrl = { x: mx - (dy / len) * len * 0.28 * side, y: my + (dx / len) * len * 0.28 * side - 40 * k };
		const dur = ms * 1.6;
		await anim.tween({ duration: dur, ease: ease.inOutQuad }, (t) => {
			const a = (1 - t) * (1 - t);
			const b2 = 2 * (1 - t) * t;
			const c = t * t;
			const x = a * from.x + b2 * ctrl.x + c * to.x;
			const y = a * from.y + b2 * ctrl.y + c * to.y;
			const wob = Math.sin(t * Math.PI * 6) * 6 * k;
			halo.position.set(x + wob, y);
			core.position.set(x + wob, y);
			const pulse = 1 + 0.15 * Math.sin(t * Math.PI * 10);
			halo.scale.set((70 * k * pulse) / 256);
			core.scale.set((24 * k * pulse) / 256);
			halo.alpha = 0.75;
			core.alpha = 0.9;
			if (Math.random() < 0.7)
				this.flyFx.spawn({ texture: fx.glow(), x, y, count: 1, speed: [5, 25], life: [400, 800], size: [14 * k, 30 * k], endSizeRatio: 0.2, tint: [tint], alpha: 0.5 });
			if (Math.random() < 0.25)
				this.flyFx.spawn({ texture: fx.bubble(), x, y, count: 1, angle: -Math.PI / 2, cone: 0.6, speed: [30, 80], gravity: -60, life: [700, 1200], size: [8 * k, 16 * k], tint: [0xffffff], alpha: 0.6, blend: 'normal' });
		});
		this.flyFx.spawn({ texture: fx.glow(), x: to.x, y: to.y, count: 10, speed: [60, 200], drag: 0.15, life: [400, 800], size: [16 * k, 36 * k], endSizeRatio: 0.2, tint: [tint, 0xffffff], alpha: 0.6 });
		await anim.tween({ duration: 180 }, (t) => {
			halo.alpha = 0.75 * (1 - t);
			core.alpha = 0.9 * (1 - t);
			halo.scale.set(((70 + 60 * t) * k) / 256);
		});
		halo.destroy();
		core.destroy();
	}

	private enterFreeSpinsVisual() {
		this.inFreeSpins = true;
		this.bg.setFrenzy(true, true);
		this.lure.root.visible = true;
		this.fsCounter.root.visible = !this.fsInBar;
		this.maxWin.root.visible = false;
		this.mascot.excitement = 0.5;
	}

	private exitFreeSpinsVisual() {
		this.inFreeSpins = false;
		this.bg.setFrenzy(false, true);
		this.lure.root.visible = false;
		this.fsCounter.root.visible = false;
		this.maxWin.root.visible = !!this.place.maxWin;
		this.lure.set(0);
		this.mascot.excitement = 0.1;
	}

	/**
	 * The scatters woke him: Maw shoots off his post and swims one fast lap all around the machine
	 * (over the top, down the far side, under the board, up his side) trailing bubbles, then back home.
	 */
	private async mawLap(turbo: boolean) {
		if (this.hooks.reducedMotion()) return;
		const p = this.place.mascot;
		const b = this.place.board;
		const k = p.h / 613;
		const hw = (BOARD_W * b.s) / 2 + FRAME_FIT.pad;
		const hh = (BOARD_H * b.s) / 2 + FRAME_FIT.pad;
		// keep his body on screen: rig origin at least ~a half fish from the visible edges
		const vx0 = -this.stage.x / this.k + 260 * k;
		const vx1 = (this.screenW - this.stage.x) / this.k - 260 * k;
		const vy0 = -this.stage.y / this.k + 170 * k;
		const vy1 = (this.screenH - this.stage.y) / this.k - 150 * k;
		const cx = (x: number) => Math.max(vx0, Math.min(vx1, x));
		const cy = (y: number) => Math.max(vy0, Math.min(vy1, y));
		const right = p.x >= b.x;
		const sx = right ? 1 : -1;
		const out = 70 * k;
		// an orbit in depth: over the top he swims BEHIND the machine (small, fogged, peeking over the frame),
		// round the far side, then back IN FRONT along the bottom (big, close to the glass) and home
		const wp = [
			{ x: b.x + sx * hw * 0.6, y: b.y - hh - out * 1.3 },
			{ x: b.x - sx * hw * 0.5, y: b.y - hh - out * 1.5 },
			{ x: b.x - sx * (hw + out * 2.6), y: b.y - hh * 0.1 },
			{ x: b.x - sx * hw * 0.45, y: b.y + hh + out * 0.3 },
			{ x: b.x + sx * hw * 0.5, y: b.y + hh + out * 0.5 },
			{ x: b.x + sx * (hw + out * 2.4), y: b.y + hh * 0.1 },
		].map((q) => this.stage.toGlobal(new PIXI.Point(cx(q.x), cy(q.y))));
		this.hooks.sfx('sfx_fs_dive', { volume: 0.7 });
		this.mascot.flare(1.5);
		const ms = turbo ? 1200 : 2000; // was 2800: the top leg (behind the machine) left ~1.5 s with Maw out of sight
		const trail = setInterval(() => this.mascot.bubbles(2, 0.6), turbo ? 90 : 120);
		const st = this.stage;
		const home = st.getChildIndex(this.mascot.root);
		const front = home;
		const behind = Math.max(0, st.getChildIndex(this.frameLayer));
		const bTop = this.stage.toGlobal(new PIXI.Point(b.x, b.y - hh)).y;
		const bMid = this.stage.toGlobal(new PIXI.Point(b.x, b.y)).y;
		const span = Math.max(1, bMid - bTop);
		let done = false;
		const step = () => {
			if (done) return;
			const g = this.mascot.centreGlobal();
			// depth from height: above the board = far behind it, below = near; in between = the machine's plane
			const z = Math.max(-1, Math.min(0.75, (g.y - bMid) / span));
			this.mascot.setDepth(z);
			const want = z < -0.55 ? behind : front;
			if (st.getChildIndex(this.mascot.root) !== want) st.setChildIndex(this.mascot.root, want);
			requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
		await this.mascot.lap(wp, ms);
		done = true;
		st.setChildIndex(this.mascot.root, home);
		this.mascot.setDepth(null);
		clearInterval(trail);
	}

	/**
	 * The scatters woke him: a lap round the machine, then he rears back and lunges at the camera with his
	 * jaws as wide as they go (authored 'swallow' clip) while he swims toward the board and grows.
	 */
	private async mawCharge() {
		const p = this.place.mascot;
		const m = this.mascot.root;
		const dx = (this.place.board.x - p.x) * 0.32;
		const dy = (this.place.board.y - p.y) * 0.2;
		this.mascot.excitement = 1;
		const turbo = this.hooks.turbo();
		await this.mawLap(turbo);
		this.hooks.sfx('sfx_maw_open');
		void this.mascot.play('swallow');
		this.mascot.flare(2);
		this.bg.current(p.x > this.place.board.x ? -1 : 1, 1.4);
		// rear back (clip 0..0.35 s) then the lunge drives him at the glass
		await sleep(turbo ? 200 : 380);
		this.hooks.sfx('sfx_fs_dive');
		this.bg.ripple(this.mascot.mouthPoint(), 2);
		await anim.tween({ duration: turbo ? 300 : 420, ease: ease.inCubic }, (t) => {
			m.position.set(p.x + dx * t, p.y + dy * t);
			this.mascot.setHeight(p.h * (1 + 0.45 * t));
		});
		this.shake(6, 380);
	}
	private mawSettle() {
		this.mascot.stopClip();
		this.mascot.relax();
		const p = this.place.mascot;
		this.mascot.root.position.set(p.x, p.y);
		this.mascot.setHeight(p.h);
	}

	async freeSpinTrigger(ev: { totalFs: number; positions: Position[] }, kind: FsKind) {
		this.superMode = kind !== 'normal';
		// the base board that triggered: shown again on the way out (the last free spin's board keeps
		// the swallowed orbs as empty shells, which read as a missing symbol in the base game)
		this.fsEntryBoard = this.board.cells.map((r) => r.map((s) => s.raw));
		this.hooks.sfx('sfx_scatter_win');
		this.board.visible((s) => s.setDim(s.raw.name !== 'S'));
		// the clams burst open (authored video clip) while they pulse
		for (const p of ev.positions) this.board.symbolAt(p)?.win(0);
		// every pearl sends its own ring of light through the trench
		ev.positions.forEach((p, i) => setTimeout(() => this.bg.ripple(this.boardToRoot(this.board.cellCenter(p)), 1), i * 90));
		// pearls pulse while Maw charges at the grid, jaws wide
		await Promise.all([...ev.positions.map((p) => this.board.symbolAt(p)?.pulse(3)), this.mawCharge()]);
		this.bg.erupt(2);
		this.banner.hide();
		let intro: Promise<void> = Promise.resolve();
		const turbo = this.hooks.turbo();
		// THE SWALLOW: the dark closes onto his open mouth while the camera rushes into it ...
		const mouth = () => this.mascot.mouthPoint();
		const focus = mouth();
		this.setCamera(1, focus);
		await this.transition.iris({
			closeAt: mouth,
			openAt: () => this.boardToRoot({ x: BOARD_W / 2, y: BOARD_H / 2 }),
			tint: COLORS.magenta,
			closeMs: turbo ? 420 : 620,
			openMs: turbo ? 520 : 820,
			onClose: (t) => this.setCamera(1 + 0.9 * t, focus),
			midpoint: () => {
				this.hooks.sfx('sfx_fs_dive');
				this.board.clearWins();
				this.mawSettle();
				this.enterFreeSpinsVisual();
				// ABYSS FEAST: the count stays hidden until the shell reveals it (no spoiler in the bar or plaque)
				this.fsTotal = kind === 'feast' ? 0 : ev.totalFs;
				this.fsCurrent = 0;
				this.fsCounter.set(0, this.fsTotal);
				this.lure.set(0);
				this.hooks.music('bgm_freespin');
				// ... and opens inside the frenzy: the camera settles from close in, the water still surging
				this.setCamera(1.22, { x: this.screenW / 2, y: this.screenH * 0.46 });
				this.bg.current(1, 1.6);
				// the intro panel rises while the iris opens
				intro = sleep(260).then(async () => {
					// ABYSS FEAST: the player opens a shell on the catch the RGS drew, then the usual award
					if (kind === 'feast') {
						this.picking = true;
						try {
							await this.shellPick.run(ev.totalFs, { auto: this.hooks.autoplay() || !!this.hooks.replay?.(), turbo: turbo });
						} finally {
							this.picking = false;
						}
					}
					this.fsTotal = ev.totalFs;
					this.fsCounter.set(0, ev.totalFs);
					this.fsCounter.bump();
					this.hooks.sfx('sfx_fs_intro');
					const lure = FEAST_CATCHES.find((c) => c[0] === ev.totalFs)?.[1];
					return this.fsPanel.intro(ev.totalFs, kind, this.hooks.autoplay(), kind === 'feast' && lure ? `The Lure starts at ×${lure} and never resets` : undefined);
				});
			},
			onOpen: (t) => this.setCamera(1.22 - 0.22 * t),
		});
		this.setCamera(1);
		void this.mascot.play('dance');
		await intro;
	}

	async freeSpinRetrigger(ev: { totalFs: number; positions: Position[] }) {
		const extra = ev.totalFs - this.fsTotal;
		this.fsTotal = ev.totalFs;
		this.hooks.sfx('sfx_scatter_win');
		await Promise.all(ev.positions.map((p) => this.board.symbolAt(p)?.pulse(2)));
		// pearls fire into the counter
		// into the side counter when shown, else towards the console (TOTAL WIN / FREE SPINS LEFT)
		const wr = this.place.winReadout;
		const to = this.fsCounter.root.visible
			? this.root.toLocal(this.fsCounter.root.toGlobal(new PIXI.Point(0, 0)))
			: this.root.toLocal(this.stage.toGlobal(new PIXI.Point(wr.x, wr.y)));
		await Promise.all(ev.positions.map((p) => this.beam(this.boardToRoot(this.board.cellCenter(p)), to, 0xbff9ff, 380)));
		this.fsCounter.set(this.fsCurrent, this.fsTotal);
		this.fsCounter.bump();
		this.hooks.sfx('sfx_fs_retrigger');
		await this.fsPanel.retrigger(extra);
	}

	updateFreeSpin(ev: { amount: number; total: number }) {
		this.fsCurrent = ev.amount + 1;
		this.fsTotal = ev.total;
		this.fsCounter.set(this.fsCurrent, ev.total);
		this.fsCounter.bump();
	}

	async freeSpinEnd(ev: { amount: number }) {
		this.banner.hide();
		this.hooks.sfx('sfx_fs_outro');
		const x = ev.amount / 100;
		if (x >= 15) {
			await this.bigWinFor(ev.amount, x >= this.hooks.wincapX);
		}
		await this.fsPanel.outro(this.hooks.bookToCurrency(ev.amount), this.fsTotal);
		const turbo = this.hooks.turbo();
		const centre = { x: this.screenW / 2, y: this.screenH * 0.46 };
		let spitAt = this.mascot.mouthPoint();
		// the frenzy swallows itself into the middle of the board, then Maw spits the player back out
		this.setCamera(1, centre);
		await this.transition.iris({
			closeAt: () => centre,
			openAt: () => spitAt,
			tint: COLORS.cyan,
			closeMs: turbo ? 400 : 560,
			openMs: turbo ? 560 : 900,
			onClose: (t) => this.setCamera(1 - 0.12 * t, centre),
			midpoint: () => {
				this.exitFreeSpinsVisual();
				// resumed bonus (no trigger seen): re-settling the last board at least refills the shells
				this.board.settle(this.fsEntryBoard ?? this.board.cells.map((r) => r.map((s) => s.raw)));
				this.fsEntryBoard = null;
				this.hooks.music('bgm_main');
				this.mawSettle();
				spitAt = this.mascot.mouthPoint();
				this.setCamera(1.3, spitAt);
				void this.mascot.play('spit');
				this.bg.ripple(spitAt, 2);
				this.bg.current(this.place.mascot.x > this.place.board.x ? -1 : 1, 1.5);
				this.bg.erupt(1.5);
			},
			onOpen: (t) => this.setCamera(1.3 - 0.3 * t),
		});
		this.setCamera(1);
	}

	async setWin(ev: { amount: number }) {
		const x = ev.amount / 100;
		if (x <= 1) {
			// UK: no celebration for a win not above the stake
			await sleep(this.hooks.turbo() ? 80 : 220);
			return;
		}
		if (x >= 15 && !this.inFreeSpins) {
			await this.bigWinFor(ev.amount, x >= this.hooks.wincapX);
			return;
		}
		if (x >= 15 && this.inFreeSpins) {
			// in free spins keep the round moving: quick flourish, full show at the end
			this.mascot.celebrate(1);
			this.flash(COLORS.magenta, 0.3);
			this.shake(5, 300);
			this.hooks.sfx('sfx_win_medium');
			await sleep(this.hooks.turbo() ? 300 : 800);
			return;
		}
		this.mascot.happy(x >= 5 ? 1 : 0.4, this.stage.toGlobal(new PIXI.Point(this.place.winReadout.x, this.place.winReadout.y)));
		this.bg.winGlow(x >= 5 ? 1 : 0.5);
		if (x >= 5) {
			this.punch(0.025, 360, this.banner.root.toGlobal(new PIXI.Point(0, 0)));
			this.bg.ripple(this.banner.root.toGlobal(new PIXI.Point(0, 0)), 1);
		}
		this.hooks.sfx(x >= 5 ? 'sfx_win_medium' : 'sfx_win_small');
		// the win streams from the banner into the console WIN readout (filled a static pause)
		await this.winTransfer(x >= 5 ? 22 : 12);
		await sleep(this.hooks.turbo() ? 60 : x >= 5 ? 220 : 80);
	}

	/** A stream of sparks along an arc from the win banner to the console WIN readout. */
	private async winTransfer(n: number) {
		const fromS = this.banner.root.position;
		const toS = this.place.winReadout;
		const from = this.root.toLocal(this.stage.toGlobal(new PIXI.Point(fromS.x, fromS.y)));
		const to = this.root.toLocal(this.stage.toGlobal(new PIXI.Point(toS.x, toS.y)));
		const ctrl = new PIXI.Point((from.x + to.x) / 2, Math.min(from.y, to.y) - 120 * this.k);
		const turbo = this.hooks.turbo();
		const count = this.hooks.reducedMotion() ? Math.ceil(n / 3) : n;
		const dur = turbo ? 260 : 440;
		const jobs: Promise<void>[] = [];
		this.banner.root.scale.set(this.place.banner.s * 1.08);
		anim.tween({ duration: 260, ease: ease.outQuad }, (t) => this.banner.root.scale.set(this.place.banner.s * (1.08 - 0.08 * t)));
		// a copy of the banner amount rides the stream and lands in the console WIN readout
		const src = this.banner.amountText;
		const ghost = makeText(src.text, 44, { aqua: true });
		// GText is pivoted by its padding: start from the visible glyphs' centre, not the local origin
		const gb = src.getBounds();
		const g0 = this.root.toLocal(new PIXI.Point(gb.x + gb.width / 2, gb.y + gb.height / 2));
		const s0 = this.k * this.place.banner.s;
		ghost.position.copyFrom(g0);
		ghost.scale.set(s0);
		this.flyLayer.addChild(ghost);
		const gctrl = new PIXI.Point((g0.x + to.x) / 2, Math.min(g0.y, to.y) - 140 * this.k);
		const ghostFly = anim
			.tween({ duration: dur + 80, delay: turbo ? 40 : 90, ease: ease.inOutCubic }, (t) => {
				const u = 1 - t;
				ghost.x = u * u * g0.x + 2 * u * t * gctrl.x + t * t * to.x;
				ghost.y = u * u * g0.y + 2 * u * t * gctrl.y + t * t * to.y;
				ghost.scale.set(s0 * (1 + 0.25 * Math.sin(t * Math.PI) - 0.45 * t));
				ghost.alpha = t > 0.8 ? (1 - t) / 0.2 : 1;
			})
			.then(() => ghost.destroy());
		for (let i = 0; i < count; i++) {
			const sp = new PIXI.Sprite(i % 3 ? fx.spark() : fx.glow());
			sp.anchor.set(0.5);
			sp.blendMode = 'add';
			sp.tint = i % 2 ? COLORS.cyan : 0xffd27a;
			const jx = rand(-60, 60) * this.k;
			const jy = rand(-12, 12) * this.k;
			const size = (i % 3 ? rand(18, 30) : rand(40, 60)) * this.k;
			this.flyLayer.addChild(sp);
			sp.alpha = 0;
			jobs.push(
				anim
					.tween({ duration: dur, delay: i * (turbo ? 8 : 16), ease: ease.inOutQuad }, (t) => {
						const u = 1 - t;
						sp.x = u * u * (from.x + jx) + 2 * u * t * ctrl.x + t * t * to.x;
						sp.y = u * u * (from.y + jy) + 2 * u * t * ctrl.y + t * t * to.y;
						sp.alpha = Math.min(1, t * 5) * (t > 0.85 ? (1 - t) / 0.15 : 1);
						sp.width = sp.height = size * (1 - 0.5 * t);
					})
					.then(() => sp.destroy()),
			);
		}
		await Promise.all([...jobs, ghostFly]);
		this.banner.hide();
		// arrival flash on the readout
		this.flyFx.spawn({ texture: fx.spark(), x: to.x, y: to.y, count: 10, speed: [60, 180], life: [250, 450], size: [10, 20].map((v) => v * this.k) as [number, number], tint: [COLORS.cyan, 0xffffff] });
	}

	private async bigWinFor(bookAmount: number, isMax: boolean) {
		this.hooks.music('bgm_bigwin');
		// Maw darts off screen (the big-win screen has its own fly-past Maw: one Maw at a time), the camera punches in
		const m = this.mascot.root;
		const p = this.place.mascot;
		const side = p.x > this.place.board.x ? 1 : -1;
		const offX = side > 0 ? (this.screenW - this.stage.x) / this.k + 420 : -this.stage.x / this.k - 420;
		void this.mascot.play('spinWhip');
		this.punch(0.05, 520);
		this.bg.ripple({ x: this.screenW / 2, y: this.screenH * 0.46 }, 1.6);
		void anim.tween({ duration: 380, delay: 160, ease: ease.inBack }, (t) => {
			m.x = p.x + (offX - p.x) * t;
			m.y = p.y - 120 * Math.sin(t * Math.PI);
		}).then(() => (m.visible = false));
		await this.bigWin.play(this.hooks.bookToCurrency(bookAmount), bookAmount / 100, isMax, this.hooks.turbo() ? 0.6 : 1);
		// ... and swims back in to his post, proud
		m.visible = true;
		m.alpha = 1;
		this.bg.current(-side, 1);
		await anim.tween({ duration: 520, ease: ease.outBack }, (t) => {
			m.x = offX + (p.x - offX) * t;
			m.y = p.y + 60 * Math.sin(t * Math.PI);
		});
		void this.mascot.play('puff');
		this.hooks.music(this.inFreeSpins ? 'bgm_freespin' : 'bgm_main');
	}

	async wincap() {
		// additive full-screen layer: kept low so it tints instead of clipping the scene to white
		this.flash(COLORS.amber, 0.3, 900);
		this.shake(12, 700);
		this.bg.erupt(3);
		this.mascot.roar(1500);
		this.mascot.celebrate(4);
		this.hooks.sfx('sfx_maxwin');
		await sleep(900);
	}

	finalWin(amount: number) {
		if (amount === 0) {
			this.deadStreak++;
			this.mascot.noWin();
			// a dry spell bores Maw: sleepy lid, sinks a little, yawns more (any win wakes it)
			if (this.deadStreak >= 5) this.mascot.setBored(Math.min(1, (this.deadStreak - 4) / 4));
		} else {
			this.deadStreak = 0;
			this.mascot.wake();
		}
	}

	/** Restore free-spin HUD when resuming an unfinished round. */
	restoreFreeSpins(cur: number, total: number, lure: number) {
		this.enterFreeSpinsVisual();
		this.fsCurrent = cur;
		this.fsTotal = total;
		this.fsCounter.set(cur, total);
		this.lure.set(lure);
		this.hooks.music('bgm_freespin');
	}
}

/** Opening of frame.png in its own pixels (tools: measured after keying). */
export const FRAME_FIT = { holeX: 125, holeY: 177, holeW: 1350, holeH: 1006, pad: 10 };
export { cellX, cellY, C };
