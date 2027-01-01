// The look: two-tone cel shade + diagonal hatching inside shadow + watercolour mottling. Ink lines come from engine.js (reads gInfo).
import * as THREE from 'three';
export const LOOK = {            // shared uniforms: change once, whole film follows
  uShadowTint: { value: new THREE.Color(0.62, 0.65, 0.72) },
  uHatch: { value: 0.24 }, uHatchPx: { value: 17 }, uMottle: { value: 0.13 },
  uFogColor: { value: new THREE.Color('#cfe6ee') }, uFog: { value: new THREE.Vector2(1e5, 2e5) },
  uGlow: { value: new THREE.Color(0, 0, 0) }, uPx: { value: 1 },
};
const NOISE = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
let nextId = 1;
const memo = new Map();
/** toon('#hex', {emissive, gloss, mottle, hatch, scale, map, vertexColors, side, flatShading, transparent, opacity, lit, line}) */
export function toon(color = '#ffffff', o = {}) {
  const key = !o.map && !o.unique && JSON.stringify([color, o]);
  if (key && memo.has(key)) return memo.get(key);
  const m = new THREE.MeshLambertMaterial({ color, map: o.map || null, vertexColors: !!o.vertexColors, side: o.side ?? THREE.FrontSide,
    flatShading: !!o.flatShading, transparent: !!o.transparent, opacity: o.opacity ?? 1, alphaTest: o.alphaTest ?? 0, depthWrite: !o.transparent });
  const u = m.userData.u = { uId: { value: (nextId++ * 0.61803) % 1 }, uEmi: { value: o.emissive ?? 0 }, uGloss: { value: o.gloss ?? 0 },
    uMot: { value: o.mottle ?? 1 }, uHat: { value: o.hatch ?? 1 }, uScale: { value: o.scale ?? 1 }, uLit: { value: o.lit ?? 1 }, uTintMix: { value: 0 }, uTintCol: { value: new THREE.Color('#c8ff1a') } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, LOOK, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vWN; varying float vId;
      #ifdef USE_PART
      attribute float aPart;
      #endif`)
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 wq=vec4(transformed,1.); vec3 wn=objectNormal; vId=0.; vec3 org=modelMatrix[3].xyz;
      #ifdef USE_INSTANCING
      wq=instanceMatrix*wq; wn=mat3(instanceMatrix)*wn; vId=float(gl_InstanceID)*.3819;
      #endif
      #ifdef USE_PART
      vId+=aPart*.1357;
      #endif
      vId+=dot(org,vec3(.731,.417,.593));
      vW=(modelMatrix*wq).xyz; vWN=mat3(modelMatrix)*wn;`);
    s.fragmentShader = `layout(location=1) out highp vec4 gInfo;\n` + s.fragmentShader
      .replace('#include <common>', `#include <common>
      varying vec3 vW; varying vec3 vWN; varying float vId;
      uniform float uId,uEmi,uGloss,uMot,uHat,uScale,uLit,uTintMix,uHatch,uHatchPx,uMottle,uPx; uniform vec3 uShadowTint,uFogColor,uGlow,uTintCol; uniform vec2 uFog; ${NOISE}`)
      .replace('#include <lights_lambert_fragment>', `vec3 alb=mix(diffuseColor.rgb,uTintCol*(.45+.55*dot(diffuseColor.rgb,vec3(.3,.6,.1))),uTintMix); diffuseColor.rgb=vec3(1.);
      #include <lights_lambert_fragment>`)
      .replace('#include <opaque_fragment>', `
      float key=reflectedLight.directDiffuse.g; float lit=mix(1.,smoothstep(.10,.22,key),uLit);
      float q=dot(vW,vec3(.62,.70,.35))*uScale; float fw=max(length(vec2(dFdx(q),dFdy(q))),1e-6);
      float lv=log2(1./(fw*uHatchPx*uPx)); float fr=fract(lv); float f0=exp2(floor(lv));
      float wob=(vn(vW*uScale*3.)-.5)*.5; 
      vec2 lin=abs(fract(vec2(q*f0,q*f0*2.)+wob)-.5); vec2 w=fw*uPx*vec2(f0,f0*2.)*1.5;
      float h0=1.-smoothstep(w.x*.5,w.x*1.3,lin.x), h1=1.-smoothstep(w.y*.5,w.y*1.3,lin.y);
      float hat=mix(h0,max(h0,h1),smoothstep(.45,.9,fr))*smoothstep(.25,.5,vn(vW*uScale*1.7+7.));
      float mo=(vn(vW*uScale*1.3)*.6+vn(vW*uScale*vec3(3.1,5.,3.1))*.3+vn(vW*uScale*11.)*.1-.5)*2.;
      vec3 base=alb*(1.+mo*uMottle*uMot);
      vec3 shd=base*uShadowTint*(1.-hat*uHatch*uHat);
      vec3 outc=mix(shd,base,lit);
      vec3 V=normalize(vViewPosition); 
      float sp=pow(max(dot(reflect(-V,normal),normalize((viewMatrix*vec4(-.35,.85,.5,0.)).xyz)),0.),24.);
      outc=mix(outc,vec3(1.),uGloss*smoothstep(.55,.62,sp)*lit);
      outc+=alb*uEmi+uGlow*alb; 
      outc=mix(outc,uFogColor,smoothstep(uFog.x,uFog.y,vViewPosition.z));
      outgoingLight=outc;
      #include <opaque_fragment>
      ${o.transparent ? 'gInfo=vec4(0.);' : `gInfo=vec4(normal.xy*.5+.5,vViewPosition.z,${o.line === 0 ? '-1.' : 'fract(uId+vId)*.98+.01'});`}`);
  };
  m.customProgramCacheKey = () => `t${+!!o.transparent}${+(o.line === 0)}${+!!o.part}`;
  if (o.part) m.defines = { ...(m.defines || {}), USE_PART: '' };
  if (key) memo.set(key, m);
  return m;
}
/** Unlit, no ink: skies, glows, light beams, speed lines. additive:true for glows. */
export function flat(color = '#ffffff', o = {}) {
  const m = new THREE.ShaderMaterial({ transparent: o.transparent ?? (o.opacity != null || !!o.additive || !!o.map), depthWrite: o.depthWrite ?? false, side: o.side ?? THREE.DoubleSide,
    blending: o.additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    uniforms: { c: { value: new THREE.Color(color) }, c2: { value: new THREE.Color(o.color2 || color) }, a: { value: o.opacity ?? 1 }, map: { value: o.map || null }, k: { value: o.intensity ?? 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vC; void main(){vUv=uv; vec4 p=vec4(position,1.); vC=vec3(1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      #ifdef USE_INSTANCING_COLOR
      vC=instanceColor.rgb;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p;}`,
    fragmentShader: `layout(location=1) out highp vec4 gInfo; varying vec2 vUv; varying vec3 vC; uniform vec3 c,c2; uniform float a,k; uniform sampler2D map;
      void main(){ vec4 t=vec4(1.); ${o.map ? 't=texture2D(map,vUv);' : ''} ${o.radial ? 't.a*=pow(max(0.,1.-length(vUv-.5)*2.),' + (o.radial === true ? 2 : o.radial).toFixed(2) + ');' : ''} ${o.fadeY ? 't.a*=smoothstep(0.,1.,vUv.y);' : ''}
      gl_FragColor=vec4(mix(c,c2,vUv.y)*t.rgb*vC*k,t.a*a); ${(o.transparent ?? (o.opacity != null || !!o.additive || !!o.map)) ? 'gInfo=vec4(0.);' : 'gInfo=vec4(.5,.5,9999.,-1.);'} }` });
  return m;
}
/** Canvas texture for cards, tiles, dials, decals: paint(ctx,w,h). */
export function paint(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
