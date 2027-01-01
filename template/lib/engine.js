import * as THREE from 'three';
import { LOOK, flat } from './toon.js';
import { clamp } from './anim.js';
import { drawCaptions } from './captions.js';
const FS = 'varying vec2 vUv; void main(){vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.);}';
const pass = (frag, u) => new THREE.ShaderMaterial({ vertexShader: FS, fragmentShader: 'varying vec2 vUv;\n' + frag, uniforms: u, depthTest: false, depthWrite: false });
/** A scene with sky, one shadow-casting key light and fog. size = half-width of the area that gets shadows. */
export function stage({ sky = ['#bfe3f5', '#5fa9dc'], light = [-4, 9, 6], center = [0, 0, 0], size = 8, fog = null, fogColor = null, shadowTint = null } = {}) {
  const s = new THREE.Scene(), L = new THREE.DirectionalLight('#ffffff', Math.PI);
  L.target.position.set(...center); L.position.set(center[0] + light[0] * size / 4, center[1] + light[1] * size / 4, center[2] + light[2] * size / 4);
  const d = L.position.distanceTo(L.target.position); Object.assign(L.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: d * 2.5 });
  L.castShadow = true; L.shadow.mapSize.set(4096, 4096); L.shadow.bias = -.0004; L.shadow.normalBias = .02 * size / 8; L.shadow.radius = 2;
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), flat(sky[0], { color2: sky[1], side: THREE.BackSide, transparent: false })); dome.renderOrder = -10; dome.frustumCulled = false;
  s.add(L, L.target, dome); s.userData = { dome, light: L, fog: fog || [1e5, 2e5], fogColor: fogColor || sky[0], shadowTint: shadowTint || [.62, .65, .72] };
  return s;
}
export const shadows = o => (o.traverse(m => { if (m.isMesh && !m.material.transparent) m.castShadow = m.receiveShadow = true; }), o);
export class Engine {
  constructor(canvas, W = 1080, H = 1920) {
    this.W = W; this.H = H; const r = this.r = new THREE.WebGLRenderer({ canvas, powerPreference: 'high-performance', preserveDrawingBuffer: true, antialias: false });
    r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = THREE.PCFShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false;
    LOOK.uPx.value = H / 1920;
    const hf = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false };
    this.g = new THREE.WebGLRenderTarget(W, H, { count: 2, type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    this.acc = new THREE.WebGLRenderTarget(W, H, { ...hf, type: THREE.FloatType }); const bw = W >> 2, bh = H >> 2; this.b1 = new THREE.WebGLRenderTarget(bw, bh, hf); this.b2 = new THREE.WebGLRenderTarget(bw, bh, hf);
    r.getContext().getExtension('EXT_float_blend');
    this.cam = new THREE.PerspectiveCamera(32, W / H, .05, 4000); this.qs = new THREE.Scene(); this.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.q.frustumCulled = false; this.qs.add(this.q); this.qc = new THREE.Camera();
    this.cc = document.createElement('canvas'); this.cc.width = W; this.cc.height = H; this.cx = this.cc.getContext('2d'); this.ct = new THREE.CanvasTexture(this.cc); this.ct.colorSpace = THREE.SRGBColorSpace; this.ct.generateMipmaps = false; this.ct.minFilter = THREE.LinearFilter; this.ct.premultiplyAlpha = true;
    const px = new THREE.Vector2(1 / W, 1 / H);
    this.ink = pass(`uniform sampler2D tC,tI; uniform vec2 px; uniform float w,S,far,amt;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 N(vec4 g){vec2 a=g.xy*2.-1.;return vec3(a,sqrt(max(0.,1.-dot(a,a))));}
      void main(){ vec2 q=vUv/px/S; vec2 wb=(vec2(n(q/38.),n(q/38.+50.))-.5)*1.8*S*px; vec2 uv=vUv+wb; vec4 c=texture2D(tI,uv); vec3 cn=N(c);
       float R=w*S*(.75+.5*n(q/60.+9.))*(c.w>0.?mix(1.,.62,smoothstep(far*.25,far,c.z)):1.); float e=0.,zmin=c.z;
       for(int i=0;i<8;i++){ float a=float(i)*.7854; vec2 o=vec2(cos(a),sin(a))*px*R; vec4 s=texture2D(tI,uv+o); zmin=min(zmin,s.z);
         if(abs(s.w-c.w)>.0015&&(s.w>0.||c.w>0.)) e=1.;
         else if(c.w>0.){ vec4 s2=texture2D(tI,uv-o*.7); if(s2.w==c.w){ e=max(e,.8*smoothstep(.35,.7,1.-dot(N(s),N(s2)))); e=max(e,smoothstep(.02,.05,abs(s.z+s2.z-2.*c.z)/c.z)); } } }
       vec3 col=texture2D(tC,vUv).rgb; float f=amt/(1.+pow(zmin/far,2.)); vec3 k=mix(vec3(.006,.008,.022),col*.06,.45);
       gl_FragColor=vec4(mix(col,k,e*f),1.); }`, { tC: { value: this.g.textures[0] }, tI: { value: this.g.textures[1] }, px: { value: px }, w: { value: 1.5 }, S: { value: H / 1920 }, far: { value: 60 }, amt: { value: .92 } });
    this.ink.blending = THREE.CustomBlending; this.ink.blendSrc = THREE.ConstantAlphaFactor; this.ink.blendDst = THREE.OneFactor; this.ink.blendSrcAlpha = THREE.OneFactor; this.ink.blendDstAlpha = THREE.OneFactor; this.ink.transparent = true;
    this.blur = pass(`uniform sampler2D t; uniform vec2 d; uniform float th; void main(){vec3 s=vec3(0.);float W=0.;for(int i=-9;i<=9;i++){float g=exp(-float(i*i)/32.);s+=max(texture2D(t,vUv+d*float(i)).rgb-th,0.)*g;W+=g;}gl_FragColor=vec4(s/W,1.);}`, { t: { value: null }, d: { value: new THREE.Vector2() }, th: { value: 0 } });
    this.out = pass(`uniform sampler2D tA,tB,tT; uniform float bloom,flash,vig,sat; uniform vec3 fc;
      vec3 enc(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));}
      void main(){ vec3 c=texture2D(tA,vUv).rgb+texture2D(tB,vUv).rgb*bloom; c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,sat);
       vec2 p=(vUv-.5)*vec2(.8,1.); c*=1.-vig*smoothstep(.25,.75,length(p)); c=mix(c,fc,flash); vec4 t=texture2D(tT,vUv); c=enc(c); gl_FragColor=vec4(mix(c,enc(t.rgb/max(t.a,1e-4)),t.a),1.); }`,
      { tA: { value: this.acc.texture }, tB: { value: this.b1.texture }, tT: { value: this.ct }, bloom: { value: .5 }, flash: { value: 0 }, vig: { value: .10 }, sat: { value: 1.05 }, fc: { value: new THREE.Color('#ffffff') } });
  }
  fs(m, rt) { this.q.material = m; this.r.setRenderTarget(rt); this.r.render(this.qs, this.qc); }
  aim(s, jx, jy, lx, ly) {
    const c = this.cam; c.fov = s.fov; c.position.set(...s.pos); c.up.set(0, 1, 0); c.lookAt(...s.look); c.rotateZ(s.roll * Math.PI / 180); c.updateMatrixWorld();
    const a = s.aperture || 0; c.translateX(lx * a); c.translateY(ly * a); c.updateMatrixWorld(); c.updateProjectionMatrix(); const P = c.projectionMatrix.elements;
    P[8] += -P[0] * lx * a / s.focus + jx * 2 / this.W; P[9] += -P[5] * ly * a / s.focus + jy * 2 / this.H; c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  }
  shotAt(ep, t) { let r = ep.shots[0]; for (const s of ep.shots) if (t >= s.start - 1e-6) r = s; if (!r.live) { r.live = r.build(); } return r; }
  motion(ep, t, sh) { // how far the image travels while the shutter is open, in px at 1080 wide
    const s = this.shotAt(ep, t), A = s.live.cam(t - s.start), B = s.live.cam(t - s.start + sh); let m = 0;
    const v = new THREE.Vector3(), pr = (C, p) => { this.aim({ ...C, aperture: 0 }, 0, 0, 0, 0); v.set(...p).project(this.cam); return [v.x * 540, v.y * 960]; };
    for (const o of [[0, 0, 0], [.3, .2, 0], [-.2, -.3, .2]]) { const d = Math.hypot(...A.pos.map((x, i) => x - A.look[i])), p = A.look.map((x, i) => x + o[i] * d); const a = pr(A, p), b = pr(B, p); m = Math.max(m, Math.hypot(a[0] - b[0], a[1] - b[1])); }
    return { px: m, k: A.motionBlur ?? 1, blur: A.aperture > 0 };
  }
  /** Render the picture at time t. samples:0 = automatic. */
  render(ep, t, { samples = 0, shutter = 1, captions = true } = {}) {
    const r = this.r, mo = this.motion(ep, t, 1 / 60), v = clamp((mo.px - 8) / 22), sh = shutter * mo.k * v * v * (3 - 2 * v) / 60; // blur fades in between 8 and 30 px per frame of camera speed
    const n = samples || Math.round(clamp(8 + mo.px * sh * 20, mo.blur ? 24 : 8, 40));
    r.setRenderTarget(this.acc); r.setClearColor(0, 0); r.clear(); this.ink.blendAlpha = 1 / n;
    for (let i = 0; i < n; i++) {
      const ti = t + sh * i / n, s = this.shotAt(ep, t), lt = ti - s.start, L = s.live; if (i === 0) { L.update?.(t - s.start, t); r.shadowMap.needsUpdate = true; } // like the reference: only the camera blurs, objects step once per frame
      const C = L.cam(lt), ud = L.scene.userData;
      const rad = Math.sqrt((i + .5) / n), th = i * 2.39996; this.aim(C, ((i * .7549) % 1) - .5, ((i * .5698) % 1) - .5, Math.cos(th) * rad, Math.sin(th) * rad);
      ud.dome.position.copy(this.cam.position); ud.dome.scale.setScalar(3000); LOOK.uFog.value.set(...ud.fog); LOOK.uFogColor.value.set(ud.fogColor); LOOK.uShadowTint.value.setRGB(...ud.shadowTint); LOOK.uGlow.value.set(...(ud.glow || [0, 0, 0]));
      this.ink.uniforms.far.value = ud.inkFar || 60; this.ink.uniforms.w.value = ud.inkWidth || 1.5; this.ink.uniforms.amt.value = ud.ink ?? .96;
      r.setRenderTarget(this.g); r.setClearColor(0, 1); r.clear(); r.render(L.scene, this.cam); this.fs(this.ink, this.acc);
    }
    const u = this.blur.uniforms; u.t.value = this.acc.texture; u.th.value = .92; u.d.value.set(4 / this.W, 0); this.fs(this.blur, this.b2); u.t.value = this.b2.texture; u.th.value = 0; u.d.value.set(0, 4 / this.H); this.fs(this.blur, this.b1);
    const p = { bloom: .5, flash: 0, vignette: .10, sat: 1, flashColor: '#ffffff', ...(ep.post?.(t) || {}) }, o = this.out.uniforms; o.bloom.value = p.bloom; o.flash.value = p.flash; o.vig.value = p.vignette; o.sat.value = p.sat * (this.shotAt(ep, t).live.scene.userData.sat ?? 1); o.fc.value.set(p.flashColor);
    this.cx.clearRect(0, 0, this.W, this.H); if (captions && ep.captions) { this.cx.save(); this.cx.scale(this.W / 1080, this.H / 1920); drawCaptions(this.cx, ep.captions, t); this.cx.restore(); } this.ct.needsUpdate = true;
    this.fs(this.out, null); return n;
  }
}
