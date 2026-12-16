/* City generator: replaces WR3D.cities with varied architecture, facade floor bands, rooftop detail, street grid,
   parks, mosques, warehouses, and lit windows at night. Street segments are kept for animated traffic (WRCITY). */
(function(){
const R3=window.WR3D;if(!R3)return;
const emitter=R3.emitter||((E,x,y,z,u,ang=0)=>{const c=Math.cos(ang),s=Math.sin(ang);const P=p=>[x+(p[0]*c-p[1]*s)*u,y+(p[0]*s+p[1]*c)*u,z+p[2]*u];
 return{q(a,b,cc,d,col,al=1){const A=P(a),B=P(b),C=P(cc),D=P(d);E.t(A,B,C,col,al);E.t(A,C,D,col,al)},t(a,b,cc,col,al=1){E.t(P(a),P(b),P(cc),col,al)},e(a,b,col,al=.45){if(E.e)E.e(P(a),P(b),col,al)}}});
const box=(o,x,y,w,d,h,z0,col,edge,top)=>{const X0=x-w/2,X1=x+w/2,Y0=y-d/2,Y1=y+d/2,Z0=z0,Z1=z0+h;
 o.q([X0,Y0,Z1],[X1,Y0,Z1],[X1,Y1,Z1],[X0,Y1,Z1],top||col);o.q([X0,Y0,Z0],[X1,Y0,Z0],[X1,Y0,Z1],[X0,Y0,Z1],col);o.q([X1,Y0,Z0],[X1,Y1,Z0],[X1,Y1,Z1],[X1,Y0,Z1],col);
 o.q([X1,Y1,Z0],[X0,Y1,Z0],[X0,Y1,Z1],[X1,Y1,Z1],col);o.q([X0,Y1,Z0],[X0,Y0,Z0],[X0,Y0,Z1],[X0,Y1,Z1],col);
 if(edge){const T=[[X0,Y0],[X1,Y0],[X1,Y1],[X0,Y1]];for(let i=0;i<4;i++){const a=T[i],b=T[(i+1)%4];o.e([a[0],a[1],Z1],[b[0],b[1],Z1],edge);o.e([a[0],a[1],Z0],[a[0],a[1],Z1],edge)}}};
const frust=(o,x,y,r0,r1,z0,h,n,col,cap=true,capCol)=>{for(let i=0;i<n;i++){const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI;
  o.q([x+r0*Math.cos(a),y+r0*Math.sin(a),z0],[x+r0*Math.cos(b),y+r0*Math.sin(b),z0],[x+r1*Math.cos(b),y+r1*Math.sin(b),z0+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z0+h],col);
  if(cap&&r1>0)o.t([x,y,z0+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z0+h],[x+r1*Math.cos(b),y+r1*Math.sin(b),z0+h],capCol||col)}};
const dome=(o,x,y,r,z0,col,n=14)=>{const L=5;for(let j=0;j<L;j++){const a0=j/L*Math.PI/2,a1=(j+1)/L*Math.PI/2;frust(o,x,y,r*Math.cos(a0),r*Math.cos(a1),z0+r*Math.sin(a0),r*(Math.sin(a1)-Math.sin(a0)),n,col,j===L-1)}};
const rnd=R3.rnd||(s=>{let a=s>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}});
R3.prim=R3.prim||{box,frust,dome};
{const em0=emitter;R3.emitter=(E,x,y,z,u,a)=>{const o=em0(E,x,y,z,u,a);o._x=x;o._y=y;o._E=E;o._z=z;o._u=u;o._a=a||0;return o};window.WRCITY_em0=em0}
const inPoly=(x,y,r)=>{let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if(((a[1]>y)!==(b[1]>y))&&(x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]))c=!c}return c};
const area=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=(r[j][0]+r[i][0])*(r[j][1]-r[i][1]);return Math.abs(s/2)};
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const lum=c=>.3*c[0]+.59*c[1]+.11*c[2];
window.WRCITY={streets:new Map(),beacons:new Map(),prim:{box,frust,dome}};

R3.cities=(urbans,zAt,E,P,budget=5200)=>{
 const tot=urbans.reduce((s,u)=>s+area(u.ring),0);if(!tot)return 0;
 const sp=Math.max(0.0028,Math.sqrt(tot/budget)),night=lum(P.city||[200,200,200])<135;let n=0;const streets=[],beacons=[];
 const ex=window.WRCITY.buildLandmarks?window.WRCITY.buildLandmarks(E,zAt,P,window.WRCITY.proj,night):[];window.WRCITY.lastEx=ex;
 const near=(x,y,pad)=>ex.some(e=>Math.hypot(x-e.x,y-e.y)<e.r+pad);
 // materials (day colours; night darkens walls and lights windows)
 const M={
  sand:[214,196,166],stone:[198,190,176],white:[232,230,224],concrete:[176,174,170],brick:[168,112,88],dark:[96,100,108],
  glass:night?[30,42,58]:[118,150,170],glassG:night?[28,46,48]:[112,156,150],glassD:night?[22,28,40]:[70,86,104],
  roof:night?[58,60,66]:[150,146,140],roofR:night?[70,46,40]:[150,80,62],asphalt:night?[26,27,30]:[74,76,80],walk:night?[44,44,48]:[150,148,142],park:night?[24,40,28]:[96,132,84],
  tree:night?[20,34,22]:[62,104,62],lit:[255,206,128],litC:[200,226,255],ac:night?[90,92,96]:[200,200,196],helipad:[60,62,66]};
 const wall=c=>night?mul(c,.32):c;
 const pr=(E,ax,ay,c,s,hw,hd,z0,z1,col,top,bands,ph)=>{// oriented rectangular prism with facade floor bands
  const corners=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([u,v])=>[ax+u*c-v*s,ay+u*s+v*c]);
  const T=(a,b,cc,cl)=>E.t(a,b,cc,cl,1);
  for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4];
   const nf=bands?bands.nf:0;
   if(!nf){T([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z1],col);T([a[0],a[1],z0],[b[0],b[1],z1],[a[0],a[1],z1],col);continue}
   // ground floor darker (contact shadow), then alternating window and spandrel bands
   const fh=(z1-z0)/nf,g=mul(col,.62);T([a[0],a[1],z0],[b[0],b[1],z0],[b[0],b[1],z0+fh],g);T([a[0],a[1],z0],[b[0],b[1],z0+fh],[a[0],a[1],z0+fh],g);
   for(let f=1;f<nf;f++){const zb=z0+f*fh,zw=zb+fh*bands.r,zt=zb+fh;
    const SEG=night?3:1;for(let g2=0;g2<SEG;g2++){const t0=g2/SEG,t1=(g2+1)/SEG,pa=[a[0]+(b[0]-a[0])*t0,a[1]+(b[1]-a[1])*t0],pb=[a[0]+(b[0]-a[0])*t1,a[1]+(b[1]-a[1])*t1];
     const lit=night&&((Math.sin((f+1)*12.9898+i*78.233+g2*39.4+ph)*43758.5453)%1+1)%1<bands.lit;const w=lit?(bands.cool?M.litC:M.lit):(night?bands.win:mix(bands.win,[206,222,236],.38*f/nf));
     T([pa[0],pa[1],zb],[pb[0],pb[1],zb],[pb[0],pb[1],zw],w);T([pa[0],pa[1],zb],[pb[0],pb[1],zw],[pa[0],pa[1],zw],w)}
    T([a[0],a[1],zw],[b[0],b[1],zw],[b[0],b[1],zt],col);T([a[0],a[1],zw],[b[0],b[1],zt],[a[0],a[1],zt],col)}}
  T([corners[0][0],corners[0][1],z1],[corners[1][0],corners[1][1],z1],[corners[2][0],corners[2][1],z1],top||col);
  T([corners[0][0],corners[0][1],z1],[corners[2][0],corners[2][1],z1],[corners[3][0],corners[3][1],z1],top||col);
  return corners};
 const flat=(E,ax,ay,c,s,hw,hd,z,col)=>{const k=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([u,v])=>[ax+u*c-v*s,ay+u*s+v*c,z]);E.t(k[0],k[1],k[2],col,1);E.t(k[0],k[2],k[3],col,1)};
 const FL=0.00028;// one storey, in scene units (heights are already exaggerated by the map)

 urbans.forEach((u,ui)=>{const r=u.ring,R=rnd(ui*7919+13);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,cx=0,cy=0;
  for(const p of r){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);cx+=p[0];cy+=p[1]}cx/=r.length;cy/=r.length;
  const mr=Math.max(1e-4,Math.hypot(x1-x0,y1-y0)/2),big=Math.max(0,Math.min(1.6,Math.log10(Math.max(u.pop||0,2e4)/2e4))),hmax=0.0016+0.0042*big;
  const ang=(R()-.5)*0.5,c=Math.cos(ang),s=Math.sin(ang);// each city gets its own grid orientation
  const pal=R()<.55?['sand','stone','white','concrete']:['concrete','stone','brick','white'];
  // walk the grid in the city's own rotated frame
  const ext=Math.hypot(x1-x0,y1-y0)/2+sp;
  for(let gu=-ext;gu<ext;gu+=sp)for(let gv=-ext;gv<ext;gv+=sp){
   const jx=cx+gu*c-gv*s,jy=cy+gu*s+gv*c;if(!inPoly(jx,jy,r))continue;const nearLm=near(jx,jy,sp*.45);
   const z=Math.max(0,zAt(jx,jy)),dc=Math.min(1,Math.hypot(jx-cx,jy-cy)/mr),core=(1-dc)*(1-dc);
   let h=0.0005+Math.pow(R(),2.4)*hmax*(0.3+0.7*core)+hmax*0.25*core;if(core>.5&&big>.5&&R()<.16*core)h=hmax*(.75+R()*.7);
   // street plate: asphalt over the whole cell, a raised block with sidewalk inside it
   flat(E,jx,jy,c,s,sp*.5,sp*.5,z+0.00003,M.asphalt);flat(E,jx,jy,c,s,sp*.4,sp*.4,z+0.00006,M.walk);
   if(dc<.92){const gid=Math.round(gu/sp),gid2=Math.round(gv/sp);
    if(gid%2===0)streets.push([jx-c*sp*.5+s*sp*.45,jy-s*sp*.5-c*sp*.45,jx+c*sp*.5+s*sp*.45,jy+s*sp*.5-c*sp*.45,z+0.0001,core]);
    if(gid2%2===0)streets.push([jx+c*sp*.45+s*sp*.5,jy+s*sp*.45-c*sp*.5,jx+c*sp*.45-s*sp*.5,jy+s*sp*.45+c*sp*.5,z+0.0001,core])}
   const roll=R(),b=sp*.4,zb=z+0.00006,ph=ui*31+gu*997+gv*131;if(nearLm){n++;continue}
   if(roll<.06&&dc>.15){// park with trees
    flat(E,jx,jy,c,s,b*.98,b*.98,zb+0.00002,M.park);
    for(let k=0;k<5;k++){const tx=jx+(R()-.5)*b*1.5,ty=jy+(R()-.5)*b*1.5,tr=b*(.12+R()*.08);frust(emitter(E,tx,ty,zb,1,0),0,0,tr,0,0,tr*2.2,6,M.tree,false)}
    n++;continue}
   if(roll<.085&&pal[0]==='sand'&&dc<.8){// mosque: prayer hall, dome and minaret
    const o=emitter(E,jx,jy,zb,b,ang);box(o,0,0,1.5,1.5,.45,0,wall(M.white),null,M.roof);frust(o,0,0,.5,.5,.45,.18,12,wall(M.white));dome(o,0,0,.5,.63,night?[60,90,110]:[96,150,170]);
    box(o,.7,.7,.16,.16,1.9,0,wall(M.white));frust(o,.7,.7,.12,0,1.9,.35,8,night?M.lit:M.white,false);n++;continue}
   if(h>hmax*.62){// tower: podium, shaft with setback, crown and mast
    const glass=R()<.5?M.glass:R()<.5?M.glassG:M.glassD,fr=wall(M[pal[(R()*2)|0]]),w=b*(.62+R()*.25);
    const zp=zb+h*.16;pr(E,jx,jy,c,s,b*.92,b*.92,zb,zp,fr,M.roof,{nf:3,r:.55,win:night?M.lit:M.glassD,lit:.8,cool:false},ph);
    const z2=zp+h*.6;pr(E,jx,jy,c,s,w,w*(.8+R()*.2),zp,z2,mul(fr,.92),null,{nf:Math.min(22,Math.max(5,Math.round((z2-zp)/FL))),r:.68,win:glass,lit:.55,cool:R()<.4},ph);
    const w2=w*(.62+R()*.15),z3=z2+h*.32;pr(E,jx,jy,c,s,w2,w2,z2,z3,mul(fr,.92),M.roof,{nf:Math.min(14,Math.max(3,Math.round((z3-z2)/FL))),r:.68,win:glass,lit:.5,cool:true},ph+3);
    const o=emitter(E,jx,jy,z3,1,ang);beacons.push([jx,jy,z3+h*.06]);
    if(R()<.4){box(o,0,0,w2*1.1,w2*1.1,h*.03,0,M.dark);frust(o,0,0,w2*.08,w2*.01,h*.03,h*.22,6,M.ac,false)}// spire
    else{box(o,0,0,w2*.8,w2*.8,h*.05,0,M.dark,null,M.helipad);box(o,w2*.3,w2*.3,w2*.18,w2*.18,h*.04,h*.05,M.ac)}// crown and plant room
    n++;continue}
   if(dc>.55&&roll<.5){// outskirts: low-rise compounds or terraces, 2–4 small houses
    const k=2+((R()*3)|0);for(let q=0;q<k;q++){const ox=(q%2-.5)*b*.95,oy=((q>>1)-.5)*b*.95,hx=b*(.32+R()*.1),hy=b*(.3+R()*.1),hh=FL*(1+((R()*2.4)|0)),ex=jx+ox*c-oy*s,ey=jy+ox*s+oy*c;
     const col=wall(M[pal[(R()*pal.length)|0]]);pr(E,ex,ey,c,s,hx,hy,zb,zb+hh,col,pal[0]==='sand'?M.roof:M.roofR,null,0);
     if(night&&R()<.5)flat(E,ex+hx*.6*c,ey+hx*.6*s,c,s,hx*.25,hy*.1,zb+hh*.55,M.lit)}
    n++;continue}
   if(roll>.93&&dc>.35){// warehouses / industry: long low sheds with ridged roofs
    const o=emitter(E,jx,jy,zb,b,ang+(R()<.5?0:Math.PI/2));const col=wall([150,154,158]);
    const rc=night?[70,74,80]:[124,130,138];for(const yy of [-.42,.42]){box(o,0,yy,1.8,.7,.32,0,col);for(let k=0;k<4;k++){const x0=-.9+k*.45,x1=x0+.45;o.q([x0,yy-.35,.32],[x1,yy-.35,.32],[x1,yy-.35,.44],[x0,yy-.35,.32],rc);o.q([x0,yy-.35,.32],[x1,yy-.35,.44],[x1,yy+.35,.44],[x0,yy+.35,.32],rc);o.t([x1,yy-.35,.32],[x1,yy+.35,.32],[x1,yy+.35,.44],rc);o.t([x1,yy-.35,.32],[x1,yy+.35,.44],[x1,yy-.35,.44],rc)}}
    n++;continue}
   // mid-rise block: slab or L-shape with floor bands and rooftop plant
   const fr=wall(M[pal[(R()*pal.length)|0]]),w=b*(.7+R()*.25),d=b*(.55+R()*.4),nf=Math.min(12,Math.max(2,Math.round(h/FL)));
   pr(E,jx,jy,c,s,w,d,zb,zb+h,fr,M.roof,{nf,r:.5,win:night?[34,40,50]:mix(fr,[60,70,84],.55),lit:.42,cool:false},ph);
   if(R()<.45){const ox=-w*.55,oy=d*.6,ex=jx+ox*c-oy*s,ey=jy+ox*s+oy*c;pr(E,ex,ey,c,s,w*.4,d*.38,zb,zb+h*.7,mul(fr,.95),M.roof,{nf:Math.max(2,nf-2),r:.5,win:night?[34,40,50]:mix(fr,[60,70,84],.55),lit:.42},ph+7)}
   if(h>0.0012){const o=emitter(E,jx,jy,zb+h,1,ang);box(o,w*.3,-d*.2,w*.35,d*.3,h*.05,0,M.ac);if(R()<.4)frust(o,-w*.4,d*.35,w*.09,w*.09,0,h*.07,8,M.ac)}
   n++}});
 window.WRCITY.streets.set(zAt,streets);window.WRCITY.beacons.set(zAt,beacons);return n};

const site0=R3.site||(()=>{});
R3.site=(kind,o,P)=>{if(['bazaar','prison','airport','nuclear','reactor','missile','radar','base','dam','tunnel','launch'].includes(kind)&&o._E)return site0(kind,window.WRCITY_em0(o._E,o._x,o._y,o._z,o._u*.5,o._a),P);// built-up symbols at city scale
 if(kind!=='city'&&kind!=='capital')return site0(kind,o,P);if(o._x!=null&&(window.WRCITY.lastEx||[]).some(e=>Math.hypot(o._x-e.x,o._y-e.y)<e.r+0.004))return;
 const dk=(P.city&&lum(P.city)<135),wl=dk?[60,64,72]:[226,224,218],gl=dk?[255,206,128]:[120,150,172];
 const K=.32,bx=(x,y,w,d,h,z,c,e,t)=>box(o,x*K,y*K,w*K,d*K,h*K,z*K,c,e,t);
 bx(0,0,2.6,2.6,.12,0,dk?[40,42,46]:[190,188,182]);// plaza
 if(kind==='capital'){bx(0,0,1.5,1,.55,.12,wl,null,dk?[70,72,78]:[200,198,192]);for(let k=-2;k<=2;k++)bx(k*.28,.52,.08,.06,.5,.12,dk?gl:[240,238,232]);frust(o,0,0,.32*K,.32*K,.67*K,.25*K,12,wl);dome(o,0,0,.32*K,.92*K,dk?[200,160,90]:[180,150,90]);frust(o,0,0,.03*K,0,1.24*K,.4*K,6,wl,false)}
 else{for(const [x,y,h,w] of [[.6,.4,2.6,.5],[-.5,-.3,1.8,.6],[-.6,.6,1.2,.5]]){bx(x,y,w,w,h,.12,wl,null,dk?[70,72,78]:[180,178,172]);for(let f=1;f<h/.22;f++)bx(x,y,w*1.01,w*1.01,.06,.12+f*.22,dk&&((f*7+x*13)%3<1.4)?gl:(dk?[40,44,54]:[110,130,150]))}}};

/* Traffic: head- and tail-lights at night, small cars by day, moving along the generated street grid. Called from the overlay. */
window.WRCITY.draw=(c,sc,cm,C,rgba,t,W,H,lb)=>{const st=window.WRCITY.streets.get(sc.zXY);if(!st||!st.length)return;
 const dark=C.dark!==false&&lum(C.bg||[0,0,0])<100,o=[0,0,0],q=[0,0,0];c.save();if(dark)c.globalCompositeOperation='lighter';
 const step=Math.max(1,Math.floor(st.length/700));
 if(dark){c.lineWidth=2.2;c.strokeStyle='rgba(255,150,60,.10)';c.beginPath();for(let i=0;i<st.length;i++){const s2=st[i];cm.pr(s2[0],s2[1],s2[4],o);cm.pr(s2[2],s2[3],s2[4],q);c.moveTo(o[0],o[1]);c.lineTo(q[0],q[1])}c.stroke()}
 const bc=dark?window.WRCITY.beacons.get(sc.zXY)||[]:[];if(Math.floor(t*1.1)%2===0)for(const b of bc){cm.pr(b[0],b[1],b[2],o);if(o[0]<0||o[0]>W||o[1]<lb||o[1]>H-lb)continue;c.fillStyle='rgba(255,40,30,.95)';c.beginPath();c.arc(o[0],o[1],1.8,0,7);c.fill()}
 for(let i=0;i<st.length;i+=step){const [ax,ay,bx,by,z,core]=st[i];const cars=1+Math.round(core*3);
  for(let k=0;k<cars;k++){for(const dir of [1,-1]){const f=((t*(0.05+((i*7+k*13)%5)*0.012)+k/cars+(dir>0?0:.5))%1+1)%1,p=dir>0?f:1-f;
   const x=ax+(bx-ax)*p,y=ay+(by-ay)*p,nx=-(by-ay),ny=(bx-ax),nl=Math.hypot(nx,ny)||1,off=dir*0.00022;
   cm.pr(x+nx/nl*off,y+ny/nl*off,z,o);if(o[0]<0||o[0]>W||o[1]<lb||o[1]>H-lb)continue;
   if(dark){c.fillStyle=dir>0?'rgba(255,236,190,.85)':'rgba(255,60,40,.8)';c.beginPath();c.arc(o[0],o[1],1.3,0,7);c.fill()}
   else{c.fillStyle=['rgba(40,40,46,.9)','rgba(230,230,230,.95)','rgba(170,40,36,.9)','rgba(60,90,140,.9)'][(i+k)%4];c.fillRect(o[0]-1,o[1]-1,2,2)}}}}
 c.restore()};
})();
