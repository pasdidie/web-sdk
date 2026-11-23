import * as PIXI from 'pixi.js';

/**
 * A looping "stacked alpha" video (tools/assets/alpha_video.py): the top half of each frame is the keyed
 * colour (premultiplied on black), the bottom half the alpha matte. Drawn as a quad with a small shader,
 * so a big character runs at full resolution and native 24 fps for ~1 MB, where a sprite sheet would
 * need tens of MB of texture memory. Local space: (0,0)-(w,h) in output pixels (see videos.json).
 */
export type AlphaVideoMeta = { w: number; h: number; fps: number; dur: number; loop: boolean; ref: number[] };

const vertex = `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
	mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
	gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
	vUV = aUV;
}`;

const fragment = `
in vec2 vUV;
uniform sampler2D uTexture;
uniform vec4 uColor;
void main() {
	vec3 c = texture2D(uTexture, vec2(vUV.x, vUV.y * 0.5)).rgb;
	float a = texture2D(uTexture, vec2(vUV.x, 0.5 + vUV.y * 0.5)).r;
	a = clamp((a - 0.03) * 1.04, 0.0, 1.0);
	gl_FragColor = vec4(min(c, vec3(a)), a) * uColor;
}`;

const wgsl = `
struct GlobalUniforms { uProjectionMatrix: mat3x3<f32>, uWorldTransformMatrix: mat3x3<f32>, uWorldColorAlpha: vec4<f32>, uResolution: vec2<f32>, }
struct LocalUniforms { uTransformMatrix: mat3x3<f32>, uColor: vec4<f32>, uRound: f32, }
@group(0) @binding(0) var<uniform> globalUniforms: GlobalUniforms;
@group(1) @binding(0) var<uniform> localUniforms: LocalUniforms;
@group(2) @binding(1) var uTexture: texture_2d<f32>;
@group(2) @binding(2) var uSampler: sampler;
struct VOut { @builtin(position) position: vec4<f32>, @location(0) vUV: vec2<f32>, };
@vertex fn mainVert(@location(0) aPosition: vec2<f32>, @location(1) aUV: vec2<f32>, ) -> VOut {
	let mvp = globalUniforms.uProjectionMatrix * globalUniforms.uWorldTransformMatrix * localUniforms.uTransformMatrix;
	return VOut(vec4<f32>((mvp * vec3<f32>(aPosition, 1.0)).xy, 0.0, 1.0), aUV);
}
@fragment fn mainFrag(@location(0) vUV: vec2<f32>) -> @location(0) vec4<f32> {
	let c = textureSample(uTexture, uSampler, vec2<f32>(vUV.x, vUV.y * 0.5)).rgb;
	var a = textureSample(uTexture, uSampler, vec2<f32>(vUV.x, 0.5 + vUV.y * 0.5)).r;
	a = clamp((a - 0.03) * 1.04, 0.0, 1.0);
	return vec4<f32>(min(c, vec3<f32>(a)), a) * localUniforms.uColor * globalUniforms.uWorldColorAlpha;
}`;

export class AlphaVideo {
	readonly root = new PIXI.Container();
	readonly video: HTMLVideoElement;
	private mesh: PIXI.Mesh<PIXI.Geometry, PIXI.Shader> | null = null;
	ready = false;

	constructor(
		url: string,
		readonly meta: AlphaVideoMeta,
	) {
		const v = document.createElement('video');
		v.muted = true;
		v.defaultMuted = true;
		v.loop = meta.loop;
		v.playsInline = true;
		v.setAttribute('playsinline', '');
		v.setAttribute('muted', '');
		v.preload = 'auto';
		v.crossOrigin = 'anonymous';
		v.src = url;
		this.video = v;
		v.addEventListener('playing', () => this.build(), { once: true });
		v.addEventListener('loadeddata', () => this.build(), { once: true });
		this.play();
		document.addEventListener('visibilitychange', () => {
			if (!document.hidden && this.ready && v.paused && meta.loop) this.play();
		});
	}

	play() {
		this.video.play().catch(() => document.addEventListener('pointerdown', () => this.video.play().catch(() => {}), { once: true }));
	}

	private build() {
		if (this.mesh) return;
		const { w, h } = this.meta;
		const src = new PIXI.VideoSource({ resource: this.video, autoPlay: true, loop: this.meta.loop, muted: true, playsinline: true, updateFPS: 0 });
		src.style.scaleMode = 'linear';
		const geometry = new PIXI.Geometry({
			attributes: {
				aPosition: [0, 0, w, 0, w, h, 0, h],
				aUV: [0, 0, 1, 0, 1, 1, 0, 1],
			},
			indexBuffer: [0, 1, 2, 0, 2, 3],
		});
		const shader = PIXI.Shader.from({
			gl: { vertex, fragment },
			gpu: { vertex: { entryPoint: 'mainVert', source: wgsl }, fragment: { entryPoint: 'mainFrag', source: wgsl } },
			resources: { uTexture: src, uSampler: src.style },
		});
		this.mesh = new PIXI.Mesh({ geometry, shader });
		this.root.addChild(this.mesh);
		this.ready = true;
	}
}
