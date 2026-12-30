import{Di as e,Ga as t,Ji as n,Ka as r,Mi as i,Oa as a,Ri as o,Sr as s,Ua as c,Vi as l,Vr as u,Wa as d,Zi as f,aa as p,ca as m,ea as h,ft as g,ia as _,mr as v,mt as y,oa as b,pr as x,pt as S,qa as C,qi as w,sa as T}from"./Game-1oxSzjxT.js";import{Kt as E,Ut as D,gn as O,pt as k}from"./index-DPEKNwiQ.js";import{r as A,t as j}from"./GTAOPass-BkWAL2mk.js";function M(e,t){return[Math.max(1,Math.round(e/D.ao.part)),Math.max(1,Math.round(t/D.ao.part))]}var N=D.ao.bead,P=N*Math.SQRT1_2,F=`
float shadeAt(vec2 uv) {
  vec2 px = 1.0 / vec2(textureSize(tAo, 0));
  float least = 1.0;
${[[N,0],[0,N],[P,P],[P,-P]].map(([e,t])=>`  { vec2 d = vec2(${e.toFixed(4)}, ${t.toFixed(4)}) * px; least = min(least, max(texture2D(tAo, uv + d).r, texture2D(tAo, uv - d).r)); }`).join(`
`)}
  return max(texture2D(tAo, uv).r, least);
}
`,I=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,L=`
uniform sampler2D tSrc;
uniform vec2 uTexel;
uniform vec3 uCurve; // threshold, knee, first step?
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, -1.0)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(-1.0, 1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 1.0)).rgb;
  c *= 0.25;
  if (uCurve.z > 0.5) {
    c = min(c, vec3(24.0));
    float b = max(c.r, max(c.g, c.b));
    float soft = clamp(b - uCurve.x + uCurve.y, 0.0, 2.0 * uCurve.y);
    soft = soft * soft / (4.0 * uCurve.y + 1e-4);
    c *= max(soft, b - uCurve.x) / max(b, 1e-4);
  }
  gl_FragColor = vec4(c, 1.0);
}
`,R=`
uniform sampler2D tSrc;
uniform vec2 uTexel;
varying vec2 vUv;
void main() {
  vec3 c = texture2D(tSrc, vUv + uTexel * vec2(-1.0, 0.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(1.0, 0.0)).rgb
         + texture2D(tSrc, vUv + uTexel * vec2(0.0, -1.0)).rgb + texture2D(tSrc, vUv + uTexel * vec2(0.0, 1.0)).rgb;
  c = c * 0.125 + texture2D(tSrc, vUv).rgb * 0.5;
  gl_FragColor = vec4(c, 1.0);
}
`,z=`
uniform sampler2D tDepth;
uniform vec3 uSunSpot;
varying vec2 vUv;
void main() {
  vec2 step = (uSunSpot.xy - vUv) / ${D.shafts.taps.toFixed(1)};
  float start = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float open = 0.0;
  float n = 0.0;
  for (int i = 0; i < ${D.shafts.taps}; i++) {
    vec2 uv = vUv + step * (float(i) + start);
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
    // What is nearest the sun counts for most.
    float w = 0.35 + float(i) / ${D.shafts.taps.toFixed(1)};
    open += w * smoothstep(0.9999, 0.99999, texture2D(tDepth, uv).x);
    n += w;
  }
  gl_FragColor = vec4(vec3(n > 0.0 ? open / n : 1.0), 1.0);
}
`,B=`
uniform sampler2D tColor;
uniform sampler2D tDepth;
uniform sampler2D tAo;
uniform sampler2D tBloom;
uniform sampler2D tShafts;
uniform vec2 uShaftTexel;
uniform vec3 uSunSpot;
uniform mat4 uInvProj;
uniform mat4 uCamWorld;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uAir;
uniform float uW;      // the weight (place)
uniform float uHour;   // the weight times daylight
uniform float uAo;
uniform vec4 uHaze;    // density, falloff, glow, glow power
uniform float uHazeSky;
uniform float uBloom;
uniform float uExposure;
uniform vec3 uLift;
uniform vec3 uGain;
uniform vec3 uGrade;   // contrast, saturation, vignette
uniform int uBeacons;
uniform vec4 uSpotAt;
uniform vec3 uSpotAxis;
uniform float uSpotWiden;
uniform mat4 uViewProj;
uniform mat4 uBefore;
uniform float uBlur;
uniform vec3 uRider;
uniform int uGoing;
uniform vec4 uGoAt[${O.passing.most}];
uniform vec4 uGoBy[${O.passing.most}];
uniform vec4 uBeaconAt[${k.most}];
uniform vec3 uBeaconColor[${k.most}];
varying vec2 vUv;

float specks(vec2 p) {
  return fract(sin(dot(mod(p, 311.0), vec2(12.9898, 78.233))) * 43758.5453);
}
float speck(vec2 p) {
  vec2 i = floor(p);
  vec2 f = p - i;
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(specks(i), specks(i + vec2(1.0, 0.0)), f.x), mix(specks(i + vec2(0.0, 1.0)), specks(i + 1.0), f.x), f.y);
}

/** How far (m) from the eye what is drawn at a spot of the screen is. */
float awayAt(vec2 uv) {
  vec4 p = uInvProj * vec4(uv * 2.0 - 1.0, texture2D(tDepth, uv).x * 2.0 - 1.0, 1.0);
  return length(p.xyz / p.w);
}

vec3 film(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

${F}
void main() {
  vec3 scene = texture2D(tColor, vUv).rgb;
  float depth = texture2D(tDepth, vUv).x;

  // Air: thicker low down, lit by the sun, brightest looking towards it.
  vec4 vp = uInvProj * vec4(vUv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec3 view = vp.xyz / vp.w;
  bool sky = depth > 0.99999;
  float dist = sky ? 900.0 : min(length(view), 900.0);
  vec3 dir = normalize((uCamWorld * vec4(normalize(view), 0.0)).xyz);
  if (uBlur > 0.0) {
    // Step 191: along the way this spot has come across the screen since the last frame. The rider comes along, and stays sharp.
    vec3 at = uCamWorld[3].xyz + dir * dist;
    // Step 211: a car has come some of that way itself: one that keeps pace is sharp, one coming the other way is drawn out more.
    vec3 was = at;
    if (at.y > ${O.passing.foot.toFixed(2)} && at.y < ${O.passing.top.toFixed(2)}) {
      for (int i = 0; i < ${O.passing.most}; i++) {
        if (i >= uGoing) break;
        vec4 g = uGoAt[i];
        vec2 d = at.xz - g.xy;
        if (abs(dot(d, vec2(g.z, -g.w))) > uGoBy[i].z || abs(dot(d, vec2(g.w, g.z))) > uGoBy[i].w) continue;
        was.xz -= uGoBy[i].xy;
        break;
      }
    }
    vec4 p = uBefore * vec4(was, 1.0);
    vec2 go = p.w > 0.1 ? (vUv - (p.xy / p.w * 0.5 + 0.5)) * uBlur : vec2(0.0);
    go *= min(1.0, ${O.most.toFixed(4)} / max(length(go), 1e-6));
    vec3 off = at - uRider;
    go *= max(smoothstep(${O.rider[0].toFixed(2)}, ${(O.rider[0]*1.8).toFixed(2)}, length(off.xz)), smoothstep(${O.rider[1].toFixed(2)}, ${(O.rider[1]+.5).toFixed(2)}, off.y));
    if (dot(go, go) > 6e-7) {
      vec3 sum = scene;
      float n = 1.0;
      float start = specks(gl_FragCoord.xy) - 0.5;
      for (int i = 0; i < ${O.taps}; i++) {
        vec2 uv = vUv + go * ((float(i) + 0.5 + start) / ${O.taps.toFixed(1)} - 0.5);
        // Not what is well before it: that has its own way to go.
        if (awayAt(uv) < dist - 1.2) continue;
        // A lamp does not smear its whole strength.
        sum += min(texture2D(tColor, uv).rgb, vec3(6.0));
        n += 1.0;
      }
      scene = sum / n;
    }
  }
  // Not scaled by the place: the old picture has the same contact shading, so it must not step at the edge.
  vec3 c = scene * mix(1.0, shadeAt(vUv), uAo);
  float camY = max(uCamWorld[3].y, 0.0);
  float k = uHaze.y * dir.y;
  float column = abs(k) < 1e-4 ? dist : (1.0 - exp(-dist * k)) / k;
  float fogged = 1.0 - exp(-uHaze.x * exp(-uHaze.y * camY) * max(column, 0.0));
  fogged *= sky ? uHazeSky : 1.0;
  if (uBeacons > 0 || uSpotAt.w > 0.0) {
    // The Patrol's lights, on whatever is there: its place and its slope from the depth.
    vec3 at = (uCamWorld * vec4(view, 1.0)).xyz;
    vec3 n = normalize(cross(dFdx(at), dFdy(at)) + vec3(0.0, 1e-9, 0.0));
    n = dot(n, dir) > 0.0 ? -n : n;
    float own = dot(scene, vec3(0.3333));
    vec3 body = mix(vec3(1.0), scene / max(own, 0.015), 0.45) * clamp(own * 2.2, 0.05, 0.3);
    vec3 lit = vec3(0.0);
    // Stone that is wet here and drier there.
    float rough = speck(at.xz * 1.1) * 0.55 + speck(at.xz * 4.3) * 0.45;
    for (int i = 0; i < ${k.most}; i++) {
      if (i >= uBeacons) break;
      vec3 to = uBeaconAt[i].xyz - at;
      float d2 = dot(to, to);
      float r2 = uBeaconAt[i].w * uBeaconAt[i].w;
      if (sky || d2 > r2) continue;
      vec3 l = to * inversesqrt(d2 + 1e-4);
      float edge = 1.0 - d2 / r2;
      float fall = edge * edge / (1.0 + d2 * 0.05);
      float facing = max(0.0, dot(n, l) * 0.8 + 0.2);
      lit += uBeaconColor[i] * body * fall * facing;
      // On level ground, drawn out towards whoever looks, as wet stone does.
      if (n.y > 0.93) {
        vec3 h = normalize(l - dir);
        vec2 away = normalize(dir.xz + vec2(1e-5));
        float aside = dot(h.xz, vec2(-away.y, away.x));
        float along = dot(h.xz, away);
        lit += uBeaconColor[i] * ${k.wet.toFixed(2)} * 0.12 * edge * edge * exp(-aside * aside * mix(420.0, 45.0, rough) - along * along * 12.0) * (0.25 + 1.1 * rough * rough);
      }
    }
    vec3 from = at - uSpotAt.xyz;
    float down = dot(from, uSpotAxis);
    float rim = length(from - uSpotAxis * down) / max(down * uSpotWiden, 0.01);
    if (uSpotAt.w > 0.0 && !sky && down > 0.0 && rim < 1.12) {
      vec3 l = -normalize(from);
      // What stands in it throws a shadow: feel along the way to the lamp for something nearer the eye than that way is.
      float open = 1.0;
      float start = specks(gl_FragCoord.xy) * 0.8 + 0.2;
      for (int i = 0; i < 10; i++) {
        float t = (float(i) + start) / 10.0;
        vec3 p = at + n * 0.04 + l * (t * t * ${E.lit.shade.toFixed(1)} + 0.03);
        vec4 q = uViewProj * vec4(p, 1.0);
        vec2 uv = q.xy / q.w * 0.5 + 0.5;
        if (q.w <= 0.0 || uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) break;
        float gap = distance(p, uCamWorld[3].xyz) - awayAt(uv);
        if (gap > 0.05 && gap < 0.9) { open = 0.0; break; }
      }
      float disc = (1.0 - smoothstep(0.86, 1.1, rim)) * (0.72 + 0.28 * smoothstep(0.25, 0.9, rim));
      lit += vec3(${E.lit.color.map(e=>e.toFixed(3)).join(`, `)}) * uSpotAt.w * mix(vec3(1.0), scene / max(own, 0.015), 0.45) * clamp(own * 3.0, 0.02, 0.3) * disc * open * max(0.0, dot(n, l) * 0.9 + 0.1);
    }
    c += lit * uW;
  }
  float toSun = max(dot(dir, uSunDir), 0.0);
  // Step 487: not where a house or a tree stands between that air and the sun.
  float open = 1.0;
  if (uSunSpot.z > 0.0 && uHour > 0.0) {
    open = 0.25 * (texture2D(tShafts, vUv + uShaftTexel * vec2(-0.75, -0.75)).r + texture2D(tShafts, vUv + uShaftTexel * vec2(0.75, -0.75)).r
         + texture2D(tShafts, vUv + uShaftTexel * vec2(-0.75, 0.75)).r + texture2D(tShafts, vUv + uShaftTexel * vec2(0.75, 0.75)).r);
  }
  vec3 air = uAir + uSunColor * uHaze.z * (pow(toSun, uHaze.w) + 0.12 * toSun) * mix(1.0, mix(${D.shafts.shade.toFixed(2)}, 1.0, open), uSunSpot.z);
  c = mix(c, air, fogged * uHour);
  float beam = open * uSunSpot.z * uHour * pow(toSun, ${D.shafts.power.toFixed(1)}) * ${D.shafts.bright.toFixed(2)};
  if (!sky) c += uSunColor * beam * (1.0 - exp(-dist * ${D.shafts.thick.toFixed(3)}));

  c += texture2D(tBloom, vUv).rgb * uBloom * uW;

  // The film curve and the grade.
  vec3 g = film(c * uExposure);
  float luma = dot(g, vec3(0.2126, 0.7152, 0.0722));
  g *= mix(uLift, uGain, smoothstep(0.0, 0.7, luma));
  g = pow(max(g, 0.0) / 0.18, vec3(uGrade.x)) * 0.18;
  g = mix(vec3(dot(g, vec3(0.2126, 0.7152, 0.0722))), g, uGrade.y);
  vec2 q = vUv - 0.5;
  g *= 1.0 - uGrade.z * smoothstep(0.25, 0.85, dot(q, q) * 2.0);
  c = mix(c, g, uW);

  gl_FragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
  // As the screen shows it: into a picture of its own first, for its edges (step 511).
  gl_FragColor = sRGBTransferOETF(gl_FragColor);
}
`,V=new r;function H(e,t,n){if(V.set(e.x,e.y,e.z,0).applyMatrix4(t),V.w<=.001)return n.set(.5,.5,0);let[r,i]=[V.x/V.w*.5+.5,V.y/V.w*.5+.5],a=Math.max(Math.abs(r-.5),Math.abs(i-.5));return n.set(r,i,1-_.smoothstep(a,D.shafts.edge[0],D.shafts.edge[1]))}function U(e,t,n,r){let i=Math.hypot(t[0],t[1],t[2]),a=[t[0]/i,t[1]/i,t[2]/i],o=Math.hypot(a[0],a[2])||1,s=[a[2]/o,0,-a[0]/o],c=[a[1]*s[2]-a[2]*s[1],a[2]*s[0]-a[0]*s[2],a[0]*s[1]-a[1]*s[0]],l=n*2/r,u=e.x*s[0]+e.z*s[2],d=e.x*c[0]+e.z*c[2],f=Math.round(u/l)*l-u,p=Math.round(d/l)*l-d;return{x:e.x+f*s[0]+p*c[0],y:p*c[1],z:e.z+f*s[2]+p*c[2]}}var W=D.edges,G=W.steps,K=`
uniform sampler2D tPicture;
uniform vec2 uTexel;
varying vec2 vUv;
float grey(vec2 uv) { return dot(texture2D(tPicture, uv).rgb, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec3 own = texture2D(tPicture, vUv).rgb;
  float m = dot(own, vec3(0.299, 0.587, 0.114));
  vec2 t = uTexel;
  float n = grey(vUv + vec2(0.0, t.y));
  float s = grey(vUv - vec2(0.0, t.y));
  float w = grey(vUv - vec2(t.x, 0.0));
  float e = grey(vUv + vec2(t.x, 0.0));
  float top = max(m, max(max(n, s), max(w, e)));
  float range = top - min(m, min(min(n, s), min(w, e)));
  if (range < max(${W.least.toFixed(4)}, top * ${W.share.toFixed(4)})) { gl_FragColor = vec4(own, 1.0); return; }
  float nw = grey(vUv + vec2(-t.x, t.y));
  float ne = grey(vUv + t);
  float sw = grey(vUv - t);
  float se = grey(vUv + vec2(t.x, -t.y));
  bool flatEdge = abs(nw + sw - 2.0 * w) + 2.0 * abs(n + s - 2.0 * m) + abs(ne + se - 2.0 * e) >= abs(nw + ne - 2.0 * n) + 2.0 * abs(w + e - 2.0 * m) + abs(sw + se - 2.0 * s);
  float up = flatEdge ? n : e;
  float down = flatEdge ? s : w;
  float side = abs(up - m) >= abs(down - m) ? 1.0 : -1.0;
  float grad = max(abs(up - m), abs(down - m)) * 0.25;
  float mid = 0.5 * (m + (side > 0.0 ? up : down));
  vec2 across = flatEdge ? vec2(0.0, t.y) : vec2(t.x, 0.0);
  vec2 along = flatEdge ? vec2(t.x, 0.0) : vec2(0.0, t.y);
  vec2 on = vUv + across * side * 0.5;
  float stepsOut[${G.length}] = float[](${G.map(e=>e.toFixed(2)).join(`, `)});
  float a = 0.0, b = 0.0, offA = 0.0, offB = 0.0;
  bool atA = false, atB = false;
  for (int i = 0; i < ${G.length}; i++) {
    if (!atA) { a += stepsOut[i]; offA = grey(on - along * a) - mid; atA = abs(offA) >= grad; }
    if (!atB) { b += stepsOut[i]; offB = grey(on + along * b) - mid; atB = abs(offB) >= grad; }
    if (atA && atB) break;
  }
  bool good = ((a < b ? offA : offB) < 0.0) != (m - mid < 0.0);
  float over = good ? 0.5 - min(a, b) / (a + b) : 0.0;
  float q = clamp(abs((2.0 * (n + s + w + e) + nw + ne + sw + se) / 12.0 - m) / range, 0.0, 1.0);
  q = q * q * (3.0 - 2.0 * q);
  gl_FragColor = vec4(texture2D(tPicture, vUv + across * side * max(over, q * q * ${W.fine.toFixed(3)})).rgb, 1.0);
}`,q=new Set([`city`,`sky`,`landmarks`,`gfx_mirror_city`]),J=new Set([`tactile`,`lookWords`,`apron`,`shadows`,`town`,`slice`,`fineProps`,`trails`,`beams`,`spray`,`grass`]);function Y(t){let n=new w;n.name=`gfx_casters`;let r=new w;r.name=`gfx_mirror_city`,r.visible=!1,n.userData.standIns=r;let i=new T({colorWrite:!1,depthWrite:!1}),a=new m;return a.onBeforeCompile=e=>{e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>\n\tgl_Position.z += ${(2*(D.shadow.bias-D.shadow.sill/D.shadow.far)).toFixed(6)};`)},t.updateMatrixWorld(!0),t.traverse(t=>{if(!(t instanceof b)||t instanceof f||!t.name.startsWith(`bld`))return;let o=t.geometry,s=new e;s.setAttribute(`position`,o.getAttribute(`position`)),o.index&&s.setIndex(o.index.clone()),s.boundingSphere=o.boundingSphere?.clone()??null,s.boundingBox=o.boundingBox?.clone()??null;let c=new b(s,i);c.matrixAutoUpdate=!1,c.matrix.copy(t.matrixWorld),c.castShadow=!0,c.customDepthMaterial=a,n.add(c);let l=new e;for(let e of Object.keys(o.attributes))l.setAttribute(e,o.getAttribute(e));l.setIndex(s.index),l.boundingSphere=s.boundingSphere,l.boundingBox=s.boundingBox;let u=new b(l,t.material);u.matrixAutoUpdate=!1,u.matrix.copy(t.matrixWorld),u.name=t.name,u.receiveShadow=!0,r.add(u)}),n.visible=!1,n}var X=class{host;casters;weight=0;hour={mix:0,exposure:1,air:new i};scene;bloom=[];mirror=new u;ao;quad=new A;down;up;composite;whole=new C(4,4,{depthBuffer:!1});edges;shafts=new C(4,4,{depthBuffer:!1});beams;spot=new t;size=new d;receiving=!1;sunDir=new t;baseDir=new t(...D.nightKey).normalize();onRelease=null;hourDir=new t(...D.hour.sunDir).normalize();saved=null;hidden=[];frame=0;screenW=0;screenH=0;scale=0;blank=new o(new Uint8Array([0,0,0,255]),1,1);standIns;uncast=[];town=null;townReach=0;onMirror=null;constructor(e,o){this.host=e,this.casters=o;let u=new l(4,4);u.type=c,this.scene=new C(4,4,{type:n,samples:D.aa,depthTexture:u});for(let e=0;e<D.bloom.levels;e++)this.bloom.push(new C(4,4,{type:n,depthBuffer:!1}));this.ao=new j(e.scene,e.camera,4,4,{depthTexture:u}),this.ao.output=j.OUTPUT.Off,this.ao.updateGtaoMaterial({radius:D.ao.radius,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:D.ao.samples,distanceFallOff:1,screenSpaceRadius:!1}),this.ao.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,radiusExponent:1.4,rings:2,samples:D.ao.samples});let f=(e,t,n=!1)=>new a({vertexShader:I,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,...n?{blending:2,transparent:!0}:{}});this.down=f(L,{tSrc:{value:null},uTexel:{value:new d},uCurve:{value:new t}}),this.up=f(R,{tSrc:{value:null},uTexel:{value:new d}},!0),this.beams=f(z,{tDepth:{value:u},uSunSpot:{value:this.spot}}),this.edges=f(K,{tPicture:{value:this.whole.texture},uTexel:{value:new d}});let m=D.grade;this.composite=f(B,{tColor:{value:this.scene.texture},tDepth:{value:u},tAo:{value:this.ao.pdRenderTarget.texture},tBloom:{value:this.bloom[0].texture},tShafts:{value:this.shafts.texture},uShaftTexel:{value:new d},uSunSpot:{value:this.spot},uInvProj:{value:new p},uCamWorld:{value:new p},uSunDir:{value:new t},uSunColor:{value:new i},uAir:{value:new i},uW:{value:0},uHour:{value:0},uAo:{value:D.ao.strength},uHaze:{value:new r(D.haze.density,D.haze.falloff,D.haze.glow,D.haze.glowPower)},uHazeSky:{value:D.haze.sky},uBloom:{value:D.bloom.strength},uExposure:{value:1},uLift:{value:new t(...m.lift)},uGain:{value:new t(...m.gain)},uGrade:{value:new t(m.contrast,m.saturation,m.vignette)},uBeacons:{value:0},uSpotAt:{value:y.at},uSpotAxis:{value:y.axis},uSpotWiden:y.widen,uViewProj:{value:new p},uBefore:g.before,uBlur:g.blur,uRider:g.rider,uGoing:g.going.count,uGoAt:g.going.at,uGoBy:g.going.by,uBeaconAt:{value:S.at},uBeaconColor:{value:S.color}}),e.scene.add(o),this.standIns=o.userData.standIns,e.scene.add(this.standIns),s.uMirror.value=this.mirror.target.texture}update(e,t){this.weight=e,this.hour=t;let{sun:n,city:r}=this.host,i=e>0;v.on!==this.receiving&&(this.receiving=v.on,r.traverse(e=>{e instanceof b&&(e.name.startsWith(`bld`)||e.name.startsWith(`mrk`))&&(e.receiveShadow=this.receiving)})),s.uGfx.value=e,s.uMirrorOn.value=e,this.casters.visible=!1;let a=n.shadow.camera;if(!i){if(this.saved){let e=this.saved;a.left=e.l,a.right=e.r,a.top=e.t,a.bottom=e.b,a.far=e.far,a.updateProjectionMatrix(),n.shadow.bias=e.bias,n.shadow.normalBias=e.normalBias,n.shadow.radius=e.radius,this.saved=null;for(let e of this.uncast)e.castShadow=!0;this.uncast.length=0,this.town&&(this.town.shadowReach=this.townReach),this.onRelease?.()}return}if(!this.saved){this.saved={l:a.left,r:a.right,t:a.top,b:a.bottom,far:a.far,bias:n.shadow.bias,normalBias:n.shadow.normalBias,radius:n.shadow.radius};let e=D.shadow;a.left=a.bottom=-e.radius,a.right=a.top=e.radius,a.far=e.far,a.updateProjectionMatrix(),n.shadow.bias=e.bias,n.shadow.normalBias=e.normalBias,n.shadow.radius=e.softness,this.host.scene.getObjectByName(`barriers`)?.traverse(e=>{e instanceof b&&e.castShadow&&(e.castShadow=!1,this.uncast.push(e))}),this.town&&(this.townReach=this.town.shadowReach,this.town.shadowReach=e.town)}this.sunDir.copy(this.baseDir).lerp(this.hourDir,t.mix).normalize();let o=this.host.camera.position,c=U({x:o.x,z:o.z},[this.sunDir.x,this.sunDir.y,this.sunDir.z],D.shadow.radius,n.shadow.mapSize.x);n.target.position.set(c.x,c.y,c.z),n.position.copy(n.target.position).addScaledVector(this.sunDir,D.shadow.back),n.target.updateMatrixWorld(),n.updateMatrixWorld()}shadows(e){this.casters.visible=e&&this.weight>0}resize(){let{renderer:e}=this.host;if(e.getDrawingBufferSize(this.size),this.size.x===this.screenW&&this.size.y===this.screenH&&v.scale===this.scale)return;this.screenW=this.size.x,this.screenH=this.size.y,this.scale=v.scale;let[t,n]=x(this.size.x,this.size.y,v.scale);this.frame=0,this.scene.setSize(t,n),this.whole.setSize(t,n),this.edges.uniforms.uTexel.value.set(1/t,1/n),this.ao.setSize(...M(t,n)),this.bloom.forEach((e,r)=>e.setSize(Math.max(1,t>>r+1),Math.max(1,n>>r+1))),this.shafts.setSize(Math.max(1,Math.round(t/D.shafts.part)),Math.max(1,Math.round(n/D.shafts.part))),this.composite.uniforms.uShaftTexel.value.set(1/this.shafts.width,1/this.shafts.height),this.mirror.setSize(Math.max(1,Math.round(t*D.wet.scale)),Math.max(1,Math.round(n*D.wet.scale)))}pass(e,t){let{renderer:n}=this.host;this.quad.material=e,n.setRenderTarget(t),this.quad.render(n)}render(){if(this.weight<=0)return!1;let{renderer:e,scene:t,camera:n,sun:r}=this.host;this.resize();let i=e.autoClear;e.autoClear=!0,s.uMirrorOn.value=0;let a=this.mirror.jumped(n);a&&(this.frame=0);let o=this.frame++%D.wet.every,c=D.wet.every>1&&!a;if(a&&(this.frame=D.wet.every),o===0||c&&o===1){s.uMirror.value=this.blank,o===0&&this.mirror.aim(n,D.wet.clipY,D.wet.reach),this.hide(c?o:-1);try{this.mirror.draw(e,t,o===0)}finally{this.show(),o===+!!c&&this.mirror.swap(),s.uMirror.value=this.mirror.target.texture}}s.uMirrorMatrix.value.copy(this.mirror.matrix),s.uMirrorOn.value=this.weight,e.setRenderTarget(this.scene),e.render(t,n),this.ao.render(e,this.scene,this.scene,0,!1);let l=D.bloom;for(let e=0;e<this.bloom.length;e++){let t=e===0?this.scene:this.bloom[e-1];this.down.uniforms.tSrc.value=t.texture,this.down.uniforms.uTexel.value.set(.5/t.width,.5/t.height),this.down.uniforms.uCurve.value.set(l.threshold,l.knee,+(e===0)),this.pass(this.down,this.bloom[e])}e.autoClear=!1;for(let e=this.bloom.length-1;e>0;e--){let t=this.bloom[e];this.up.uniforms.tSrc.value=t.texture,this.up.uniforms.uTexel.value.set(1/t.width,1/t.height),this.pass(this.up,this.bloom[e-1])}e.autoClear=!0,g.take(n);let u=this.composite.uniforms;return u.uInvProj.value.copy(n.projectionMatrixInverse),u.uCamWorld.value.copy(n.matrixWorld),u.uViewProj.value.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),u.uSunDir.value.copy(this.sunDir),H(this.sunDir,u.uViewProj.value,this.spot),this.spot.z>0&&this.hour.mix>0&&this.pass(this.beams,this.shafts),u.uSunColor.value.copy(r.color),u.uAir.value.copy(this.hour.air),u.uW.value=this.weight,u.uBeacons.value=S.count,u.uHour.value=this.hour.mix,u.uExposure.value=this.hour.exposure,this.pass(this.composite,this.whole),this.pass(this.edges,null),e.autoClear=i,!0}hide(e){this.onMirror?.(!0),this.hidden.length=0;let t=e=>{e.visible&&(e.visible=!1,this.hidden.push(e))};for(let n of this.host.scene.children)(n===this.casters||J.has(n.name)||e>=0&&!(n instanceof h)&&n!==this.standIns&&q.has(n.name)!==(e===0))&&t(n);for(let e of this.host.city.children)e.name.startsWith(`bld`)&&t(e);for(let e of this.host.scene.getObjectByName(`pedestrians`)?.children??[])e.name.startsWith(`cue`)&&t(e);this.standIns.visible=e!==1}show(){this.onMirror?.(!1);for(let e of this.hidden)e.visible=!0;this.standIns.visible=!1}dispose(){this.scene.dispose(),this.bloom.forEach(e=>e.dispose()),this.mirror.dispose(),this.ao.dispose(),this.down.dispose(),this.up.dispose(),this.composite.dispose(),this.whole.dispose(),this.edges.dispose(),this.shafts.dispose(),this.beams.dispose()}};export{X as Gfx,Y as shadowProxies};