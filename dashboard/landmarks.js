/* Landmarks: well-known buildings modelled from published dimensions (metres), placed at their coordinates.
   Shapes are simplified; proportions are kept, and every landmark is enlarged by the same factor (LMX) so it reads at map scale. */
(function(){
const R3=window.WR3D,WC=window.WRCITY;if(!R3||!WC)return;
const {box,frust,dome}=WC.prim,LMV=20,LMH=7;// vertical and horizontal enlargement, matching the city's own exaggeration
const em2=(E,x,y,z,uh,uv,ang)=>{const c=Math.cos(ang),s=Math.sin(ang),P=p=>[x+(p[0]*c-p[1]*s)*uh,y+(p[0]*s+p[1]*c)*uh,z+p[2]*uv];return{q(a,b,cc,d,col,al=1){const A=P(a),B=P(b),C=P(cc),D=P(d);E.t(A,B,C,col,al);E.t(A,C,D,col,al)},t(a,b,cc,col,al=1){E.t(P(a),P(b),P(cc),col,al)},e(){}}};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
// frustum with a start angle (n=4, a0=PI/4 gives an axis-aligned square)
const fr=(o,x,y,r0,r1,z,h,n,col,a0=0,cap=true)=>{for(let i=0;i<n;i++){const a=a0+i/n*2*Math.PI,b=a0+(i+1)/n*2*Math.PI;
 o.q([x+r0*Math.cos(a),y+r0*Math.sin(a),z],[x+r0*Math.cos(b),y+r0*Math.sin(b),z],[x+r1*Math.cos(b),y+r1*Math.sin(b),z+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z+h],col);
 if(cap&&r1>0)o.t([x,y,z+h],[x+r1*Math.cos(a),y+r1*Math.sin(a),z+h],[x+r1*Math.cos(b),y+r1*Math.sin(b),z+h],col)}};
const sq=(o,x,y,w,z,h,col,w2)=>fr(o,x,y,w*Math.SQRT1_2,(w2??w)*Math.SQRT1_2,z,h,4,col,Math.PI/4);
const onion=(o,x,y,r,z,h,col)=>{const P=[[.75,0],[1.05,.22],[1,.42],[.7,.62],[.35,.8],[.08,.95],[0,1]];for(let i=0;i<P.length-1;i++)fr(o,x,y,r*P[i][0],r*P[i+1][0],z+h*P[i][1],h*(P[i+1][1]-P[i][1]),12,col,0,i===P.length-2)};
const minaret=(o,x,y,r,h,col,cap,balc=[.55,.8])=>{fr(o,x,y,r*1.15,r,0,h*.82,12,col);for(const b of balc)fr(o,x,y,r*1.55,r*1.55,h*b,h*.025,12,col);fr(o,x,y,r,0,h*.82,h*.18,12,cap,0,false)};
const ring=(o,x,y,r,z,h,col)=>fr(o,x,y,r,r,z,h,24,col);

// day colours; night versions are floodlit (darker, warm)
const C={white:[234,232,224],marble:[226,222,210],stone:[214,200,170],sand:[222,204,166],brick:[190,142,98],con:[196,196,192],
 steel:[196,206,216],glassB:[110,150,176],glassG:[96,150,140],glassS:[178,196,210],gold:[214,170,72],green:[92,150,120],tq:[60,164,184],blue:[52,96,170],
 red:[176,52,44],redB:[150,60,50],lawn:[96,140,88],dark:[70,74,80],lamp:[255,210,140]};
const NC=c=>mixc(c,[255,196,130],.22).map(v=>v*.62);

const LM=[
 {id:'burj',name:'Burj Khalifa',lat:25.1972,lon:55.2744,r:120,b(o,c){fr(o,0,0,60,60,0,6,6,c.dark);
  for(let w=0;w<3;w++){const a=w*2*Math.PI/3+Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);let z=0;
   for(let i=0;i<14;i++){const L=78*(1-i/14)**.85+14,hh=i<13?42:30;const o2={q:(...p)=>o.q(...p.slice(0,4).map(v=>[v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]]),p[4]),t:(...p)=>o.t(...p.slice(0,3).map(v=>[v[0]*ca-v[1]*sa,v[0]*sa+v[1]*ca,v[2]]),p[3])};
    box(o2,L/2+8,0,L,26,hh,z,c.glassS,null,c.steel);z+=hh}}
  fr(o,0,0,22,12,0,600,6,c.glassS);fr(o,0,0,12,5,600,90,6,c.steel);fr(o,0,0,5,.6,690,138,6,c.steel,0,false)}},
 {id:'burjarab',name:'Burj Al Arab',lat:25.1412,lon:55.1853,r:110,b(o,c){fr(o,0,0,80,80,0,4,20,c.stone);
  const N=16;for(let i=0;i<N;i++){const t0=i/N,t1=(i+1)/N,z0=8+t0*270,z1=8+t1*270,f=t=>-30+130*Math.sin(Math.PI*(.12+t*.78))*(1-t*.25),w=t=>40*(1-t*.82);
   const A=[-35,-w(t0),z0],B=[-35,w(t0),z0],F=[f(t0),0,z0],A1=[-35,-w(t1),z1],B1=[-35,w(t1),z1],F1=[f(t1),0,z1];
   o.q(A,F,F1,A1,c.white);o.q(F,B,B1,F1,c.white);o.q(B,A,A1,B1,c.glassS)}
  box(o,-38,0,8,8,321,0,c.steel);fr(o,-60,0,16,16,200,3,16,c.white)}},
 {id:'azadi',name:'Azadi Tower',lat:35.6997,lon:51.3380,r:90,b(o,c){box(o,0,0,110,90,1.5,0,c.stone);
  for(const s of [-1,1]){fr(o,s*21,0,15,9,1.5,22,4,c.marble,Math.PI/4);box(o,s*21,0,22,40,20,1.5,c.marble)}
  box(o,0,0,63,34,12,21.5,c.marble);sq(o,0,0,34,33.5,9,c.marble,20);box(o,0,0,40,10,2,30,c.tq);box(o,0,0,20,22,2.5,42.5,c.marble)}},
 {id:'milad',name:'Milad Tower',lat:35.7448,lon:51.3753,r:70,b(o,c){fr(o,0,0,42,30,0,22,12,c.con);fr(o,0,0,30,24,22,40,12,c.glassB);
  fr(o,0,0,9,7.5,62,190,8,c.con);fr(o,0,0,14,30,252,14,16,c.con);fr(o,0,0,30,30,266,34,16,c.glassB);fr(o,0,0,30,12,300,15,16,c.con);
  fr(o,0,0,6,4,315,20,8,c.con);fr(o,0,0,3,.5,335,100,8,c.steel,0,false)}},
 {id:'shahmosque',name:'Shah (Imam) Mosque, Isfahan',lat:32.6545,lon:51.6776,r:120,b(o,c){box(o,0,0,130,100,14,0,c.sand);box(o,0,0,70,60,1,14,c.lawn);
  box(o,-10,52,30,12,33,0,c.tq);for(const s of [-1,1])minaret(o,-10+s*12,54,2.6,42,c.tq,c.tq);
  box(o,-10,-40,50,30,22,0,c.sand);fr(o,-10,-40,14,14,22,14,16,c.tq);dome(o,-10,-40,15,36,c.tq,16);for(const s of [-1,1])minaret(o,-10+s*14,-24,2.4,48,c.tq,c.tq)}},
 {id:'siosepol',name:'Si-o-se-pol bridge',lat:32.6445,lon:51.6678,r:0,rot:12,b(o,c){for(let i=0;i<34;i++){const y=-147+i*8.9;box(o,0,y,14,4.2,7,0,c.brick)}
  box(o,0,0,14,298,6,7,c.brick);for(let i=0;i<33;i++)box(o,6.8,-142.5+i*8.9,.6,6,3,9.5,c.dark);box(o,0,0,6,298,.6,13,c.stone)}},
 {id:'t101',name:'Taipei 101',lat:25.0340,lon:121.5645,r:80,b(o,c){box(o,0,0,150,110,30,0,c.glassG);sq(o,0,0,58,0,95,c.glassG,48);
  for(let i=0;i<8;i++)sq(o,0,0,42,95+i*35,35,c.glassG,52);sq(o,0,0,36,375,30,c.glassG,30);sq(o,0,0,26,405,43,c.glassG,22);fr(o,0,0,3,.4,448,60,8,c.steel,0,false)}},
 {id:'cks',name:'Chiang Kai-shek Memorial Hall',lat:25.0346,lon:121.5218,r:120,b(o,c){box(o,0,0,240,240,.8,0,c.lawn);box(o,0,0,90,90,6,0,c.white);box(o,0,0,80,80,4,6,c.white);
  box(o,0,0,76,76,26,10,c.white);fr(o,0,0,52,30,36,10,8,c.blue,Math.PI/8);fr(o,0,0,30,28,46,6,8,c.white,Math.PI/8);fr(o,0,0,34,6,52,13,8,c.blue,Math.PI/8);fr(o,0,0,6,0,65,5,8,c.gold,0,false)}},
 {id:'lotte',name:'Lotte World Tower',lat:37.5126,lon:127.1025,r:90,b(o,c){box(o,0,0,160,110,40,0,c.glassS);fr(o,0,0,48,16,0,497,16,c.glassS,Math.PI/16);fr(o,0,0,16,4,497,58,16,c.steel,Math.PI/16,false)}},
 {id:'nseoul',name:'N Seoul Tower',lat:37.5512,lon:126.9882,r:40,b(o,c){fr(o,0,0,14,9,0,10,12,c.white);fr(o,0,0,6.5,5.5,10,120,12,c.white);fr(o,0,0,6,16,130,6,16,c.white);fr(o,0,0,16,16,136,20,16,c.glassB);
  fr(o,0,0,16,6,156,5,16,c.white);fr(o,0,0,3,.5,161,75,8,c.red,0,false)}},
 {id:'ryugyong',name:'Ryugyong Hotel',lat:39.0365,lon:125.7307,r:110,b(o,c){for(let w=0;w<3;w++){const a=w*2*Math.PI/3,ca=Math.cos(a),sa=Math.sin(a),T=(x,y,z)=>[x*ca-y*sa,x*sa+y*ca,z];
   const L=100;o.q(T(0,-18,0),T(L,-18,0),T(4,-12,300),T(0,-12,300),c.glassB);o.q(T(L,18,0),T(0,18,0),T(0,12,300),T(4,12,300),c.glassB);o.q(T(L,-18,0),T(L,18,0),T(4,12,300),T(4,-12,300),c.glassS)}
  fr(o,0,0,26,26,270,12,16,c.glassS);fr(o,0,0,22,22,282,10,16,c.glassB);fr(o,0,0,16,4,292,38,16,c.glassS)}},
 {id:'juche',name:'Juche Tower',lat:39.0175,lon:125.7697,r:60,b(o,c){box(o,0,0,70,70,4,0,c.stone);sq(o,0,0,30,4,146,c.stone,17);box(o,0,0,22,22,2,150,c.dark);fr(o,0,0,8,10,152,8,10,c.gold);onion(o,0,0,7,160,18,c.red)}},
 {id:'kremlin',name:'Moscow Kremlin (Spasskaya and Ivan the Great bell towers, walls)',lat:55.7520,lon:37.6175,r:0,walls:[[55.7493,37.6118],[55.7547,37.6153],[55.7525,37.6214],[55.7496,37.6238],[55.7493,37.6118]],b(o,c,P){
  const s=P(55.7525,37.6214);box(o,s[0],s[1],16,16,32,0,c.redB);box(o,s[0],s[1],13,13,14,32,c.redB);fr(o,s[0],s[1],7,6,46,8,8,c.white,Math.PI/8);fr(o,s[0],s[1],6,0,54,13,8,c.green,Math.PI/8,false);box(o,s[0],s[1],1.2,1.2,4,67,c.red);
  const v=P(55.7506,37.6175);fr(o,v[0],v[1],11,10,0,24,8,c.white,Math.PI/8);fr(o,v[0],v[1],9,8,24,20,8,c.white,Math.PI/8);fr(o,v[0],v[1],7.5,7,44,16,8,c.white,Math.PI/8);fr(o,v[0],v[1],6,6,60,9,8,c.white,Math.PI/8);onion(o,v[0],v[1],6,69,12,c.gold);
  for(const [la,lo] of [[55.7510,37.6170],[55.7513,37.6178],[55.7509,37.6184]]){const d=P(la,lo);box(o,d[0],d[1],30,24,18,0,c.white);onion(o,d[0],d[1],6,18,14,c.gold)}}},
 {id:'basil',name:"St Basil's Cathedral",lat:55.7525,lon:37.6231,r:45,b(o,c){box(o,0,0,60,55,8,0,c.redB);fr(o,0,0,8,7,8,25,8,c.redB,Math.PI/8);fr(o,0,0,7,0,33,15,8,c.green,Math.PI/8,false);onion(o,0,0,2.4,48,4,c.gold);
  const cols=[c.green,c.red,c.blue,c.gold,c.tq,c.red,c.green,c.blue];for(let i=0;i<8;i++){const a=i/8*2*Math.PI,x=Math.cos(a)*(i%2?14:16),y=Math.sin(a)*(i%2?14:16),r=i%2?3:4;
   fr(o,x,y,r,r*.9,8,i%2?14:20,8,c.redB);onion(o,x,y,r*1.2,8+(i%2?14:20),r*3,cols[i])}}},
 {id:'msu',name:'Moscow State University main building',lat:55.7033,lon:37.5302,r:170,b(o,c){box(o,0,0,450,70,40,0,c.stone,null,c.dark);for(const s of [-1,1]){box(o,s*190,0,60,60,70,0,c.stone);sq(o,s*190,0,20,70,10,c.stone,6)}
  box(o,0,0,110,90,110,0,c.stone);box(o,0,0,70,60,40,110,c.stone);box(o,0,0,44,40,30,150,c.stone);fr(o,0,0,18,14,180,22,8,c.stone,Math.PI/8);fr(o,0,0,8,.5,202,38,8,c.gold,Math.PI/8,false)}},
 {id:'ostankino',name:'Ostankino Tower',lat:55.8197,lon:37.6117,r:60,b(o,c){fr(o,0,0,32,10,0,63,10,c.con);fr(o,0,0,9,5,63,265,10,c.con);fr(o,0,0,5,14,328,6,16,c.con);fr(o,0,0,14,14,334,14,16,c.glassB);fr(o,0,0,14,4.5,348,4,16,c.con);
  fr(o,0,0,4.5,3.6,352,33,10,c.con);fr(o,0,0,3,.6,385,155,8,c.red,0,false)}},
 {id:'lakhta',name:'Lakhta Center',lat:59.9871,lon:30.1776,r:70,b(o,c){box(o,-80,0,100,60,30,0,c.glassS);for(let i=0;i<20;i++){const t0=i/20,t1=(i+1)/20;fr(o,0,0,34*(1-t0*.94),34*(1-t1*.94),t0*462,462/20,5,c.glassB,t0*1.6,i===19)}}},
 {id:'peterpaul',name:'Peter and Paul Cathedral',lat:59.9502,lon:30.3165,r:60,b(o,c){box(o,8,0,60,30,24,0,c.sand,null,c.green);box(o,-30,0,20,20,46,0,c.sand);box(o,-30,0,14,14,14,46,c.sand);fr(o,-30,0,6,5,60,8,8,c.gold,Math.PI/8);
  fr(o,-30,0,5,.4,68,54,8,c.gold,Math.PI/8,false);fr(o,22,0,6,6,24,8,8,c.sand);onion(o,22,0,6,32,10,c.green)}},
 {id:'olaf',name:"St Olaf's Church, Tallinn",lat:59.4417,lon:24.7489,r:45,b(o,c){box(o,-35,0,55,20,22,0,c.stone);fr(o,-35,0,12,.5,22,10,4,c.redB,Math.PI/4,false);box(o,0,0,22,22,60,0,c.stone);fr(o,0,0,10,0,60,64,8,c.green,Math.PI/8,false)}},
 {id:'helcath',name:'Helsinki Cathedral',lat:60.1704,lon:24.9522,r:60,b(o,c){box(o,0,-35,70,30,6,0,c.white);box(o,0,0,60,22,22,6,c.white);box(o,0,0,22,60,22,6,c.white);fr(o,0,0,10,10,28,14,16,c.white);dome(o,0,0,11,42,c.green,16);fr(o,0,0,1.5,0,53,9,8,c.gold,0,false);
  for(const [x,y] of [[-18,-18],[18,-18],[-18,18],[18,18]]){fr(o,x,y,4.5,4.5,28,7,12,c.white);dome(o,x,y,5,35,c.green,12)}}},
 {id:'faisal',name:'Faisal Mosque',lat:33.7295,lon:73.0372,r:90,b(o,c){box(o,0,0,170,170,2,0,c.white);fr(o,0,0,60,3,2,40,4,c.white,0);for(const [x,y] of [[-62,-62],[62,-62],[-62,62],[62,62]]){fr(o,x,y,2.8,2.4,0,78,8,c.white);fr(o,x,y,2.4,0,78,12,8,c.white,0,false)}}},
 {id:'alamin',name:'Mohammad Al-Amin Mosque, Beirut',lat:33.8957,lon:35.5065,r:60,b(o,c){box(o,0,0,60,60,22,0,c.sand);fr(o,0,0,20,20,22,8,16,c.sand);dome(o,0,0,21,30,c.blue,16);for(const [x,y] of [[-30,-30],[30,-30],[-30,30],[30,30]])minaret(o,x,y,2.6,72,c.sand,c.blue,[.5,.72])}},
 {id:'bab_shrine',name:'Shrine of the Báb, Haifa',lat:32.8144,lon:34.9874,r:60,rot:-20,b(o,c){for(let i=-7;i<=7;i++){if(!i)continue;box(o,0,i*34,70-Math.abs(i)*2,30,1.2,-i*7,c.lawn)}
  box(o,0,0,30,30,12,0,c.white);fr(o,0,0,11,10,12,14,8,c.white,Math.PI/8);dome(o,0,0,10,26,c.gold,16);fr(o,0,0,1,0,36,4,6,c.gold,0,false)}},
 {id:'alsaleh',name:'Al Saleh Mosque, Sanaa',lat:15.3264,lon:44.2069,r:110,b(o,c){box(o,0,0,140,110,15,0,c.sand);fr(o,0,0,22,22,15,8,16,c.sand);dome(o,0,0,24,23,c.white,16);for(const [x,y] of [[-30,-30],[30,-30],[-30,30],[30,30]])dome(o,x,y,8,15,c.white,12);
  for(const [x,y,h] of [[-70,-55,100],[70,-55,100],[-70,55,100],[70,55,100],[-20,-58,80],[20,-58,80]])minaret(o,x,y,3,h,c.sand,c.white,[.45,.65,.82])}},
];

WC.landmarks=new Map();
// Called from R3.cities with the scene's projection; emits the models and returns exclusion circles for the city grid.
WC.buildLandmarks=(E,zAt,P,proj,night)=>{if(!proj||!proj.toX)return[];const {toX,toY,T}=proj,out=[],labs=[];let kv=0;
 const col=Object.fromEntries(Object.entries(C).map(([k,v])=>[k,night&&k!=='lamp'?NC(v):v]));if(night){col.glassB=[60,90,120];col.glassG=[60,100,96];col.glassS=[110,130,150];col.gold=[255,200,110]}
 for(const L of LM){if(T&&(L.lon<T.west||L.lon>T.east||L.lat<T.south||L.lat>T.north))continue;
  const x=toX(L.lon),y=toY(L.lat),upk=Math.abs(toY(L.lat+1/110.57)-toY(L.lat)),k=LMH*upk/1000,kv=LMV*upk/1000;// scene units per metre
  const z=Math.max(0,zAt(x,y)),rot=(L.rot||0)*Math.PI/180,o=em2(E,x,y,z,k,kv,rot);
  const Pm=(la,lo)=>{const dx=(toX(lo)-x)/k,dy=(toY(la)-y)/k;return[dx*Math.cos(-rot)-dy*Math.sin(-rot),dx*Math.sin(-rot)+dy*Math.cos(-rot)]};
  if(L.walls){const ow=em2(E,x,y,z,k/LMH,kv,rot),Pw=(la,lo)=>Pm(la,lo).map(v=>v*LMH);for(let i=0;i<L.walls.length-1;i++){const a=Pw(...L.walls[i]),b=Pw(...L.walls[i+1]),dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),nx=-dy/len*6,ny=dx/len*6;
    ow.q([a[0]-nx,a[1]-ny,0],[b[0]-nx,b[1]-ny,0],[b[0]-nx,b[1]-ny,19],[a[0]-nx,a[1]-ny,19],col.redB);ow.q([b[0]+nx,b[1]+ny,0],[a[0]+nx,a[1]+ny,0],[a[0]+nx,a[1]+ny,19],[b[0]+nx,b[1]+ny,19],col.redB);
    ow.q([a[0]-nx,a[1]-ny,19],[b[0]-nx,b[1]-ny,19],[b[0]+nx,b[1]+ny,19],[a[0]+nx,a[1]+ny,19],col.redB);box(ow,a[0],a[1],40,40,32,0,col.redB);fr(ow,a[0],a[1],22,0,32,18,4,col.green,Math.PI/4,false)}
   out.push({x,y,r:600*k/LMH})}
  try{L.b(o,col,Pm)}catch(e){}
  if(L.r)out.push({x,y,r:L.r*k*1.15});labs.push({x,y,z,top:z+kv*({burj:828,t101:508,lotte:555,ostankino:540,lakhta:462,milad:435,burjarab:321,ryugyong:330}[L.id]||80),name:L.name})}
 WC.landmarks.set(zAt,labs);return out};

// names on landmarks once they are big enough on screen
const draw0=WC.draw;
WC.draw=(c,sc,cm,C2,rgba,t,W,H,lb)=>{draw0&&draw0(c,sc,cm,C2,rgba,t,W,H,lb);const L=WC.landmarks.get(sc.zXY);if(!L)return;const a=[0,0,0],b=[0,0,0];
 c.save();c.font=`600 11.5px ${C2.font||'sans-serif'}`;c.textAlign='center';c.lineJoin='round';
 for(const m of L){cm.pr(m.x,m.y,m.z,a);cm.pr(m.x,m.y,m.top,b);const hpx=Math.abs(a[1]-b[1]);if(hpx<38||b[0]<0||b[0]>W||b[1]<lb||b[1]>H-lb)continue;
  c.lineWidth=4;c.strokeStyle=rgba(C2.bg,.9);c.strokeText(m.name,b[0],b[1]-8);c.fillStyle=rgba(C2.fg,1);c.fillText(m.name,b[0],b[1]-8)}
 c.restore()};
})();
