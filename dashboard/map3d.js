{
const {tipOf,showTip}=window.WR;
const LC={Severe:'var(--color-bad)',High:'var(--color-warn)',Elevated:'var(--color-warn)',Guarded:'var(--color-fg-muted)'};
const KIND={capital:'Capital',city:'City',port:'Port',naval:'Naval base',terminal:'Oil terminal',nuclear:'Nuclear site',tunnel:'Underground site',reactor:'Nuclear reactor',missile:'Missile base',radar:'Radar',bridge:'Bridge',dam:'Dam',prison:'Prison',airport:'Airport',bazaar:'Bazaar',peak:'Mountain',launch:'Launch site',base:'Military site',chokepoint:'Chokepoint',island:'Island',lane:'Shipping lane',line:'Boundary or front',cable:'Undersea cable'};
const DANGER=new Set(['nuclear','tunnel','reactor','missile','launch']),MIL=new Set(['naval','base','radar','prison']);
const RM=()=>window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick=id=>{window.WR.hot=id;dash.draw('evsel');dash.draw('evtable');const ev=document.getElementById('evidence');if(ev)ev.scrollIntoView({behavior:'smooth',block:'start'})};
const J=v=>{if(typeof v!=='string')return v;try{return JSON.parse(v)}catch(e){return null}};
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

dash.draw('globalhot',el=>{const h=dash.data('hotspots'),p=dash.data('places');if(h.status!=='ok'||p.status!=='ok'){el.textContent='—';return}
 const placed=new Set(p.data.map(r=>r.id));const g=h.data.filter(r=>!placed.has(r.id)).map(r=>`${r.name} (${r.level})`);el.textContent=g.length?g.join(' · '):'none'});

/* ---------- wireframe site symbols, in model units (x east, y north, z up) ---------- */
const M={};
const seg=(a,x1,y1,z1,x2,y2,z2)=>a.push([x1,y1,z1,x2,y2,z2]);
M.box=(a,cx,cy,w,d,h,z0=0)=>{const x0=cx-w/2,x1=cx+w/2,y0=cy-d/2,y1=cy+d/2,z1=z0+h;
 for(const z of [z0,z1]){seg(a,x0,y0,z,x1,y0,z);seg(a,x1,y0,z,x1,y1,z);seg(a,x1,y1,z,x0,y1,z);seg(a,x0,y1,z,x0,y0,z)}
 for(const [x,y] of [[x0,y0],[x1,y0],[x1,y1],[x0,y1]])seg(a,x,y,z0,x,y,z1)};
M.ring=(a,cx,cy,r,z,n=14)=>{for(let i=0;i<n;i++){const t0=i/n*2*Math.PI,t1=(i+1)/n*2*Math.PI;seg(a,cx+r*Math.cos(t0),cy+r*Math.sin(t0),z,cx+r*Math.cos(t1),cy+r*Math.sin(t1),z)}};
M.cyl=(a,cx,cy,r,h,n=12)=>{M.ring(a,cx,cy,r,0,n);M.ring(a,cx,cy,r,h,n);for(let i=0;i<n;i+=3){const t=i/n*2*Math.PI;seg(a,cx+r*Math.cos(t),cy+r*Math.sin(t),0,cx+r*Math.cos(t),cy+r*Math.sin(t),h)}};
M.dome=(a,cx,cy,r,z0=0)=>{for(const f of [0,.45,.8])M.ring(a,cx,cy,r*Math.cos(f*Math.PI/2),z0+r*Math.sin(f*Math.PI/2),16);
 for(let k=0;k<4;k++){const t=k/4*Math.PI;let p=null;for(let i=-6;i<=6;i++){const ang=i/6*Math.PI/2,x=cx+r*Math.sin(ang)*Math.cos(t),y=cy+r*Math.sin(ang)*Math.sin(t),z=z0+r*Math.cos(ang);if(p)seg(a,p[0],p[1],p[2],x,y,z);p=[x,y,z]}}};
M.tower=(a,cx,cy,r,h)=>{const L=[[0,r],[h*.6,r*.62],[h,r*.75]];for(const [z,rr] of L)M.ring(a,cx,cy,rr,z,16);
 for(let i=0;i<8;i++){const t=i/8*2*Math.PI;for(let k=0;k<2;k++)seg(a,cx+L[k][1]*Math.cos(t),cy+L[k][1]*Math.sin(t),L[k][0],cx+L[k+1][1]*Math.cos(t+.35),cy+L[k+1][1]*Math.sin(t+.35),L[k+1][0])}};
M.crane=(a,x,y,h,dir=1)=>{seg(a,x-.4,y,0,x,y,h);seg(a,x+.4,y,0,x,y,h);seg(a,x,y,h,x,y+2.2*dir,h*.9);seg(a,x,y+2.2*dir,h*.9,x,y+2.2*dir,h*.45)};
M.ship=(a,cx,cy,len,z=0)=>{const w=len*.22,p=[[cx-len/2,cy-w/2],[cx+len*.35,cy-w/2],[cx+len/2,cy],[cx+len*.35,cy+w/2],[cx-len/2,cy+w/2]];
 for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];seg(a,p[i][0],p[i][1],z,q[0],q[1],z);seg(a,p[i][0],p[i][1],z+.5,q[0],q[1],z+.5);seg(a,p[i][0],p[i][1],z,p[i][0],p[i][1],z+.5)}
 M.box(a,cx-len*.15,cy,len*.25,w*.6,.9,z+.5)};
const BUILD={
 city:a=>{for(const [x,y,h] of [[0,0,3],[1.4,.3,2.2],[-1.3,.6,1.8],[.4,-1.4,2.6],[-.8,-1,1.4],[1.2,-1.1,1.6]])M.box(a,x,y,1,1,h)},
 capital:a=>{for(const [x,y,h] of [[0,0,5],[1.5,.2,3.4],[-1.5,.5,3],[.3,-1.6,4],[-1.1,-1.2,2.2],[1.4,-1.4,2.6],[0,1.6,2.4]])M.box(a,x,y,1.1,1.1,h)},
 port:a=>{M.box(a,0,0,6,1.2,.5);M.crane(a,-1.8,0,3,1);M.crane(a,.6,0,3,1);M.box(a,2.2,-1.6,1.4,1,1);M.box(a,.6,-1.6,1.4,1,1)},
 naval:a=>{M.box(a,0,-1.2,6,1.2,.5);M.crane(a,-2,-1.2,2.8,-1);M.ship(a,.2,.8,5);M.ship(a,-.2,2.6,3.6)},
 terminal:a=>{for(const [x,y] of [[-1.5,-1],[0,-1],[1.5,-1],[-.75,.4],[.75,.4]])M.cyl(a,x,y,.6,1.1);seg(a,-2.5,1.6,.2,2.5,1.6,.2)},
 nuclear:a=>{M.box(a,-1,0,3.6,1.3,1);M.box(a,1.6,1.3,2.2,1.1,.8);const p=[[-2.6,-2.4],[2.6,-2.4],[2.6,2.4],[-2.6,2.4]];for(let i=0;i<4;i++){const q=p[(i+1)%4];seg(a,p[i][0],p[i][1],0,q[0],q[1],0);seg(a,p[i][0],p[i][1],.35,q[0],q[1],.35)}},
 tunnel:a=>{const P=[[-3,-1.6,0],[0,-1.6,3.4],[3,-1.6,0],[-3,1.6,0],[0,1.6,3.4],[3,1.6,0]];
  for(const [i,j] of [[0,1],[1,2],[3,4],[4,5],[1,4],[0,3],[2,5]])seg(a,...P[i],...P[j]);
  let p=null;for(let i=0;i<=8;i++){const t=i/8*Math.PI,x=-.7*Math.cos(t),z=.9*Math.sin(t);if(p)seg(a,p[0],-1.6,p[1],x,-1.6,z);p=[x,z]}
  for(const y of [-1.6,-2.8,-4])seg(a,-.7,y,0,.7,y,0)},
 reactor:a=>{M.dome(a,-1,0,1.3);M.cyl(a,-1,0,1.3,.0001,16);M.tower(a,1.6,.4,1.2,3.4);M.box(a,-1,-2,2.4,.9,.8)},
 missile:a=>{for(const [x,y] of [[-1.8,-1],[0,1.2],[1.8,-.6]]){M.ring(a,x,y,.55,0,12);M.ring(a,x,y,.35,0,10)}
  M.box(a,.2,-1.8,3,.9,.7);seg(a,-1,-1.8,.9,1.6,-1.8,2.4);seg(a,-1,-1.7,.9,1.6,-1.7,2.4)},
 radar:a=>{const b=2.2,t=1.1,h=2.6;const B=[[-b,-b],[b,-b],[b,b],[-b,b]],T=[[-t,-t],[t,-t],[t,t],[-t,t]];
  for(let i=0;i<4;i++){const j=(i+1)%4;seg(a,B[i][0],B[i][1],0,B[j][0],B[j][1],0);seg(a,T[i][0],T[i][1],h,T[j][0],T[j][1],h);seg(a,B[i][0],B[i][1],0,T[i][0],T[i][1],h)}
  for(const [x,y] of [[0,-1.65],[1.65,0],[0,1.65],[-1.65,0]])M.ring(a,x,y,.35,h*.5,8)},
 bridge:a=>{seg(a,-4,0,.9,4,0,.9);seg(a,-4,.5,.9,4,.5,.9);for(let k=-3;k<=3;k+=2){let p=null;for(let i=0;i<=6;i++){const t=i/6,x=k-1+2*t,z=.9-.7*Math.sin(t*Math.PI);if(p)seg(a,p[0],.25,p[1],x,.25,z);p=[x,z]}seg(a,k-1,.25,0,k-1,.25,.9)}},
 dam:a=>{let p=null;for(let i=0;i<=8;i++){const t=(i/8-.5)*1.6,x=3*Math.sin(t),y=-1.2*Math.cos(t)+1.2;if(p){seg(a,p[0],p[1],0,x,y,0);seg(a,p[0],p[1],2,x,y,2)}seg(a,x,y,0,x,y,2);p=[x,y]}},
 prison:a=>{M.box(a,0,0,4.4,4.4,.8);M.box(a,-.7,.6,1.6,2.2,1.4);M.box(a,1.1,-.8,1.4,1.4,1.1);for(const [x,y] of [[-2.2,-2.2],[2.2,-2.2],[2.2,2.2],[-2.2,2.2]])M.box(a,x,y,.4,.4,1.8)},
 airport:a=>{M.box(a,0,0,7,.8,.02);M.box(a,.6,2.2,5,.6,.02);M.box(a,-1,-1.8,2.4,1,1);M.box(a,2.2,-1.6,.5,.5,2.2)},
 bazaar:a=>{for(const [x,y] of [[-1.6,0],[0,0],[1.6,0],[-.8,1.4],[.8,1.4]]){M.dome(a,x,y,.6,.6);M.box(a,x,y,1.2,1.2,.6)}},
 launch:a=>{const h=4;for(const [x,y] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])seg(a,x,y,0,x,y,h);for(let z=0;z<=h;z+=1){M.ring(a,0,0,.71,z,4);if(z<h)seg(a,-.5,-.5,z,.5,-.5,z+1)}M.box(a,1.6,0,1,3,.6)},
 base:a=>{for(const x of [-1.5,1.5]){let p=null;for(let i=0;i<=6;i++){const t=i/6*Math.PI,xx=x+1.1*Math.cos(t),z=1.1*Math.sin(t);if(p){seg(a,p[0],-1.5,p[1],xx,-1.5,z);seg(a,p[0],1.5,p[1],xx,1.5,z)}seg(a,xx,-1.5,z,xx,1.5,z);p=[xx,z]}}},
 peak:a=>{},
 chokepoint:a=>{M.ring(a,0,0,2.6,0,24);M.ring(a,0,0,1.6,0,20)},
 island:a=>{M.ring(a,0,0,1.4,0,16)}
};
const modelOf=k=>{const a=[];(BUILD[k]||BUILD.city)(a);let top=0;for(const s of a)top=Math.max(top,s[2],s[5]);return{segs:a,top}};

/* ---------- colour helpers ---------- */
const parseCol=c=>{const m=c.match(/rgba?\(([^)]+)\)/);if(m){const v=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);return[v[0],v[1],v[2]]}
 const h=c.replace('#','');if(h.length>=6)return[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)];return[128,128,128]};
const readCols=el=>{const probe=document.createElement('span');el.append(probe);const cs=getComputedStyle(probe);const get=v=>{probe.style.color=`var(${v})`;return parseCol(getComputedStyle(probe).color)};
 const out={fg:get('--color-fg'),bg:get('--color-bg'),muted:get('--color-fg-muted'),bad:get('--color-bad'),warn:get('--color-warn'),ok:get('--color-ok'),panel:get('--color-panel'),grid:get('--cds-chart-grid'),font:cs.fontFamily};
 probe.remove();return out};
const R3=window.WR3D;
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const pal=C=>{const d=C.dark,k=(l,dk)=>d?dk:l;return{con:k([214,210,200],[146,143,136]),roof:k([186,182,172],[116,114,110]),acc:k([206,146,64],[190,140,70]),white:k([238,236,230],[196,194,188]),dark:k([70,72,78],[40,42,46]),rock:k([158,142,120],[110,100,88]),earth:k([170,150,115],[118,104,82]),
 dang:C.bad,mil:k([150,142,112],[120,114,92]),edge:C.fg,ship:k([128,136,146],[110,118,128]),navy:k([116,124,134],[104,112,122]),cargo:k([44,66,96],[50,70,98]),tankerHull:k([150,46,38],[130,44,38]),tankerDeck:k([118,122,118],[96,100,98]),deck:k([142,142,134],[112,112,106]),
 foam:[255,255,255],drone:k([66,68,76],[170,174,182]),jet:k([150,155,165],[190,194,202]),mine:k([38,38,42],[24,24,28]),city:k([226,221,210],[108,112,122]),cityTop:k([196,192,184],[238,178,98])}};
const rgba=(c,a)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${Math.max(0,Math.min(1,a)).toFixed(3)})`;

/* ---------- styles for real map layers ---------- */
const STY={coast:{c:null,w:1.5},border:{c:[196,64,150],w:1.4,dash:0.012},river:{c:[52,128,200],w:1.5},lake:{c:[52,128,200],w:1.2},
 road:{c:[214,122,58],w:1.3},rail:{c:[120,118,128],w:1.0,dash:0.006},lane:{c:[24,168,190],w:2.8,dash:0.02,move:1},
 line:{c:null,w:3.4},cable:{c:[140,96,220],w:2.2,dash:0.012,move:1}};
const URBAN=[232,160,64];
const LEG=[['coast','Coastline'],['border','Border'],['river','River or lake'],['road','Major road'],['rail','Railway'],['urban','Urban area'],['lane','Shipping lane'],['line','Front or boundary'],['cable','Undersea cable']];

/* ---------- mat4, column-major ---------- */
const m4={mul(a,b){const o=new Float32Array(16);for(let i=0;i<4;i++)for(let j=0;j<4;j++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+j]*b[i*4+k];o[i*4+j]=s}return o},
 look(e,t,u){let zx=e[0]-t[0],zy=e[1]-t[1],zz=e[2]-t[2];let l=Math.hypot(zx,zy,zz);zx/=l;zy/=l;zz/=l;let xx=u[1]*zz-u[2]*zy,xy=u[2]*zx-u[0]*zz,xz=u[0]*zy-u[1]*zx;l=Math.hypot(xx,xy,xz)||1;xx/=l;xy/=l;xz/=l;const yx=zy*xz-zz*xy,yy=zz*xx-zx*xz,yz=zx*xy-zy*xx;
  return new Float32Array([xx,yx,zx,0,xy,yy,zy,0,xz,yz,zz,0,-(xx*e[0]+xy*e[1]+xz*e[2]),-(yx*e[0]+yy*e[1]+yz*e[2]),-(zx*e[0]+zy*e[1]+zz*e[2]),1])},
 persp(fx,fy,sx,sy,n,f){return new Float32Array([fx,0,0,0,0,fy,0,0,-sx,-sy,-(f+n)/(f-n),-1,0,0,-2*f*n/(f-n),0])}};

/* ---------- shaders ---------- */
const SH={
tv:`#version 300 es
in vec3 aP;in vec2 aUV;in float aH;in float aD;in vec3 aN;
uniform mat4 uM;uniform float uFront;uniform float uRev;
out vec2 vUV;out float vH;out float vD;out vec3 vN;out vec3 vW;out float vF;out float vZ;
void main(){float f=uRev>=1.0?1.0:smoothstep(0.0,1.0,clamp((uFront-aD)/0.3,0.0,1.0));vec3 p=vec3(aP.xy,aP.z*f);
vUV=aUV;vH=aH;vD=aD;vN=aN;vW=p;vF=f;gl_Position=uM*vec4(p,1.0);vZ=gl_Position.w;}`,
tf:`#version 300 es
precision highp float;
in vec2 vUV;in float vH;in float vD;in vec3 vN;in vec3 vW;in float vF;in float vZ;
uniform sampler2D uT;uniform vec3 uBg;uniform vec3 uInk;uniform vec3 uLvl;uniform vec2 uP;uniform float uPulse;uniform float uCI;
uniform float uFront;uniform float uRev;uniform vec2 uFog;uniform float uTex;uniform vec2 uLL0;uniform vec2 uLLd;uniform float uDark;uniform vec4 uFl[4];
${R3.SHD}
out vec4 o;
float ln(float v,float w){float g=abs(fract(v-0.5)-0.5)/max(fwidth(v),1e-5);return 1.0-clamp(g/w,0.0,1.0);}
void main(){
vec3 c=uTex>0.5?texture(uT,vUV).rgb:mix(vec3(.82,.79,.72),vec3(.6,.55,.48),clamp(vH/3000.0,0.0,1.0));
c=mix(c,c*vec3(.52,.55,.6),uDark);
vec3 n=normalize(vN);float lam=0.78+0.32*max(dot(n,normalize(vec3(-0.45,0.55,0.7))),0.0);c*=lam;c*=mix(0.6,1.0,shd(vW));
float land=step(0.0,vH);float ci=land>0.5?uCI:uCI*5.0;
float cl=ln(vH/ci,0.9),mj=ln(vH/(ci*5.0),1.4);
c=mix(c,uInk,land*(0.16*cl+0.30*mj)+(1.0-land)*(0.10*cl));
vec2 ll=uLL0+vUV*uLLd;float gr=max(ln(ll.x,0.8),ln(ll.y,0.8));c=mix(c,uInk,0.10*gr);
float r=length(vW.xy-uP);float ring=exp(-pow((r-0.03)/0.0035,2.0))*0.7+exp(-pow((r-(0.04+0.06*uPulse))/0.005,2.0))*0.55*(1.0-uPulse);
c=mix(c,uLvl,clamp(ring,0.0,1.0));
vec3 ghost=mix(uBg,uInk,0.22*max(ln(vW.x*36.0,1.0),ln(vW.y*36.0,1.0)));
c=mix(ghost,c,smoothstep(0.0,0.7,vF));
float sw=uRev<1.0?exp(-pow((uFront-0.12-vD)/0.022,2.0)):0.0;c=mix(c,uLvl,0.7*sw);
for(int i=0;i<4;i++){float rr=length(vW.xy-uFl[i].xy);c+=vec3(1.0,0.55,0.2)*uFl[i].w*exp(-pow(rr/max(uFl[i].z,1e-3),2.0))*0.85;}
float fg=clamp((vZ-uFog.x)/(uFog.y-uFog.x),0.0,1.0);c=mix(c,uBg,fg*0.8);
o=vec4(c,1.0);}`,
wv:R3.WV,wf:R3.WF,
mv:`#version 300 es
in vec3 aP;in vec3 aN;in vec4 aC;in float aD;uniform mat4 uM;uniform float uFront;uniform float uRev;out vec3 vN;out vec4 vC;out float vZ;out vec3 vP;
void main(){float f=uRev>=1.0?1.0:smoothstep(0.0,1.0,clamp((uFront-0.1-aD)/0.25,0.0,1.0));vec3 p=vec3(aP.xy,aP.z*f);
gl_Position=uM*vec4(p,1.0);vZ=gl_Position.w;vN=aN;vC=vec4(aC.rgb,aC.a*f);vP=p;}`,
mf:`#version 300 es
precision highp float;in vec3 vN;in vec4 vC;in float vZ;in vec3 vP;uniform vec3 uBg;uniform vec2 uFog;${R3.SHD}out vec4 o;
void main(){float l=(0.58+0.5*abs(dot(normalize(vN),normalize(vec3(-0.45,0.55,0.7)))))*mix(0.64,1.0,shd(vP+normalize(vN)*0.0008));
float fg=clamp((vZ-uFog.x)/(uFog.y-uFog.x),0.0,1.0);vec3 c=mix(vC.rgb*l,uBg,fg*0.7);if(vC.a<0.01)discard;o=vec4(c,vC.a);}`,
lv:`#version 300 es
in vec3 aA;in vec3 aB;in float aS;in float aE;in float aT;in float aL;in vec4 aC;in float aW;in float aDs;in float aG;in float aD;
uniform mat4 uM;uniform vec2 uVP;uniform float uFront;uniform float uRev;uniform float uProg;
out float vT;out float vL;out vec4 vC;out float vDs;out float vG;out float vZ;out float vAc;
void main(){float f=uRev>=1.0?1.0:smoothstep(0.0,1.0,clamp((uFront-aD)/0.3,0.0,1.0));
vec3 A=vec3(aA.xy,aA.z*f),B=vec3(aB.xy,aB.z*f);vec4 a=uM*vec4(A,1.0),b=uM*vec4(B,1.0);
vec2 sa=a.xy/a.w*uVP*0.5,sb=b.xy/b.w*uVP*0.5;vec2 d=sb-sa;d=length(d)>1e-4?normalize(d):vec2(1.0,0.0);vec2 nr=vec2(-d.y,d.x);
vec4 p=aE<0.5?a:b;p.xy+=nr*aS*aW*0.5*2.0/uVP*p.w;gl_Position=p;
vT=aT;vL=aL;vC=aC;vDs=aDs;vG=aG;vZ=p.w;vAc=aG>0.5?1.0:f;}`,
lf:`#version 300 es
precision highp float;in float vT;in float vL;in vec4 vC;in float vDs;in float vG;in float vZ;in float vAc;
uniform float uProg;uniform float uTime;uniform vec3 uBg;uniform vec2 uFog;uniform float uLA;out vec4 o;
void main(){if(vG>0.5&&vT>uProg)discard;
if(vDs>0.0){float mv=vG>1.5?uTime*0.02:0.0;if(fract((vL-mv)/vDs)>0.58)discard;}
float fg=clamp((vZ-uFog.x)/(uFog.y-uFog.x),0.0,1.0);float a=vC.a*vAc*uLA*(1.0-0.55*fg);if(a<0.01)discard;
o=vec4(mix(vC.rgb,uBg,fg*0.5),a);}`};

/* ---------- scene geometry ---------- */
function buildScene(T,place,sites,feats,C,acts){const PL=pal(C);
 const latc=(T.south+T.north)/2,kx=Math.cos(latc*Math.PI/180),lonc=(T.west+T.east)/2;
 const spanX=(T.east-T.west)*kx*111.32,spanY=(T.north-T.south)*110.57,span=Math.max(spanX,spanY);
 const toX=lon=>(lon-lonc)*kx*111.32/span,toY=lat=>(lat-latc)*110.57/span;
 const zmaxLand=Math.max(300,T.zmax);const ex=Math.max(2,Math.min(60,0.075*span/(zmaxLand/1000)));
 const zs=m=>m>0?m/1000/span*ex:m/1000/span*ex*0.3;
 const NX=T.nx,NY=T.ny,Z=T.z;const raw=(i,j)=>Z[j*NX+i];
 const hAt=(lon,lat)=>{const fi=(lon-T.west)/(T.east-T.west)*(NX-1),fj=(T.north-lat)/(T.north-T.south)*(NY-1);
  const i=Math.max(0,Math.min(NX-2,Math.floor(fi))),j=Math.max(0,Math.min(NY-2,Math.floor(fj))),u=Math.min(1,Math.max(0,fi-i)),v=Math.min(1,Math.max(0,fj-j));
  return raw(i,j)*(1-u)*(1-v)+raw(i+1,j)*u*(1-v)+raw(i,j+1)*(1-u)*v+raw(i+1,j+1)*u*v};
 const P=place?{x:toX(+place.lon),y:toY(+place.lat)}:{x:0,y:0};
 const dP=(x,y)=>Math.hypot(x-P.x,y-P.y);
 const nv=NX*NY,pos=new Float32Array(nv*3),uv=new Float32Array(nv*2),hh=new Float32Array(nv),dd=new Float32Array(nv),nn=new Float32Array(nv*3);
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,lon=T.west+(T.east-T.west)*i/(NX-1),lat=T.north-(T.north-T.south)*j/(NY-1),m=raw(i,j);
  pos[k*3]=toX(lon);pos[k*3+1]=toY(lat);pos[k*3+2]=zs(m);uv[k*2]=i/(NX-1);uv[k*2+1]=j/(NY-1);hh[k]=m;dd[k]=dP(pos[k*3],pos[k*3+1])}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i,l=j*NX+Math.max(0,i-1),r=j*NX+Math.min(NX-1,i+1),u=Math.max(0,j-1)*NX+i,d=Math.min(NY-1,j+1)*NX+i;
  const dx=(pos[r*3+2]-pos[l*3+2])/(pos[r*3]-pos[l*3]||1),dy=(pos[u*3+2]-pos[d*3+2])/(pos[u*3+1]-pos[d*3+1]||1);const L=Math.hypot(dx,dy,1);nn[k*3]=-dx/L;nn[k*3+1]=-dy/L;nn[k*3+2]=1/L}
 const idx=new Uint32Array((NX-1)*(NY-1)*6);let q=0;for(let j=0;j<NY-1;j++)for(let i=0;i<NX-1;i++){const k=j*NX+i;idx.set([k,k+NX,k+1,k+1,k+NX,k+NX+1],q);q+=6}
 const zT=(lon,lat)=>zs(hAt(lon,lat));
 const zXY=(x,y)=>zT(x*span/(kx*111.32)+lonc,y*span/110.57+latc);
 const urbans=[];
 const dense=(pts,n)=>{const o=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],m=Math.max(1,Math.ceil(Math.hypot(toX(b[0])-toX(a[0]),toY(b[1])-toY(a[1]))/n));for(let k=0;k<m;k++){const t=k/m;o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}o.push(pts[pts.length-1]);return o};
 const LV=[];const ink=C.fg;
 const addLine=(pts3,col,a,w,dsh,grp)=>{let L=0;const n=pts3.length;if(n<2)return;let tot=0;for(let i=1;i<n;i++)tot+=Math.hypot(pts3[i][0]-pts3[i-1][0],pts3[i][1]-pts3[i-1][1]);
  for(let i=0;i<n-1;i++){const A=pts3[i],B=pts3[i+1],sl=Math.hypot(B[0]-A[0],B[1]-A[1]),t=tot?L/tot:0,D=dP(A[0],A[1]);
   for(const [s,e] of [[-1,0],[1,0],[-1,1],[-1,1],[1,0],[1,1]])LV.push(A[0],A[1],A[2],B[0],B[1],B[2],s,e,t,L+(e?sl:0),col[0]/255,col[1]/255,col[2]/255,a,w,dsh,grp,D);L+=sl}};
 const drape=(pts,lift,step=0.004)=>dense(pts,step).map(([lon,lat])=>[toX(lon),toY(lat),Math.max(0,zT(lon,lat))+lift]);
 for(const c of T.coast)addLine(drape(c,0.0012),ink,0.85,STY.coast.w,0,0);
 for(const c of T.borders)addLine(drape(c,0.0016),STY.border.c,0.9,STY.border.w,STY.border.dash,0);
 const has=new Set(['coast']);if(T.borders.length)has.add('border');
 const MS=[];
 const tri=(a,b,c,col,al,D)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  for(const p of [a,b,c])MS.push(p[0],p[1],p[2],nx,ny,nz,col[0]/255,col[1]/255,col[2]/255,typeof al==='number'?al:al(p),D)};
 const towns=[],pois=[];
 for(const f of feats){const g=f.geom;if(!g)continue;
  if(f.kind==='river'||f.kind==='lake'){const st=STY[f.kind];addLine(drape(g,0.0014),st.c,0.95,(f.rank!=null&&+f.rank<=4)?2.1:st.w,0,0);has.add('river')}
  else if(f.kind==='road'){addLine(drape(g,0.0016),STY.road.c,0.8,(+f.rank<=5)?1.6:1.1,0,0);has.add('road')}
  else if(f.kind==='rail'){addLine(drape(g,0.0015),STY.rail.c,0.85,1.1,STY.rail.dash,0);has.add('rail')}
  else if(f.kind==='urban'&&g.ring){const ring=g.ring.map(([lon,lat])=>[toX(lon),toY(lat),Math.max(0,zT(lon,lat))]);let cx=0,cy=0;for(const q2 of ring){cx+=q2[0];cy+=q2[1]}cx/=ring.length;cy/=ring.length;const D=dP(cx,cy);
   for(let i=0;i+2<g.tri.length;i+=3){const a=ring[g.tri[i]],b=ring[g.tri[i+1]],c=ring[g.tri[i+2]];tri([a[0],a[1],a[2]+0.0004],[c[0],c[1],c[2]+0.0004],[b[0],b[1],b[2]+0.0004],URBAN,0.32,D)}
   addLine(ring.concat([ring[0]]).map(q2=>[q2[0],q2[1],q2[2]+0.0008]),URBAN,0.85,1.1,0,0);urbans.push({ring,pop:+f.pop||0,D});has.add('urban')}
  else if(f.kind==='town'){const x=toX(g[0]),y=toY(g[1]);towns.push({name:f.name,pop:+f.pop||0,cap:/capital/i.test(f.sub||''),x,y,z:Math.max(0,zT(g[0],g[1]))})}
  else if(f.kind==='airport'||f.kind==='port'){const x=toX(g[0]),y=toY(g[1]);pois.push({kind:f.kind,name:f.name,sub:f.sub,x,y,z:Math.max(0,zT(g[0],g[1]))})}}
 const u=Math.min(0.011,3.2/span);
 {const E={t:(a,b,c,col,al)=>{const D=dP((a[0]+b[0]+c[0])/3,(a[1]+b[1]+c[1])/3);tri(a,b,c,col,al==null?1:al,D)}};window.WRCITY&&(window.WRCITY.proj={toX,toY,T});R3.cities(urbans,zXY,E,PL)}
 const S=sites.map((s,idx)=>{const base={s,idx,kind:s.kind,name:s.name,note:s.note};
  if(Array.isArray(s.path)){const st=STY[s.kind]||STY.line;const col=s.kind==='line'?C.bad:st.c;
   const pts=dense(s.path,0.003).map(([lon,lat])=>{const g=zT(lon,lat);return[toX(lon),toY(lat),s.kind==='cable'?Math.min(0,g)+0.0008:s.kind==='lane'?0.0012:Math.max(0,g)+0.0018]});
   addLine(pts,col,1,st.w,st.dash||0,st.move?2:1);has.add(s.kind);
   if(s.kind==='line'){for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],H=Math.min(0.022,6/span);const al=p=>p[2]>Math.min(a[2],b[2])+H*0.5?0.04:0.5;
     tri(a,b,[b[0],b[1],b[2]+H],C.bad,al,0);tri(a,[b[0],b[1],b[2]+H],[a[0],a[1],a[2]+H],C.bad,al,0)}}
   return{...base,isLine:true,pts,mid:pts[Math.floor(pts.length/2)]}}
  const x=toX(+s.lon),y=toY(+s.lat),g=Math.max(0,zT(+s.lon,+s.lat));const col=DANGER.has(s.kind)?C.bad:MIL.has(s.kind)?C.warn:C.fg;let top=g;
  const D0=dP(x,y);const E={t:(a,b,c,cc,al)=>{top=Math.max(top,a[2],b[2],c[2]);tri(a,b,c,cc,al==null?1:al,D0)},e:(a,b,cc,al)=>addLine([a,b],cc,al,1,0,0)};
  const P2={...PL,roof:DANGER.has(s.kind)?[Math.min(255,C.bad[0]*1.05),C.bad[1]*.9,C.bad[2]*.9]:MIL.has(s.kind)?[200,150,64]:PL.roof};let ex=x,ey=y,eg=g,ea=0.35;if(['port','naval','terminal'].includes(s.kind)){let vx=0,vy=0;for(let k=0;k<24;k++){const t=k/24*Math.PI*2;for(const r of [0.012,0.025,0.045])if(zXY(x+r*Math.cos(t),y+r*Math.sin(t))<=0){vx+=Math.cos(t)/r;vy+=Math.sin(t)/r}}
   if(vx||vy){const L=Math.hypot(vx,vy);vx/=L;vy/=L;ea=Math.atan2(vy,vx)-Math.PI/2;let d=0;while(d<0.06&&zXY(x+vx*d,y+vy*d)>0)d+=0.0015;ex=x+vx*(d-u*1.3);ey=y+vy*(d-u*1.3);eg=Math.max(0,zXY(ex,ey))}}
  R3.site(s.kind,R3.emitter(E,ex,ey,eg,u,ea),P2);
  if(s.kind==='island'||s.kind==='chokepoint'||s.kind==='peak'){const rr=s.kind==='chokepoint'?0.03:0.016;const ring=[];for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;ring.push([x+rr*Math.cos(a),y+rr*Math.sin(a),Math.max(0,zXY(x+rr*Math.cos(a),y+rr*Math.sin(a)))+0.0012])}addLine(ring,col,0.9,1.6,s.kind==='chokepoint'?0.006:0,0)}
  return{...base,x,y,g,top:Math.max(top,g+0.004),pin:Math.max(top,g+0.004)+0.05,col}});
 for(const s of S)s.d=s.isLine?0:dP(s.x,s.y);
 for(const t of towns)t.d=dP(t.x,t.y);for(const t of pois)t.d=dP(t.x,t.y);
 const ci=[20,50,100,200,250,500,1000].find(v=>zmaxLand/v<=14)||1000;
 const movers=R3.movers(acts||[],toX,toY,zXY);
 return{geo:[T.west,T.south,T.east,T.north],toX,toY,pos,uv,hh,dd,nn,idx,lines:new Float32Array(LV),mesh:new Float32Array(MS),S,P,span,spanX:spanX/span,spanY:spanY/span,ex,ci,towns,pois,has,movers,zXY,PL,box:[toX(T.west),toY(T.south),toX(T.east),toY(T.north)],dep:R3.depthTex(T),
  ll0:[T.west,T.north],lld:[T.east-T.west,T.south-T.north],tex:T.tex,water:[toX(T.west),toY(T.south),toX(T.east),toY(T.north)],toX,toY}}

/* ---------- WebGL helpers ---------- */
function glInit(gl){
 const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o};
 const prog=(v,f)=>{const p=gl.createProgram();gl.attachShader(p,mk(gl.VERTEX_SHADER,v));gl.attachShader(p,mk(gl.FRAGMENT_SHADER,f));gl.bindAttribLocation(p,0,'aP');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const U={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);U[a.name]=gl.getUniformLocation(p,a.name)}return{p,U}};
 return{T:prog(SH.tv,SH.tf),W:prog(SH.wv,SH.wf),M:prog(SH.mv,SH.mf),L:prog(SH.lv,SH.lf),K:prog(R3.KV,R3.KF),S:prog(R3.SV,R3.SF)}}
function vao(gl,P,data,layout,stride){const v=gl.createVertexArray();gl.bindVertexArray(v);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 let off=0;for(const [name,n] of layout){const loc=gl.getAttribLocation(P.p,name);if(loc>=0){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,stride*4,off*4)}off+=n}gl.bindVertexArray(null);return{v,b,n:data.length/stride}}

dash.draw('map',{
mount(el){
 const st={rev:1,ratio:0,mode:'world',id:null,scenes:new Map(),cam:{yaw:20,pitch:55,dist:1.6,tx:0,ty:0},spin:true,tweens:[],raf:0,tour:null,hl:null,visible:true,t0:performance.now()};
 const stage=document.createElement('div');stage.className='wr-stage';
 const svgBox=document.createElement('div');svgBox.className='wr-svgbox';
 const cv=document.createElement('canvas');cv.className='wr-cv';cv.hidden=true;cv.setAttribute('role','img');
 const ov=document.createElement('canvas');ov.className='wr-ov';ov.hidden=true;
 const hud=document.createElement('div');hud.className='wr-hud';hud.hidden=true;
 const ctl=document.createElement('div');ctl.className='wr-ctl';ctl.hidden=true;
 const leg=document.createElement('div');leg.className='wr-leg3';leg.hidden=true;
 const mkBtn=(t,lab,fn)=>{const b=document.createElement('button');b.type='button';b.className='wr-ib';b.textContent=t;b.setAttribute('aria-label',lab);b.title=lab;b.addEventListener('click',fn);ctl.append(b);return b};
 const foot=document.createElement('div');foot.className='wr-foot';foot.hidden=true;
 const prog=document.createElement('div');prog.className='wr-prog';prog.hidden=true;const progBar=document.createElement('i');prog.append(progBar);
 const vig=document.createElement('div');vig.className='wr-vig';vig.hidden=true;
 const lbT=document.createElement('div');lbT.className='wr-lb t';const lbB=document.createElement('div');lbB.className='wr-lb b';
 const ttl=document.createElement('div');ttl.className='wr-title';ttl.style.opacity=0;
 stage.append(svgBox,cv,ov,vig,lbT,lbB,ttl,hud,ctl,prog);
 const panel=document.createElement('aside');panel.className='wr-panel';panel.hidden=true;
 el.replaceChildren(stage,leg,foot,panel);
 const tip=tipOf(stage);
 const effW=()=>wideL?W-324:W;
 const card=el.closest('.wr-card')||document;
 const btn=a=>[...card.querySelectorAll(`[data-act="${a}"]`)];
 const setBtns=()=>{for(const b of btn('back'))b.hidden=st.mode==='world';for(const b of btn('pause'))b.hidden=st.mode!=='3d'||!st.spin||RM();for(const b of btn('resume'))b.hidden=st.mode!=='3d'||st.spin||RM();
  for(const b of btn('tour'))b.hidden=!!st.tour||!data||!tourOrder().length;for(const b of btn('stop'))b.hidden=!st.tour;for(const b of btn('next'))b.hidden=!st.tour};
 let gl=null,G=null;try{gl=cv.getContext('webgl2',{antialias:true,alpha:false});if(gl)G=glInit(gl)}catch(e){gl=null}
 const octx=ov.getContext('2d');
 let W=0,H=0,dpr=1,wideL=false,C=null,proj=null,svg=null,zoomG=null,mkSel=null,lblG=null,pts=[],data=null;

 /* ---------- world map ---------- */
 function drawWorld(){
  svgBox.replaceChildren();const {h,p,b}=data;
  proj=d3.geoNaturalEarth1().fitExtent([[6,6],[W-6,H-6]],{type:'MultiPoint',coordinates:[[-10,6],[146,6],[146,63],[-10,63],[68,68]]});
  const path=d3.geoPath(proj);
  svg=d3.select(svgBox).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);
  zoomG=svg.append('g');
  zoomG.append('path').datum(d3.geoGraticule10()).attr('d',path).attr('vector-effect','non-scaling-stroke').style('fill','none').style('stroke','var(--cds-chart-grid)').style('stroke-opacity',.5);
  zoomG.append('g').selectAll('path').data(b.data.features).join('path').attr('class','land').attr('vector-effect','non-scaling-stroke').attr('d',path);
  const pos=new Map(p.data.map(r=>[r.id,r]));
  pts=h.data.filter(r=>pos.has(r.id)).map(r=>{const q=pos.get(r.id),xy=proj([+q.lon,+q.lat]);return{r,q,x:xy[0],y:xy[1]}}).filter(d=>d.x>=0&&d.x<=W&&d.y>=0&&d.y<=H).sort((a,b)=>a.r.score-b.r.score);
  const rad=d=>3+d.r.score*1.6;
  if(window.WRLIVE)try{window.WRLIVE.world(zoomG,proj,data)}catch(e){}
  mkSel=zoomG.append('g').selectAll('g').data(pts).join('g').attr('class','mk').attr('tabindex',0).attr('role','button').attr('aria-label',d=>`${d.r.name}: ${d.r.level}, ${d.r.trend}. ${data.terr.has(d.r.id)?"Explore terrain":"Review evidence"}`);
  mkSel.filter(d=>d.r.score>=3).append('circle').attr('class','pulse').attr('r',rad).style('fill',d=>LC[d.r.level]);
  mkSel.append('circle').attr('class','dot').attr('r',rad).style('fill',d=>d.r.score>=3?LC[d.r.level]:'var(--color-bg)').style('stroke',d=>d.r.score>=3?'var(--color-bg)':LC[d.r.level]).style('stroke-width',d=>d.r.score>=3?1.5:2.5);
  mkSel.on('pointermove',(ev,d)=>showTip(stage,tip,ev,[d.r.name,`${d.r.level} · ${d.r.trend} · ${d.r.confidence} confidence`,d.r.judgement,data.terr.has(d.r.id)?'Select to fly in':'Select to review evidence']))
   .on('pointerleave',()=>{tip.hidden=true})
   .on('click',(ev,d)=>{stopTour();fly(d.r.id)}).on('keydown',(ev,d)=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();stopTour();fly(d.r.id)}});
  lblG=zoomG.append('g');
  setWorldT({k:1,x:0,y:0});
  placeLabels();
 }
 function placeLabels(){lblG.selectAll('*').remove();const narrow=W<560,boxes=[],rad=d=>3+d.r.score*1.6;
  for(const d of pts.slice().sort((a,b)=>b.r.score-a.r.score)){if(narrow&&d.r.score<3)continue;
   const t=lblG.append('text').attr('class','lbl').text(d.r.name);const w=t.node().getComputedTextLength()||d.r.name.length*6.5,hh=14,o=rad(d)+4;
   const cand=[[d.x+o,d.y+4,'start'],[d.x-o,d.y+4,'end'],[d.x,d.y-o-3,'middle'],[d.x,d.y+o+12,'middle']];let ok=false;
   for(const [x,y,a] of cand){const x0=a==='start'?x:a==='end'?x-w:x-w/2,bx={x0,y0:y-hh+3,x1:x0+w,y1:y+3};
    if(bx.x0<2||bx.x1>W-2||bx.y0<2||bx.y1>H-2)continue;
    if(boxes.some(q=>!(bx.x1<q.x0||bx.x0>q.x1||bx.y1<q.y0||bx.y0>q.y1)))continue;
    if(pts.some(o2=>o2!==d&&o2.x>bx.x0-4&&o2.x<bx.x1+4&&o2.y>bx.y0-4&&o2.y<bx.y1+4))continue;
    t.attr('x',x).attr('y',y).attr('text-anchor',a);boxes.push(bx);ok=true;break}
   if(!ok)t.remove()}}
 function setWorldT(z){st.wt=z;if(!zoomG)return;zoomG.attr('transform',`translate(${z.x},${z.y}) scale(${z.k})`);
  if(mkSel)mkSel.attr('transform',d=>`translate(${d.x},${d.y}) scale(${1/z.k})`);if(lblG)lblG.style('opacity',z.k>1.05?0:1)}
 function bboxScreen(T){const c=[[T.west,T.south],[T.east,T.south],[T.east,T.north],[T.west,T.north],[(T.west+T.east)/2,T.north],[(T.west+T.east)/2,T.south]].map(q=>proj(q));
  const xs=c.map(q=>q[0]),ys=c.map(q=>q[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}
 const zFromView=v=>{const k=W/v[2];return{k,x:W/2-v[0]*k,y:H/2-v[1]*k}};

 /* ---------- tweens & loop ---------- */
 const tween=(dur,fn,done)=>new Promise(res=>{if(RM()||dur<=0){fn(1);done&&done();res();return}st.tweens.push({t0:performance.now(),dur,fn,done:()=>{done&&done();res()}});kick()});
 function kick(){if(!st.raf)st.raf=requestAnimationFrame(frame)}
 function frame(now){st.raf=0;if(!el.isConnected)return;
  for(const t of st.tweens.slice()){const k=Math.min(1,(now-t.t0)/t.dur);t.fn(ease(k));if(k>=1){st.tweens.splice(st.tweens.indexOf(t),1);t.done()}}
  if(st.mode==='3d'){const dt=Math.min(.05,(now-(st.last||now))/1000);if(st.spin&&!st.drag&&!RM()&&!st.tweens.length)st.cam.yaw+=dt*4.5;render3d(now)}
  st.last=now;
  if(st.tour&&!document.hidden){const f=Math.min(1,(now-st.tour.t0)/st.tour.dur);progBar.style.width=(f*100)+'%';if(f>=1&&!st.busy)tourNext()}
  if(st.tweens.length||(st.mode==='3d'&&st.visible&&!document.hidden)||st.tour)kick()}

 /* ---------- camera ---------- */
 function camMats(cam){const yaw=cam.yaw*Math.PI/180,pit=Math.min(88.6,cam.pitch)*Math.PI/180;
  const e=[cam.tx+cam.dist*Math.cos(pit)*Math.sin(yaw),cam.ty-cam.dist*Math.cos(pit)*Math.cos(yaw),cam.dist*Math.sin(pit)];
  const V=m4.look(e,[cam.tx,cam.ty,0],[0,0,1]);const We=effW(),F=Math.min(We,H)*1.25;
  const Pm=m4.persp(F/(W/2),F/(H/2),(We/2-W/2)/(W/2),-(0.04),0.005,30);const Mx=m4.mul(Pm,V);
  const pr=(x,y,z,o)=>{const cx=Mx[0]*x+Mx[4]*y+Mx[8]*z+Mx[12],cy=Mx[1]*x+Mx[5]*y+Mx[9]*z+Mx[13],w=Mx[3]*x+Mx[7]*y+Mx[11]*z+Mx[15];o[0]=(cx/w+1)/2*W;o[1]=(1-cy/w)/2*H;o[2]=w;return o};
  return{M:Mx,pr,dist:cam.dist,eye:e}}

 /* ---------- GPU scene ---------- */
 function gpu(sc){if(sc.g||!gl)return sc.g;const g={};
  const nv=sc.hh.length,inter=new Float32Array(nv*10);for(let k=0;k<nv;k++){inter.set([sc.pos[k*3],sc.pos[k*3+1],sc.pos[k*3+2],sc.uv[k*2],sc.uv[k*2+1],sc.hh[k],sc.dd[k],sc.nn[k*3],sc.nn[k*3+1],sc.nn[k*3+2]],k*10)}
  g.t=vao(gl,G.T,inter,[['aP',3],['aUV',2],['aH',1],['aD',1],['aN',3]],10);gl.bindVertexArray(g.t.v);const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,sc.idx,gl.STATIC_DRAW);g.t.ni=sc.idx.length;gl.bindVertexArray(null);
  const w=sc.water;g.w=vao(gl,G.W,new Float32Array([w[0],w[1],0,w[2],w[1],0,w[2],w[3],0,w[0],w[1],0,w[2],w[3],0,w[0],w[3],0]),[['aP',3]],3);
  g.m=sc.mesh.length?vao(gl,G.M,sc.mesh,[['aP',3],['aN',3],['aC',4],['aD',1]],11):null;
  g.l=sc.lines.length?vao(gl,G.L,sc.lines,[['aA',3],['aB',3],['aS',1],['aE',1],['aT',1],['aL',1],['aC',4],['aW',1],['aDs',1],['aG',1],['aD',1]],18):null;
  g.tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([200,195,185,255]));g.hasTex=false;
  if(typeof sc.tex==='string'&&/^\/_blob\/[A-Za-z0-9]+$/.test(sc.tex)){const im=new Image();im.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);gl.generateMipmap(gl.TEXTURE_2D);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const ext=gl.getExtension('EXT_texture_filter_anisotropic');if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,8);g.hasTex=true;kick()};im.src=sc.tex}
  g.dep=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,g.dep);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,sc.dep.NX,sc.dep.NY,0,gl.RED,gl.UNSIGNED_BYTE,sc.dep.a);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  g.d=vao(gl,G.M,new Float32Array(11*3),[['aP',3],['aN',3],['aC',4],['aD',1]],11);
  sc.g=g;return g}
 const v3=c=>[c[0]/255,c[1]/255,c[2]/255];
 let SB=null;const LD=[-0.45,0.55,0.7];
 function lightM(){const l=Math.hypot(...LD),e=LD.map(v=>v/l*2.5);return m4.mul(R3.ortho(-0.78,0.78,-0.78,0.78,0.5,5),m4.look(e,[0,0,0],[0,0,1]))}
 function shadowPass(sc,g){if(!SB){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,2048,2048);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
   const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
   const q=gl.createVertexArray();gl.bindVertexArray(q);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,-1,0,1,1,0,-1,1,0]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.bindVertexArray(null);
   SB={t,f,ok,q,L:lightM()}}
  if(!SB.ok)return;gl.bindFramebuffer(gl.FRAMEBUFFER,SB.f);gl.viewport(0,0,2048,2048);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);
  gl.useProgram(G.S.p);gl.uniformMatrix4fv(G.S.U.uL,false,SB.L);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(2,4);
  gl.bindVertexArray(g.t.v);gl.drawElements(gl.TRIANGLES,g.t.ni,gl.UNSIGNED_INT,0);if(g.m){gl.bindVertexArray(g.m.v);gl.drawArrays(gl.TRIANGLES,0,g.m.n)}
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.bindVertexArray(null);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);st.shFor=sc}
 const shU=(U,on)=>{if(!SB||!U.uSh)return;gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,SB.t);gl.uniform1i(U.uSh,2);gl.uniformMatrix4fv(U.uL,false,SB.L);gl.uniform1f(U.uShOn,on&&SB.ok?1:0);gl.activeTexture(gl.TEXTURE0)};
 function drawSky(){if(!SB)return;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(G.K.p);gl.uniform3fv(G.K.U.uTop,v3(C.bg));gl.uniform3fv(G.K.U.uHz,v3(C.haze));gl.bindVertexArray(SB.q);gl.drawArrays(gl.TRIANGLES,0,6);gl.bindVertexArray(null)}

 /* ---------- render ---------- */
 function render3d(now){const sc=st.scenes.get(st.id);if(!sc||cv.hidden)return;
  const cm=camMats(st.cam),rv=st.rev,front=rv*1.9-0.15,pulse=RM()?0.5:(now/1700)%1,time=now/1000;
  const fog=[cm.dist*0.55,cm.dist*2.4];const fl=new Float32Array(16);if(rv>.7)R3.flashes(sc.movers,time).concat(R3.missileFlashes(sc.movers,time)).slice(0,4).forEach((f,i)=>fl.set(f,i*4));
  if(gl){const g=gpu(sc);gl.viewport(0,0,cv.width,cv.height);gl.clearColor(C.bg[0]/255,C.bg[1]/255,C.bg[2]/255,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
   if(st.shFor!==sc)shadowPass(sc,g);drawSky();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.depthMask(true);
   let U=G.T.U;gl.useProgram(G.T.p);gl.uniformMatrix4fv(U.uM,false,cm.M);gl.uniform1f(U.uFront,front);gl.uniform1f(U.uRev,rv);gl.uniform3fv(U.uBg,v3(C.haze));gl.uniform3fv(U.uInk,v3(C.fg));gl.uniform3fv(U.uLvl,v3(C.level));
   gl.uniform2f(U.uP,sc.P.x,sc.P.y);gl.uniform1f(U.uPulse,pulse);gl.uniform1f(U.uCI,sc.ci);gl.uniform2fv(U.uFog,fog);gl.uniform1f(U.uTex,g.hasTex?1:0);gl.uniform2fv(U.uLL0,sc.ll0);gl.uniform2fv(U.uLLd,sc.lld);gl.uniform1f(U.uDark,C.dark?1:0);if(U['uFl[0]'])gl.uniform4fv(U['uFl[0]'],fl);
   shU(U,rv>=1);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.uniform1i(U.uT,0);
   gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);gl.bindVertexArray(g.t.v);gl.drawElements(gl.TRIANGLES,g.t.ni,gl.UNSIGNED_INT,0);gl.disable(gl.POLYGON_OFFSET_FILL);
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
   if(g.m){U=G.M.U;gl.useProgram(G.M.p);shU(U,rv>=1);gl.uniformMatrix4fv(U.uM,false,cm.M);gl.uniform1f(U.uFront,front);gl.uniform1f(U.uRev,rv);gl.uniform3fv(U.uBg,v3(C.haze));gl.uniform2fv(U.uFog,fog);gl.bindVertexArray(g.m.v);gl.drawArrays(gl.TRIANGLES,0,g.m.n)}
   if(rv>.7&&(sc.movers.length||(sc.live&&sc.live.length))){const A=[];const E={t:(a,b,c,col,al)=>{const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;const av=Array.isArray(al)?al:[al==null?1:al,al==null?1:al,al==null?1:al];[a,b,c].forEach((q,k)=>A.push(q[0],q[1],q[2],nx/l,ny/l,nz/l,col[0]/255,col[1]/255,col[2]/255,av[k]*Math.min(1,(rv-.7)/.3),0))}};
    if(window.WRLIVE&&rv>.6)try{window.WRLIVE.mesh(E,sc,sc.PL,data)}catch(e){}R3.dyn(window.WRLIVE?window.WRLIVE.filterMovers(sc,data):sc.movers,time,sc.zXY,E,sc.PL);if(A.length){U=G.M.U;gl.useProgram(G.M.p);shU(U,true);gl.uniformMatrix4fv(U.uM,false,cm.M);gl.uniform1f(U.uFront,front);gl.uniform1f(U.uRev,1);gl.uniform3fv(U.uBg,v3(C.haze));gl.uniform2fv(U.uFog,fog);gl.bindVertexArray(g.d.v);gl.bindBuffer(gl.ARRAY_BUFFER,g.d.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(A),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLES,0,A.length/11)}}
   gl.depthMask(false);U=G.W.U;gl.useProgram(G.W.p);gl.uniformMatrix4fv(U.uM,false,cm.M);gl.uniform3fv(U.uBg,v3(C.haze));gl.uniform2fv(U.uFog,fog);gl.uniform1f(U.uA,Math.min(1,.3+rv));gl.uniform1f(U.uTime,time);gl.uniform1f(U.uDark,C.dark?1:0);gl.uniform4fv(U.uBox,sc.box);gl.uniform3fv(U.uEye,cm.eye);if(U['uFl[0]'])gl.uniform4fv(U['uFl[0]'],fl);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,g.dep);gl.uniform1i(U.uDep,1);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(g.w.v);gl.drawArrays(gl.TRIANGLES,0,6);
   if(g.l){U=G.L.U;gl.useProgram(G.L.p);gl.uniformMatrix4fv(U.uM,false,cm.M);gl.uniform2f(U.uVP,cv.width/dpr,cv.height/dpr);gl.uniform1f(U.uFront,front);gl.uniform1f(U.uRev,rv);
    gl.uniform1f(U.uProg,Math.max(0,Math.min(1,(rv-.35)/.5)));gl.uniform1f(U.uTime,time);gl.uniform3fv(U.uBg,v3(C.haze));gl.uniform2fv(U.uFog,fog);gl.uniform1f(U.uLA,1);gl.bindVertexArray(g.l.v);gl.drawArrays(gl.TRIANGLES,0,g.l.n)}
   gl.depthMask(true);gl.bindVertexArray(null)}
  overlay(sc,cm,rv,front)}
 function overlay(sc,cm,rv,front){const c=octx;c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,W,H);const o=[0,0,0],hl=st.hl;
  const rf=d=>{if(rv>=1)return 1;let f=Math.max(0,Math.min(1,(front-d)/0.3));return f*f*(3-2*f)};
  const marks=[],boxes=[];const lab=(text,x,y,font,fill,halo)=>{c.font=font;const tw=c.measureText(text).width;
   for(const [dx,dy,al] of [[8,-6,'l'],[-8,-6,'r'],[0,-13,'c'],[8,13,'l']]){const x0=al==='l'?x+dx:al==='r'?x+dx-tw:x-tw/2,bx={x0:x0-3,x1:x0+tw+3,y0:y+dy-12,y1:y+dy+4};
    if(bx.x0<4||bx.x1>W-4||bx.y0<4+(st.lbpx||0)||bx.y1>H-4-(st.lbpx||0))continue;if(wideL&&!panel.hidden&&bx.x1>W-330)continue;if(boxes.some(q=>!(bx.x1<q.x0||bx.x0>q.x1||bx.y1<q.y0||bx.y0>q.y1)))continue;
    boxes.push(bx);c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle=halo;c.textAlign='left';c.strokeText(text,x0,y+dy);c.fillStyle=fill;c.fillText(text,x0,y+dy);return true}return false};
  if(rv>.75)R3.overlay(c,window.WRLIVE?window.WRLIVE.filterMovers(sc,data):sc.movers,performance.now()/1000,cm.pr,C,rgba,st.lbpx||0,W,H,marks,sc.zXY);
  const items=sc.S.filter(s=>!s.isLine).map(s=>{cm.pr(s.x,s.y,s.g,o);return{s,z:o[2]}}).sort((a,b)=>b.z-a.z);
  for(const {s} of items){const sf=rf(s.d+0.1);if(sf<=0.01)continue;const on=hl===s.idx,col=s.col;
   const b0=cm.pr(s.x,s.y,s.top*rf(s.d),[0,0,0]),b1=cm.pr(s.x,s.y,s.top*rf(s.d)+0.05*sf,[0,0,0]);
   const gr=c.createLinearGradient(b0[0],b0[1],b1[0],b1[1]);gr.addColorStop(0,rgba(col,0));gr.addColorStop(1,rgba(col,(on?.95:.7)*sf));
   c.beginPath();c.moveTo(b0[0],b0[1]);c.lineTo(b1[0],b1[1]);c.strokeStyle=gr;c.lineWidth=on?2.5:1.5;c.stroke();
   c.beginPath();c.arc(b1[0],b1[1],(on?5:3.6)*sf,0,7);c.fillStyle=rgba(col,sf);c.fill();c.lineWidth=1.5;c.strokeStyle=rgba(C.bg,.9*sf);c.stroke();
   if(sf>.8)marks.push({s,x:b1[0],y:b1[1],z:b1[2],col})}
  if(rv>=.85)for(const s of sc.S.filter(s=>s.isLine)){cm.pr(...s.mid,o);marks.push({s,x:o[0],y:o[1],z:o[2],col:s.kind==='lane'?STY.lane.c:s.kind==='cable'?STY.cable.c:C.bad,line:true})}
  for(const m of marks.slice().filter(m=>!m.poi).sort((a,b)=>(hl===b.s.idx)-(hl===a.s.idx)||a.z-b.z)){if(m.x<0||m.x>W||m.y<0||m.y>H)continue;
   m.lab=lab(m.s.name,m.x,m.y,`600 12.5px ${C.font}`,rgba(hl===m.s.idx?m.col:C.fg,1),rgba(C.bg,.92))}
  c.textAlign='center';c.textBaseline='middle';
  for(const p of sc.pois){const f=rf(p.d);if(f<.5)continue;cm.pr(p.x,p.y,p.z+0.001,o);if(o[0]<0||o[0]>W||o[1]<0||o[1]>H)continue;
   c.beginPath();c.arc(o[0],o[1],7,0,7);c.fillStyle=rgba(C.bg,.85);c.fill();c.strokeStyle=rgba(C.fg,.5);c.lineWidth=1;c.stroke();c.font=`10px ${C.font}`;c.fillStyle=rgba(C.fg,.85);c.fillText(p.kind==='airport'?'✈':'⚓',o[0],o[1]+.5);
   marks.push({s:{name:p.name,kind:p.kind,note:p.kind==='airport'?`Airport${p.sub?' ('+p.sub+')':''} · Natural Earth`:'Port · Natural Earth'},x:o[0],y:o[1],z:o[2],col:C.fg,poi:true})}
  c.textBaseline='alphabetic';
  for(const t of sc.towns.slice().sort((a,b)=>b.pop-a.pop)){const f=rf(t.d);if(f<.6)continue;cm.pr(t.x,t.y,t.z+0.002,o);if(o[0]<0||o[0]>W||o[1]<0||o[1]>H)continue;
   if(sc.S.some(s=>!s.isLine&&Math.hypot(s.x-t.x,s.y-t.y)<0.012))continue;
   c.beginPath();c.arc(o[0],o[1],t.cap?3.4:2.4,0,7);c.fillStyle=rgba(C.fg,.75);c.fill();
   lab(t.name,o[0]-3,o[1]+4,`${t.cap?'600 ':''}11px ${C.font}`,rgba(C.fg,.72),rgba(C.bg,.85))}
  if(rv>.75&&window.WRCITY&&window.WRCITY.draw)try{window.WRCITY.draw(c,sc,cm,C,rgba,performance.now()/1000,W,H,st.lbpx||0)}catch(e){}
  if(rv>.75&&window.WRLIVE)try{window.WRLIVE.draw(c,sc,cm,data,C,rgba,performance.now()/1000,W,H,marks,st.lbpx||0,st)}catch(e){}
  if(st.callout&&rv>=1){const s=st.callout;const p=s.isLine?s.mid:[s.x,s.y,s.pin];cm.pr(p[0],p[1],p[2],o);const ax=o[0],ay=o[1];
   c.font=`12px ${C.font}`;const lines=R3.wrap(c,s.note||'',250).slice(0,4);const w=276,h=46+lines.length*16;let x=ax+28,y=ay-h-18;if(x+w>effW()-8)x=ax-28-w;if(y<8+(st.lbpx||0))y=ay+18;
   c.beginPath();c.moveTo(ax,ay);c.lineTo(x+(x>ax?0:w),y+h/2);c.strokeStyle=rgba(C.fg,.6);c.lineWidth=1.2;c.stroke();
   c.fillStyle=rgba(C.panel,.95);c.strokeStyle=rgba(s.col||C.fg,.9);c.lineWidth=1.5;c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,8);else c.rect(x,y,w,h);c.fill();c.stroke();
   c.fillStyle=rgba(s.col||C.fg,1);c.fillRect(x,y+8,3,h-16);c.textAlign='left';c.fillStyle=rgba(C.fg,1);c.font=`600 13px ${C.font}`;c.fillText(s.name,x+14,y+20);
   c.fillStyle=rgba(C.muted,1);c.font=`11px ${C.font}`;c.fillText(KIND[s.kind]||s.kind,x+14,y+36);c.fillStyle=rgba(C.fg,.92);c.font=`12px ${C.font}`;lines.forEach((l,i)=>c.fillText(l,x+14,y+54+i*16))}
  st.marks=marks;
  const nA=cm.pr(st.cam.tx,st.cam.ty,0,[0,0,0]),nB=cm.pr(st.cam.tx,st.cam.ty+0.05,0,[0,0,0]);const ang=Math.atan2(nB[0]-nA[0],-(nB[1]-nA[1]));
  const lb=st.lbpx||0,cxp=effW()-30,cyp=H-34-lb;c.save();c.translate(cxp,cyp);c.rotate(ang);c.beginPath();c.moveTo(0,-13);c.lineTo(5,5);c.lineTo(0,1);c.lineTo(-5,5);c.closePath();c.fillStyle=rgba(C.fg,.85);c.fill();c.restore();
  c.font=`600 11px ${C.font}`;c.textAlign='center';c.fillStyle=rgba(C.fg,.85);c.fillText('N',cxp+Math.sin(ang)*22,cyp-Math.cos(ang)*22+4);
  const km=[5,10,20,50,100,200,500].find(v=>{const b=cm.pr(st.cam.tx+v/sc.span,st.cam.ty,0,[0,0,0]);return Math.hypot(b[0]-nA[0],b[1]-nA[1])>60})||500;
  const b1=cm.pr(st.cam.tx+km/sc.span,st.cam.ty,0,[0,0,0]),len=Math.min(160,Math.hypot(b1[0]-nA[0],b1[1]-nA[1]));
  c.beginPath();c.moveTo(effW()-60-len,H-16-lb);c.lineTo(effW()-60,H-16-lb);c.moveTo(effW()-60-len,H-20-lb);c.lineTo(effW()-60-len,H-12-lb);c.moveTo(effW()-60,H-20-lb);c.lineTo(effW()-60,H-12-lb);c.strokeStyle=rgba(C.fg,.8);c.lineWidth=1.2;c.stroke();
  c.textAlign='right';c.font=`500 11px ${C.font}`;c.fillText(`≈ ${km} km`,effW()-60,H-24-lb)}

 /* ---------- HUD, legend, panel ---------- */
 function fillHud(h){hud.replaceChildren();const t=document.createElement('div');t.className='wr-hud-t';t.textContent=h.name;
  const r=document.createElement('div');r.className='wr-hud-r';const p=document.createElement('span');p.className='wr-pill '+h.level;p.textContent=h.level;
  const tr=document.createElement('span');tr.className='wr-tr '+h.trend;tr.textContent=({Worsening:'↑ ',Steady:'→ ',Easing:'↓ '}[h.trend]||'')+h.trend;
  const cf=document.createElement('span');cf.textContent=h.confidence+' confidence';r.append(p,tr,cf);hud.append(t,r)}
 function fillLegend(sc){leg.replaceChildren();const sw=(css,txt,kind)=>{const d=document.createElement('div');const i=document.createElement('i');i.className='k-'+kind;i.style.cssText=css;const s=document.createElement('span');s.textContent=txt;d.append(i,s);leg.append(d)};
  for(const [k,txt] of LEG){if(!sc.has.has(k))continue;const st2=STY[k];const col=k==='coast'?C.fg:k==='line'?C.bad:k==='urban'?URBAN:st2.c;
   sw(k==='urban'?`background:${rgba(col,.85)};height:8px`:`background:${(st2&&st2.dash)?`repeating-linear-gradient(90deg,${rgba(col,1)} 0 4px,transparent 4px 7px)`:rgba(col,1)}`,txt,k)}
  sw(`background:${rgba(C.bad,1)};border-radius:50%;width:8px;height:8px`,'Nuclear, missile or launch site','dot');
  sw(`background:${rgba(C.warn,1)};border-radius:50%;width:8px;height:8px`,'Military or security site','dot');
  sw(`background:${rgba(C.fg,1)};border-radius:50%;width:8px;height:8px`,'City or civilian site','dot');
  if(sc.movers.length){const d=document.createElement('div');d.className='wr-leg3-t';d.textContent='Moving ships, aircraft, drones, mines and strikes illustrate reported activity, not live positions';leg.append(d)}
  if(window.WRLIVE)window.WRLIVE.legend(leg,sc,data);
  if(sc.pois.length){const d=document.createElement('div');d.textContent='✈ Airport   ⚓ Port   · Town';d.className='wr-leg3-t';leg.append(d)}}
 function fillFoot(sc){foot.textContent=`Heights: ETOPO1 (10′) · surface: Natural Earth shaded relief (2′) · roads, rail, rivers, urban areas, airports, ports, towns: Natural Earth 1:10m · contours every ${sc.ci} m on land · height ×${Math.round(sc.ex)} · site structures are symbols, not to scale · city blocks are generated inside real urban footprints to show extent and density, not actual buildings`}
 function fillPanel(h,sc){fillPanel0(h,sc);if(window.WRLIVE)try{window.WRLIVE.panel(panel,h.id,data)}catch(e){}}
 function fillPanel0(h,sc){panel.replaceChildren();
  const sec=(title)=>{const d=document.createElement('section');const t=document.createElement('h4');t.textContent=title;d.append(t);panel.append(d);return d};
  const j=sec('Key judgement');const jp=document.createElement('p');jp.textContent=h.judgement;j.append(jp);
  const ind=data.ind.filter(r=>r.hotspot===h.id).sort((a,b)=>b.date.localeCompare(a.date)).slice(0,3);
  if(ind.length){const e=sec('Latest evidence');const fmt=d3.utcFormat('%-d %b');for(const r of ind){const d=document.createElement('div');d.className='wr-pi';
   const a=document.createElement('div');a.className='wr-pi-h';const b=document.createElement('b');b.textContent=r.indicator;const m=document.createElement('span');m.textContent=` · ${fmt(new Date(r.date+'T00:00:00Z'))} · grade ${r.grade||'—'}`;a.append(b,m);
   const q=document.createElement('div');q.textContent=r.reading;const s=document.createElement('div');s.className='wr-note';
   if(/^https?:\/\//.test(r.url||'')){const l=document.createElement('a');l.href=r.url;l.target='_blank';l.rel='noopener';l.textContent=r.source;s.append(l)}else s.textContent=r.source;
   d.append(a,q,s);e.append(d)}
   const more=document.createElement('button');more.type='button';more.className='wr-link';more.textContent='All evidence for this hotspot';more.addEventListener('click',()=>{stopTour();pick(h.id)});e.append(more)}
  const ss=sec('In this view');const ul=document.createElement('ul');ul.className='wr-sites';
  for(const s of sc.S){const li=document.createElement('li');li.tabIndex=0;const b=document.createElement('b');b.textContent=s.name;const k=document.createElement('span');k.className='wr-kind';k.textContent=KIND[s.kind]||s.kind;
   const n=document.createElement('div');n.className='wr-note';n.textContent=s.note;li.append(b,k,n);
   const on=()=>{st.hl=s.idx;kick()},off=()=>{if(st.hl===s.idx){st.hl=null;kick()}};
   li.addEventListener('pointerenter',on);li.addEventListener('pointerleave',off);li.addEventListener('focus',on);li.addEventListener('blur',off);
   li.addEventListener('click',()=>{stopTour();focusSite(s)});li.addEventListener('keydown',ev=>{if(ev.key==='Enter'){ev.preventDefault();stopTour();focusSite(s)}});ul.append(li)}
  ss.append(ul)}
 function focusSite(s){const sc=st.scenes.get(st.id);if(!sc)return;const x=s.isLine?s.mid[0]:s.x,y=s.isLine?s.mid[1]:s.y,c0={...st.cam};st.spin=false;setBtns();
  tween(1600,t=>{st.cam.tx=c0.tx+(x-c0.tx)*t;st.cam.ty=c0.ty+(y-c0.ty)*t;st.cam.dist=c0.dist+(0.26-c0.dist)*t;st.cam.pitch=c0.pitch+(38-c0.pitch)*t;st.cam.yaw=c0.yaw+12*t})}

 /* ---------- fly in / out ---------- */
 function scene(id){if(st.scenes.has(id))return st.scenes.get(id);const T=data.terr.get(id);if(!T||!Array.isArray(T.z))return null;
  const sc=buildScene(T,data.pos.get(id),data.sites.filter(s=>s.hotspot===id),data.feats.filter(f=>f.hotspot===id),C,data.acts.filter(a=>a.hotspot===id));st.scenes.set(id,sc);return sc}
 const fitDist=sc=>{const We=effW(),F=Math.min(We,H)*1.25;return Math.max(sc.spanX*F/(We*0.92),sc.spanY*F/(H*0.86))};
 const cine=on=>{const px=on?Math.round(H*0.075):0;st.lbpx=px;lbT.style.height=px+'px';lbB.style.height=px+'px';el.style.setProperty('--lb',px+'px')};
 const fade=(els,show,ms=500)=>{for(const e of els){if(show){e.hidden=false;e.style.opacity=0}}return tween(ms,t=>{for(const e of els)e.style.opacity=show?t:1-t}).then(()=>{if(!show)for(const e of els)e.hidden=true})};
 function showTitle(h){ttl.replaceChildren();const q=data.pos.get(h.id);const n=document.createElement('div');n.className='wr-title-n';n.textContent=h.name;
  const s=document.createElement('div');s.className='wr-title-s';const pl=document.createElement('span');pl.className='wr-pill '+h.level;pl.textContent=h.level;
  const c=document.createElement('span');c.textContent=q?`${Math.abs(+q.lat).toFixed(1)}°${+q.lat>=0?'N':'S'}  ${Math.abs(+q.lon).toFixed(1)}°${+q.lon>=0?'E':'W'}`:'';
  const tr=document.createElement('span');tr.textContent=({Worsening:'↑ ',Steady:'→ ',Easing:'↓ '}[h.trend]||'')+h.trend;s.append(pl,c,tr);ttl.append(n,s)}
 const viewOf=z=>[(W/2-z.x)/z.k,(H/2-z.y)/z.k,W/z.k];
 const viewFor=T=>{const bb=bboxScreen(T);return[(bb[0]+bb[2])/2,(bb[1]+bb[3])/2,Math.max(bb[2]-bb[0],(bb[3]-bb[1])*W/H)/0.9]};
 const show3d=on=>{cv.hidden=!on;ov.hidden=!on};
 async function leave3d(){const c0={...st.cam};fade([hud,panel,ctl,foot,vig,leg],false,350);
  await tween(1200,t=>{st.cam.pitch=c0.pitch+(88.5-c0.pitch)*t;st.cam.dist=c0.dist+(fitDist(st.scenes.get(st.id))*1.1-c0.dist)*t;st.cam.tx=c0.tx*(1-t);st.cam.ty=c0.ty*(1-t);st.rev=1-.85*t});
  svgBox.style.visibility='';await tween(450,t=>{cv.style.opacity=ov.style.opacity=1-t;svgBox.style.opacity=t});show3d(false);st.mode='zoom'}
 async function fly(id){if(st.busy){st.pending=id;return}st.pending=null;const h=data.hmap.get(id),T=data.terr.get(id),sc=scene(id);if(!h)return;if(!T||!sc){pick(id);return}
  st.busy=true;tip.hidden=true;cine(true);if(gl)gpu(sc);
  if(st.mode==='3d')await leave3d();
  st.mode='zoom';setBtns();
  if(mkSel)mkSel.style('opacity',d=>d.r.id===id?1:.3);
  showTitle(h);tween(700,t=>{ttl.style.opacity=t});
  const zi=d3.interpolateZoom(viewOf(st.wt),viewFor(T));
  await tween(Math.max(1800,Math.min(3600,zi.duration*1.3)),t=>setWorldT(zFromView(zi(t))));
  C.level=C[{Severe:'bad',High:'warn',Elevated:'warn',Guarded:'muted'}[h.level]]||C.warn;
  st.id=id;fillHud(h);fillLegend(sc);fillFoot(sc);fillPanel(h,sc);cv.setAttribute('aria-label',`3D view of the ${h.name} area with ${sc.S.length} key sites, real terrain, roads, railways, rivers and urban areas. ${h.level}, ${h.trend}. ${h.judgement}`);
  const d0=fitDist(sc);st.cam={yaw:0,pitch:88.5,dist:d0*1.06,tx:0,ty:0};st.mode='3d';st.hl=null;st.rev=0;
  show3d(true);cv.style.opacity=ov.style.opacity=0;vig.hidden=false;vig.style.opacity=0;setBtns();kick();
  await tween(650,t=>{cv.style.opacity=ov.style.opacity=t;svgBox.style.opacity=1-t;vig.style.opacity=t});
  svgBox.style.visibility='hidden';
  let shown=false;
  await tween(4200,t=>{st.cam.pitch=88.5+(44-88.5)*t;st.cam.yaw=-40*t;st.cam.dist=d0*(1.06-.16*t);st.rev=Math.min(1,t*1.25);
   ttl.style.opacity=t<.5?1:Math.max(0,1-(t-.5)/.3);if(!shown&&t>.7){shown=true;fade([hud,ctl,foot,leg],true,500)}});
  st.rev=1;ttl.style.opacity=0;await fade([panel],true,450);
  if(!st.tour)cine(false);
  st.spin=!RM();setBtns();st.busy=false;runPending()}
 const runPending=()=>{const id=st.pending;if(id&&!st.busy){st.pending=null;fly(id)}};
 async function toWorld(){st.busy=true;tip.hidden=true;cine(false);ttl.style.opacity=0;
  if(st.mode==='3d')await leave3d();
  const zi=d3.interpolateZoom(viewOf(st.wt),[W/2,H/2,W]);
  await tween(Math.max(1000,Math.min(2200,zi.duration)),t=>setWorldT(zFromView(zi(t))));
  if(mkSel)mkSel.style('opacity',1);
  st.mode='world';st.id=null;setBtns();st.busy=false;runPending()}

 /* ---------- tour ---------- */
 function tourOrder(){return pts.slice().sort((a,b)=>b.r.score-a.r.score||(+b.r.weight||0)-(+a.r.weight||0)).map(d=>d.r.id).filter(id=>data.terr.has(id))}
 function startTour(){const ids=tourOrder();if(!ids.length)return;st.tour={ids,i:-1,t0:0,dur:1e9};prog.hidden=false;setBtns();tourNext()}
 const sleep=ms=>new Promise(r=>setTimeout(r,RM()?0:ms));
 async function director(tr){const sc=st.scenes.get(st.id);if(!sc)return;const rank=s=>DANGER.has(s.kind)?0:MIL.has(s.kind)?1:s.isLine?2:3;
  const pick2=sc.S.filter(s=>!['island','peak','chokepoint'].includes(s.kind)).sort((a,b)=>rank(a)-rank(b)).slice(0,2);
  tr.t0=performance.now();tr.dur=2600+pick2.length*5600+1400;kick();await sleep(2600);
  for(const s of pick2){if(st.tour!==tr)return;focusSite(s);st.callout=s;await sleep(5600);st.callout=null}
  if(st.tour!==tr)return;const c0={...st.cam},d=fitDist(sc)*.92;await tween(1400,t=>{st.cam.tx=c0.tx*(1-t);st.cam.ty=c0.ty*(1-t);st.cam.dist=c0.dist+(d-c0.dist)*t;st.cam.pitch=c0.pitch+(44-c0.pitch)*t});st.spin=!RM()}
 async function tourNext(){if(!st.tour)return;const tr=st.tour;tr.i=(tr.i+1)%tr.ids.length;tr.dur=1e9;progBar.style.width='0%';st.callout=null;
  await fly(tr.ids[tr.i]);if(st.tour===tr){await director(tr);if(st.tour===tr){tr.t0=performance.now();tr.dur=1}}kick()}
 function stopTour(){st.callout=null;if(!st.tour)return;st.tour=null;prog.hidden=true;if(!st.busy)cine(false);setBtns()}

 /* ---------- controls ---------- */
 mkBtn('+','Zoom in',()=>{stopTour();const d0=st.cam.dist;tween(350,t=>{st.cam.dist=Math.max(0.12,d0*(1-.3*t))})});
 mkBtn('−','Zoom out',()=>{stopTour();const d0=st.cam.dist;tween(350,t=>{st.cam.dist=Math.min(4,d0*(1+.4*t))})});
 mkBtn('⟲','Reset view',()=>{stopTour();const sc=st.scenes.get(st.id);if(!sc)return;const c0={...st.cam},d=fitDist(sc)*.9;tween(900,t=>{st.cam.tx=c0.tx*(1-t);st.cam.ty=c0.ty*(1-t);st.cam.dist=c0.dist+(d-c0.dist)*t;st.cam.pitch=c0.pitch+(44-c0.pitch)*t})});
 const on=(a,fn)=>{for(const b of btn(a)){b.addEventListener('click',fn)}};
 on('tour',()=>startTour());on('stop',()=>stopTour());on('next',()=>{if(st.tour&&!st.busy){tourNext()}});
 on('back',()=>{stopTour();if(st.mode==='3d'&&!st.busy)toWorld()});
 on('pause',()=>{st.spin=false;setBtns()});on('resume',()=>{st.spin=true;setBtns();kick()});
 ov.addEventListener('pointerdown',ev=>{stopTour();if(window.WRLIVE)window.WRLIVE.follow=null;st.drag={x:ev.clientX,y:ev.clientY,yaw:st.cam.yaw,pitch:st.cam.pitch,moved:false};ov.setPointerCapture(ev.pointerId);tip.hidden=true});
 ov.addEventListener('pointermove',ev=>{if(st.drag){const dx=ev.clientX-st.drag.x,dy=ev.clientY-st.drag.y;if(Math.abs(dx)+Math.abs(dy)>3)st.drag.moved=true;st.cam.yaw=st.drag.yaw-dx*0.35;st.cam.pitch=Math.max(12,Math.min(88,st.drag.pitch+dy*0.25));kick();return}
  const r=ov.getBoundingClientRect(),x=ev.clientX-r.left,y=ev.clientY-r.top;let best=null,bd=14;for(const m of st.marks||[]){const d=Math.hypot(m.x-x,m.y-y);if(d<bd){bd=d;best=m}}
  if(best){st.liveHover=best.live||null;if(!best.poi)st.hl=best.s.idx;showTip(stage,tip,ev,[best.s.name,KIND[best.s.kind]||best.s.kind,best.s.note]);ov.style.cursor='pointer'}else{st.liveHover=null;if(st.hl!=null&&!panel.contains(document.activeElement))st.hl=null;tip.hidden=true;ov.style.cursor='grab'}kick()});
 ov.addEventListener('pointerup',ev=>{const d=st.drag;st.drag=null;if(d&&!d.moved&&st.liveHover&&window.WRLIVE){window.WRLIVE.followIt(st.liveHover,st);kick();return}if(d&&!d.moved&&st.hl!=null){const sc=st.scenes.get(st.id);const s=sc&&sc.S[st.hl];if(s)focusSite(s)}});
 ov.addEventListener('pointerleave',()=>{tip.hidden=true});
 ov.addEventListener('wheel',ev=>{if(!(ev.ctrlKey||ev.metaKey))return;ev.preventDefault();stopTour();st.cam.dist=Math.max(0.12,Math.min(4,st.cam.dist*Math.exp(ev.deltaY*0.002)));kick()},{passive:false});
 const io=('IntersectionObserver' in window)?new IntersectionObserver(es=>{for(const e of es){st.visible=e.isIntersecting;st.ratio=e.intersectionRatio;if(e.isIntersecting){kick();autoStart()}}},{threshold:[0,.55]}):null;
 const autoStart=()=>{if(!st.autoDone&&st.ratio>=0.5&&!RM()&&data&&st.mode==='world'){st.autoDone=true;setTimeout(()=>{if(!st.tour&&st.mode==='world')startTour()},700)}};
 if(io)io.observe(stage);
 const vis=()=>{if(!document.hidden)kick()};document.addEventListener('visibilitychange',vis);

 /* ---------- data / size ---------- */
 function update(){const h=dash.data('hotspots'),p=dash.data('places'),b=dash.data('basemap'),tr=dash.data('terrain'),si=dash.data('sites'),fe=dash.data('features'),ac=dash.data('activity'),ind=dash.data('indicators'),tf=dash.data('traffic'),tgf=dash.data('traffic_flags'),tbx=dash.data('traffic_boxes');
  const all=[h,p,b,tr,si];
  if(all.some(d=>d.status==='error')){svgBox.textContent='The map failed to load.';return}
  if(all.some(d=>d.status!=='ok')||!b.data||!b.data.features){if(!data)svgBox.textContent='—';return}
  const nW=el.clientWidth,wide=nW>=820;const nH=Math.round(Math.max(360,Math.min(640,nW*(wide?0.58:0.8))));
  const fd=tbx.status==='ok'?tbx.data.filter(r=>r.kind==='feed'):[];const sig=[h.data,p.data,tr.data,si.data,fe.data,ac.data,ind.data,tf.data,tgf.data].map(x=>x&&x.length).join('|')+'|'+fd.map(r=>r.at+r.status).join()+'|'+fe.status+ac.status;
  if(data&&sig===st.sig&&nW===W)return;st.sig=sig;
  data={chokes:dash.data('chokepoints').status==='ok'?dash.data('chokepoints').data:[],hst:dash.data('hormuz_status').status==='ok'?dash.data('hormuz_status').data[0]||null:null,live:tf.status==='ok'?tf.data:[],flags:tgf.status==='ok'?tgf.data:[],liveOn:fd.some(r=>r.status==='ok'),liveAt:(fd.find(r=>r.status==='ok')||{}).at||null,h,p,b,ind:ind.status==='ok'?ind.data:[],sites:si.data.map(s=>({...s,path:J(s.path)})),feats:fe.status==='ok'?fe.data.map(f=>({...f,geom:J(f.geom)})):[],acts:ac.status==='ok'?ac.data.map(a=>({...a,path:J(a.path),loop:a.loop===true||a.loop==='true'})):[],
   terr:new Map(tr.data.map(r=>[r.id,{...r,z:J(r.z),coast:J(r.coast)||[],borders:J(r.borders)||[]}])),pos:new Map(p.data.map(r=>[r.id,r])),hmap:new Map(h.data.map(r=>[r.id,r]))};
  W=nW;H=nH;dpr=Math.min(2,window.devicePixelRatio||1);el.classList.toggle('wide',wide);wideL=wide;
  stage.style.height=H+'px';el.style.setProperty('--sh',H+'px');for(const c of [cv,ov]){c.width=Math.round(W*dpr);c.height=Math.round(H*dpr);c.style.width=W+'px';c.style.height=H+'px'}
  C=readCols(el);C.dark=(C.bg[0]+C.bg[1]+C.bg[2])/3<110;C.haze=C.dark?mix(C.bg,[38,54,78],.55):mix(C.bg,[196,214,230],.45);st.shFor=null;C.water=C.dark?[28,58,88]:[150,190,222];C.level=C.warn;
  if(gl)for(const sc of st.scenes.values())if(sc.g){for(const k of ['t','w','m','l'])if(sc.g[k]){gl.deleteVertexArray(sc.g[k].v);gl.deleteBuffer(sc.g[k].b)}gl.deleteTexture(sc.g.tex)}
  st.scenes.clear();
  const keep=st.mode==='3d'?st.id:null;stopTour();st.tweens=[];st.busy=false;
  drawWorld();
  if(keep&&data.terr.has(keep)){const sc=scene(keep),hh=data.hmap.get(keep);const T=data.terr.get(keep),bb=bboxScreen(T),w=Math.max(bb[2]-bb[0],(bb[3]-bb[1])*W/H)/0.9;
   setWorldT(zFromView([(bb[0]+bb[2])/2,(bb[1]+bb[3])/2,w]));C.level=C[{Severe:'bad',High:'warn',Elevated:'warn',Guarded:'muted'}[hh.level]]||C.warn;fillHud(hh);fillLegend(sc);fillFoot(sc);fillPanel(hh,sc);svgBox.style.visibility='hidden';cv.style.opacity=ov.style.opacity=1;vig.hidden=false;vig.style.opacity=1;st.rev=1;st.mode='3d';kick()}
  else{st.mode='world';st.id=null;show3d(false);hud.hidden=true;ctl.hidden=true;foot.hidden=true;panel.hidden=true;leg.hidden=true;svgBox.style.opacity=1;svgBox.style.visibility='';vig.hidden=true;cine(false);ttl.style.opacity=0}
  setBtns();autoStart()}
 return{update,destroy(){if(st.raf)cancelAnimationFrame(st.raf);st.raf=0;st.tour=null;if(io)io.disconnect();document.removeEventListener('visibilitychange',vis)}};
},
update(el,api){api.update()},
unmount(el,api){api&&api.destroy()}
});
}
