// Slow light: the studio. Every piece, lamp, foe and slab of stone is traced once on the graphics card, ray by ray,
// and kept as a picture. If the card cannot do it, Art's plain drawings are used instead.
const Studio = (() => {
  const TAU = Math.PI * 2, COMMON = `
precision highp float;
uniform vec2 uRes; uniform float uSpan,uOff,uAng,uRoll,uT,uLit,uK; uniform vec3 uC1,uC2,uF1,uF2,uF3,uF4; uniform float uHp[8]; uniform vec4 uGrid; uniform vec2 uOrg;
out vec4 o;
#define K .62
#define sat(x) clamp(x,0.,1.)
#define TAU 6.28318
#define Z min(int(uRes.x),0)
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec2 h2(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float s=0.,a=.52;for(int i=Z;i<5;i++){s+=a*vn(p);p=p*2.03+vec3(7.1,3.7,5.3);a*=.5;}return s;}
float ridge(vec3 p){return 1.-abs(2.*fbm(p)-1.);}
vec3 white(vec3 p){vec3 w=vec3(fbm(p*2.1),fbm(p*2.1+5.),fbm(p*2.1+9.));float r=ridge(p*1.7+w*1.5);vec3 c=mix(vec3(.83,.83,.81),vec3(.96,.955,.94),fbm(p*3.+w));return mix(c,vec3(.52,.55,.57),pow(r,26.)*.7+pow(r,6.)*.12);}
const vec3 L=vec3(-.6804,.1458,.7181);
// the hall that shines in every polished thing: tall windows to the west, a soft ceiling, the floor below
vec3 env(vec3 d){
  float e=d.z; vec3 c=mix(vec3(.17,.19,.18),vec3(.52,.51,.47),smoothstep(-.05,.55,e)); c=mix(c,vec3(.33,.36,.38),smoothstep(.6,1.,e));
  vec3 fl=mix(uF1,uF2,.5+.5*sin(d.x*9.+d.y*6.))*1.15; c=mix(fl,c,smoothstep(-.16,.05,e));
  if(d.x<-.05){float u=d.y/-d.x,v=e/-d.x;float a=abs(fract(u*.95+.5)-.5);float w=smoothstep(.40,.35,a)*smoothstep(1.75,1.6,abs(u))*smoothstep(.16,.24,v)*smoothstep(2.7,2.5,v);w*=1.-.75*smoothstep(.05,.02,abs(fract(v*1.05)-.5))-.4*smoothstep(.03,.01,a);c+=vec3(1.,.93,.79)*2.6*w;}
  c+=vec3(.86,.93,1.)*.95*smoothstep(.86,.97,dot(d,normalize(vec3(.42,.55,.72))));
  c+=vec3(1.,.9,.74)*.5*smoothstep(.93,1.,dot(d,normalize(vec3(.9,.2,.25))));
  return c;}
vec3 floorAt(vec2 p){float n=fbm(vec3(p*2.4,3.));vec3 c=mix(uF1,uF2,sat(n*1.5-.2));return mix(c,uF3,pow(ridge(vec3(p*1.4,7.)),22.)*.5);}
float cyl(vec3 p,float r,float h,float b){vec2 d=vec2(length(p.xy)-r+b,abs(p.z)-h+b);return min(max(d.x,d.y),0.)+length(max(d,0.))-b;}
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xy)-R,p.z))-r;}
vec2 U(vec2 a,vec2 b){return a.x<b.x?a:b;}
// 1 marble, 2 brass, 3 silver, 4 dark metal, 5 inlay, 6 porcelain, 7 water, 8 wood, 9 glow
vec2 stand(vec3 p){vec2 r=vec2(min(cyl(p-vec3(0,0,.035),.405,.035,.018),cyl(p-vec3(0,0,.012),.435,.012,.006)),1.);return r;}
`, SCENE = `
#ifndef GLASS
float gm(vec3 p){return 9.;}
vec3 SIG=vec3(0.);
#endif
vec3 nrm(vec3 p){vec3 n=vec3(0.);for(int i=Z;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0012*e).x;}return normalize(n);}
vec3 gnr(vec3 p){vec3 n=vec3(0.);for(int i=Z;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*gm(p+.0012*e);}return normalize(n);}
float shad(vec3 p){float s=1.,t=.02;for(int i=Z;i<18;i++){float h=map(p+L*t).x;s=min(s,9.*h/t);t+=clamp(h,.012,.08);if(s<.01||t>.8)break;}return sat(s);}
float gsh(vec3 p){float t=.02,m=0.;for(int i=Z;i<16;i++){float h=gm(p+L*t);m=max(m,smoothstep(.02,-.02,h));t+=.045;}return m;}
float ao(vec3 p,vec3 n){float a=0.,s=1.;for(int i=Z+1;i<5;i++){float d=.035*float(i);a+=(d-map(p+n*d).x)*s;s*=.7;}return sat(1.-3.2*a);}
vec3 lightAt(vec3 p,vec3 n){vec3 q=vec3(0,0,.3)-p;float d=length(q);return vec3(1.,.84,.6)*uLit*(.25+.75*sat(dot(n,q/d)))*.17/(.05+d*d*2.2);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float m){
  vec3 a=vec3(.9);float f=.04,gloss=1.;
  if(m<1.5){a=white(p*1.6+uK*3.);float r=length(p.xy);
#ifdef DECAL
    a=decal(p,a);
#endif
  }
  else if(m<2.5){a=vec3(.93,.68,.34);}
  else if(m<3.5){a=vec3(.93,.97,.97);}
  else if(m<4.5){a=vec3(.46,.33,.70);}
  else if(m<5.5){a=vec3(.12,.12,.13);}
#ifdef PORC
  else if(m<6.5){a=porc(p);}
#endif
  else if(m<8.5){a=mix(vec3(.23,.11,.05),vec3(.42,.22,.11),fbm(vec3(p.x*3.,p.y*22.,p.z*22.)));}
  else return vec3(1.,.86,.6)*(.7+uLit);
  float sh=shad(p+n*.004),k=ao(p,n);vec3 r=reflect(rd,n);
#ifdef GLASS
  float g=gsh(p+n*.01);vec3 sun=mix(vec3(1.),exp(-SIG*.16)*1.12,g);
#else
  vec3 sun=vec3(1.);
#endif
  vec3 dif=vec3(1.05,.97,.84)*sat(dot(n,L))*sh*sun+vec3(.40,.45,.47)*(.55+.45*n.z)*k+lightAt(p,n);
  if(m>2.5&&m<4.5){float al=dot(p.xy,vec2(-n.y,n.x)),q=p.z*2.1+al*1.15;vec3 e=mix(vec3(.36,.47,.51),vec3(.90,.96,.97),smoothstep(.05,1.05,q));e+=vec3(.42,.40,.34)*(smoothstep(.03,.0,abs(q-.62)-.07)+.6*smoothstep(.03,.0,abs(q-.84)-.02));e+=env(r)*.12;return a*e*(.80+.30*sat(dot(n,L)+.35))*mix(.7,1.,k);}
  if(m>1.5&&m<4.5){vec3 e=env(normalize(r+(vn(p*60.)-.5)*.03));return a*(e*1.02*mix(.35,1.,k)+dif*.26)+vec3(1.,.9,.7)*pow(sat(dot(r,L)),60.)*sh;}
  f=f+(1.-f)*pow(1.-sat(dot(-rd,n)),5.);
  return a*dif+env(r)*f*k*gloss+vec3(1.,.95,.85)*pow(sat(dot(r,L)),90.)*sh*.9;}
vec3 behind(vec3 q,vec3 d){
  if(d.z<-.02){
#ifndef NOSTAND
    float t=(.07-q.z)/d.z;vec3 h=q+d*t;if(t>0.&&length(h.xy)<.4){float c=sat(1.-length(h.xy-vec2(.08,-.02))*2.6);return white(h*1.6+uK*3.)*(vec3(.62,.66,.66)+exp(-SIG*.12)*c*1.1)+vec3(1.,.84,.6)*uLit*.35;}
#endif
    vec3 h2_=q+d*(-q.z/d.z);float c=sat(1.-length(h2_.xy-vec2(.12,-.03))*3.);return floorAt(h2_.xy)*(.95+c*1.6)+c*.12;}
  return env(d);}
vec3 through(vec3 p,vec3 rd,vec3 n,float ior){
  vec3 d=refract(rd,n,1./ior),q=p-n*.005,T=d;float path=0.;
  for(int b=Z;b<3;b++){float t=0.;for(int i=Z;i<34;i++){float h=-gm(q+d*t);t+=max(h,.002);if(h<.0008)break;}
    q+=d*t;path+=t;vec3 nn=-gnr(q);T=refract(d,nn,ior);if(dot(T,T)>.01)break;d=reflect(d,nn);q+=nn*.005;T=d;}
  return behind(q,normalize(T))*exp(-SIG*path)+exp(-SIG*(path*.7+.03))*uLit*vec3(1.,.9,.72)*.95;}
vec3 glass(vec3 p,vec3 rd){
  vec3 n=gnr(p);float f=.05+.95*pow(1.-sat(dot(-rd,n)),5.);vec3 r=reflect(rd,n);
#ifdef SPLITS
  vec3 c=vec3(through(p,rd,n,1.36).r,through(p,rd,n,1.52).g,through(p,rd,n,1.72).b);
#else
  vec3 c=through(p,rd,n,1.47);
#endif
#ifdef SHEEN
  f=max(f,SHEEN);
#endif

#ifdef SPLITS
  {vec3 k=sat(abs(fract(sat(p.z*4.2-.02)*.78+vec3(0.,.667,.333))*6.-3.)-1.);c=c*.80+k*.36*(1.-.5*sat(n.z*1.2-.6))+.08;}
#endif
#ifdef BRIGHT
  c=c*1.15+BRIGHT;
#endif
  return mix(c,env(r),f)+vec3(1.,.96,.88)*pow(sat(dot(r,L)),140.)*2.;}
vec4 trace(vec2 s){
  // seen from above and a little to the south: floor squares stay square, height leans up the screen
  vec3 rd=normalize(vec3(0,-K,-1)),ro=vec3(s.x,s.y+K*1.3,1.3);float t=0.,m=-1.;vec3 p;
  for(int i=Z;i<110;i++){p=ro+rd*t;if(p.z<-.01)break;vec2 h=map(p);float g=gm(p);if(min(h.x,g)<.0007){m=h.x<g?h.y:100.;break;}t+=min(h.x,g)*.9;}
  if(m<0.)return vec4(0.);
  if(m>99.)return vec4(glass(p,rd),1.);
  return vec4(shade(p,nrm(p),rd,m),1.);}
`, MAIN = `
void main(){vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 s=(f/uRes.x-.5)*uSpan;s.y-=uOff;vec4 c=trace(s);c.rgb=c.rgb*(1.+c.rgb*.12)/(1.+c.rgb*.34)*1.12;
#ifdef SHINE
c.rgb=clamp(c.rgb,0.,1.);o=vec4(c.rgb,max(c.a,max(c.r,max(c.g,c.b))));
#else
o=vec4(clamp(c.rgb,0.,1.)*c.a,c.a);
#endif
}`;

  const FRAME = 'float d=box(p-vec3(0,0,.092),vec3(.37,.034,.016),.008);d=min(d,box(p-vec3(0,0,.455),vec3(.37,.022,.010),.006));vec3 q=p;q.x=abs(q.x)-.375;d=min(d,cyl(q-vec3(0,0,.26),.030,.20,.01));d=min(d,length(q-vec3(0,0,.482))-.040);return d;';
  const ART = {
    // ---- pieces ----
    mirror: `float fr(vec3 p){${FRAME}} vec2 map(vec3 p){vec2 r=stand(p);p.xy=rot(uAng)*p.xy;r=U(r,vec2(fr(p),2.));return U(r,vec2(box(p-vec3(0,0,.272),vec3(.355,.017,.172),.006),3.));}`,
    splitter: `#define GLASS
#define SHEEN .13
const vec3 SIG=vec3(9.5,1.5,1.1);float fr(vec3 p){${FRAME}} vec2 map(vec3 p){vec2 r=stand(p);p.xy=rot(uAng)*p.xy;return U(r,vec2(fr(p),2.));} float gm(vec3 p){p.xy=rot(uAng)*p.xy;return box(p-vec3(0,0,.272),vec3(.345,.028,.170),.012);}`,
    oneway: `#define DECAL
vec3 decal(vec3 p,vec3 a){vec2 q=rot(uAng)*p.xy;q.y-=.235;float d=max(abs(q.x)*.9+q.y*.62-.055,-q.y-.055);q.y+=.47;float e=max(abs(q.x)*.9+q.y*.62-.055,-q.y-.055);return mix(a,vec3(.27,.17,.42),smoothstep(.008,-.004,min(d,e)));}
float fr(vec3 p){${FRAME}} vec2 map(vec3 p){vec2 r=stand(p);p.xy=rot(uAng)*p.xy;r=U(r,vec2(fr(p),2.));r=U(r,vec2(box(p-vec3(0,.013,.272),vec3(.355,.012,.172),.004),3.));return U(r,vec2(box(p-vec3(0,-.013,.272),vec3(.355,.012,.172),.004),4.));}`,
    lens: `#define GLASS
const vec3 SIG=vec3(.8,.35,.45);vec2 map(vec3 p){vec2 r=stand(p);float d=tor(p-vec3(0,0,.17),.225,.022);vec3 q=p;float a=atan(q.y,q.x);a=mod(a+${(TAU / 6).toFixed(4)},${(TAU / 3).toFixed(4)})-${(TAU / 6).toFixed(4)};q.xy=length(q.xy)*vec2(cos(a),sin(a));d=min(d,length(vec3(q.x-.235-.05*(1.-q.z/.17),q.y,max(abs(q.z-.09)-.07,0.)))-.02);d=min(d,cyl(p-vec3(0,0,.075),.30,.008,.004));return U(r,vec2(d,2.));} float gm(vec3 p){p-=vec3(0,0,.29);p.z*=1.22;return (length(p)-.232)*.82;}`,
    cobalt: `#define GLASS
#define SHEEN .07
const vec3 SIG=vec3(6.2,2.7,.30);vec2 map(vec3 p){vec2 r=stand(p);r=U(r,vec2(cyl(p-vec3(0,0,.085),.235,.022,.01),2.));return r;} float gm(vec3 p){p.z-=.09;vec2 q=rot(.32)*p.xy;float h=0.;for(int i=Z;i<3;i++){float a=float(i)*1.0472;h=max(h,abs(dot(q,vec2(cos(a),sin(a)))));}float w=.165-.05*p.z;return max(max(h-w,dot(vec2(h,p.z),vec2(.76,.65))-.405),-p.z)*.92;}`,
    rose: `#define GLASS
#define SHEEN .07
const vec3 SIG=vec3(.3,6.,2.7);vec2 map(vec3 p){vec2 r=stand(p);float d=tor(p-vec3(0,0,.155),.15,.018);vec3 q=vec3(abs(p.xy),p.z);d=min(d,length(vec3(max(q.x,q.y)-.15,min(q.x,q.y),max(abs(p.z-.11)-.05,0.)))-.017);return U(r,vec2(d,2.));} float gm(vec3 p){p.z-=.27;p.xy=rot(.2)*p.xy;float d=p.z-.115;for(int i=Z;i<8;i++){float a=float(i)*.7854;vec2 u=vec2(cos(a),sin(a));float x=dot(p.xy,u);d=max(d,x*.60+p.z*.80-.196);d=max(d,x*.70-p.z*.71-.176);d=max(d,x-.262);}return d;}`,
    well: `vec2 map(vec3 p){vec2 r=vec2(cyl(p-vec3(0,0,.02),.435,.02,.008),1.);r=U(r,vec2(max(cyl(p-vec3(0,0,.09),.385,.09,.03),-cyl(p-vec3(0,0,.2),.30,.16,.02)),1.));r=U(r,vec2(tor(p-vec3(0,0,.18),.342,.036),2.));return U(r,vec2(cyl(p-vec3(0,0,.075),.31,.035,.0),5.));}`,
    // a tall gilded hoop standing on its base, with light turning inside it (drawn on top, since it moves)
    portal: `vec2 map(vec3 p){vec2 r=stand(p);vec3 q=p-vec3(0,0,.50);float e=length(q.xz*vec2(1.,.80));float d=length(vec2(e-.335,q.y))-.040;d=min(d,length(vec2(e-.335,q.y)-vec2(0.,-.03))-.026);for(int i=Z;i<4;i++){float a=float(i)*1.5708;d=min(d,length(q-vec3(cos(a)*.335,0.,sin(a)*.335/.80))-.058);}d=min(d,box(p-vec3(0,0,.085),vec3(.15,.07,.025),.012));r=U(r,vec2(d*.8,2.));return U(r,vec2(max(e-.32,abs(q.y)-.012)*.8,5.));}`,
    lamp: `vec2 map(vec3 p){vec2 r=stand(p);p.xy=rot(uAng)*p.xy;float d=cyl(p-vec3(0,0,.13),.315,.07,.03);d=min(d,tor(p-vec3(0,0,.205),.285,.03));vec3 q=p-vec3(.28,0,.17);float b=length(q.yz);float h=max(b-.115-.05*smoothstep(.0,.2,q.x),abs(q.x)-.17);h=max(h,-max(b-.085-.04*smoothstep(0.,.2,q.x),-q.x+.02));d=min(d,h*.8);d=min(d,length(vec2(b-.165,q.x-.165))-.018);r=U(r,vec2(d,2.));return U(r,vec2(cyl(p-vec3(0,0,.19),.25,.03,.0),5.));}`,
    column: `vec2 map(vec3 p){float d=cyl(p-vec3(0,0,.03),.425,.03,.012);d=min(d,cyl(p-vec3(0,0,.085),.365,.03,.02));d=min(d,tor(p-vec3(0,0,.135),.29,.03));float a=atan(p.y,p.x),r=.292-.03*p.z-.016*(1.-pow(abs(sin(a*8.)),.7))*smoothstep(.15,.19,p.z)*smoothstep(.70,.66,p.z);d=min(d,max(length(p.xy)-r,abs(p.z-.40)-.32)*.8);d=min(d,tor(p-vec3(0,0,.70),.268,.022));d=min(d,cyl(p-vec3(0,0,.752),.312,.032,.026));vec2 r2=vec2(d,1.);return U(r2,vec2(tor(p-vec3(0,0,.783),.19,.012),2.));}`,
    // ---- foes ----
    urn: `#define NOSTAND
#define PORC
vec3 porc(vec3 p){vec3 c=vec3(.95,.955,.96),b=vec3(.10,.20,.52);float a=atan(p.y,p.x),z=p.z,k=0.;k=max(k,smoothstep(.009,.004,abs(z-.13)));k=max(k,smoothstep(.013,.007,abs(z-.105)));k=max(k,smoothstep(.009,.004,abs(z-.415)));k=max(k,smoothstep(.013,.007,abs(z-.44)));float w=z-.275-.055*sin(a*7.);k=max(k,smoothstep(.013,.006,abs(w)));float v=mod(a*7.+1.57,6.2832)-3.1416;vec2 l=vec2(v*.045,z-.275+.02*sign(cos(a*7.-1.57)));k=max(k,smoothstep(.028,.02,length(l*vec2(1.,.7)))*.75);k=max(k,smoothstep(.0,.3,sin(a*18.))*smoothstep(.02,.012,abs(z-.075))*.8);k*=.86+.3*vn(p*30.);return z>.545?vec3(.93,.66,.30):mix(c,b,sat(k));}
float prof(float z){float a=.115+.175*pow(sat(sin(sat((z-.02)/.50)*3.1416)),.85)*(.75+.5*sat(z/.5));a=mix(a,.10+(z-.5)*.9*step(.5,z),smoothstep(.43,.52,z));return a+.03*smoothstep(.05,.0,z);}
vec2 map(vec3 p){float r=length(p.xy);float d=max((r-prof(p.z))*.62,max(-p.z,p.z-.585));d=max(d,-max(r-.085,.5-p.z));vec2 u=vec2(d,6.);return U(u,vec2(tor(p-vec3(0,0,.585),.148,.02),2.));}`,
    turner: `#define NOSTAND
vec2 map(vec3 p){vec2 r=vec2(cyl(p-vec3(0,0,.05),.19,.028,.012),2.);r=U(r,vec2(length(vec3(max(abs(p.x)-.0,0.),p.y,max(abs(p.z-.1)-.05,0.)))-.03,2.));p.xy=rot(uAng)*p.xy;vec3 q=p-vec3(0,0,.40);float e=length(q.xz*vec2(1.,.86));float d=length(vec2(e-.262,q.y))-.036;d=min(d,length(q-vec3(0,0,.345))-.035);r=U(r,vec2(d*.86,2.));return U(r,vec2(max(e-.25,abs(q.y)-.014)*.86,3.));}`,
    sliver: `#define NOSTAND
#define GLASS
#define SHEEN .1
#define BRIGHT vec3(.10,.24,.25)
const vec3 SIG=vec3(3.0,.35,.4);vec2 map(vec3 p){return vec2(9.,1.);} float gm(vec3 p){p.xy=rot(uAng)*p.xy;p.z-=.13;p.yz=rot(.35)*p.yz;float x=abs(p.x+.05);float s=p.x>-.05?.46:.36;float d=-9.;for(int i=Z;i<5;i++){float a=float(i)*1.2566+.3;d=max(d,dot(p.yz,vec2(cos(a),sin(a)))*.93+x*.36-s*.30-.012);}return d*.95;}`,
    prism: `#define NOSTAND
#define GLASS
#define SPLITS
#define SHEEN .09
const vec3 SIG=vec3(.2,.1,.1);vec2 map(vec3 p){return vec2(9.,1.);} float gm(vec3 p){p.xy=rot(uAng)*p.xy;p.z-=.125;float d=abs(p.x)-.31;for(int i=Z;i<3;i++){float a=float(i)*2.0944-1.5708;d=max(d,dot(p.yz,vec2(cos(a),sin(a)))-.115);}return d*.98-.004;}`,
    shield: `#define NOSTAND
vec2 map(vec3 p){p.xy=rot(uAng)*p.xy;float r=length(p.xy),a=abs(atan(p.y,p.x)),z=p.z-.245,e=(length(vec2(a*1.02,z*4.35))-1.)*.2;float d=max(abs(r-.395-.05*(1.-z*z*18.)*.6)-.013,e)*.7;vec2 q=vec2(r-.405,e);vec2 m=vec2(d,3.);m=U(m,vec2((length(q)-.030)*.7,2.));m=U(m,vec2(length(p-vec3(.425,0,.245))-.07,2.));float g=max(abs(abs(a*.4)-.17)-.010,max(abs(z)-.15,abs(r-.425)-.016));return U(m,vec2(g*.7,2.));}`,
    jarfoot: `#define NOSTAND
vec2 map(vec3 p){vec2 r=vec2(cyl(p-vec3(0,0,.04),.345,.04,.02),8.);return U(r,vec2(tor(p-vec3(0,0,.082),.312,.014),2.));}`,
  };
  const BALL = `
vec3 paint(vec3 q){return vec3(0.);}`;
  const RAW = {
    // looking straight down into a ball: turned freely on screen, rolled frame by frame
    bead: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 n=vec3(s,sqrt(1.-r*r)),rd=refract(vec3(0,0,-1),n,1./1.42);float len=-2.*dot(n,rd);vec3 acc=vec3(0.);float T=1.;const int N=44;
      for(int i=Z;i<N;i++){vec3 p=n+rd*len*(float(i)+h1(vec3(s*90.,2.)))/float(N);p.xz=rot(uRoll)*p.xz;p.xy=rot(.55)*p.xy;float rr=length(p.yz),a=atan(p.z,p.y)+p.x*3.4;float v=abs(sin(a*1.5))*rr;float d=smoothstep(.075,.03,v)*smoothstep(.66,.58,rr+.10*sin(p.x*5.))*smoothstep(.90,.62,abs(p.x));float id=mod(floor((a+3.14159*4.)/2.0944+.5),3.);vec3 c=id<.5?uC1:id<1.5?uC2:mix(uC2*.55,vec3(1.),step(.0,sin(a*9.))*.85);c*=.72+.5*(p.z*.0+.5+.5*(n+rd*len*(float(i)+.5)/float(N)).z);d*=.5;acc+=T*d*c;T*=1.-d;}
      vec3 e=n+rd*len;vec3 b=floorAt(e.xy*.35+uK)*(.8+.6*sat(1.-length(e.xy-vec2(.35,.25))*1.2));vec3 tint=mix(vec3(.72,.82,.82),mix(uC1,uC2,.5)*1.25,.45);return vec4(acc*1.12+T*(mix(b,tint*.42,.55)*1.25+tint*.05),1.);}`,
    onyx: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 p=vec3(s,sqrt(1.-r*r));p.xz=rot(uRoll)*p.xz;float w=fbm(p*1.6+3.);float b=sin((p.y*3.1+p.x*1.2+w*3.4)*3.);float v=smoothstep(.86,.985,b)*.85+smoothstep(.2,.9,b)*.07;return vec4(mix(vec3(.030,.024,.050),vec3(.86,.82,.90),v)*(.6+.5*(1.-r)),1.);}`,
    clear: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 n=vec3(s,sqrt(1.-r*r)),rd=refract(vec3(0,0,-1),n,1./1.5);float len=-2.*dot(n,rd);vec3 e=n+rd*len,x=refract(rd,-e,1.5);vec2 h=e.xy+x.xy/max(-x.z,.15)*(1.+e.z+.05);vec3 c=floorAt(h*.35+uK)*(1.05+1.3*sat(1.-length(e.xy-vec2(.3,.1))*1.4));float bub=0.;for(int i=Z;i<5;i++){vec3 q=normalize(vec3(h2(vec2(i,3.)),h1(vec3(i,1.,2.)))-.5)*(.3+.4*h1(vec3(i,8.,2.)));q.xz=rot(-uRoll)*q.xz;float d=length(q.xy-s*.72)-.045-.03*h1(vec3(i,4.,4.));bub+=smoothstep(.02,-.0,abs(d))*.6;}c=mix(c,vec3(.74,.93,.96),.30+.34*smoothstep(.45,1.,r));return vec4(c+bub*.45,1.);}`,
    moon0: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 p=vec3(s,sqrt(1.-r*r)),q=p;q.xz=rot(uRoll)*q.xz;vec3 c=white(q*1.15+4.);float cr=0.;for(int i=Z;i<14;i++){vec3 a=normalize(vec3(h1(vec3(i,1.,2.)),h1(vec3(i,5.,3.)),h1(vec3(i,2.,9.)))-.5);float R=.10+.22*pow(h1(vec3(i,7.,7.)),3.),d=length(q-a)/R;cr+=smoothstep(1.,.86,d)*-.13+smoothstep(.16,.0,abs(d-1.))*.10;}float m=smoothstep(.5,.72,fbm(q*1.4+8.));c=mix(c,vec3(.60,.62,.66),m*.55);return vec4(c*(1.+cr)*.98,1.);}`,
    moon2: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 q=vec3(s,sqrt(1.-r*r)),p=q;q.xz=rot(uRoll)*q.xz;float w=fbm(q*1.8);float v=pow(ridge(q*1.5+w*1.4),14.);float g=pow(ridge(q*3.1+w*2.+4.),20.);vec3 st=vec3(0.);return vec4(vec3(.035,.02,.07)+vec3(.52,.24,.95)*v*1.1+vec3(.3,.5,1.)*g*.5+vec3(1.)*pow(vn(q*26.),22.)*1.4,1.);}`,
    moon1: `vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 n=vec3(s.x,s.y,sqrt(1.-r*r));vec3 V=normalize(vec3(0,K,1)),D=normalize(vec3(0,1,-K));vec3 N=vec3(1,0,0)*n.x+D*n.y+V*n.z;vec3 q=n;q.xz=rot(uRoll)*q.xz;float a=atan(q.x,q.z)/TAU*20.,b=asin(clamp(q.y,-1.,1.))/3.1416*12.;vec2 id=floor(vec2(a,b)),f=abs(fract(vec2(a,b))-.5);vec3 j=vec3(h2(id),h2(id+9.).x)-.5;N=normalize(N+j*.16);vec3 c=env(reflect(-V,N))*vec3(.9,.95,1.)*1.05;c*=1.-.55*smoothstep(.44,.49,max(f.x,f.y));return vec4(c,1.);}`,
    // what never turns: reflections, the dark rim, light gathered on the far side
    gloss: `#define SHINE
vec4 trace(vec2 s){float r=length(s);if(r>1.)return vec4(0.);vec3 n=vec3(s,sqrt(1.-r*r));vec3 V=normalize(vec3(0,K,1)),D=normalize(vec3(0,1,-K));vec3 N=vec3(1,0,0)*n.x+D*n.y+V*n.z;float f=.07+.93*pow(1.-n.z,4.);vec3 R=reflect(-V,N);vec3 c=env(R)*(f+.045+.10*smoothstep(.9,1.6,env(R).r))*(uK>.5?1.25:1.1);c+=vec3(1.,.97,.9)*pow(sat(dot(R,L)),180.)*1.6;float dk=0.;
      if(uK<.5){c+=uC1*pow(sat(1.-length(s-vec2(.42,.30))*1.25),1.6)*.55;dk=smoothstep(.72,1.,r)*.42;}
      else{float d=sat(dot(N,L));dk=(1.-smoothstep(-.15,.85,dot(N,L)))*.62;}
      return vec4(c,0.)+vec4(0.,0.,0.,dk);}`,
    dome: `#define SHINE
vec4 trace(vec2 s){vec3 rd=normalize(vec3(0,-K,-1)),ro=vec3(s.x,s.y+K*1.3,1.3);vec3 c=vec3(0.);float a=0.,t=0.;
      for(int h=Z;h<2;h++){bool hit=false;vec3 p;for(int i=Z;i<80;i++){p=ro+rd*t;if(p.z<.07)break;float d=max(length(p.xy),0.)-.285;vec3 q=p-vec3(0,0,.42);float e=p.z>.42?length(q)-.285:d;e=min(e,length(p-vec3(0,0,.745))-.045);if(h==1)e=abs(e);if(abs(e)<.001){hit=true;break;}t+=abs(e)*.9;}
        if(!hit)break;vec3 n=p.z>.70?normalize(p-vec3(0,0,.745)):p.z>.42?normalize(p-vec3(0,0,.42)):normalize(vec3(p.xy,0.));if(dot(n,rd)>0.)n=-n;float f=.045+.95*pow(1.-sat(dot(-rd,n)),3.4);vec3 r=reflect(rd,n);float k=h==0?1.:.5;if(p.z>.70)f=max(f,.35);c+=(env(r)*1.25+.12)*(f+.05)*k+vec3(1.)*pow(sat(dot(r,L)),120.)*1.6*k;a+=f*.38*k;t+=.03;}
      return vec4(c,min(a,.75));}`,
    // the rose window, eight panes of thick coloured glass in lead
    window: `vec4 trace(vec2 s){s*=1.02;float r=length(s);if(r>1.06)return vec4(0.);float a=atan(s.y,s.x)-uAng;a*=uK;float i=floor(a/.7854+.5);float m=a-i*.7854;int id=int(mod(i+16.,8.));vec2 q=r*vec2(cos(m),sin(m));
      float side=min((.3927-abs(m))*r,1.);float pet=max(min(length(q-vec2(.70,0.))-.285,max(r-.72,-9.)),.37-r);float d=max(pet,-side+.0);float hub=r-.35;float lead=smoothstep(.030,.018,abs(pet));lead=max(lead,smoothstep(.022,.012,side)*step(pet,.0));lead=max(lead,smoothstep(.035,.024,abs(hub)));lead=max(lead,smoothstep(.016,.009,abs(length(q-vec2(.68,0.))-.135))*step(pet,0.)*.96);
      if(pet>.03&&r>.385)return vec4(0.);vec3 cols[8]=vec3[8](vec3(.78,.08,.16),vec3(.10,.26,.80),vec3(.95,.60,.12),vec3(.08,.55,.36),vec3(.56,.16,.66),vec3(.14,.62,.80),vec3(.88,.32,.12),vec3(.32,.20,.78));
      vec3 c=cols[id];float hp=uHp[id];vec2 w=rot(uAng*uK)*s;float n1=fbm(vec3(s*7.,float(id)*3.)),n2=vn(vec3(s*22.,2.));vec2 g=vec2(fbm(vec3(s*7.+vec2(.06,0.),float(id)*3.))-n1,fbm(vec3(s*7.+vec2(0.,.06),float(id)*3.))-n1)*3.2;bool inner=length(q-vec2(.68,0.))<.135;if(inner)c=mix(c,vec3(1.,.86,.52),.62);
      float lum=.62+.75*n1+.5*sat(1.-abs(r-.66)*2.);vec3 N=normalize(vec3(g,1.));vec3 R=reflect(-normalize(vec3(0,K,1)),N);vec3 col=c*lum*1.02+pow(c,vec3(.5))*.03+env(R)*.09+vec3(1.)*pow(sat(dot(R,L)),30.)*.5;float al=pet<0.&&r>.36?(hp>0.?.96:0.):0.;if(r<.36)al=0.;col*=al;
      vec3 ld=vec3(.10,.10,.12)+vec3(.55,.55,.5)*pow(sat(.5+.5*dot(normalize(s+1e-3),vec2(-.7,-.5))),3.)*.5;float la=lead*(hp>0.?1.:step(pet,.03)*.9);col=mix(col,ld,la);al=max(al,la);return vec4(col/max(al,.001),al);}`,
    // ---- slabs of stone, a whole floor at a time ----
    floor: `vec4 trace(vec2 z){vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 g=(f-uOrg)/uSpan,id=floor(g),u=fract(g);vec2 big=floor(g/vec2(3.));vec2 k=h2(big+uK);vec2 l=g-big*3.-1.5;if(k.x>.5)l.x=-l.x;if(k.y>.5)l.y=-l.y;vec3 p=vec3(rot(.5+floor(k.x*4.)*.4)*l*.34*vec2(1.,1.7)+k*37.,uK);
      vec3 w=vec3(fbm(p*1.3),fbm(p*1.3+4.7),0.)-.5;float cl=fbm(p*1.1+w*2.2),br=smoothstep(.28,.66,fbm(p*.9+11.));float r1=ridge(p*.62+w*.95+2.),r2=ridge(p*1.5+w*1.2+9.);float r3=ridge(p*3.4+w*1.6+5.);
      vec3 c=mix(uF1,uF2,smoothstep(.22,.78,cl));c=mix(c,uF2*1.2,pow(r2,5.)*.18);float v=pow(r1,75.)*.62*br+pow(r1,12.)*.10*br+pow(r2,60.)*.20*(1.-br*.6)+pow(r3,34.)*.06;c=mix(c,uF3,sat(v));c=mix(c,uF4,sat(pow(ridge(p*.8+w*1.1+31.),70.)*.75));
      vec2 h=h2(id+uK*7.);c*=.91+.17*h.x;c*=mod(id.x+id.y,2.)<.5?1.06:.95;c+=(h1(vec3(f,1.))-.5)*.012;return vec4(c,1.);}`,
    breccia: `vec4 trace(vec2 z){vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 g=(f-uOrg)/uSpan;vec3 p=vec3(g*1.35,uK);vec2 w=vec2(fbm(p*1.2),fbm(p*1.2+6.))-.5;vec2 q=g*1.55+w*1.5;vec2 n=floor(q),fr=fract(q);float d1=9.,d2=9.;vec2 best=vec2(0.);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 b=vec2(i,j),r=b+h2(n+b+uK)-fr;float d=dot(r,r);if(d<d1){d2=d1;d1=d;best=n+b;}else if(d<d2)d2=d;}
      float e=sqrt(d2)-sqrt(d1);vec2 h=h2(best+3.+uK);float t=fbm(vec3(g*2.6+h*20.,2.));vec3 c=mix(uF1,uF2,sat(t*.9+h.x*.55-.12));c=mix(c,uF2*1.22,smoothstep(.75,1.,h.y)*.5);float cem=smoothstep(.10,.015,e)*smoothstep(.30,.62,fbm(p*.9+3.)+.12);c=mix(c,uF3,cem*.26);c=mix(c,uF3,pow(ridge(p*.75+vec3(w,0.)*1.4),60.)*.38);c+=(h1(vec3(f,1.))-.5)*.012;return vec4(c,1.);}`,
    rim: `vec4 trace(vec2 z){vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);vec2 g=(f-uOrg)/uSpan;vec3 p=vec3(rot(.55)*g*vec2(1.,2.)*.30,uK);vec3 w=vec3(fbm(p),fbm(p+5.),0.)-.5;float r=ridge(p*.8+w*1.2),r2=ridge(p*2.2+w*1.7+3.);vec3 c=mix(uF1,uF2,fbm(p*1.4+w));c=mix(c,uF3,pow(r,40.)*.62*smoothstep(.3,.6,fbm(p+20.))+pow(r,8.)*.16+pow(r2,30.)*.16);return vec4(c+(h1(vec3(f,1.))-.5)*.008,1.);}`,
  };

  // ---------- the card ----------
  let gl = null, cv = null, vao, ok = false; const progs = {}, U0 = { uRes: 2, uSpan: 1, uOff: 1, uAng: 1, uRoll: 1, uT: 1, uLit: 1, uK: 1, uC1: 3, uC2: 3, uF1: 3, uF2: 3, uF3: 3, uF4: 3, uOrg: 2 };
  const VERT = '#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
  try {
    cv = document.createElement('canvas'); cv.width = cv.height = 64; gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, preserveDrawingBuffer: true });
    if (gl) { const e = gl.getExtension('WEBGL_debug_renderer_info'), n = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); ok = !/swiftshader|llvmpipe|software|basic render/i.test(n); vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.getExtension('KHR_parallel_shader_compile'); }
  } catch (e) { ok = false; }
  if (cv) cv.addEventListener('webglcontextlost', () => { ok = false; });
  function build(k) { // started early, looked at only when needed, so the card can compile them side by side
    if (progs[k]) return progs[k]; const p = gl.createProgram(), add = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); return h; };
    add(gl.VERTEX_SHADER, VERT); const h = add(gl.FRAGMENT_SHADER, '#version 300 es' + COMMON + (ART[k] ? ART[k] + SCENE : RAW[k]) + (ART[k] || k !== 'x' ? MAIN : '')); gl.linkProgram(p); return progs[k] = { p, h, at: null };
  }
  const warm = list => { if (ok) for (const k of list || [...Object.keys(ART), ...Object.keys(RAW)]) build(k); };
  const FLOOR = { uF1: [.045, .125, .108], uF2: [.13, .30, .255], uF3: [.54, .68, .60], uF4: [.60, .72, .64] };
  function shoot(k, w, h, u) { // trace one picture and leave it on the card's canvas
    const q = build(k); if (!q.at) { if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) { const m = gl.getShaderInfoLog(q.h); ok = false; throw new Error('studio ' + k + ': ' + m); } q.at = {}; for (const n of [...Object.keys(U0), 'uHp']) q.at[n] = gl.getUniformLocation(q.p, n); }
    if (cv.width < w + 4 || cv.height < h + 4) { cv.width = Math.max(cv.width, w + 4); cv.height = Math.max(cv.height, h + 4); } gl.useProgram(q.p); gl.viewport(0, 0, w, h); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w + 4, h + 4); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    const v = { uRes: [w, h], uSpan: 1, uOff: 0, uAng: 0, uRoll: 0, uT: 0, uLit: 0, uK: 0, uC1: [1, 1, 1], uC2: [1, 1, 1], uOrg: [0, 0], ...FLOOR, ...u };
    for (const n in U0) if (q.at[n]) { const a = v[n]; if (U0[n] === 1) gl.uniform1f(q.at[n], a); else if (U0[n] === 2) gl.uniform2f(q.at[n], a[0], a[1]); else gl.uniform3f(q.at[n], a[0], a[1], a[2]); } if (q.at.uHp) gl.uniform1fv(q.at.uHp, u.uHp || [1, 1, 1, 1, 1, 1, 1, 1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function picture(k, w, h, u, fine = 2) { // a finished picture on a canvas of its own, smoothed
    const W = Math.round(w * fine), H = Math.round(h * fine); shoot(k, W, H, u); const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(cv, 0, cv.height - H, W, H, 0, 0, w, h); return c;
  }
  let shelf = new Map(); const forget = () => { shelf = new Map(); };
  function keep(key, make) { let p = shelf.get(key); if (!p) { p = make(); shelf.set(key, p); } return p; }
  // straight from the card onto a drawing, for things that change every moment
  function live(x, k, px, u, dx, dy, d) { shoot(k, px, px, u); x.drawImage(cv, 0, cv.height - px, px, px, dx, dy, d, d); }
  const done = list => !ok || list.every(k => progs[k] && gl.getProgramParameter(progs[k].p, 0x91B1) !== false);
  let fence = null; const mark = () => { if (!ok) return; if (fence) gl.deleteSync(fence); fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); }; // has the card finished what it was last asked for?
  const idle = () => { if (!ok || !fence) return true; if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return false; gl.deleteSync(fence); fence = null; return true; };
  return { done, mark, idle, get ok() { return ok; }, warm, picture, keep, forget, live, FLOOR, gl };
})();
