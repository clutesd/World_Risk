/* Live traffic watch: section tables, plus the live layer drawn on the map (window.WRLIVE). */
(function(){
const ok=id=>dash.data(id).status==='ok';
const RULE={ship_drop:'Shipping drop',ship_surge:'Shipping surge',ais_dark:'AIS gone dark',ship_spoof:'Ship GPS spoofing',sts:'Ship-to-ship transfer',cable_loiter:'Loitering over a cable',gov_ships:'Naval or coast guard surge',watch_ships:'Sanctioned ships present',air_drop:'Airspace emptying',air_avoid:'Airspace avoidance',mil_air:'Military air activity',squawk:'Emergency squawk',gnss:'GPS jamming',convergence:'Signals converging'};
const ago=iso=>{if(!iso)return'—';const m=Math.round((Date.now()-new Date(iso))/6e4);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' days ago'};
const utc=iso=>iso?d3.utcFormat('%-d %b, %H:%M UTC')(new Date(iso)):'—';
const hrs=s=>s<3600?Math.max(1,Math.round(s/60))+' min':s<86400?(s<36000?(s/3600).toFixed(1).replace(/\.0$/,''):Math.round(s/3600))+' h':Math.round(s/86400)+' days';
const sevCol=s=>s>=3?'var(--color-bad)':s>=2?'var(--color-warn)':'var(--color-fg-muted)';
const sevTxt=s=>s>=3?'Strong':s>=2?'Notable':'Watch';
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const POS_FEEDS=new Set(['ais','digitraffic','opensky']);

const stale = at => !Number.isFinite(Date.parse(at)) || Date.now()-Date.parse(at)>90*60000;
const lastSuccess = r => r.last_success || (r.status==='ok' ? r.at : null);
const current = r => r.status==='ok' && !stale(r.at);
dash.draw('trafficage',e=>{
 const boxes = dash.data('traffic_boxes');
 const feeds = boxes.status==='ok' ? boxes.data.filter(r=>r.kind==='feed' && POS_FEEDS.has(r.box)) : [];
 const at = feeds.map(lastSuccess).filter(t=>Number.isFinite(Date.parse(t))).sort().pop();
 const label = !at ? 'Traffic freshness unknown' : stale(at) ? 'Stale traffic' :
   feeds.some(current) ? 'Traffic updated' : 'Traffic offline';
 e.textContent = label + (at ? ' · Last successful position collection ' + utc(at) : '');
 e.style.color = feeds.some(current) && !stale(at) ? '' : 'var(--color-warn)';
});
clearInterval(window.WR.feedTimer);
window.WR.feedTimer = setInterval(()=>{
 for (const name of ['trafficage','livestat','feedrows']) dash.draw(name);
},60000);
dash.draw('livestat',e=>{const d=dash.data('traffic_boxes');if(d.status!=='ok'){e.textContent=d.status==='error'?'Live data failed to load.':'—';return}
 const f=d.data.filter(r=>r.kind==='feed'),fl=dash.data('traffic_flags');
 const okN=f.filter(current).length;
 const overdue=f.filter(r=>r.status==='ok' && !current(r)).length;
 if(!f.length||f.every(r=>r.status==='waiting')){e.textContent='Not connected yet: the hourly collection starts once the data sources are allowed.';return}
 const act=fl.status==='ok'?fl.data.filter(r=>r.status==='active').length:0;
 e.textContent=`${okN} of ${f.length} feeds current${overdue?' · '+overdue+' stale':''} · ${fl.status==='ok'?act+' active flag'+(act===1?'':'s')+' at collection':'flags unavailable'}`});

dash.draw('feedrows',e=>{const d=dash.data('traffic_boxes');e.replaceChildren();if(d.status!=='ok')return;
 for(const r of d.data.filter(r=>r.kind==='feed')){const s=el('span','wr-feed '+(current(r)?'ok':r.status==='waiting'?'wait':'bad'));
  const txt=r.status!=='ok'?r.extra:(r.box==='ais'?`${r.now} ships seen · ${r.extra}`:r.box==='opensky'?`${r.now} aircraft seen · ${r.extra}`:r.extra);
  s.append(el('i'),el('b',null,r.name+': '),document.createTextNode((r.status==='ok' && stale(r.at)?'Stale · ':'')+txt+' · Last success '+(Number.isFinite(Date.parse(lastSuccess(r)))?utc(lastSuccess(r)):'unknown')));e.append(s)}});

dash.draw('flagtable',tb=>{const d=dash.data('traffic_flags');tb.replaceChildren();
 if(d.status==='error'){const td=tb.insertRow().insertCell();td.colSpan=5;td.textContent='The flags failed to load.';return}if(d.status!=='ok')return;
 const H=new Map(ok('hotspots')?dash.data('hotspots').data.map(h=>[h.id,h.name]):[]);
 const show=window.WR.liveAll?d.data:d.data.filter(r=>r.status!=='cleared');
 if(!show.length){const td=tb.insertRow().insertCell();td.colSpan=5;td.className='wr-note';td.textContent=d.data.length?'No active flags. Cleared flags from the last 24 hours are hidden.':'No flags yet. Flags need live data and, for most rules, a day or more of baseline.';return}
 for(const r of show){const tr=tb.insertRow();tr.dataset.key=r.key;if(r.status!=='active')tr.style.opacity=.62;
  const a=tr.insertCell();a.className='nw';const b=el('b',null,r.label||RULE[r.rule]||r.rule);a.append(b);
  a.append(el('div','wr-note',r.status==='cleared'?'Cleared '+ago(r.cleared_at):r.status==='unchecked'?'Not re-checked: feed down':''));
  const w=tr.insertCell();w.className='j';w.append(el('div',null,r.title));if(r.detail)w.append(el('div','wr-note',r.detail));
  const h=tr.insertCell();h.className='nw';h.textContent=H.get(r.hotspot)||r.hotspot||'—';
  const s=tr.insertCell();s.className='nw';s.textContent=ago(r.first_seen);s.title=utc(r.first_seen);s.append(el('div','wr-note',r.runs+' check'+(r.runs===1?'':'s')));
  const g=tr.insertCell();g.className='nw';const p=el('b',null,sevTxt(r.severity));p.style.color=sevCol(r.severity);g.append(p,el('div','wr-note',r.confidence+' confidence'))}});

dash.draw('boxtable',tb=>{const d=dash.data('traffic_boxes');tb.replaceChildren();
 if(d.status==='error'){const td=tb.insertRow().insertCell();td.colSpan=5;td.textContent='The watch areas failed to load.';return}if(d.status!=='ok')return;
 const rows=d.data.filter(r=>r.kind!=='feed');
 if(!rows.length){const td=tb.insertRow().insertCell();td.colSpan=5;td.className='wr-note';td.textContent='Counts appear after the first successful hourly collection.';return}
 for(const r of rows){const tr=tb.insertRow();tr.dataset.key=r.kind+r.box;
  const a=tr.insertCell();a.className='nw';a.append(el('b',null,r.name),el('div','wr-note',r.kind==='ships'?'Ships under way (AIS)':'Civil flights (ADS-B)'));
  const n=tr.insertCell();n.className='n';n.textContent=r.now;
  const u=tr.insertCell();u.className='n';u.textContent=r.baseline==null?'—':Math.round(r.baseline);
  const c=tr.insertCell();c.className='nw';
  if(r.ratio!=null){const W=120,bar=el('div','wr-rbar');const x=Math.min(2,r.ratio)/2*W;const i=el('i');i.style.width=x+'px';i.style.background=r.ratio<=0.6?'var(--color-bad)':r.ratio>=1.7?'var(--color-warn)':'var(--cds-chart-muted)';const m=el('span');m.style.left=(W/2)+'px';bar.append(i,m);
   c.append(bar,el('div','wr-note',(r.ratio>=1?'+':'')+Math.round((r.ratio-1)*100)+'% vs usual'))}
  else c.append(el('span','wr-note',r.status==='baseline forming'?`Learning the usual level (${r.n_runs} run${r.n_runs===1?'':'s'})`:r.status))
  const x=tr.insertCell();x.className='wr-note';x.textContent=r.extra}});

const tg=document.querySelector('[data-act="liveall"]');
if(tg)tg.addEventListener('click',()=>{window.WR.liveAll=!window.WR.liveAll;tg.textContent=window.WR.liveAll?'Hide cleared flags':'Show cleared flags';tg.setAttribute('aria-pressed',window.WR.liveAll);dash.draw('flagtable')});


/* ---------- map layer ---------- */
const CAT={tanker:'Tanker',cargo:'Cargo ship',passenger:'Passenger ship',military:'Military',['law enforcement']:'Law enforcement',fishing:'Fishing vessel',other:'Ship',unknown:'Ship, type unknown',civil:'Civil aircraft'};
const DAY=86400,REPLAY_SECONDS=36;
function trkPts(r){if(!r.trk)return[];return String(r.trk).split(';').map(p=>p.split(',').map(Number)).filter(p=>p.length===3&&isFinite(p[0])&&isFinite(p[1])&&isFinite(p[2])).sort((a,b)=>a[2]-b[2])}
/* replay state, one per 3D scene */
const RPS=new WeakMap();
const rp=sc=>{let r=RPS.get(sc);if(!r){r={on:false,play:false,t:0,lo:0,hi:0,last:0,can:false};RPS.set(sc,r)}return r};
function prep(sc,data){if(sc._lv===data.live&&sc._lf===data.flags&&sc._lc===data.chokes)return;sc._lv=data.live;sc._lf=data.flags;sc._lc=data.chokes;const [w,s,e,n]=sc.geo;
 const inn=r=>r.lon>=w&&r.lon<=e&&r.lat>=s&&r.lat<=n,now=Date.now()/1000;
 sc.live=(data.live||[]).filter(inn).map(r=>({r,x:sc.toX(r.lon),y:sc.toY(r.lat),tp:trkPts(r).filter(p=>p[2]>=now-DAY-3600),dark:r.k==='dark'}));
 sc.byId=new Map(sc.live.map(L=>[String(L.r.id),L]));
 let lo=Infinity;for(const L of sc.live)if(L.tp.length>1&&L.r.k!=='air')lo=Math.min(lo,L.tp[0][2]);
 const R=rp(sc);R.lo=isFinite(lo)?Math.max(lo,now-DAY):0;R.hi=now;R.can=isFinite(lo)&&now-lo>=2*3600;if(!R.can)R.on=false;if(R.on)R.t=Math.min(Math.max(R.t,R.lo),R.hi);
 sc.lch=(data.chokes||[]).filter(r=>r.lat!=null&&inn(r)).map(r=>({r,x:sc.toX(+r.lon),y:sc.toY(+r.lat)}));
 sc.lflags=(data.flags||[]).filter(r=>r.status!=='cleared'&&r.lat!=null&&inn(r)).map(r=>({r,x:sc.toX(r.lon),y:sc.toY(r.lat)}))}
/* scene heading from a compass bearing */
const HD=deg=>Math.PI/2-(deg||0)*Math.PI/180;
const bearing=(a,b)=>{const k=Math.cos(a[0]*Math.PI/180);return(Math.atan2((b[1]-a[1])*k,b[0]-a[0])*180/Math.PI+360)%360};
/* where a ship was at time T on its recorded track, or null if it was not being heard then */
function posAt(sc,L,T){const tp=L.tp,r=L.r;if(!tp.length)return null;
 if(T<tp[0][2]-600)return null;
 const last=tp[tp.length-1];
 if(T>=last[2]){if(L.dark)return null;const age=T-last[2];if(age>3*3600)return null;
  const sp=+r.spd||0,hd=+r.cog||+r.hdg||0,dk=Math.min(age,2700)*sp*1.852/3600,lat=last[0]+dk*Math.cos(hd*Math.PI/180)/110.57,lon=last[1]+dk*Math.sin(hd*Math.PI/180)/(111.32*Math.cos(last[0]*Math.PI/180));
  return{x:sc.toX(lon),y:sc.toY(lat),h:HD(r.hdg||r.cog),age:0,stale:false,fade:1,sp}}
 let i=0;while(i<tp.length-2&&tp[i+1][2]<=T)i++;const a=tp[i],b=tp[i+1]||a,k=b[2]>a[2]?Math.max(0,Math.min(1,(T-a[2])/(b[2]-a[2]))):0;
 const lat=a[0]+(b[0]-a[0])*k,lon=a[1]+(b[1]-a[1])*k,moved=Math.hypot(b[0]-a[0],b[1]-a[1])>0.004;
 const km=Math.hypot((b[0]-a[0])*110.57,(b[1]-a[1])*111.32*Math.cos(a[0]*Math.PI/180)),sp=b[2]>a[2]?km/((b[2]-a[2])/3600)/1.852:0;
 return{x:sc.toX(lon),y:sc.toY(lat),h:moved?HD(bearing(a,b)):HD(r.hdg||r.cog),age:0,stale:b[2]-a[2]>3*3600,fade:1,sp}}
function drPos(sc,L,now){const R=rp(sc);if(R.on&&L.r.k!=='air')return posAt(sc,L,R.t);
 const r=L.r,air=r.k==='air';if(L.dark)return{x:L.x,y:L.y,h:HD(r.cog||r.hdg),age:now-(+r.t||now),stale:true,fade:1,sp:0};
 const age=Math.max(0,now-(+r.t||now)),cap=air?240:2700,a=Math.min(age,cap),sp=+r.spd||0;
 const hd=((air?+r.hdg:(+r.cog||+r.hdg))||0)*Math.PI/180,dk=sp*1.852*a/3600;const lat=+r.lat+dk*Math.cos(hd)/110.57,lon=+r.lon+dk*Math.sin(hd)/(111.32*Math.cos(+r.lat*Math.PI/180));
 const hh=(+r.hdg||+r.cog||0)*Math.PI/180;return{x:sc.toX(lon),y:sc.toY(lat),h:Math.PI/2-hh,age,stale:age>cap,fade:age<=cap?1:Math.max(.3,1-(age-cap)/(air?1800:7200)),sp}}
const DIM={tanker:[7,1.25],ship:[6.4,1.1],warship:[6,.9],fastboat:[3,.7],anchor:[6.4,1.1]};
/* foam wake: two thin Kelvin arms and a turbulent centre strip, fading aft, length set by speed */
function wake(E,q,u,L,B,sp,ph){const cx=Math.cos(q.h),sx=Math.sin(q.h),pt=(a,b)=>[q.x+(cx*a-sx*b)*u,q.y+(sx*a+cx*b)*u,0.0005];const W=[255,255,255];
 const Lw=L*Math.min(2.2,0.5+sp/8),st=-L*.48,n=6,tn=.34;
 for(let i=0;i<n;i++){const a0=i/n,a1=(i+1)/n,f0=1-a0,f1=1-a1,j0=.06*Math.sin(ph*2.1+i*1.7),j1=.06*Math.sin(ph*2.1+(i+1)*1.7);
  const c0=st-Lw*a0,c1=st-Lw*a1,w0=B*(.25+.22*a0)+j0*.3,w1=B*(.25+.22*a1)+j1*.3;const A=pt(c0,-w0),Bq=pt(c0,w0),Cq=pt(c1,w1),Dq=pt(c1,-w1);const g0=f0*f0*.5,g1=f1*f1*.5;E.t(A,Bq,Cq,W,[g0,g0,g1]);E.t(A,Cq,Dq,W,[g0,g1,g1]);
  if(i<4)
  for(const sd of [1,-1]){const k0=a0*.5,k1=a1*.5,c2=st-Lw*k0,c3=st-Lw*k1,r0=B*.45+Lw*k0*tn,r1=B*.45+Lw*k1*tn,th=B*.05+Lw*.004;const e0=(1-a0/.67)**2*.3,e1=Math.max(0,1-a1/.67)**2*.3,P0=pt(c2,sd*r0),P1=pt(c3,sd*r1),Q0=pt(c2,sd*(r0+th)),Q1=pt(c3,sd*(r1+th*1.6));E.t(P0,Q0,Q1,W,[e0,e0,e1]);E.t(P0,Q1,P1,W,[e0,e1,e1])}}
 const F1=pt(L*.42,B*.45),F2=pt(L*.52,0),F3=pt(L*.42,-B*.45),G1=pt(L*.1,B*.75),G2=pt(L*.1,-B*.75);E.t(F1,F2,G1,W,[.6,.7,0]);E.t(F3,G2,F2,W,[.6,0,.7])}
const KIND=r=>r.cat==='tanker'?'tanker':(r.cat==='military'||r.cat==='law enforcement')?'warship':(r.cat==='fishing'||(+r.len&&+r.len<45))?'fastboat':'ship';
/* a silent ship is drawn as a ghost, except during a replay before it went silent */
const silentAt=(L,R)=>L.dark&&!(R.on&&R.t<+L.r.t);
function filterMovers(sc,data){if(!data||!sc.live)return sc.movers;const hs=sc.live.some(l=>l.r.k==='ship'||l.dark),ha=sc.live.some(l=>l.r.k==='air');if(!hs&&!ha)return sc.movers;
 if(sc._fm&&sc._fmk===sc.live)return sc._fm;sc._fmk=sc.live;const SK=new Set(['tanker','ship','warship','fastboat','anchor']);sc._fm=sc.movers.filter(m=>!(hs&&SK.has(m.kind))&&!(ha&&m.kind==='jet'));return sc._fm}
function mesh(E,sc,P,data){if(!sc.geo||!data)return;prep(sc,data);if(!sc.live.length)return;const R3=window.WR3D,now=Date.now()/1000,R=rp(sc);
 const pri=r=>(r.watch?5:0)+(r.flag?4:0)+(r.cat==='military'?3:0)+(r.cat==='tanker'?2:0)+(+r.len>200?1:0);
 if(sc._mo!==sc.live){sc._mo=sc.live;sc._ord=sc.live.filter(l=>l.r.k==='ship'||l.dark).sort((a,b)=>pri(b.r)-pri(a.r));sc._na=sc.live.filter(l=>l.r.k==='air').length}
 let full=0;for(const L of sc._ord){const r=L.r;if(silentAt(L,R)){L.q=null;continue}const q=drPos(sc,L,now);L.q=q;if(!q)continue;const k=KIND(r),sp=R.on?(q.sp||0):(+r.spd||0);
  const D=DIM[k],u=vs()*(k==='fastboat'?0.0026:0.0042)*(r.len?Math.max(.75,Math.min(1.35,Math.sqrt(+r.len/180))):1);
  if(sp>0.8)wake(E,q,u,D[0],D[1],sp,now+(+String(r.id).slice(-3)||0));
  if(full<90){full++;const o=R3.emitter(E,q.x,q.y,0.00002*Math.sin(now*1.3+L.x*90),u,q.h);R3.shipModel(o,k,P,+String(r.id).slice(-4)||1)}
  else{const o=R3.emitter(E,q.x,q.y,0,u*.85,q.h);(R3.prim||window.WRCITY.prim).box(o,0,0,6,1.1,.7,0,k==='tanker'?[150,60,44]:k==='warship'?[96,102,110]:P.white);o.t([3,.55,.7],[4.2,0,.7],[3,-.55,.7],P.white)}}
 if(R.on)return;
 for(const L of sc.live){const r=L.r;if(r.k!=='air')continue;const q=drPos(sc,L,now);L.q=q;const g=Math.max(0,sc.zXY(q.x,q.y)),z=g+0.012+Math.min(13000,Math.max(0,r.alt||0))/13000*0.05;L.z=z;
  const na=sc._na||0,us=vs()*(na>300?0.0026:na>120?0.0031:0.0037),mil=r.cat==='military',o=R3.emitter(E,q.x,q.y,z,mil?us*1.15:us,q.h),c=mil?P.jet:P.white;
  (R3.prim||window.WRCITY.prim).box(o,0,0,3.4,.42,.42,-.21,c);o.t([1.9,0,0],[1.7,.21,.1],[1.7,-.21,.1],c);
  o.t([.5,.21,0],[-.5,2.1,-.05],[-.9,2.1,-.05],c);o.t([.5,.21,0],[-.9,2.1,-.05],[-.3,.21,0],c);o.t([.5,-.21,0],[-.9,-2.1,-.05],[-.5,-2.1,-.05],c);o.t([.5,-.21,0],[-.3,-.21,0],[-.9,-2.1,-.05],c);
  o.t([-1.2,0,.2],[-1.7,0,.2],[-1.75,0,1.05],c);o.t([-1.3,.1,.1],[-1.75,.85,.1],[-1.85,.85,.1],c);o.t([-1.3,-.1,.1],[-1.85,-.85,.1],[-1.75,-.85,.1],c)}}

/* ---------- replay control (inside the map's own stage) ---------- */
function control(stage,sc,t){let c=stage.querySelector(':scope > .wr-rp');const R=rp(sc);
 if(!c){c=el('div','wr-rp');const b=el('button','wr-rp-b');b.type='button';const s=document.createElement('input');s.type='range';s.className='wr-rp-s';s.min=0;s.max=1000;s.value=1000;s.setAttribute('aria-label','Replay time');
  const lab=el('span','wr-rp-t');const x=el('button','wr-rp-x','Live');x.type='button';x.setAttribute('aria-label','Back to live positions');
  for(const e of [b,s,x])for(const ev of ['pointerdown','mousedown','touchstart','wheel'])e.addEventListener(ev,z=>z.stopPropagation(),{passive:true});
  b.addEventListener('click',()=>{const R=rp(c._sc);if(!R.on){R.on=true;R.t=R.lo;R.play=true}else R.play=!R.play;if(R.play&&R.t>=R.hi-60)R.t=R.lo;R.last=performance.now()/1000});
  s.addEventListener('input',()=>{const R=rp(c._sc);R.on=true;R.play=false;R.t=R.lo+(R.hi-R.lo)*s.value/1000});
  x.addEventListener('click',()=>{const R=rp(c._sc);R.on=false;R.play=false});
  c.append(b,s,lab,x);c._b=b;c._s=s;c._l=lab;c._x=x;stage.append(c)}
 c._sc=sc;c.hidden=!R.can;if(!R.can)return R;
 if(R.on&&R.play){const dt=Math.min(.1,t-(R.last||t));R.t=Math.min(R.hi,R.t+dt*(R.hi-R.lo)/REPLAY_SECONDS);if(R.t>=R.hi)R.play=false}R.last=t;
 const lb=getComputedStyle(stage).getPropertyValue('--lb');c.style.bottom=`calc(${lb||'0px'} + 12px)`;
 c._b.textContent=R.on?(R.play?'❚❚':'▶'):'▶ Replay 24 h';c._b.setAttribute('aria-label',R.on?(R.play?'Pause replay':'Play replay'):'Replay the last 24 hours of ship tracks');
 c._s.hidden=!R.on;c._x.hidden=!R.on;c._l.hidden=!R.on;
 if(R.on){if(document.activeElement!==c._s)c._s.value=Math.round(1000*(R.t-R.lo)/Math.max(1,R.hi-R.lo));c._l.textContent=d3.utcFormat('%-d %b %H:%M UTC')(new Date(R.t*1000))}
 return R}

/* ---------- overlay (2D, every frame over the 3D scene) ---------- */
function ringPts(sc,lat,lon,rk,n){const o=[];for(let i=0;i<=n;i++){const a=i/n*Math.PI*2;o.push([sc.toX(lon+rk*Math.cos(a)/(111.32*Math.cos(lat*Math.PI/180))),sc.toY(lat+rk*Math.sin(a)/110.57)])}return o}
function label(c,C,rgba,txt,x,y,col,bold){c.font=`${bold?'600 ':''}10.5px ${C.font}`;c.textAlign='left';c.lineWidth=3;c.lineJoin='round';c.strokeStyle=rgba(C.bg,.9);c.strokeText(txt,x,y);c.fillStyle=rgba(col,1);c.fillText(txt,x,y)}
function badge(c,C,rgba,x,y,dot,parts,t){c.font=`600 11px ${C.font}`;const w0=c.measureText(parts[0]).width;c.font=`11px ${C.font}`;const w1=parts[1]?c.measureText('  ·  '+parts[1]).width:0;const w=w0+w1+(dot?26:16),h=24;
 c.beginPath();if(c.roundRect)c.roundRect(x,y-h,w,h,12);else c.rect(x,y-h,w,h);c.fillStyle=rgba(C.bg,.86);c.fill();c.strokeStyle=rgba(dot||C.muted,.45);c.lineWidth=1;c.stroke();
 let tx=x+10;if(dot){const pu=.5+.5*Math.sin(t*3);c.beginPath();c.arc(x+12,y-h/2,3.5,0,7);c.fillStyle=rgba(dot,1);c.fill();c.beginPath();c.arc(x+12,y-h/2,3.5+pu*4,0,7);c.strokeStyle=rgba(dot,.5*(1-pu));c.lineWidth=1.5;c.stroke();tx=x+22}
 c.textAlign='left';c.textBaseline='middle';c.font=`600 11px ${C.font}`;c.fillStyle=rgba(dot||C.muted,1);c.fillText(parts[0],tx,y-h/2+.5);if(parts[1]){c.font=`11px ${C.font}`;c.fillStyle=rgba(C.fg,.85);c.fillText('  ·  '+parts[1],tx+w0,y-h/2+.5)}c.textBaseline='alphabetic'}
function draw(c,sc,cm,data,C,rgba,t,W,H,marks,lb,st){if(st&&st.cam)CAM.d=st.cam.dist;if(!sc.geo||!data)return;prep(sc,data);
 const stage=c.canvas&&c.canvas.parentElement,R=stage?control(stage,sc,t):rp(sc);
 c.save();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.setLineDash([]);c.shadowBlur=0;
 const o=[0,0,0],q=[0,0,0],now=Date.now()/1000,T=R.on?R.t:now;
 const off=p=>p[0]<-10||p[0]>W+10||p[1]<lb-10||p[1]>H-lb+10;
 /* ship tracks: the last 24 hours, fading with age (6 hours behind the replay clock) */
 for(const L of sc.live){const r=L.r;if(r.k==='air'||L.tp.length<1)continue;const P=silentAt(L,R)?null:(L.q||drPos(sc,L,now));
  const win=R.on?6*3600:DAY,pts=L.tp.filter(p=>p[2]<=T&&p[2]>=T-win);if(!pts.length)continue;
  const col=r.watch?C.bad:L.dark?C.warn:(r.cat==='military'||r.cat==='law enforcement')?C.bad:r.cat==='tanker'?C.warn:C.fg,base=r.watch||L.dark?.75:.5;c.lineWidth=r.watch||L.dark?1.6:1.2;
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i];if(b[2]-a[2]>4*3600)continue;cm.pr(sc.toX(a[1]),sc.toY(a[0]),0.0015,o);cm.pr(sc.toX(b[1]),sc.toY(b[0]),0.0015,q);
   c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(q[0],q[1]);c.strokeStyle=rgba(col,Math.max(.06,base*(1-(T-b[2])/win)));c.stroke()}
  if(P){const b=pts[pts.length-1];cm.pr(sc.toX(b[1]),sc.toY(b[0]),0.0015,o);cm.pr(P.x,P.y,0.0015,q);c.setLineDash(P.stale?[3,3]:[]);c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(q[0],q[1]);c.strokeStyle=rgba(col,base*.9);c.stroke();c.setLineDash([])}}
 /* ship-to-ship pairs */
 for(const F of sc.lflags){const r=F.r;if(r.rule!=='sts'||!Array.isArray(r.ids)||r.ids.length<2)continue;const A=sc.byId.get(String(r.ids[0])),B=sc.byId.get(String(r.ids[1]));if(!A||!B)continue;
  const pa=A.q||drPos(sc,A,now),pb=B.q||drPos(sc,B,now);if(!pa||!pb)continue;cm.pr(pa.x,pa.y,0.003,o);cm.pr(pb.x,pb.y,0.003,q);const mx=(o[0]+q[0])/2,my=(o[1]+q[1])/2,col=r.severity>=3?C.bad:C.warn,pu=(t*.8)%1;
  c.beginPath();c.arc(mx,my,10+pu*18,0,7);c.strokeStyle=rgba(col,.7*(1-pu));c.lineWidth=1.5;c.stroke();c.setLineDash([3,2]);c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(q[0],q[1]);c.strokeStyle=rgba(col,.95);c.lineWidth=1.5;c.stroke();c.setLineDash([]);
  label(c,C,rgba,'Ship-to-ship transfer?',mx+12,my+16,col,true)}
 /* ships and aircraft */
 for(const L of sc.live){const r=L.r,air=r.k==='air';
  if(silentAt(L,R)){if(R.on&&T<+r.t)continue;
   const gone=Math.max(0,T-(+r.t||T)),rk=Math.max(1.5,Math.min(150,(+r.spd||8)*1.852*gone/3600)),col=r.watch?C.bad:C.warn;
   const ring=ringPts(sc,+r.lat,+r.lon,rk,40);c.beginPath();ring.forEach((p,i)=>{cm.pr(p[0],p[1],0.002,o);i?c.lineTo(o[0],o[1]):c.moveTo(o[0],o[1])});c.closePath();c.fillStyle=rgba(col,.06);c.fill();c.setLineDash([5,4]);c.strokeStyle=rgba(col,.6);c.lineWidth=1.3;c.stroke();c.setLineDash([]);
   cm.pr(L.x,L.y,0.003,o);if(off(o))continue;c.setLineDash([2,2]);c.beginPath();c.arc(o[0],o[1],6,0,7);c.strokeStyle=rgba(col,1);c.lineWidth=1.6;c.stroke();c.setLineDash([]);c.beginPath();c.arc(o[0],o[1],1.6,0,7);c.fillStyle=rgba(col,1);c.fill();
   label(c,C,rgba,`${r.name} · AIS off ${hrs(gone)}`,o[0]+9,o[1]-7,col,true);
   marks.push({s:{name:r.name,kind:`AIS gone silent · ${CAT[r.cat]||'Ship'}${r.fs?' · '+r.fs+' flag':''}`,note:`Last heard ${hrs(gone)} ago at ${r.spd} kn, mid-area while other ships nearby were still heard. The dashed ring is how far it could have gone since at that speed.${r.watch?' On a sanctions list: '+r.watch+'.':''}`},x:o[0],y:o[1],z:o[2],col,poi:true});continue}
  if(air&&R.on)continue;
  const P=L.q||drPos(sc,L,now);if(!P)continue;const g=Math.max(0,sc.zXY(P.x,P.y));
  const z=air?(L.z||g+0.012+Math.min(13000,Math.max(0,r.alt||0))/13000*0.05):0.002;
  cm.pr(P.x,P.y,z,o);if(off(o))continue;
  const mil=r.cat==='military'||r.cat==='law enforcement';const col=r.watch?C.bad:mil?C.bad:r.cat==='tanker'?C.warn:C.fg;
  if(air){const tp=L.tp;if(tp.length>1||P.age>5){c.beginPath();let first=true;for(const p of tp){cm.pr(sc.toX(p[1]),sc.toY(p[0]),z,q);first?c.moveTo(q[0],q[1]):c.lineTo(q[0],q[1]);first=false}
    if(!first){c.lineTo(o[0],o[1]);c.strokeStyle=rgba(mil?C.bad:[120,200,255],.55*P.fade);c.lineWidth=1.4;c.setLineDash(P.stale?[3,3]:[]);c.stroke();c.setLineDash([])}}}
  if(air&&(r.alt||0)>7600&&!P.stale){const hd=-P.h+Math.PI/2,bx=Math.sin(hd),by=Math.cos(hd),len=0.05;const a0=[0,0,0];cm.pr(P.x-bx*len,P.y-by*len,z,a0);
   const gr=c.createLinearGradient(o[0],o[1],a0[0],a0[1]);gr.addColorStop(0,rgba([255,255,255],.55*P.fade));gr.addColorStop(1,rgba([255,255,255],0));for(const sd of [-1,1]){const pp=[0,0,0],pq=[0,0,0];const nx=-by*.0012*sd,ny=bx*.0012*sd;cm.pr(P.x+nx,P.y+ny,z,pp);cm.pr(P.x+nx-bx*len,P.y+ny-by*len,z,pq);c.beginPath();c.moveTo(pp[0],pp[1]);c.lineTo(pq[0],pq[1]);c.strokeStyle=gr;c.lineWidth=1.6;c.stroke()}}
  if(air&&C.dark!==false&&((t*1.3+L.x*13)%1)<.08){c.save();c.globalCompositeOperation='lighter';c.beginPath();c.arc(o[0],o[1],3.2,0,7);c.fillStyle='rgba(255,255,255,.95)';c.fill();c.restore()}
  if(air){cm.pr(P.x,P.y,g,q);c.beginPath();c.moveTo(o[0],o[1]);c.lineTo(q[0],q[1]);c.strokeStyle=rgba(col,.13*P.fade);c.lineWidth=1;c.stroke();c.beginPath();c.arc(q[0],q[1],1.4,0,7);c.fillStyle=rgba(col,.35*P.fade);c.fill()}
  c.beginPath();c.arc(o[0],o[1],air?2.2:1.8,0,7);c.fillStyle=rgba(col,.9*P.fade);c.fill();
  if(r.watch){c.strokeStyle=rgba(C.bad,1);c.lineWidth=1.6;c.strokeRect(o[0]-6,o[1]-6,12,12)}
  if(r.flag){c.beginPath();c.arc(o[0],o[1],9,0,7);c.strokeStyle=rgba(C.bad,.9);c.lineWidth=1.5;c.stroke()}
  if((mil||r.flag||r.watch)&&r.name)label(c,C,rgba,r.name,o[0]+9,o[1]-7,col,true);
  const ag=P.age<90?'just now':P.age<3600?Math.round(P.age/60)+' min ago':Math.round(P.age/3600)+' h ago';
  const hist=!air&&L.tp.length>1?` · tracked ${hrs(Math.max(0,now-L.tp[0][2]))}`:'';
  marks.push({s:{name:r.name,kind:`${air?(r.desc||r.type||r.role||CAT[r.cat]||'Aircraft'):(CAT[r.cat]||'Ship')}${r.reg?' · '+r.reg:''}${!air&&r.fs?' · '+r.fs+' flag':''} · ${R.on?'replay of recorded track':`live ${air?'ADS-B':'AIS'}, fix ${ag}`}`,
   note:(R.on?'':'Select to follow. ')+(air?`${r.spd} kn at ${Math.round((r.alt||0)*3.281/100)*100} ft, heading ${Math.round(+r.hdg||0)}°${r.flag?' · '+r.flag:''}${P.stale?' · position is projected only 4 min ahead; shown where last heard':''}`:`${r.spd} kn, course ${Math.round(+r.cog||+r.hdg||0)}°${r.len?' · '+r.len+' m':''}${r.dest?' · bound for '+r.dest:''}${hist}${r.gap_h?` · back after ${r.gap_h} h with AIS off`:''}${r.watch?' · on a sanctions list: '+r.watch:''}${r.flag?' · '+r.flag:''}`)},x:o[0],y:o[1],z:o[2],col,poi:true,live:R.on?null:L})}
 /* following a ship or aircraft */
 if(st&&FOL.L){const L=FOL.L;if(!sc.live.includes(L)||R.on){FOL.L=null}else{const P=L.q||drPos(sc,L,now);if(P){st.cam.tx+=(P.x-st.cam.tx)*.08;st.cam.ty+=(P.y-st.cam.ty)*.08;if(st.cam.dist>FOL.d)st.cam.dist+=(FOL.d-st.cam.dist)*.05;
  const r=L.r,air=r.k==='air';cm.pr(P.x,P.y,air?(L.z||0.03):0.002,o);const pul=(t*1.4)%1;c.beginPath();c.arc(o[0],o[1],12+pul*14,0,7);c.strokeStyle=rgba(C.fg,.7*(1-pul));c.lineWidth=2;c.stroke();
  const ln=[r.name+(r.reg?' · '+r.reg:''),air?(r.desc||r.type||CAT[r.cat]||'Aircraft'):(CAT[r.cat]||'Ship')+(r.len?` · ${r.len} m`:'')+(r.fs?` · ${r.fs} flag`:''),air?`${r.spd} kn · ${Math.round((r.alt||0)*3.281/100)*100} ft · heading ${Math.round(+r.hdg||0)}°`:`${r.spd} kn · course ${Math.round(+r.cog||+r.hdg||0)}°${r.dest?' · to '+r.dest:''}`,
   ...(r.watch?[r.watch]:[]),`Last fix ${P.age<90?'just now':Math.round(P.age/60)+' min ago'}${P.stale?', shown where last heard':', moved on by speed and course'} · drag to stop following`];
  c.font=`12px ${C.font}`;const bw=Math.max(...ln.map(x=>c.measureText(x).width))+24,bh=ln.length*17+16,bx0=14,by0=H-lb-bh-34;
  c.fillStyle=rgba(C.bg,.9);c.strokeStyle=rgba(C.fg,.25);c.lineWidth=1;c.beginPath();c.roundRect?c.roundRect(bx0,by0,bw,bh,8):c.rect(bx0,by0,bw,bh);c.fill();c.stroke();
  ln.forEach((x,i)=>{c.font=i===0?`600 12.5px ${C.font}`:`12px ${C.font}`;c.fillStyle=rgba(i===0?C.fg:(r.watch&&x===r.watch?C.bad:C.muted),1);c.textAlign='left';c.fillText(x,bx0+12,by0+22+i*17)})}}}
 /* flags */
 for(const F of sc.lflags){const r=F.r;if(r.rule==='sts')continue;const g=Math.max(0,sc.zXY(F.x,F.y));cm.pr(F.x,F.y,g+0.004,o);if(o[0]<0||o[0]>W||o[1]<lb||o[1]>H-lb)continue;
  const col=r.severity>=3?C.bad:r.severity>=2?C.warn:C.muted;const ph=((t*0.6+F.x*7)%1+1)%1;
  for(const k of [0,.5]){const p=(ph+k)%1;c.beginPath();c.arc(o[0],o[1],8+p*26,0,7);c.strokeStyle=rgba(col,(1-p)*.8);c.lineWidth=2;c.stroke()}
  c.beginPath();c.moveTo(o[0],o[1]-7);c.lineTo(o[0]+6,o[1]);c.lineTo(o[0],o[1]+7);c.lineTo(o[0]-6,o[1]);c.closePath();c.fillStyle=rgba(col,1);c.fill();c.strokeStyle=rgba(C.bg,.95);c.lineWidth=1.5;c.stroke();
  if(r.severity>=2&&r.rule!=='ais_dark')label(c,C,rgba,r.label||RULE[r.rule],o[0]+10,o[1]+16,col,true);
  marks.push({s:{name:r.label||RULE[r.rule],kind:`Live flag · ${sevTxt(r.severity)}, ${String(r.confidence).toLowerCase()} confidence`,note:r.title+(r.status==='unchecked'?' (not re-checked: feed down)':'')},x:o[0],y:o[1],z:o[2],col,poi:true})}
 /* chokepoint rings (real PortWatch data) */
 for(const G of sc.lch){const r=G.r;cm.pr(G.x,G.y,Math.max(0,sc.zXY(G.x,G.y))+0.006,o);if(o[0]<30||o[0]>W-30||o[1]<lb+30||o[1]>H-lb-30)continue;
  const p=r.pct_pre==null?null:r.pct_pre/100,col=p==null?C.muted:p<.25?C.bad:p<.7?C.warn:(C.ok||C.fg),Rr=22;
  c.beginPath();c.arc(o[0],o[1],Rr-2,0,7);c.fillStyle=rgba(C.bg,.82);c.fill();
  c.beginPath();c.arc(o[0],o[1],Rr,0,7);c.strokeStyle=rgba(C.fg,.22);c.lineWidth=5;c.stroke();
  if(p!=null){c.beginPath();c.arc(o[0],o[1],Rr,-Math.PI/2,-Math.PI/2+Math.max(.04,Math.min(1,p))*Math.PI*2);c.strokeStyle=rgba(col,1);c.lineWidth=5;c.lineCap='round';c.stroke();c.lineCap='butt';
   if(p>1){c.beginPath();c.arc(o[0],o[1],Rr+6,-Math.PI/2,-Math.PI/2+Math.min(1,p-1)*Math.PI*2);c.strokeStyle=rgba(col,.7);c.lineWidth=2.5;c.stroke()}}
  c.textAlign='center';c.textBaseline='middle';c.font=`700 12.5px ${C.font}`;c.fillStyle=rgba(col,1);c.fillText(p==null?'—':Math.round(p*100)+'%',o[0],o[1]+.5);
  c.textBaseline='alphabetic';c.lineJoin='round';const l1=`${r.label}: ${r.now} transits a day`,l2=`vs ${r.precrisis} before the crisis · IMF PortWatch, ${d3.utcFormat('%-d %b')(new Date(r.date+'T00:00:00Z'))}`;
  c.font=`600 12px ${C.font}`;c.lineWidth=4;c.strokeStyle=rgba(C.bg,.92);c.strokeText(l1,o[0],o[1]+Rr+17);c.fillStyle=rgba(C.fg,1);c.fillText(l1,o[0],o[1]+Rr+17);
  c.font=`11px ${C.font}`;c.strokeText(l2,o[0],o[1]+Rr+31);c.fillStyle=rgba(C.muted,1);c.fillText(l2,o[0],o[1]+Rr+31);c.textAlign='left';
  marks.push({s:{name:r.label+' traffic',kind:'Real data · IMF PortWatch daily transits',note:`${r.now} transits on ${r.date}; ${r.usual30} a day over the last 30 days; ${r.precrisis} a day in the Feb 2025–Feb 2026 window.`},x:o[0],y:o[1],z:o[2],col,poi:true})}
 /* what the viewer is looking at: live, replay or illustration (counts cover the whole area, not just the screen) */
 let nShip=0,nAir=0,nDark=0,nList=0;
 for(const L of sc.live){const r=L.r;if(r.k==='air'){if(!R.on)nAir++;continue}
  if(silentAt(L,R)){if(R.on&&T<+r.t)continue;nDark++;if(r.watch)nList++;continue}
  if(R.on&&!posAt(sc,L,T))continue;nShip++;if(r.watch)nList++}
 const by=lb+86,bx=12;
 if(R.on)badge(c,C,rgba,bx,by,[52,104,200],['REPLAY',`${d3.utcFormat('%-d %b, %H:%M UTC')(new Date(R.t*1000))} · ${nShip} ship${nShip===1?'':'s'}${nDark?` · ${nDark} silent`:''}`],t);
 else if(nShip||nAir||nDark){const at=data.liveAt?d3.utcFormat('%H:%M UTC')(new Date(data.liveAt)):'';badge(c,C,rgba,bx,by,stale(data.liveAt)?[210,130,40]:C.ok||[90,170,110],[stale(data.liveAt)?'STALE':'LIVE',[nShip&&`${nShip} ship${nShip===1?'':'s'}`,nAir&&`${nAir} aircraft`,nDark&&`${nDark} AIS-silent`,nList&&`${nList} on sanctions lists`,at&&'collected '+at].filter(Boolean).join(' · ')],t)}
 else badge(c,C,rgba,bx,by,null,['ILLUSTRATED',sc.movers&&sc.movers.length?'moving ships and aircraft show reported patterns, not live positions':'no live positions in this area'],t);
 c.restore()}
const FOL={L:null,d:.3},CAM={d:1.4};const vs=()=>Math.max(.22,Math.min(1,CAM.d/1.4));
function followIt(L,st){if(!L)return;FOL.L=L;FOL.d=L.r.k==='air'?.36:.3;if(st.cam.pitch>62)st.cam.pitch=56}
function legend(leg,sc,data){if(!sc.geo||!data)return;prep(sc,data);const ns=sc.live.filter(l=>l.r.k==='ship').length,na=sc.live.filter(l=>l.r.k==='air').length,nd=sc.live.filter(l=>l.dark).length,nl=sc.live.filter(l=>l.r.watch).length;
 for(const G of sc.lch){const r=G.r,g=document.createElement('div');g.className='wr-leg3-t';g.textContent=`Real shipping data: ${r.label} had ${r.now} transits on ${d3.utcFormat('%-d %b')(new Date(r.date+'T00:00:00Z'))}, ${r.pct_pre}% of the ${r.precrisis} a day before the crisis (IMF PortWatch, ring at the chokepoint).`;leg.append(g)}
 const d=document.createElement('div');d.className='wr-leg3-t';
 if(!ns&&!na&&!nd){d.textContent='Live ship and aircraft positions: none in this area right now (the Live traffic watch section says which feeds are working). Anything moving here is an illustration.';leg.append(d);return}
 const parts=[`Live: ${ns} ship${ns===1?'':'s'} (AIS)${na?` and ${na} aircraft (ADS-B)`:''} at their reported positions and headings, moved forward from their last fix by speed and course (ships up to 45 min, aircraft up to 4 min, then shown where last heard). Faint lines are the last 24 hours of each ship's track${na?'; high-flying aircraft trail contrails':''}. Select a ship or aircraft to follow it.`];
 if(nd)parts.push(`Dashed rings: ${nd} ship${nd===1?'':'s'} that stopped transmitting mid-area while others nearby were still heard; each ring grows with how far it could have gone since.`);
 if(nl)parts.push(`Red squares: ${nl} ship${nl===1?'':'s'} matched by IMO or MMSI to the OpenSanctions maritime list, a lead rather than proof.`);
 if(rp(sc).can)parts.push('Replay 24 h plays the recorded tracks back; positions between hourly fixes are straight-line estimates.');
 parts.push(`${sc.lflags.length} flag${sc.lflags.length===1?'':'s'}${data.liveAt?' · collected '+utc(data.liveAt):''}. Illustrative ships and jets are hidden while live ones show. Heights and sizes are exaggerated.`);
 d.textContent=parts.join(' ');leg.append(d)}
function panel(pn,id,data){const fl=(data&&data.flags||[]).filter(r=>r.hotspot===id&&r.status!=='cleared');
 const vs=(data&&data.live||[]).filter(r=>r.hot===id&&(r.k==='dark'||r.watch)).sort((a,b)=>(b.watch?1:0)-(a.watch?1:0)||(b.k==='dark'?1:0)-(a.k==='dark'?1:0));
 const at=pn.children[1]||null;
 if(fl.length){const s=document.createElement('section');s.append(el('h4',null,'Live traffic flags'));
  for(const r of fl.slice(0,5)){const d=el('div','wr-pi');const h=el('div','wr-pi-h');const b=el('b',null,(r.label||RULE[r.rule])+' ');b.style.color=sevCol(r.severity);h.append(b,el('span',null,ago(r.first_seen)));d.append(h,el('p',null,r.title));s.append(d)}
  pn.insertBefore(s,at)}
 if(vs.length){const s=document.createElement('section');s.append(el('h4',null,'Ships of interest'));
  for(const r of vs.slice(0,6)){const d=el('div','wr-pi');const h=el('div','wr-pi-h');const b=el('b',null,r.name+' ');if(r.watch)b.style.color='var(--color-bad)';h.append(b,el('span',null,[CAT[r.cat]||'Ship',r.fs&&r.fs+' flag'].filter(Boolean).join(' · ')));
   d.append(h,el('p',null,[r.k==='dark'?`AIS silent since ${ago(r.since)}`:`Heard ${ago(new Date(r.t*1000).toISOString())} at ${r.spd} kn`,r.watch].filter(Boolean).join(' · ')));s.append(d)}
  pn.insertBefore(s,at)}}
function world(g,proj,data){const fl=(data.flags||[]).filter(r=>r.status==='active'&&r.severity>=2&&r.lat!=null);
 const gg=g.append('g').attr('class','wr-wflags').style('pointer-events','none');
 for(const r of (data.chokes||[]).filter(r=>r.lat!=null)){const p=proj([+r.lon,+r.lat]);if(!p)continue;const f=r.pct_pre==null?0:Math.min(1,r.pct_pre/100);
  const col=r.pct_pre==null?'var(--color-fg-muted)':r.pct_pre<25?'var(--color-bad)':r.pct_pre<70?'var(--color-warn)':'var(--color-ok)';
  const cg=gg.append('g').attr('transform',`translate(${p[0]},${p[1]})`);cg.append('circle').attr('r',9).style('fill','var(--color-bg)').style('stroke','var(--cds-chart-grid)').style('stroke-width',3);
  cg.append('path').attr('d',d3.arc()({innerRadius:7.5,outerRadius:10.5,startAngle:0,endAngle:Math.max(.08,f)*Math.PI*2})).style('fill',col);
  const sv=g.node().ownerSVGElement,vb=sv&&sv.viewBox&&sv.viewBox.baseVal,vw=vb&&vb.width||(sv?sv.clientWidth:0),vh=vb&&vb.height||(sv?sv.clientHeight:0);
  const txt=`${r.label.replace('Strait of ','').replace(' Canal','')} ${r.pct_pre}%`,half=txt.length*3.2;
  if(vw&&p[0]-half>4&&p[0]+half<vw-4&&p[1]-26>2&&p[1]<vh-4){const tn=cg.append('text').attr('class','lbl').attr('y',-15).attr('text-anchor','middle').style('font-size','10.5px').text(txt).node();
   const chk=()=>{try{if(!tn.isConnected)return;const a=tn.getBoundingClientRect();if(a.width&&[...sv.querySelectorAll('text')].some(e=>{if(e===tn)return false;const b=e.getBoundingClientRect();return b.width&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top}))tn.remove()}catch(e){}};chk();setTimeout(chk,0)}}
 for(const r of fl){const p=proj([+r.lon,+r.lat]);if(!p)continue;gg.append('path').attr('d',`M${p[0]},${p[1]-6}L${p[0]+5},${p[1]}L${p[0]},${p[1]+6}L${p[0]-5},${p[1]}Z`).style('fill',sevCol(r.severity)).style('stroke','var(--color-bg)').style('stroke-width',1.2).attr('vector-effect','non-scaling-stroke')}}
window.WRLIVE={draw,legend,panel,world,mesh,filterMovers,followIt,get follow(){return FOL.L},set follow(v){FOL.L=v}};
})();
