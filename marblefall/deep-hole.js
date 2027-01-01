// The sky of the last level: a black hole with the whole lava sea turning round it. Where every ray of light ends up is
// worked out once, bent the way a real one bends it, and kept in a picture; after that the disc only has to be painted.
const Hole = (() => {
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), SPAN = 44, D = 26; // SPAN: how far out the disc reaches; D: how far away we are. Both in sizes of the hole
  const C = V(.02, -.447, -1).normalize(); // where it hangs
  const N = V(.22, 1, -.22).normalize(); // which way is up for the disc
  const E1 = V(1, 0, 0).addScaledVector(N, -N.x).normalize(), E2 = N.clone().cross(E1);
  const A = V(0, 1, 0).cross(C).normalize().negate(), B = C.clone().cross(A).negate(); // right and up as you look at it
  if (B.y < 0) B.negate();
  const vec = v => `vec3(${[v.x, v.y, v.z].map(q => q.toFixed(6)).join()})`;
  const BENT = `varying vec2 vUv;const vec3 C=${vec(C)},N=${vec(N)},E1=${vec(E1)},E2=${vec(E2)},A=${vec(A)},B=${vec(B)};
    void main(){vec2 q=vUv*2.-1.;float m=length(q);if(m>1.){gl_FragColor=vec4(9.);return;}float an=3.14159265*m*m;vec2 e=m>1e-5?q/m:vec2(1.,0.);vec3 v=normalize(C*cos(an)+(A*e.x+B*e.y)*sin(an)),x=-C*${D.toFixed(1)};
      vec3 hv=cross(x,v);float h2=dot(hv,hv),side=dot(x,N);vec4 o=vec4(9.);int n=0;
      for(int i=0;i<700;i++){float r2=dot(x,x),r=sqrt(r2);if(r<1.02||r>80.&&dot(x,v)>0.)break;float dt=clamp((r-.9)*.045,.004,.9);
        vec3 a=-1.5*h2*x/(r2*r2*r);vec3 v1=v+a*dt*.5,x1=x+v1*dt;float s1=length(x1);vec3 a1=-1.5*h2*x1/(s1*s1*s1*s1*s1);v=v1+a1*dt*.5;float s=dot(x1,N);
        if(s*side<0.){vec3 p=mix(x,x1,side/(side-s));float pr=length(p);if(pr<${SPAN.toFixed(1)}){vec2 k=vec2(dot(p,E1),dot(p,E2))/${SPAN.toFixed(1)};if(n==0)o.xy=k;else if(n==1)o.zw=k;n++;if(n>1)break;}else if(pr<400.&&n==0){}}
        side=s;x=x1;}
      gl_FragColor=o;}`;
  let map = null;
  function bend(r) { // one picture for good
    if (map) return map; const n = 1536; map = new T.WebGLRenderTarget(n, n, { type: T.FloatType, minFilter: T.NearestFilter, magFilter: T.NearestFilter, depthBuffer: false, generateMipmaps: false }); const s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new T.ShaderMaterial({ vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: BENT, depthTest: false, depthWrite: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), m); q.frustumCulled = false; s.add(q); const was = r.getRenderTarget(); r.setRenderTarget(map); r.render(s, c); r.setRenderTarget(was); m.dispose(); q.geometry.dispose(); map.size = n; return map;
  }
  // uGrow: how big it has got; uShut: 0 as it is, 1 gone; uDawn: the light that is left when it is gone
  const sky = r => { const t = bend(r); return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...Stone.U, tB: { value: t.texture }, uGrow: { value: 1 }, uShut: { value: 0 }, uDawn: { value: 0 }, uTip: { value: new T.Matrix3() } }, vertexShader: 'uniform mat3 uTip;varying vec3 vD;void main(){vD=uTip*position;gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);}', fragmentShader: `
    uniform float uT,uGrow,uShut,uDawn;uniform sampler2D uStone,tB;varying vec3 vD;const vec3 C=${vec(C)},A=${vec(A)},B=${vec(B)};const float S=${t.size.toFixed(1)};
    float N(vec2 p){return texture2D(uStone,p).r*.56+texture2D(uStone,p*2.3+.31).r*.28+texture2D(uStone,p*5.9+.73).r*.16;}
    float star(vec3 d,float k,float cut){vec3 a=abs(d);vec2 g=a.x>a.y&&a.x>a.z?d.yz/a.x:a.y>a.z?d.xz/a.y:d.xy/a.z;g=g*k+k*3.;vec2 i=floor(g),f=fract(g)-.5;float q=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);vec2 o=(vec2(fract(q*57.31),fract(q*131.7))-.5)*.6;return step(cut,q)*smoothstep(.16,.02,length(f-o))*(.55+.45*sin(uT*(.6+q*2.)+q*40.));}
    // one layer of the disc: p is where on it, in sizes of the hole
    vec4 disc(vec2 p,float back){float r=length(p);float L=log(r/3.);vec3 c=vec3(0.);float dens=0.;float w=2.6*pow(r,-1.5);
      for(int k=0;k<2;k++){float ph=fract(uT/46.+float(k)*.5),m=1.-abs(ph*2.-1.);float a=w*(ph-.5)*46.*.55-2.3*L+float(k)*2.1;float ca=cos(a),sa=sin(a);vec2 q=mat2(ca,sa,-sa,ca)*p;vec2 u=q*.030/(.35+r*.030);float n=N(u*1.5+float(k)*.37);
        float hair=texture2D(uStone,vec2(r*.17+n*.16,.37+float(k)*.2)).r;float v=r*.55+n*4.2+hair*1.3;float b=fract(v),px=fwidth(v)*1.4;float ln=smoothstep(.10+px,.03,min(b,1.-b))*smoothstep(1.2,.3,px);float body=smoothstep(.22,.72,n*.62+hair*.42);dens+=m*(.30+.95*body+ln*.55);c+=m*vec3(ln,body,n);}
      float rim=smoothstep(2.7,3.35,r)*smoothstep(43.,20.,r);float gap=1.-.55*smoothstep(.5,.0,abs(r-9.4))-.45*smoothstep(.8,.0,abs(r-15.5));
      float heat=pow(3.2/max(r,3.),1.05);vec3 hot=mix(vec3(1.15,.055,.040),vec3(2.9,.62,.10),smoothstep(.10,.42,heat));hot=mix(hot,vec3(3.0,1.7,.70),smoothstep(.42,.95,heat));vec3 dark=mix(vec3(.13,.008,.030),vec3(.55,.05,.02),smoothstep(.08,.5,heat));
      vec3 col=mix(dark,hot,clamp(c.y*.95+.06,0.,1.));col+=hot*c.x*vec3(.95,.85,.62);col+=hot*heat*heat*.30;
      vec2 tan_=vec2(-p.y,p.x)/r;float dop=1.+.50*tan_.x*min(1.,1.9/sqrt(r));col*=pow(max(dop,.05),2.6);
      col*=mix(.80,.20,smoothstep(7.,24.,r));float al=clamp(dens*1.15,0.,1.)*rim*gap;return vec4(col*al*back,al);}
    vec4 near4(vec2 uv,out vec2 q2,out float w2){vec2 g=uv*S-.5,i=floor(g),f=g-i;vec2 s=vec2(0.);float w=0.;q2=vec2(0.);w2=0.;for(int k=0;k<4;k++){vec2 o=vec2(mod(float(k),2.),floor(float(k)*.5));vec4 t=texture2D(tB,(i+o+.5)/S);float b=(o.x>.5?f.x:1.-f.x)*(o.y>.5?f.y:1.-f.y);if(t.x<5.){s+=t.xy*b;w+=b;}if(t.z<5.){q2+=t.zw*b;w2+=b;}}if(w>0.)s/=w;if(w2>0.)q2/=w2;return vec4(s,w,0.);}
    vec3 heaven(vec3 d,float an){ // what is behind it: clouds of colour, and stars
      float h=d.y;vec3 q=d;float n=N(q.xy*.21+q.z*.17+.1),n2=N(q.zy*.33+q.x*.24+.6);vec3 c=mix(vec3(.012,.010,.040),vec3(.050,.022,.105),smoothstep(-.3,.7,h+n*.5-.2));
      float a=smoothstep(.44,.72,n)*smoothstep(.30,.62,n2),b=smoothstep(.50,.74,n2);c+=vec3(.34,.055,.20)*a*.75+vec3(.05,.085,.36)*b*.60+vec3(.62,.22,.10)*smoothstep(.60,.82,n)*a*.7;c*=1.-.75*smoothstep(.50,.38,abs(n2-n)+.36)*.6;
      c+=vec3(1.,.93,.88)*(star(d,46.,.93)*1.3+star(d.yzx,90.,.93)*.75+star(d.zxy,150.,.95)*.40)*(1.-.4*a);c+=vec3(.95,.30,.10)*exp(-an*2.6)*.16;return c;}
    void main(){vec3 d=normalize(vD);float ca=clamp(dot(d,C),-1.,1.),an=acos(ca);vec2 e=vec2(dot(d,A),dot(d,B));float el=length(e);e=el>1e-5?e/el:vec2(1.,0.);
      float k=uGrow*max(.0001,1.-uShut),wide=mix(k,1.,smoothstep(.5,2.2,an));float a0=min(3.14159,an/wide);
      const float EDGE=${(2.598076 / D * Math.sqrt(1 - 1 / D)).toFixed(6)};float lens=.133*.5/max(a0,.05);vec3 dl=normalize(d+(A*e.x+B*e.y)*-lens*k*step(EDGE,a0)*smoothstep(1.6,.2,a0));
      float shade=smoothstep(EDGE-.0016,EDGE+.0016,a0);vec3 c=heaven(dl,an)*mix(1.,shade,step(uShut,.98))*(1.-uDawn*.6);
      vec2 q2;float w2;vec4 h1=near4(.5+.5*sqrt(a0/3.14159265)*e,q2,w2);const float P=${SPAN.toFixed(1)};float on=1.-smoothstep(.55,1.,uShut)*smoothstep(0.,.4,an);
      if(w2>0.){vec4 l=disc(q2*P,1.)*w2*on;c=c*(1.-l.a)+l.rgb;}if(h1.z>0.){vec4 l=disc(h1.xy*P,1.)*h1.z*on;c=c*(1.-l.a*.96)+l.rgb;}
      float g=a0-EDGE;c+=vec3(3.0,1.7,.75)*(exp(-g*g*90000.)*1.0+exp(-abs(g)*46.)*.10*step(0.,g))*on;
      c+=vec3(4.,2.7,1.5)*uShut*(exp(-an*26.)*3.+exp(-an*7.)*.6)*smoothstep(.6,1.,uShut);if(uDawn>.001){vec3 m=mix(vec3(1.05,.42,.24),vec3(.085,.075,.29),smoothstep(-.60,.02,d.y))+vec3(1.,.58,.28)*exp(-an*3.4)*1.25;
        for(int i=0;i<3;i++){float hh=.55+float(i)*.62,y=-d.y+.035;if(y<=0.)continue;vec2 p=d.xz/y*hh*.16+vec2(uT*.0016*(3.-float(i)),float(i)*.37);float n=texture2D(uStone,p*.42).r*.62+texture2D(uStone,p*1.3+.3).r*.27+texture2D(uStone,p*3.1).r*.11;float n1=texture2D(uStone,(p+normalize(C.xz)*.05)*.42).r*.62+texture2D(uStone,(p+normalize(C.xz)*.03)*1.3+.3).r*.27+texture2D(uStone,p*3.1).r*.11;float k2=smoothstep(.40,.66,n+(i==2?.10:0.)),lit=clamp((n-n1)*7.+.55,0.,1.);vec3 cl=mix(vec3(.17,.085,.25),mix(vec3(1.45,.70,.42),vec3(.62,.27,.44),smoothstep(-.50,-.04,d.y)),lit)+vec3(1.1,.55,.22)*exp(-an*2.8)*lit;m=mix(m,cl,k2*(.55+.20*float(2-i))*smoothstep(.0,.16,y));}
        c=mix(c,m,uDawn*.94);}
      gl_FragColor=vec4(c,1.);}` }); };
  // k: 1 lifts it above the horizon, for the view before play; 0 is where it belongs, under your feet
  const m1 = new T.Matrix4(), m2 = new T.Matrix4(), tip = (u, k, up = -.585, turn = -.27) => { if (u.uTip) u.uTip.value.setFromMatrix4(m1.makeRotationX(up * k).multiply(m2.makeRotationY(turn * k))); };
  return { sky, C, N, tip };
})();
