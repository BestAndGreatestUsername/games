// Slow light: the stage. Takes the drawn layers and lights them: every orb is a lamp that throws shadows across a polished floor.
const Stage = (() => {
  const LIGHTS = 14, HEAD = `#version 300 es
precision highp float; uniform vec2 uRes,uOrg,uGrid; uniform float uC,uT; out vec4 o;
#define sat(x) clamp(x,0.,1.)
vec2 cell(){return (vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uOrg)/uC;}
`;
  const FS = {
    // where light falls and what stands in its way, at a third of the size
    light: `uniform sampler2D tK; uniform vec4 uL[${LIGHTS}]; uniform vec3 uLC[${LIGHTS}]; uniform int uN; uniform vec2 uAll;
float occ(vec2 g){vec2 p=g*uC+uOrg;return texture(tK,vec2(p.x/uAll.x,1.-p.y/uAll.y)).r;}
void main(){vec2 g=cell();float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));vec3 c=vec3(0.);
  for(int i=0;i<uN;i++){vec2 d=uL[i].xy-g;float r=length(d),R=uL[i].z;if(r>R)continue;float a=1./(1.+r*r*2.6);a*=sat(1.-r/R);a*=1.+sat(1.-r*2.)*.3;float s=1.,len=max(r-.42,0.);if(len>0.)for(int k=0;k<11;k++){float t=(float(k)+j)/11.;float q=occ(g+d/r*len*t);s*=1.-q*.30*(1.-.55*t);}
    c+=uLC[i]*uL[i].w*a*s;}
  float sh=1.;for(int k=0;k<9;k++){float t=(float(k)+j)/9.;sh*=1.-occ(g+vec2(-.68,.146)*.92*t)*.27*(1.-.6*t);}
  float ao=0.;for(int k=0;k<8;k++){float a=(float(k)+j)*.7854;ao+=occ(g+vec2(cos(a),sin(a))*(.12+.12*float(k&1)));}
  o=vec4(c,sat(sh*(1.-ao*.045)));}`,
    // everything put together
    whole: `uniform sampler2D tG,tH,tO,tU,tV,tL; uniform vec4 uL[${LIGHTS}],uPool[4]; uniform vec3 uLC[${LIGHTS}],uSky; uniform int uN; uniform float uHush,uDim;
float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// tall windows somewhere above, their light lying slanted over the floor
float panes(vec2 g){float y=g.y/uGrid.y,x=(g.x-(uGrid.y-g.y)*.55+sin(uT*.021)*1.1)/uGrid.x+.10;float w=0.;float k=x*3.05,f=fract(k);float s=.035+.03*y;w=smoothstep(.0,s,f-.02)*smoothstep(0.,s,.62-f);w*=1.-.85*smoothstep(s*.7+.012,.0,abs(f-.32));float v=fract(y*3.6+.1);w*=1.-.8*smoothstep(.05+.03*y,.0,min(v,1.-v));return w*(1.-.45*y);}
void main(){vec2 uv=gl_FragCoord.xy/uRes,g=cell(),e=1./uRes;vec3 G=texture(tG,uv).rgb;
  float hx=texture(tH,uv+vec2(e.x,0.)).r-texture(tH,uv-vec2(e.x,0.)).r,hy=texture(tH,uv-vec2(0.,e.y)).r-texture(tH,uv+vec2(0.,e.y)).r;vec3 N=normalize(vec3(-hx*4.2,-hy*4.2,1.));
  vec4 Lp=texture(tL,uv);float sh=Lp.a;float inside=step(0.,g.x)*step(0.,g.y)*step(g.x,uGrid.x)*step(g.y,uGrid.y);float water=0.;vec2 gw=g;
  for(int i=0;i<4;i++){if(uPool[i].w<.5)continue;vec2 d=g-uPool[i].xy;float r=length(d);if(r<.40){float q=uPool[i].z;water=1.;vec2 rp=d/max(r,.01)*cos(r*34.-uT*2.1)*.055*(1.-r*1.6);vec2 nz=vec2(vn(d*9.+uT*.35),vn(d*9.+7.-uT*.3))-.5;N=normalize(vec3(-(rp+nz*.22),1.));
      vec2 b=(d+N.xy*.10)*13.;vec2 id=floor(b),f=abs(fract(b)-.5);float t=h2(id+3.);vec3 deep=mix(vec3(.035,.045,.055),mix(vec3(.02,.30,.34),vec3(.10,.62,.62),t),q);deep=mix(deep,vec3(.80,.66,.34)*q+.05,step(.93,t)*.7);deep*=.55+.6*smoothstep(.5,.40,max(f.x,f.y));
      float ca=pow(sat(1.-abs(vn(d*8.+vec2(uT*.4,0.)+N.xy*3.)*2.-1.)),5.);G=deep*(1.05-r*.9)+vec3(.35,.8,.75)*ca*.30*q;G*=mix(.45,1.,smoothstep(.0,.13,.40-r+d.x*.12-d.y*.1));}}
  float bev=dot(N,vec3(-.68,.146,.718))/.718,pn=panes(g)*inside;vec3 amb=vec3(.60,.63,.65)*(.62+.38*sh),sun=vec3(1.,.90,.72)*(.34+pn*.52*(1.-uHush*.8))*sat(bev)*mix(.12,1.,sh);
  vec3 c=G*(amb+sun+uSky*.0);
  vec3 lit=vec3(0.),spec=vec3(0.);vec3 fl=vec3(0.);
  for(int i=0;i<uN;i++){vec2 d=uL[i].xy-g;float r=length(d);if(r>uL[i].z)continue;float a=1./(1.+r*r*2.6)*sat(1.-r/uL[i].z);fl+=uLC[i]*uL[i].w*a*(1.+sat(1.-r*2.)*.3);vec3 l=normalize(vec3(d,.34));float b=dot(N,l)/max(l.z,.25);lit+=uLC[i]*uL[i].w*(b-1.)*.55*a;
    vec2 m=d+vec2(0.,.17)+N.xy*vec2(1.6,1.6);spec+=uLC[i]*uL[i].w*(exp(-dot(m*vec2(3.4,1.9),m*vec2(3.4,1.9))*2.2)*.20+exp(-dot(m,m)*46.)*.55)*inside;}
  float ratio=sat(dot(Lp.rgb,vec3(1.))/max(dot(fl,vec3(1.)),.02));
  vec3 ll=max(Lp.rgb+lit*ratio,0.);ll=ll/(1.+ll*.38);c+=G*ll*1.12+ll*.016+spec*mix(.35,1.,ratio)*(1.+water);
  // the hall seen faintly in the polish
  float sheen=pow(sat(1.-abs(g.y/uGrid.y-.12-N.y*2.)*1.5),2.)*.030+pn*.028*(1.-uHush*.8);c+=vec3(.9,.95,1.)*sheen*(.4+.6*sh)*(1.+water*2.);
  c*=mix(1.22,1.,inside);
  vec4 O=texture(tO,uv);vec3 U=texture(tU,uv).rgb,V=texture(tV,uv).rgb;c+=U*(1.-O.a*.82);
  vec3 near=texture(tL,uv-vec2(0.,uC*.22*e.y)).rgb;float osh=mix(.94,1.10,pn);c=c*(1.-O.a)+O.rgb*(osh*(1.-uHush*.14)+min(near*.42,vec3(.75)));c+=V;
  if(inside>.5){vec2 q=(g/uGrid-.5)*2.;float vg=sat(dot(q*q,q*q)*.5);c*=1.-vg*(.26+uHush*.5);c=mix(c,c*vec3(.35,.5,.55),uDim*.6);}
  o=vec4(c*.5,1.);}`,
    bright: `uniform sampler2D tA; uniform vec2 uAll; void main(){vec2 uv=gl_FragCoord.xy/uRes,e=1./uAll;vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=vec2(float(i&1)*2.-1.,float(i>>1)*2.-1.);c+=texture(tA,uv+d*e).rgb*2.;}c*=.25;float m=max(c.r,max(c.g,c.b));o=vec4(c*sat((m-.80)*1.7)/max(m,.6)*.8,1.);}`,
    blur: `uniform sampler2D tA; uniform vec2 uDir; void main(){vec2 uv=gl_FragCoord.xy/uRes;vec4 c=texture(tA,uv)*.2270;c+=(texture(tA,uv+uDir*1.3846)+texture(tA,uv-uDir*1.3846))*.3162;c+=(texture(tA,uv+uDir*3.2308)+texture(tA,uv-uDir*3.2308))*.0703;o=c;}`,
    last: `uniform sampler2D tA,tB,tD; void main(){vec2 uv=gl_FragCoord.xy/uRes;vec3 c=texture(tA,uv).rgb*2.+texture(tB,uv).rgb*.75+texture(tD,uv).rgb*.85;c=mix(c,1.-exp(-c*1.25),smoothstep(.62,1.5,max(c.r,max(c.g,c.b))));float n=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));o=vec4(c+(n-.5)/255.,1.);}`,
  };
  let gl = null, ok = false, cv, W = 0, H = 0, C = 40, org = [0, 0], grid = [15, 9], half = false; const P = {}, T = {}, F = {};
  function init(canvas) {
    if (!Studio.ok) return false; cv = canvas; gl = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!gl) return false;
    half = !!gl.getExtension('EXT_color_buffer_float') || !!gl.getExtension('EXT_color_buffer_half_float'); if (!half) return false; gl.getExtension('KHR_parallel_shader_compile'); gl.bindVertexArray(gl.createVertexArray());
    for (const k in FS) { const p = gl.createProgram(), add = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; }; add(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}'); const h = add(gl.FRAGMENT_SHADER, HEAD + FS[k]); gl.linkProgram(p); P[k] = { p, h, at: {} }; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); ok = false; }); cv.addEventListener('webglcontextrestored', () => location.reload()); return ok = true;
  }
  const done = () => Object.values(P).every(q => gl.getProgramParameter(q.p, 0x91B1) !== false);
  function check() { for (const k in P) if (!gl.getProgramParameter(P[k].p, gl.LINK_STATUS)) { console.warn('stage ' + k, gl.getShaderInfoLog(P[k].h)); return ok = false; } return true; }
  function tex(name, linear = true) { if (T[name]) return T[name]; const t = T[name] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = linear ? gl.LINEAR : gl.NEAREST; for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t; }
  function send(name, src) { gl.bindTexture(gl.TEXTURE_2D, tex(name)); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); }
  function room(name, w, h, float) { w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h)); const q = F[name] || (F[name] = { f: gl.createFramebuffer() }); q.w = w; q.h = h; q.t = tex(name); gl.bindTexture(gl.TEXTURE_2D, q.t); if (float) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.bindFramebuffer(gl.FRAMEBUFFER, q.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.t, 0); }
  function resize(c, ox, oy, gw, gh) { W = cv.width; H = cv.height; C = c; org = [ox, oy]; grid = [gw, gh]; room('light', W / 3, H / 3, true); room('soft', W / 3, H / 3, true); room('whole', W, H, true); for (const [n, k] of [['b1', 4], ['b2', 4], ['d1', 10], ['d2', 10]]) room(n, W / k, H / k, true); }
  function pass(k, to, u) {
    const q = P[k], w = to ? F[to].w : W, h = to ? F[to].h : H, s = w / W; gl.bindFramebuffer(gl.FRAMEBUFFER, to ? F[to].f : null); gl.viewport(0, 0, w, h); gl.useProgram(q.p); let unit = 0;
    const all = { uRes: [w, h], uOrg: [org[0] * s, org[1] * s], uC: C * s, uGrid: grid, ...u };
    for (const n in all) { if (!(n in q.at)) q.at[n] = gl.getUniformLocation(q.p, n); const a = q.at[n], v = all[n]; if (!a) continue; if (typeof v === 'string') { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, T[v]); gl.uniform1i(a, unit++); } else if (n === 'uN') gl.uniform1i(a, v); else if (typeof v === 'number') gl.uniform1f(a, v); else if (n === 'uL' || n === 'uPool') gl.uniform4fv(a, v); else if (n === 'uLC') gl.uniform3fv(a, v); else if (v.length === 2) gl.uniform2f(a, v[0], v[1]); else gl.uniform3f(a, v[0], v[1], v[2]); }
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
  }
  const uL = new Float32Array(LIGHTS * 4), uLC = new Float32Array(LIGHTS * 3), uPool = new Float32Array(16);
  // lights: [x, y (cells on screen), reach, strength, colour]; pools: [x, y, calm]
  function show(d) {
    const n = Math.min(LIGHTS, d.lights.length); d.lights.sort((a, b) => b[3] - a[3]); for (let i = 0; i < n; i++) { const l = d.lights[i]; uL.set(l.slice(0, 4), i * 4); uLC.set(l[4].map(v => v / 255), i * 3); }
    uPool.fill(0); d.pools.slice(0, 4).forEach((p, i) => uPool.set([p[0], p[1], p[2], 1], i * 4));
    send('obj', d.obj); send('under', d.under); send('over', d.over); send('occ', d.occ);
    pass('light', 'light', { tK: 'occ', uL, uLC, uN: n, uAll: [F.light.w, F.light.h] }); pass('blur', 'soft', { tA: 'light', uDir: [1 / F.light.w, 0] }); pass('blur', 'light', { tA: 'soft', uDir: [0, 1 / F.light.h] });
    pass('whole', 'whole', { tG: 'ground', tH: 'height', tO: 'obj', tU: 'under', tV: 'over', tL: 'light', uL, uLC, uN: n, uPool, uT: d.t, uHush: d.hush, uDim: d.dim });
    pass('bright', 'b1', { tA: 'whole', uAll: [W, H] }); const a = F.b1, b = F.d1; pass('blur', 'b2', { tA: 'b1', uDir: [1 / a.w, 0] }); pass('blur', 'b1', { tA: 'b2', uDir: [0, 1 / a.h] });
    pass('blur', 'd2', { tA: 'b1', uDir: [1.2 / b.w, 0] }); pass('blur', 'd1', { tA: 'd2', uDir: [0, 1.2 / b.h] }); pass('blur', 'd2', { tA: 'd1', uDir: [2 / b.w, 0] }); pass('blur', 'd1', { tA: 'd2', uDir: [0, 2 / b.h] });
    pass('last', null, { tA: 'whole', tB: 'b1', tD: 'd1' });
  }
  return { init, done, check, resize, show, get ok() { return ok; }, ground: (g, h) => { send('ground', g); send('height', h); }, wait: () => { const p = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, p); } };
})();
