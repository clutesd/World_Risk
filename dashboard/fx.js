{
/* Effects and models for the 3D hotspot views: solid site structures, city blocks,
   animated activity (ships, drones, jets, mines, convoys), explosions, radar and water. */
const R3={};
const rnd=s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
R3.rnd=rnd;

/* ---------- emitter: model units -> scene, with rotation ---------- */
const emitter=(E,x,y,z,u,ang=0)=>{const c=Math.cos(ang),s=Math.sin(ang);const P=p=>[x+(p[0]*c-p[1]*s)*u,y+(p[0]*s+p[1]*c)*u,z+p[2]*u];
 return{q(a,b,cc,d,col,al=1){const A=P(a),B=P(b),C=P(cc),D=P(d);E.t(A,B,C,col,al);E.t(A,C,D,col,al)},t(a,b,cc,col,al=1){E.t(P(a),P(b),P(cc),col,al)},e(a,b,col,al=.45){if(E.e)E.e(P(a),P(b),col,al)}}};
R3.emitter =emitter;
const box=(o,x,y,w,d,h,z0,col,edge,top)=>{const X0=x-w/2,X1=x+w/2,Y0=y-d/2,Y1=y+d/2,Z0=z0,Z1=z0+h;
 o.q([X0,Y0,Z1],[X1,Y0,Z1],[X1,Y1,Z1],[X0,Y1,Z1],top||col);o.q([X0,Y0,Z0],[X1,Y0,Z0],[X1,Y0,Z1],[X0,Y0,Z1],col);o.q([X1,Y0,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[X1,Y0,Z1],col);
 o.q([X1,Y1,Z0],[X0,Y1,Z0],[X0,Y1,Z1],[X1,Y1,Z1],col);o.q([X0,Y1,Z0],[X0,Y0,Z0],[X0,Y0,Z1],[X0,Y1,Z1],col);
 if(edge){const T=[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]];for(let i=0;i<4;i++){const a=T[i],b=T[(i+1)%4];o.e([a[0],a[1],Z1],[b[0],b[1],Z1],edge);o.e([a[0],a[1],Z0],[a[0],a[1],Z1],edge)}}};
const frust=(o,x,y,r0,r1,z0,h,n,col,cap=true,capCol)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI;
  o.q([x+r0*Math.cos(a),y+r0*Math.sin(a),z0],[x+r0*Math.cos(b),y+r0*Math.sin(b),z0],[x+r1*Math.cos(b),y+r1*Math.sin(b),z0+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z0+h],col);
  if(cap&&r1>0)o.t([x,y,z0+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z0+h],[x+r1*Math.cos(b),y+r1*Math.sin(b),z0+h],capCol||col)}};
const dome=(o,x,y,r,z0,col,n=14)=>{const L=5;for(let j=0;j<L;j++){const a0=j/L*Math.PI/2,a1=(j+1)/L*Math.PI/2;frust(o,x,y,r*Math.cos(a0),r*Math.cos(a1),z0+r*Math.sin(a0),r*(Math.sin(a1)-Math.sin(a0)),n,col,j===L-1)}};
const ridge=(o,x,y,w,d,h,col)=>{const A=[x-w/2,y-d/2,0],B=[x+w/2,y-d/2,0],Cc=[x+w/2,y+d/2,0],D=[x-w/2,y+d/2,0],E=[x-w*.1,y,h],F=[x+w*.15,y,h*.92];o.t(A,B,F,col);o.t(A,F,E,col);o.t(D,Cc,F,col);o.t(D,F,E,col);o.t(A,E,D,col);o.t(B,Cc,F,col)};
const vault=(o,x,y,w,len,h,col)=>{const n=7;for(let i=0;i<n;i++){const a=i/n*Math.PI,b=(i+1)/n*Math.PI;const xa=x+w/2*Math.cos(a),za=h*Math.sin(a),xb=x+w/2*Math.cos(b),zb=h*Math.sin(b);
 o.q([xa,y-len/2,za],[xb,y-len/2,zb],[xb,y+len/2,zb],[xa,y+len/2,za],col);o.t([x,y-len/2,0],[xa,y-len/2,za],[xb,y-len/2,zb],col);o.t([x,y+len/2,0],[xb,y+len/2,zb],[xa,y+len/2,za],col)}};
const hull=(o,L,B,h,z0,ch,cd)=>{const p=[[-L/2,-B/2],[L*.3,-B/2],[L/2,0],[L*.3,B/2],[-L/2,B/2]];const n=p.length;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];o.q([a[0]*.94,a[1]*.8,z0],[b[0]*.94,b[1]*.8,z0],[b[0],b[1],z0+h],[a[0],a[1],z0+h],ch)}
 for(let i=1;i<n-1;i++)o.t([p[0][0],p[0][1],z0+h],[p[i][0],p[i][1],z0+h],[p[i+1][0],p[i+1][1],z0+h],cd)};

/* ---------- solid site structures (model units, 1 unit = scene u) ---------- */
R3.site=(kind,o,P)=>{
 const c=P.con,ed=P.edge;
 switch(kind){
 case'city':for(const [x,y,h] of [[0,0,3],[1.4,.3,2.2],[-1.3,.6,1.8],[.4,-1.4,2.6],[-.8,-1,1.4],[1.2,-1.1,1.6],[-.2,1.4,1.2]])box(o,x,y,1,1,h,0,c,ed,P.roof);break;
 case'capital':for(const [x,y,h] of [[1.5,.2,3.4],[-1.5,.5,3],[.3,-1.6,4.4],[-1.1,-1.3,2.2],[1.4,-1.4,2.6],[0,1.7,2.4],[1.8,1.6,1.6]])box(o,x,y,1.1,1.1,h,0,c,ed,P.roof);box(o,0,0,1.6,1.6,1.4,0,P.white,ed);frust(o,0,0,.7,.7,1.4,.5,14,P.white);dome(o,0,0,.7,1.9,P.acc);break;
 case'port':R3.portModel(R3.sub(o,0,0,0,0,.62),P);break;box(o,0,0,7,1.6,.3,0,P.con,ed);for(const x of [-2,.2,2.2]){box(o,x-.35,.55,.15,.15,2.6,.3,P.acc);box(o,x+.35,.55,.15,.15,2.6,.3,P.acc);box(o,x,1.4,.2,2.6,.2,2.8,P.acc)}
  {const cols=[[196,80,60],[60,110,170],[220,150,50],[90,140,90]];let k=0;for(let i=-3;i<=3;i++)for(let j=0;j<2;j++)box(o,i*.85,-.4-j*.45,.75,.38,.35+((i+j)&1)*.35,.3,cols[(k++)%4])}break;
 case'naval':R3.navalModel(R3.sub(o,0,0,0,0,.62),P);break;box(o,0,-1.4,7,1.2,.3,0,P.con,ed);for(const [x,y,L] of [[.4,.6,4.8],[-.6,2.2,3.6]])hullAt(o,x,y,L,P);box(o,-2.6,-1.4,.25,.25,2.6,.3,P.acc);box(o,-2.6,-.4,.2,2,.2,2.7,P.acc);break;
 case'terminal':R3.terminalModel(R3.sub(o,0,0,0,0,.62),P);break;for(const [x,y] of [[-1.5,-1],[0,-1],[1.5,-1],[-.75,.5],[.75,.5]]){frust(o,x,y,.62,.62,0,1.1,14,P.white,true,P.roof)}box(o,0,1.7,5,.25,.25,.5,P.acc);box(o,2.6,.6,1.2,.9,.9,0,c,ed);break;
 case'nuclear':box(o,-.8,.2,3.8,1.3,.9,0,c,ed,P.roof);box(o,1.9,1.5,2,1,.8,0,c,ed,P.roof);box(o,2.1,-1,1,1,1.6,0,P.white,ed);ridge(o,-.8,-1.6,4.6,1.4,.9,P.earth);
  {const p=[[-3,-2.6],[3.2,-2.6],[3.2,2.4],[-3,2.4]];for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];o.e([a[0],a[1],.35],[b[0],b[1],.35],P.dang,.8)}}break;
 case'tunnel':ridge(o,0,1,7,5,3.6,P.rock);for(const x of [-1.2,1.2]){box(o,x,-1.5,.9,.6,.9,0,P.dark,ed)}box(o,0,-3,4,.5,.04,0,P.dark);box(o,2.8,-2.6,1.4,1,1,0,c,ed,P.roof);break;
 case'reactor':frust(o,-1,0,1.3,1.3,0,1.3,18,P.white,false);dome(o,-1,0,1.3,1.3,P.white,18);
  {const L=[[0,1.25],[1.6,.78],[2.6,.82],[3.4,.92]];for(let i=0;i<L.length-1;i++)frust(o,1.7,.5,L[i][1],L[i+1][1],L[i][0],L[i+1][0]-L[i][0],18,P.con,false)}box(o,-1,-2,2.6,1,1,0,c,ed,P.roof);break;
 case'missile':for(const [x,y] of [[-1.8,-1],[0,1.3],[1.8,-.5]]){frust(o,x,y,.65,.65,0,.12,14,P.con,true,P.dark);frust(o,x,y,.3,.3,.12,.05,10,P.dang)}
  box(o,.3,-2,3.2,.9,.6,0,P.mil,ed);obox(o,[.1,-2,1.2],3.2,.45,.45,.5,P.white);break;
 case'radar':{const b=2.4,t=1.2,h=2.8,B=[[-b,-b],[b,-b],[b,b],[-b,b]],T=[[-t,-t],[t,-t],[t,t],[-t,t]];for(let i=0;i<4;i++){const j=(i+1)%4;o.q([B[i][0],B[i][1],0],[B[j][0],B[j][1],0],[T[j][0],T[j][1],h],[T[i][0],T[i][1],h],P.con)}o.q([T[0][0],T[0][1],h],[T[1][0],T[1][1],h],[T[2][0],T[2][1],h],[T[3][0],T[3][1],h],P.roof);
  for(let i=0;i<4;i++){const j=(i+1)%4;o.e([B[i][0],B[i][1],0],[T[i][0],T[i][1],h],ed);o.e([T[i][0],T[i][1],h],[T[j][0],T[j][1],h],ed)}}break;
 case'bridge':box(o,0,0,9,.6,.18,1,P.con,ed);for(let x=-4;x<=4;x+=2)box(o,x,0,.3,.4,1,0,P.con);box(o,-1,0,.15,.6,1.2,1.18,P.acc);box(o,1,0,.15,.6,1.2,1.18,P.acc);break;
 case'dam':for(let i=0;i<8;i++){const t=(i/7-.5)*1.6;box(o,3*Math.sin(t),-1.2*Math.cos(t)+1.2,.85,.6,2,0,P.con,ed)}break;
 case'prison':box(o,0,-2.2,4.6,.2,.9,0,c);box(o,0,2.2,4.6,.2,.9,0,c);box(o,-2.2,0,.2,4.6,.9,0,c);box(o,2.2,0,.2,4.6,.9,0,c);box(o,-.7,.6,1.6,2.2,1.5,0,c,ed,P.roof);box(o,1,-.8,1.4,1.4,1.2,0,c,ed,P.roof);
  for(const [x,y] of [[-2.2,-2.2],[2.2,-2.2],[2.2,2.2],[-2.2,2.2]])box(o,x,y,.5,.5,1.9,0,P.mil,ed);break;
 case'airport':box(o,0,0,8,.8,.03,0,P.dark);box(o,.6,2.2,6,.5,.03,0,P.dark);box(o,-1,-1.8,2.6,1,1,0,P.white,ed,P.roof);frust(o,2.3,-1.6,.25,.25,0,2,8,c);box(o,2.3,-1.6,.8,.8,.5,2,P.acc,ed);break;
 case'bazaar':for(const [x,y] of [[-1.6,0],[0,0],[1.6,0],[-.8,1.4],[.8,1.4]]){box(o,x,y,1.3,1.3,.7,0,c,ed);dome(o,x,y,.55,.7,P.acc,12)}break;
 case'launch':for(const [x,y] of [[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]])box(o,x,y,.14,.14,4.4,0,P.mil);for(let z=1;z<=4;z++)box(o,0,0,1.2,1.2,.08,z,P.mil);frust(o,1.5,0,.4,.4,0,3.2,12,P.white,false);frust(o,1.5,0,.4,0,3.2,.8,12,P.dang);box(o,0,-2,3,1.2,.6,0,c,ed);break;
 case'base':for(const x of [-1.6,1.6])vault(o,x,0,2.4,3.4,1.2,P.mil);box(o,0,-2.6,5,.6,.03,0,P.dark);break;
 default:break}};
function hullAt(o,x,y,L,P){const p=[[-L/2,-L*.1],[L*.3,-L*.1],[L/2,0],[L*.3,L*.1],[-L/2,L*.1]];const n=p.length;const g=P.ship;
 for(let i=0;i<n;i++){const a=p[i],b=p[(i+1)%n];o.q([x+a[0]*.95,y+a[1]*.85,0],[x+b[0]*.95,y+b[1]*.85,0],[x+b[0],y+b[1],.45],[x+a[0],y+a[1],.45],g)}
 for(let i=1;i<n-1;i++)o.t([x+p[0][0],y+p[0][1],.45],[x+p[i][0],y+p[i][1],.45],[x+p[i+1][0],y+p[i+1][1],.45],g);
 box(o,x-L*.1,y,L*.22,L*.12,.6,.45,g);box(o,x-L*.1,y,L*.08,L*.06,.9,1.05,g)}
function obox(o,c,len,w,h,pitch,col){const cp=Math.cos(pitch),sp=Math.sin(pitch);const pt=(dx,dy,dz)=>[c[0]+dx*cp-dz*sp,c[1]+dy,c[2]+dx*sp+dz*cp];
 const v=[];for(const dx of [-len/2,len/2])for(const dy of [-w/2,w/2])for(const dz of [-h/2,h/2])v.push(pt(dx,dy,dz));
 const F=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];for(const f of F)o.q(v[f[0]],v[f[1]],v[f[2]],v[f[3]],col)}

/* ---------- city blocks inside real urban footprints ---------- */
const inPoly=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c};
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(s/2)};
R3.cities =(urbans,zAt,E,P,budget=5200)=>{const tot=urbans.reduce((s,u)=>s+area(u.ring),0);if(!tot)return 0;const sp=Math.max(0.0028,Math.sqrt(tot/budget));let n=0;
 urbans.forEach((u,ui)=>{const r=u.ring,R=rnd(ui*7919+13);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,cx=0,cy=0;for(const p of r){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);cx+=p[0];cy+=p[1]}cx/=r.length;cy/=r.length;
  const mr=Math.max(1e-4,Math.hypot(x1-x0,y1-y0)/2),hmax=0.0016+0.0042*Math.max(0,Math.min(1.6,Math.log10(Math.max(u.pop||0,2e4)/2e4)));
  for(let x=x0+sp/2;x<x1;x+=sp)for(let y=y0+sp/2;y<y1;y+=sp){const jx=x+(R()-.5)*sp*.35,jy=y+(R()-.5)*sp*.35;if(!inPoly(jx,jy,r))continue;
   const dc=Math.min(1,Math.hypot(jx-cx,jy-cy)/mr),h=0.0005+Math.pow(R(),2.4)*hmax*(0.3+0.7*(1-dc)*(1-dc))+hmax*0.25*(1-dc)*(1-dc);const w=sp*(0.42+R()*0.3),d=sp*(0.42+R()*0.3);
   const z=Math.max(0,zAt(jx,jy));const sh=0.9+R()*0.16;const col=[P.city[0]*sh,P.city[1]*sh,P.city[2]*sh];
   const o=emitter(E,jx,jy,z,1,R()*0.6);box(o,0,0,w,d,h,-0.0006,col,null,h>hmax*.6?P.cityTop:col);n++}});return n};

/* ---------- animated activity ---------- */
const SPD={ship:.010,tanker:.008,warship:.009,fastboat:.03,drone:.032,jet:.07,convoy:.006,anchor:.004};
R3.movers=(acts,toX,toY,zAt)=>{const out=[];acts.forEach((a,ai)=>{if(!Array.isArray(a.path))return;
  if(a.kind==='orbit'){const p=a.path[0];out.push({kind:'drone',orbit:true,cx:toX(p[0]),cy:toY(p[1]),r:0.055,w:+a.speed||.2,alt:0.04,phase:ai,note:a.note,n:1,g:ai,first:true});return}
  if(a.kind==='mine'||a.kind==='blast'||a.kind==='radar'||a.kind==='missile'){const P=a.path.map(([lon,lat])=>[toX(lon),toY(lat)]);out.push({kind:a.kind,pts:P.map(p=>[p[0],p[1],Math.max(0,zAt(p[0],p[1]))]),rate:+a.speed||8,note:a.note,g:ai});return}
  let P=a.path.map(([lon,lat])=>[toX(lon),toY(lat)]);if(a.loop)P=P.concat([P[0]]);const cum=[0];for(let i=1;i<P.length;i++)cum.push(cum[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));
  const L=cum[cum.length-1];if(!L)return;const n=Math.max(1,+a.n||1);for(let k=0;k<n;k++)out.push({kind:a.kind,P,cum,L,off:L*k/n+ai*0.013,spd:SPD[a.kind]||.01,note:a.note,n,g:ai,first:k===0,alt:a.kind==='drone'?0.035:a.kind==='jet'?0.06:0})});return out};
R3.at=(m,t)=>{if(m.orbit){const a=t*m.w+m.phase;return{x:m.cx+m.r*Math.cos(a),y:m.cy+m.r*Math.sin(a),h:a+Math.PI/2}}
 let s=(m.off+t*m.spd)%m.L;if(s<0)s+=m.L;let i=1;while(i<m.cum.length-1&&m.cum[i]<s)i++;const a=m.P[i-1],b=m.P[i],f=(s-m.cum[i-1])/Math.max(1e-9,m.cum[i]-m.cum[i-1]);
 return{x:a[0]+(b[0]-a[0])*f,y:a[1]+(b[1]-a[1])*f,h:Math.atan2(b[1]-a[1],b[0]-a[0]),s}};
R3.trail=(m,t,k,ds)=>{const o=[];for(let i=0;i<k;i++){if(m.orbit){const a=(t-i*ds/(m.r*m.w))*m.w+m.phase;o.push([m.cx+m.r*Math.cos(a),m.cy+m.r*Math.sin(a)])}else{const q=R3.at({...m,off:m.off-i*ds},t);o.push([q.x,q.y])}}return o};
R3.dyn=(movers0,t,zAt,E,P)=>{const movers=movers0.filter(m=>m.kind!=='missile');for(const m of movers){if(m.kind==='blast'||m.kind==='radar')continue;
  if(m.kind==='mine'){m.pts.forEach((p,i)=>{const z=0.0004+0.0006*Math.sin(t*1.6+i*1.7);const o=emitter(E,p[0],p[1],z,0.0013,t*0.2+i);
    for(let j=0;j<3;j++)frust(o,0,0,[0.6,1,0.6][j],[1,0.6,0][j],[-0.8,-0.3,0.3][j],0.5,8,P.mine,true);
    for(const [dx,dy,dz] of [[1.2,0,0],[-1.2,0,0],[0,1.2,0],[0,-1.2,0],[0,0,1.1]])box(o,dx*.75,dy*.75,dz?0.18:0.5,0.18,dz?0.5:0.18,dz?0.6:-0.09,P.mine)});continue}
  const q=R3.at(m,t);const g=m.alt?Math.max(0,zAt(q.x,q.y))+m.alt+0.004*Math.sin(t*2+m.off*40):0;
  if(m.kind==='tanker'||m.kind==='ship'||m.kind==='warship'||m.kind==='fastboat'||m.kind==='anchor'){R3.shipDyn(E,m,q,P,t)}
  else if(false){
   const u=m.kind==='fastboat'?0.0026:0.0046,o=emitter(E,q.x,q.y,0.0003,u,q.h);const L=m.kind==='fastboat'?1.8:m.kind==='warship'?5:6,B=m.kind==='fastboat'?.55:m.kind==='warship'?.8:1.05;
   const ch=m.kind==='warship'?P.navy:m.kind==='fastboat'?P.white:m.kind==='ship'?P.cargo:P.tankerHull;
   hull(o,L,B,m.kind==='fastboat'?.35:.55,0,ch,m.kind==='tanker'||m.kind==='anchor'?P.tankerDeck:m.kind==='warship'?P.navy:P.deck);
   if(m.kind==='tanker'||m.kind==='anchor'){box(o,-L*.42,0,.7,B*.9,1.1,.55,P.white);box(o,-L*.42,0,.3,.3,.6,1.65,P.dang);box(o,0,0,L*.6,.12,.1,.55,P.deck)}
   else if(m.kind==='ship'){const cc=[[196,80,60],[60,110,170],[220,150,50],[90,140,90]];for(let i=0;i<5;i++)box(o,-L*.25+i*L*.13,0,L*.11,B*.8,.4+(i&1)*.25,.55,cc[i%4]);box(o,-L*.43,0,.6,B*.9,1.2,.55,P.white)}
   else if(m.kind==='warship'){box(o,-.3,0,1.4,.55,.7,.55,P.navy);box(o,-.4,0,.6,.4,.6,1.25,P.navy);box(o,-.4,0,.08,.08,1.2,1.85,P.navy);box(o,1.3,0,.4,.3,.3,.55,P.navy)}
   const wl=m.kind==='fastboat'?2.0:1.35,ww=m.kind==='fastboat'?0.9:1.1,cx=Math.cos(q.h),sx=Math.sin(q.h),bx=q.x-cx*u*L*.42,by=q.y-sx*u*L*.42,ex=q.x-cx*u*L*wl,ey=q.y-sx*u*L*wl;
   E.t([bx,by,0.0004],[ex+sx*u*ww*L*.25,ey-cx*u*ww*L*.25,0.0004],[ex-sx*u*ww*L*.25,ey+cx*u*ww*L*.25,0.0004],P.foam,0.2)}
  else if(m.kind==='drone'||m.kind==='jet'){const u=m.kind==='jet'?0.0042:0.0028,o=emitter(E,q.x,q.y,g,u,q.h);const c=m.kind==='jet'?P.jet:P.drone;
   o.t([1.4,0,.1],[-1,1.4,0],[-.7,0,.15],c);o.t([1.4,0,.1],[-.7,0,.15],[-1,-1.4,0],c);o.t([1.4,0,0],[-1,1.4,0],[-1,-1.4,0],c);o.t([-.6,0,.15],[-1.1,0,.15],[-1.05,0,.75],c);
   if(m.kind==='jet')box(o,.1,0,2.4,.3,.25,.05,c)}
  else if(m.kind==='convoy'){const o=emitter(E,q.x,q.y,Math.max(0,zAt(q.x,q.y)),0.0024,q.h);box(o,0,0,3.2,1,.8,0,P.mil);box(o,1.9,0,.7,1,1.1,0,P.mil);obox(o,[-.1,0,1.15],3.2,.6,.6,.08,P.white)}}};

/* ---------- 2D overlay effects: explosions, trails, lights, radar ---------- */
R3.events=(m,t)=>{const r=m.rate,ev=[];const k0=Math.floor((t-3.2)/r)-1,k1=Math.floor(t/r)+1;for(let k=k0;k<=k1;k++){if(k<0)continue;const R=rnd(k*977+m.g*131);const t0=k*r+R()*r*.6;const a=t-t0;if(a<0||a>3.2)continue;
  const p=m.pts[Math.floor(R()*m.pts.length)];ev.push({a,x:p[0]+(R()-.5)*0.02,y:p[1]+(R()-.5)*0.02,z:p[2],big:R()<.25,seed:k})}return ev};
R3.flashes=(movers,t)=>{const f=[];for(const m of movers){if(m.kind!=='blast')continue;for(const e of R3.events(m,t))if(e.a<0.7)f.push([e.x,e.y,e.big?0.07:0.045,(1-e.a/0.7)*(e.big?1.4:1)])}return f.slice(0,4)};
R3.overlay=(c,movers,t,pr,C,rgba,lb,W,H,marks,zAt)=>{const gz=(x,y)=>Math.max(0,zAt(x,y));const o=[0,0,0];const scale=(x,y,z)=>{const a=pr(x,y,z,[0,0,0]),b=pr(x+0.01,y,z,[0,0,0]);return Math.max(3,Math.min(26,Math.hypot(b[0]-a[0],b[1]-a[1])))};
 for(const m of movers){
  if(m.kind==='radar'){for(const p of m.pts){const ang=t*1.1;c.beginPath();pr(p[0],p[1],p[2]+0.002,o);c.moveTo(o[0],o[1]);
    for(let i=0;i<=16;i++){const a=ang-0.9+i/16*0.9;pr(p[0]+0.09*Math.cos(a),p[1]+0.09*Math.sin(a),p[2]+0.002,o);c.lineTo(o[0],o[1])}c.closePath();c.fillStyle=rgba([60,220,170],.16);c.fill();
    c.beginPath();pr(p[0],p[1],p[2]+0.002,o);c.moveTo(o[0],o[1]);pr(p[0]+0.09*Math.cos(ang),p[1]+0.09*Math.sin(ang),p[2]+0.002,o);c.lineTo(o[0],o[1]);c.strokeStyle=rgba([60,220,170],.8);c.lineWidth=1.5;c.stroke();
    for(const k of [0,1]){const rr=((t*0.35+k*.5)%1)*0.09;c.beginPath();for(let i=0;i<=40;i++){const a=i/40*Math.PI*2;pr(p[0]+rr*Math.cos(a),p[1]+rr*Math.sin(a),p[2]+0.002,o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])}c.strokeStyle=rgba([60,220,170],.35*(1-rr/0.09));c.lineWidth=1;c.stroke()}
    pr(p[0],p[1],p[2],o);if(marks)marks.push({s:{name:'Radar',kind:'radar',note:m.note},x:o[0],y:o[1],z:0,col:C.fg,poi:true})}continue}
  if(m.kind==='blast'){for(const e of R3.events(m,t)){const s=scale(e.x,e.y,e.z)*(e.big?1.5:1);pr(e.x,e.y,e.z+0.002,o);const X=o[0],Y=o[1];if(X<-50||X>W+50||Y<-50||Y>H+50)continue;
    c.save();c.globalCompositeOperation='lighter';
    if(e.a<0.35){const r=s*(0.9+e.a*7),g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(255,255,235,${1-e.a/0.35})`);g.addColorStop(.35,`rgba(255,200,90,${.8*(1-e.a/0.35)})`);g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.beginPath();c.arc(X,Y,r,0,7);c.fill()}
    if(e.a<1.4){const k=e.a/1.4,r=s*(0.45+1.5*Math.sqrt(k)),Yb=Y-s*0.8*k,g=c.createRadialGradient(X,Yb,0,X,Yb,r);g.addColorStop(0,`rgba(255,230,150,${.9*(1-k)})`);g.addColorStop(.5,`rgba(255,120,40,${.7*(1-k)})`);g.addColorStop(1,'rgba(180,40,10,0)');c.fillStyle=g;c.beginPath();c.arc(X,Yb,r,0,7);c.fill()}
    if(e.a<0.6){const R=rnd(e.seed);for(let i=0;i<10;i++){const a=R()*Math.PI*2,v=s*(2+R()*4)*e.a/0.6;c.beginPath();c.moveTo(X+Math.cos(a)*v*.5,Y-Math.abs(Math.sin(a))*v*.9);c.lineTo(X+Math.cos(a)*v,Y-Math.abs(Math.sin(a))*v*1.4);c.strokeStyle=`rgba(255,200,120,${1-e.a/0.6})`;c.lineWidth=1.2;c.stroke()}}
    c.restore();
    if(e.a<1.1){const rr=0.003+0.03*(e.a/1.1)*(e.big?1.3:1);c.beginPath();for(let i=0;i<=36;i++){const a=i/36*Math.PI*2;pr(e.x+rr*Math.cos(a),e.y+rr*Math.sin(a),e.z+0.001,o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])}c.strokeStyle=`rgba(255,235,200,${.7*(1-e.a/1.1)})`;c.lineWidth=1.5;c.stroke()}
    if(e.a>0.3){const R=rnd(e.seed+5);for(let i=0;i<6;i++){const k=(e.a-0.3)/2.9,dx=(R()-.5)*0.012,rise=0.006+k*(0.03+R()*0.02);pr(e.x+dx+k*0.01,e.y+(R()-.5)*0.01,e.z+rise,o);const r=s*(0.35+k*(1.1+R()*0.8));
      const sh=C.dark?70:110;c.beginPath();c.arc(o[0],o[1],r,0,7);c.fillStyle=`rgba(${sh},${sh-4},${sh-8},${0.42*(1-k)*(i%2?0.8:1)})`;c.fill()}}}
   if(marks&&m.pts[0]){pr(m.pts[0][0],m.pts[0][1],m.pts[0][2],o);marks.push({s:{name:'Strikes',kind:'blast',note:m.note},x:o[0],y:o[1],z:0,col:C.bad,poi:true})}continue}
  if(m.kind==='missile'){R3.missile(c,m,t,pr,C,rgba,marks,gz);continue}
  if(m.kind==='mine'){if(marks&&m.pts[0]){pr(m.pts[0][0],m.pts[0][1],0.002,o);marks.push({s:{name:'Naval mines',kind:'mine',note:m.note},x:o[0],y:o[1],z:0,col:C.bad,poi:true})}continue}
  const q=R3.at(m,t);
  if(['tanker','ship','warship','fastboat','anchor'].includes(m.kind))R3.navLights(c,m,q,m.kind==='fastboat'?0.0026:0.0042,pr,C.dark);
  if(m.alt){const tr=R3.trail(m,t,m.kind==='jet'?26:16,m.kind==='jet'?0.008:0.004);c.beginPath();tr.forEach((p,i)=>{pr(p[0],p[1],gz(p[0],p[1])+m.alt,o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])});
    c.strokeStyle=m.kind==='jet'?rgba(C.dark?[230,230,240]:[255,255,255],.55):rgba(C.dark?[200,210,220]:[70,70,80],.35);c.lineWidth=m.kind==='jet'?2:1.2;c.stroke();
    pr(q.x,q.y,gz(q.x,q.y)+m.alt,o);const bl=Math.floor(t*1.6+m.off*30)%2===0;c.beginPath();c.arc(o[0],o[1],bl?2.6:1.4,0,7);c.fillStyle=bl?'rgba(255,60,50,1)':'rgba(255,255,255,.9)';c.fill();
    const sh=pr(q.x,q.y,gz(q.x,q.y),[0,0,0]);c.beginPath();c.ellipse(sh[0],sh[1],3,1.6,0,0,7);c.fillStyle=rgba([0,0,0],C.dark?.35:.18);c.fill()}
  if(m.kind==='anchor'){const st=pr(q.x-Math.cos(q.h)*0.012,q.y-Math.sin(q.h)*0.012,0.001,[0,0,0]),sb=pr(q.x-Math.cos(q.h)*0.03,q.y-Math.sin(q.h)*0.03,-0.006,[0,0,0]);c.beginPath();c.moveTo(st[0],st[1]);c.lineTo(sb[0],sb[1]);c.strokeStyle=rgba([90,70,50],.9);c.lineWidth=1.4;c.stroke();
   for(let i=0;i<6;i++){const k=((t*0.5+i/6)%1);const p=pr(q.x-Math.cos(q.h)*(0.03+k*0.05),q.y-Math.sin(q.h)*(0.03+k*0.05),-0.004,[0,0,0]);c.beginPath();c.arc(p[0],p[1],2+k*7,0,7);c.fillStyle=`rgba(140,110,70,${0.4*(1-k)})`;c.fill()}}
  if(marks&&m.first){pr(q.x,q.y,(m.alt?gz(q.x,q.y)+m.alt:0.002),o);marks.push({s:{name:{tanker:'Tankers',ship:'Merchant ships',warship:'Warships',fastboat:'Fast boats',drone:'Drones',jet:'Aircraft',convoy:'Missile launchers',anchor:'Tanker dragging anchor'}[m.kind]||m.kind,kind:m.kind,note:m.note+(m.n>1?` (${m.n} shown)`:'')},x:o[0],y:o[1],z:0,col:C.fg,poi:true})}}};

/* ---------- water ---------- */
R3.WV=`#version 300 es
in vec3 aP;uniform mat4 uM;out float vZ;out vec3 vW;
void main(){gl_Position=uM*vec4(aP,1.0);vZ=gl_Position.w;vW=aP;}`;
R3.WF=`#version 300 es
precision highp float;in float vZ;in vec3 vW;
uniform sampler2D uDep;uniform vec4 uBox;uniform vec3 uEye;uniform float uTime;uniform vec3 uBg;uniform vec2 uFog;uniform float uA;uniform float uDark;uniform vec4 uFl[4];
out vec4 o;
float wv(vec2 p,float t){return sin(dot(p,vec2(1.0,0.3))*180.0+t*1.3)*0.5+sin(dot(p,vec2(-0.4,1.0))*260.0+t*1.7)*0.3+sin(dot(p,vec2(0.7,-0.8))*430.0+t*2.3)*0.18+sin(dot(p,vec2(0.2,0.9))*910.0+t*3.1)*0.08+sin(dot(p,vec2(-0.9,-0.3))*1500.0+t*4.0)*0.05;}
void main(){vec2 uv=vec2((vW.x-uBox.x)/(uBox.z-uBox.x),(uBox.w-vW.y)/(uBox.w-uBox.y));float d=texture(uDep,clamp(uv,0.0,1.0)).r;
float e=0.0012,t=uTime;float h0=wv(vW.xy,t),hx=wv(vW.xy+vec2(e,0.0),t),hy=wv(vW.xy+vec2(0.0,e),t);
vec3 n=normalize(vec3(-(hx-h0)/e*0.00034,-(hy-h0)/e*0.00034,1.0));vec3 v=normalize(uEye-vW);
float fr=0.03+0.97*pow(1.0-max(dot(n,v),0.0),5.0);vec3 L=normalize(vec3(-0.45,0.55,0.7));float sp=pow(max(dot(reflect(-L,n),v),0.0),220.0);
vec3 sh=mix(vec3(0.38,0.74,0.76),vec3(0.10,0.34,0.38),uDark),dp=mix(vec3(0.15,0.40,0.62),vec3(0.02,0.08,0.17),uDark),sky=mix(vec3(0.80,0.88,0.95),vec3(0.13,0.16,0.22),uDark);
vec3 c=mix(sh,dp,smoothstep(0.0,0.55,d));c=mix(c,sky,clamp(fr*0.7,0.0,0.7));c+=sp*vec3(1.0,0.96,0.88)*1.6;
float foam=(1.0-smoothstep(0.0,0.045,d))*(0.55+0.45*sin(dot(vW.xy,vec2(310.0,170.0))+t*2.2))*step(0.0005,d);c=mix(c,vec3(1.0),foam*0.75);
for(int i=0;i<4;i++){float r=length(vW.xy-uFl[i].xy);c+=vec3(1.0,0.55,0.2)*uFl[i].w*exp(-pow(r/max(uFl[i].z,1e-3),2.0))*0.9;}
float fg=clamp((vZ-uFog.x)/(uFog.y-uFog.x),0.0,1.0);c=mix(c,uBg,fg*0.8);
float a=uA*(0.5+0.42*smoothstep(0.0,0.35,d)+0.2*fr);o=vec4(c,clamp(a,0.0,0.97));}`;
R3.depthTex=(T)=>{const NX=T.nx,NY=T.ny,ref=Math.max(150,Math.min(2500,-Math.min(T.zmin,0))),a=new Uint8Array(NX*NY);for(let k=0;k<NX*NY;k++){const h=T.z[k];a[k]=h>=0?0:Math.round(255*Math.min(1,Math.sqrt(-h/ref)))}return{a,NX,NY}};

/* ---------- missiles, sky, shadows ---------- */
R3.boom=(c,X,Y,s,a,seed,C)=>{c.save();c.globalCompositeOperation='lighter';
 if(a<0.35){const r=s*(0.9+a*7),g=c.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,`rgba(255,255,235,${1-a/0.35})`);g.addColorStop(.35,`rgba(255,200,90,${.8*(1-a/0.35)})`);g.addColorStop(1,'rgba(255,120,30,0)');c.fillStyle=g;c.beginPath();c.arc(X,Y,r,0,7);c.fill()}
 if(a<1.2){const k=a/1.2,r=s*(0.4+1.3*Math.sqrt(k)),Yb=Y-s*0.7*k,g=c.createRadialGradient(X,Yb,0,X,Yb,r);g.addColorStop(0,`rgba(255,230,150,${.9*(1-k)})`);g.addColorStop(.5,`rgba(255,120,40,${.7*(1-k)})`);g.addColorStop(1,'rgba(180,40,10,0)');c.fillStyle=g;c.beginPath();c.arc(X,Yb,r,0,7);c.fill()}
 c.restore();if(a>0.25&&a<2.6){const R=rnd(seed+5),k=(a-0.25)/2.35;for(let i=0;i<4;i++){const sh=C.dark?70:110;c.beginPath();c.arc(X+(R()-.5)*s*1.2+k*s,Y-k*s*(2+R()*1.5),s*(0.3+k*(1+R()*.6)),0,7);c.fillStyle=`rgba(${sh},${sh-4},${sh-8},${0.38*(1-k)})`;c.fill()}}};
const FL=2.8;
R3.missileEvents=(m,t)=>{const r=m.rate,ev=[];const k0=Math.floor((t-FL-3)/r)-1,k1=Math.floor(t/r)+1;for(let k=k0;k<=k1;k++){if(k<0)continue;const R=rnd(k*613+m.g*97);const t0=k*r+R()*r*.5,a=t-t0;if(a<0||a>FL+3)continue;ev.push({a,seed:k,icpt:m.pts.length>2&&R()<0.55})}return ev};
R3.missile=(c,m,t,pr,C,rgba,marks,gz)=>{const A=m.pts[0],B=m.pts[1],I=m.pts[2],H=0.09;const o=[0,0,0];
 const pos=u=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u,A[2]+(B[2]-A[2])*u+H*4*u*(1-u)];
 const sc=(x,y,z)=>{const a=pr(x,y,z,[0,0,0]),b=pr(x+0.01,y,z,[0,0,0]);return Math.max(3,Math.min(22,Math.hypot(b[0]-a[0],b[1]-a[1])))};
 for(const e of R3.missileEvents(m,t)){const u=Math.min(1,e.a/FL),uEnd=e.icpt?0.74:1;
  if(u<uEnd){const head=pos(u);c.beginPath();for(let i=0;i<=24;i++){const v=Math.max(0,u-0.3*i/24);const p=pos(v);pr(p[0],p[1],p[2],o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])}
   c.strokeStyle=rgba(C.dark?[230,225,215]:[255,255,255],.75);c.lineWidth=2.2;c.stroke();c.strokeStyle='rgba(255,150,60,.85)';c.lineWidth=1;c.stroke();
   pr(head[0],head[1],head[2],o);c.save();c.globalCompositeOperation='lighter';const g=c.createRadialGradient(o[0],o[1],0,o[0],o[1],9);g.addColorStop(0,'rgba(255,250,220,1)');g.addColorStop(.4,'rgba(255,170,70,.8)');g.addColorStop(1,'rgba(255,100,20,0)');c.fillStyle=g;c.beginPath();c.arc(o[0],o[1],9,0,7);c.fill();c.restore()}
  if(e.icpt&&I){const uI0=0.42,meet=pos(0.74);if(u>uI0&&u<0.74){const v=(u-uI0)/(0.74-uI0);const ip=w=>[I[0]+(meet[0]-I[0])*w,I[1]+(meet[1]-I[1])*w,I[2]+(meet[2]-I[2])*w+0.02*Math.sin(w*Math.PI)];
    c.beginPath();for(let i=0;i<=16;i++){const w=Math.max(0,v-0.5*i/16);const p=ip(w);pr(p[0],p[1],p[2],o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])}c.strokeStyle=rgba([170,210,255],.85);c.lineWidth=1.4;c.stroke();
    const h=ip(v);pr(h[0],h[1],h[2],o);c.beginPath();c.arc(o[0],o[1],2.4,0,7);c.fillStyle='rgba(220,240,255,1)';c.fill()}
   const ab=e.a-FL*0.74;if(ab>0&&ab<2.2){pr(meet[0],meet[1],meet[2],o);R3.boom(c,o[0],o[1],sc(meet[0],meet[1],meet[2])*0.7,ab,e.seed,C)}}
  else{const ab=e.a-FL;if(ab>0&&ab<2.8){pr(B[0],B[1],B[2]+0.002,o);R3.boom(c,o[0],o[1],sc(B[0],B[1],B[2])*1.3,ab,e.seed,C)}}}
 if(marks){pr(A[0],A[1],A[2],o);marks.push({s:{name:'Missiles',kind:'missile',note:m.note},x:o[0],y:o[1],z:0,col:C.bad,poi:true})}};
R3.missileFlashes=(movers,t)=>{const f=[];for(const m of movers){if(m.kind!=='missile')continue;for(const e of R3.missileEvents(m,t)){if(e.icpt)continue;const ab=e.a-FL;if(ab>0&&ab<0.7)f.push([m.pts[1][0],m.pts[1][1],0.06,(1-ab/0.7)*1.3])}}return f};
R3.KV=`#version 300 es
in vec3 aP;out float vY;void main(){gl_Position=vec4(aP.xy,0.9999,1.0);vY=aP.y*0.5+0.5;}`;
R3.KF=`#version 300 es
precision mediump float;in float vY;uniform vec3 uTop;uniform vec3 uHz;out vec4 o;void main(){o=vec4(mix(uHz,uTop,smoothstep(0.35,1.0,vY)),1.0);}`;
R3.SV=`#version 300 es
in vec3 aP;uniform mat4 uL;void main(){gl_Position=uL*vec4(aP,1.0);}`;
R3.SF=`#version 300 es
precision mediump float;out vec4 o;void main(){o=vec4(1.0);}`;
R3.SHD=`uniform highp sampler2DShadow uSh;uniform mat4 uL;uniform float uShOn;
float shd(vec3 p){if(uShOn<0.5)return 1.0;vec4 l=uL*vec4(p,1.0);vec3 q=l.xyz/l.w*0.5+0.5;if(q.x<0.0||q.x>1.0||q.y<0.0||q.y>1.0)return 1.0;float s=0.0;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)s+=texture(uSh,vec3(q.xy+vec2(float(i),float(j))/2048.0,q.z-0.0018));return s/9.0;}`;
R3.ortho=(l,r,b,t,n,f)=>new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);
R3.wrap=(c,text,maxW)=>{const w=text.split(' '),out=[];let line='';for(const x of w){const tt=line?line+' '+x:x;if(c.measureText(tt).width>maxW&&line){out.push(line);line=x}else line=tt}if(line)out.push(line);return out};
/* ---------- detailed ships and ports ---------- */
R3.sub=(o,dx,dy,dz,ang,k)=>{const c=Math.cos(ang),s=Math.sin(ang);const T=p=>[dx+(p[0]*c-p[1]*s)*k,dy+(p[0]*s+p[1]*c)*k,dz+p[2]*k];
 return{q(a,b,cc,d,col,al){o.q(T(a),T(b),T(cc),T(d),col,al)},t(a,b,cc,col,al){o.t(T(a),T(b),T(cc),col,al)},e(a,b,col,al){o.e(T(a),T(b),col,al)}}};
const SHIP={tanker:{L:7,B:1.25,F:.5,T:.38,top:[44,52,62],bot:[150,46,38],deck:[128,62,50]},
 ship:{L:7.5,B:1.15,F:.58,T:.34,top:[34,74,124],bot:[150,46,38],deck:[110,112,108]},
 warship:{L:6,B:.78,F:.5,T:.3,top:[122,130,138],bot:[62,62,68],deck:[98,102,108]},
 fastboat:{L:2,B:.62,F:.3,T:.1,top:[236,236,230],bot:[70,70,74],deck:[176,176,170]}};
SHIP.anchor=SHIP.tanker;
R3.hullX=(o,s)=>{const {L,B,F,T}=s,N=16,xs=[];for(let i=0;i<=N;i++)xs.push(-L/2+L*i/N);
 const hb=x=>{const u=(x+L/2)/L;let f=1;if(u>.64){const k=(u-.64)/.36;f=Math.sqrt(Math.max(0,1-k*k*k))}if(u<.07)f=.86+.14*(u/.07);return B/2*Math.max(f,.015)};
 const sh=x=>F+F*.55*Math.pow(Math.max(0,x/(L/2)-.35)/.65,2);
 const lv=x=>[[-T,.5],[0,1],[.07,1],[sh(x),1.04]],col=[s.bot,[24,24,26],s.top];
 for(const sd of [1,-1])for(let i=0;i<N;i++){const x0=xs[i],x1=xs[i+1],a=lv(x0),b=lv(x1),h0=hb(x0),h1=hb(x1);
  for(let k=0;k<3;k++)o.q([x0,sd*h0*a[k][1],a[k][0]],[x1,sd*h1*b[k][1],b[k][0]],[x1,sd*h1*b[k+1][1],b[k+1][0]],[x0,sd*h0*a[k+1][1],a[k+1][0]],col[k])}
 for(let i=0;i<N;i++){const x0=xs[i],x1=xs[i+1],b0=hb(x0)*1.04,b1=hb(x1)*1.04;o.q([x0,-b0,sh(x0)],[x1,-b1,sh(x1)],[x1,b1,sh(x1)],[x0,b0,sh(x0)],s.deck)}
 const b0=hb(-L/2);o.q([-L/2,-b0*.5,-T],[-L/2,b0*.5,-T],[-L/2,b0*1.04,sh(-L/2)],[-L/2,-b0*1.04,sh(-L/2)],s.top);return sh};
const WIN=[28,34,44];
const house=(o,x,w,d,h,z,col,win=true)=>{box(o,x,0,w,d,h,z,col);if(win)box(o,x+w/2+.005,0,.02,d*.96,h*.22,z+h*.62,WIN)};
R3.shipModel =(o,kind,P,seed=1)=>{const s=SHIP[kind]||SHIP.ship,R=rnd(seed);const {L,B,F}=s;R3.hullX(o,s);const W=P.white;
 if(kind==='tanker'||kind==='anchor'){const x=-L*.4;house(o,x,.95,B*.9,.34,F,W);house(o,x+.06,.8,B*.84,.3,F+.34,W);house(o,x+.12,.62,B*1.18,.22,F+.64,W);
  frust(o,x-.3,0,.15,.13,F+.64,.55,10,[214,212,206]);frust(o,x-.3,0,.135,.135,F+1.08,.12,10,[196,64,48]);box(o,L*.44,0,.06,.06,.65,F+.35,[200,200,196]);
  for(const y of [-.16,0,.16])box(o,.1,y,L*.68,.05,.05,F,[206,196,160]);box(o,0,0,.28,B*.75,.14,F,[190,176,140]);box(o,.1,0,L*.7,.08,.03,F+.12,[150,150,140]);
  box(o,L*.42,0,.5,B*.8,.18,F+.3,s.top)}
 else if(kind==='ship'){const x=-L*.3;house(o,x,.5,B*.92,.9,F,W);house(o,x+.04,.5,B*1.2,.22,F+.9,W);frust(o,-L*.43,0,.15,.13,F,.85,10,[214,212,206]);frust(o,-L*.43,0,.135,.135,F+.7,.15,10,[44,48,56]);
  const cc=[[196,80,60],[60,110,170],[220,150,50],[90,140,90],[200,200,196],[150,60,110],[230,110,50]];const rows=5,bw=B*.9/rows;
  for(let bx=-L*.22;bx<L*.36;bx+=.44)for(let r=0;r<rows;r++){const t=2+Math.floor(R()*4);box(o,bx,-B*.45+bw*(r+.5),.4,bw*.94,t*.13,F,cc[Math.floor(R()*cc.length)])}
  for(let bx=-L*.42+.05;bx<-L*.34;bx+=.44)for(let r=0;r<rows;r++)box(o,bx+.1,-B*.45+bw*(r+.5),.36,bw*.94,.26,F,cc[Math.floor(R()*cc.length)]);box(o,L*.44,0,.4,B*.7,.2,F+.25,s.top)}
 else if(kind==='warship'){const g=s.top,dk=[92,98,106];box(o,-.3,0,1.7,B*.72,.42,F,g);box(o,-.15,0,1.1,B*.62,.36,F+.42,g);frust(o,.05,0,.26,.07,F+.78,.75,4,g);
  box(o,.33,0,.02,.3,.22,F+.52,[60,66,74]);box(o,-.15,.31,.3,.02,.22,F+.5,[60,66,74]);box(o,-.15,-.31,.3,.02,.22,F+.5,[60,66,74]);box(o,.05,0,.04,.04,.4,F+1.5,dk);
  box(o,-.95,0,.38,.3,.38,F+.42,dk);frust(o,L*.3,0,.15,.12,F,.12,12,g);obox(o,[L*.3+.28,0,F+.08],.5,.045,.045,.03,dk);
  for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(o,L*.18+i*.09,-.07+j*.14,.075,.12,.03,F,[50,54,60]);
  box(o,-L*.37,0,L*.24,B*.82,.02,F,[108,112,118]);box(o,-L*.37,0,.03,B*.6,.025,F+.005,[236,236,230]);box(o,-L*.37,0,L*.2,.03,.025,F+.005,[236,236,230])}
 else if(kind==='fastboat'){box(o,-.1,0,.5,.36,.22,s.F,[60,64,72]);box(o,.08,0,.03,.34,.08,s.F+.14,WIN);box(o,.55,0,.04,.04,.18,s.F,[40,40,44]);obox(o,[.6,0,s.F+.2],.35,.03,.03,0,[40,40,44])}};
R3.wake=(E,q,u,L,B,kind)=>{const cx=Math.cos(q.h),sx=Math.sin(q.h),pt=(a,b)=>[q.x+(cx*a-sx*b)*u,q.y+(sx*a+cx*b)*u,0.00045];const Lw=kind==='fastboat'?L*4:L*2.6,tn=0.36,st=-L/2;
 for(const sd of [1,-1]){const A=pt(st,sd*B*.45),Bp=pt(st,sd*B*.2),C=pt(st-Lw,sd*(B*.45+Lw*tn)),D=pt(st-Lw,sd*(B*.45+Lw*tn+L*.08));E.t(A,Bp,C,[255,255,255],[.55,.55,0]);E.t(A,C,D,[255,255,255],[.55,0,0]);
  const F1=pt(L*.42,sd*B*.42),F2=pt(L*.5,0),F3=pt(L*.05,sd*B*.85);E.t(F1,F2,F3,[255,255,255],[.6,.7,0])}
 const S1=pt(st,-B*.3),S2=pt(st,B*.3),T1=pt(st-Lw*.7,-B*.9),T2=pt(st-Lw*.7,B*.9);E.t(S1,S2,T2,[255,255,255],[.5,.5,0]);E.t(S1,T2,T1,[255,255,255],[.5,0,0])};
R3.shipDyn=(E,m,q,P,t)=>{const k=m.kind,u=k==='fastboat'?0.0026:0.0042,s=SHIP[k]||SHIP.ship;const o=emitter(E,q.x,q.y,0,u,q.h);R3.shipModel(o,k,P,(m.g||0)*31+Math.round((m.off||0)*1000));R3.wake(E,q,u,s.L,s.B,k)};
R3.navLights=(c,m,q,u,pr,dark)=>{if(!dark)return;const s=SHIP[m.kind]||SHIP.ship,cx=Math.cos(q.h),sx=Math.sin(q.h),o=[0,0,0];const P=(a,b,z)=>pr(q.x+(cx*a-sx*b)*u,q.y+(sx*a+cx*b)*u,z*u,o);
 const dot=(col,r)=>{c.beginPath();c.arc(o[0],o[1],r,0,7);c.fillStyle=col;c.fill()};c.save();c.globalCompositeOperation='lighter';
 P(s.L*.1,s.B*.55,s.F+.3);dot('rgba(255,70,60,.95)',1.8);P(s.L*.1,-s.B*.55,s.F+.3);dot('rgba(60,255,120,.95)',1.8);P(s.L*.3,0,s.F+1.4);dot('rgba(255,250,230,1)',1.6);P(-s.L*.48,0,s.F+.3);dot('rgba(255,250,230,.8)',1.4);c.restore()};
/* ports */
const STS=(o,x,y,col,boom=3.6)=>{for(const dx of [-.45,.45])for(const dy of [-.5,.5])box(o,x+dx,y+dy,.14,.14,2.3,.25,col);box(o,x-.45,y,.16,1.14,.18,2.4,col);box(o,x+.45,y,.16,1.14,.18,2.4,col);
 box(o,x,y-.5,1.04,.16,.18,2.4,col);box(o,x,y+.5,1.04,.16,.18,2.4,col);box(o,x,y+boom/2-.9,.32,boom+1.6,.2,2.75,col);box(o,x,y-.3,.5,.7,.35,2.95,[236,234,228]);
 box(o,x,y+.05,.12,.12,1.2,2.95,col);obox(o,[x,y+1.2,3.6],.1,.1,2.6,0,col);box(o,x,y+boom-.6,.3,.25,.18,2.6,[60,64,70])};
const yard=(o,x0,y0,nx,ny,R,cc)=>{for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){const h=.12*(1+Math.floor(R()*4));box(o,x0+i*.62,y0-j*.26,.58,.22,h,.25,cc[Math.floor(R()*cc.length)])}};
const shed=(o,x,y,w,d,h,col,roof)=>{box(o,x,y,w,d,h,.25,col);const A=[x-w/2,y-d/2,h+.25],B=[x+w/2,y-d/2,h+.25],C=[x+w/2,y+d/2,h+.25],D=[x-w/2,y+d/2,h+.25],E1=[x-w/2,y,h+.25+d*.25],F1=[x+w/2,y,h+.25+d*.25];
 o.q(A,B,F1,E1,roof);o.q(D,C,F1,E1,roof);o.t(A,E1,D,col);o.t(B,F1,C,col)};
R3.portModel=(o,P)=>{const R=rnd(7),cc=[[196,80,60],[60,110,170],[220,150,50],[90,140,90],[200,200,196],[150,60,110],[230,110,50]];
 box(o,0,0,10,4.4,.25,0,P.con,P.edge);box(o,0,2.15,10,.12,.06,.25,[240,200,60]);
 STS(o,-3.2,1.4,[200,62,46]);STS(o,0,1.4,[54,100,166]);STS(o,3.2,1.4,[200,62,46]);
 yard(o,-4.5,.2,6,5,R,cc);yard(o,.6,.2,6,5,R,cc);for(const x of [-2.9,2.2]){for(const dx of [-1.9,1.9])box(o,x+dx,-.3,.12,1.7,1.1,.25,[226,226,220]);box(o,x,-.3,4,.2,.15,1.35,[226,226,220])}
 shed(o,-3.2,-1.7,2.6,.9,.6,P.con,[150,90,70]);shed(o,0,-1.7,2.6,.9,.6,P.con,[110,120,130]);shed(o,3.2,-1.7,2.6,.9,.6,P.con,[150,90,70]);
 box(o,-6.2,4.2,.5,5,.3,-.1,[150,146,138]);R3.shipModel(R3.sub(o,.2,3.05,0,0,.92),'ship',P,3);R3.shipModel(R3.sub(o,4.3,4.4,0,2.6,.5),'fastboat',P,5)};
R3.navalModel=(o,P)=>{box(o,0,-1.3,10,1.8,.25,0,P.con,P.edge);for(const x of [-3.4,0,3.4])box(o,x,1.9,.6,4.6,.2,.05,P.con,P.edge);
 R3.shipModel(R3.sub(o,-1.7,2.1,0,Math.PI/2,.82),'warship',P,1);R3.shipModel(R3.sub(o,1.7,2.1,0,Math.PI/2,.82),'warship',P,2);R3.shipModel(R3.sub(o,4.6,2.3,0,Math.PI/2,.7),'warship',P,3);R3.shipModel(R3.sub(o,-4.4,2.6,0,Math.PI/2,.32),'fastboat',P,4);
 box(o,-4.4,-1.2,1.4,1.6,.05,.25,[50,54,60]);box(o,-4.4,-2.05,1.6,.1,.4,.25,P.con);box(o,-5.15,-1.2,.1,1.6,.4,.25,P.con);box(o,-3.65,-1.2,.1,1.6,.4,.25,P.con);
 shed(o,-1.4,-1.7,1.6,.7,.45,P.con,[100,110,120]);shed(o,1.0,-1.7,1.6,.7,.45,P.con,[100,110,120]);shed(o,3.3,-1.7,1.6,.7,.45,P.con,[100,110,120]);STS(R3.sub(o,-2.4,-.4,0,0,.5),0,0,[200,150,64],1.6)};
R3.terminalModel=(o,P)=>{for(const [x,y,r] of [[-3,-.8,.75],[-1.2,-.8,.75],[.6,-.8,.75],[-3,1,.75],[-1.2,1,.75],[.6,1,.75],[2.5,-.6,.55],[2.5,.9,.55]]){frust(o,x,y,r,r,.25,.75,18,P.white,true,[206,204,196]);frust(o,x,y,r*1.01,r*1.01,.95,.06,18,[180,178,170],false)}
 for(const [x,y,w,d] of [[-1.2,.1,6.2,.1],[-1.2,-1.75,6.2,.1],[-1.2,1.95,6.2,.1],[-4.25,.1,.1,3.8],[1.85,.1,.1,3.8]])box(o,x,y,w,d,.22,.25,P.con);
 box(o,0,0,9.4,4.6,.25,0,[150,146,136]);box(o,5.2,.3,3.2,.22,.12,.5,P.con);box(o,7,.3,.9,.9,.12,.5,P.con);for(const dy of [-.25,.25])obox(o,[7,.3+dy,1.05],.9,.06,.06,1.1,[230,150,60]);
 box(o,3.6,.3,4.6,.12,.12,.65,[206,196,160]);R3.shipModel(R3.sub(o,7.1,1.7,0,0,.62),'tanker',P,9)};
window.WR3D=R3;
}
