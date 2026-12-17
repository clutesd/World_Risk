/* Shipping flows from public data: IMF PortWatch daily transits and the straits.live AIS snapshot. */
(function(){
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const row0=id=>{const d=dash.data(id);return d.status==='ok'&&d.data[0]?d.data[0]:null};
const fD=s=>s?d3.utcFormat('%-d %b')(new Date(s.length<=10?s+'T00:00:00Z':s)):'—';
const fT=s=>s?d3.utcFormat('%-d %b, %H:%M UTC')(new Date(s)):'—';
const numeric = v => (typeof v==='number' || (typeof v==='string' && v.trim()!=='')) && Number.isFinite(Number(v));
const price = v => numeric(v) ? '$'+Number(v).toFixed(2) : '—';
const ageDays = date => Math.floor(Date.now()/86400000)-Math.floor(Date.parse(date)/86400000);
const pctCol=p=>p==null?'var(--color-fg-muted)':p<25?'var(--color-bad)':p<70?'var(--color-warn)':'var(--color-ok)';
const kpi=(name,get)=>dash.draw(name,e=>{const r=row0('hormuz_status');e.replaceChildren();if(!r){e.textContent=dash.data('hormuz_status').status==='error'?'Failed to load':'—';return}get(e,r);e.closest('.dash-skeleton')&&e.closest('.dash-skeleton').classList.remove('dash-skeleton')});
kpi('fl_tr',(e,r)=>{if(!numeric(r.transits)){e.textContent='Unavailable';return}const b=el('span',null,r.transits);b.style.color=pctCol(r.throughput_pct);e.append(b,el('small',null,` a day · ${r.throughput_pct}% of the ${r.precrisis} before the crisis`))});
kpi('fl_trn',(e,r)=>{e.textContent=`IMF PortWatch count for ${fD(r.transits_date)} (${r.tankers} tanker${r.tankers===1?'':'s'}, ${r.cargo} cargo). Seven-day average ${numeric(r.ma7)?Number(r.ma7).toFixed(1):'—'}. Published weekly, so the newest day is ${Number.isFinite(ageDays(r.transits_date))?ageDays(r.transits_date):'—'} days old.`});
kpi('fl_hold',(e,r)=>{if(!numeric(r.holding)){e.textContent='Unavailable';return}e.append(el('span',null,d3.format(',')(r.holding)),el('small',null,' ships holding position'))});
kpi('fl_holdn',(e,r)=>{e.textContent=`AIS-visible vessels in the Gulf watch area not moving, ${fT(r.as_of)}. ${r.first_fix??'—'} newly heard; ${r.stale_fix??'—'} with a fix over an hour old.${r.holding_coverage_thin?' Receiver coverage is thin, so counts read low.':''}`});
kpi('fl_br',(e,r)=>{e.append(el('span',null,price(r.brent)),el('small',null,r.brent_change_pct==null?'':` ${r.brent_change_pct>0?'+':''}${r.brent_change_pct}% last session`))});
kpi('fl_brn',(e,r)=>{e.textContent=`Brent front-month futures; WTI ${price(r.wti)}. Open-market rial: ${numeric(r.rial_per_usd)?d3.format(',')(Math.round(r.rial_per_usd/10)):'—'} toman to the dollar.`});
kpi('fl_ix',(e,r)=>{e.append(el('span',null,r.crisis_pressure),el('small',null,' / 100 crisis pressure'))});
kpi('fl_ixn',(e,r)=>{e.textContent=`straits.live Hormuz Index (${r.crisis_band}); its escalation forecast reads ${r.escalation}/100 (${r.escalation_band}). A third-party composite, shown for comparison.`});

dash.draw('fl_chart',e=>{const t=dash.data('hormuz_transits'),o=dash.data('oil_daily');e.replaceChildren();
 if(t.status==='error'){e.textContent='Transit history failed to load.';return}if(t.status!=='ok'||!t.data.length){e.textContent='—';return}
 const rows=t.data.map(r=>({...r,d:new Date(r.date+'T00:00:00Z')})).sort((a,b)=>a.d-b.d);const ma=(k,i)=>d3.mean(rows.slice(Math.max(0,i-6),i+1),r=>r[k]);
 const sm=rows.map((r,i)=>({d:r.d,tanker:ma('tanker',i),cargo:ma('cargo',i),total:r.total}));
 const oil=o.status==='ok'?o.data.map(r=>({d:new Date(r.date+'T00:00:00Z'),v:+r.brent})).filter(r=>r.v).sort((a,b)=>a.d-b.d):[];
 const W=e.clientWidth,H1=230,H2=oil.length?96:0,gap=oil.length?18:0,M={t:16,r:44,b:24,l:36},H=M.t+H1+gap+H2+M.b;
 const svg=d3.select(e).append('svg').attr('height',H).attr('viewBox',`0 0 ${W} ${H}`);
 const x=d3.scaleUtc().domain(d3.extent(rows,r=>r.d)).range([M.l,W-M.r]);
 const y=d3.scaleLinear().domain([0,Math.max(120,d3.max(rows,r=>r.total))]).nice().range([M.t+H1,M.t]);
 svg.append('g').selectAll('line').data(y.ticks(4)).join('line').attr('x1',M.l).attr('x2',W-M.r).attr('y1',v=>y(v)).attr('y2',v=>y(v)).style('stroke','var(--cds-chart-grid)');
 svg.append('g').selectAll('text').data(y.ticks(4)).join('text').attr('x',M.l-6).attr('y',v=>y(v)).attr('dy','0.35em').attr('text-anchor','end').text(v=>v);
 const crisis=new Date('2026-02-28T00:00:00Z');
 if(crisis>x.domain()[0] && crisis<=x.domain()[1]){svg.append('rect').attr('x',x(crisis)).attr('y',M.t).attr('width',W-M.r-x(crisis)).attr('height',H1).style('fill','var(--cds-chart-status-critical)').style('opacity',.06);
  svg.append('line').attr('x1',x(crisis)).attr('x2',x(crisis)).attr('y1',M.t).attr('y2',M.t+H1+gap+H2).style('stroke','var(--color-bad)').style('stroke-dasharray','3 3');
  svg.append('text').attr('x',x(crisis)+6).attr('y',M.t+12).style('fill','var(--color-bad)').text('28 Feb 2026: strait closed')}
 const st=d3.stack().keys(['tanker','cargo'])(sm);const ar=d3.area().x(d=>x(d.data.d)).y0(d=>y(d[0])).y1(d=>y(d[1])).curve(d3.curveMonotoneX);
 svg.append('g').selectAll('path').data(st).join('path').attr('d',ar).style('fill',(s,i)=>dash.colors[i]).style('opacity',.8);
 svg.append('g').selectAll('circle').data(rows).join('circle').attr('cx',r=>x(r.d)).attr('cy',r=>y(r.total)).attr('r',1.4).style('fill','var(--color-fg-muted)').style('opacity',.45);
 const pre=85;svg.append('line').attr('x1',M.l).attr('x2',W-M.r).attr('y1',y(pre)).attr('y2',y(pre)).style('stroke','var(--color-fg)').style('stroke-dasharray','5 4').style('opacity',.6);
 svg.append('text').attr('x',W-M.r).attr('y',y(pre)-6).attr('text-anchor','end').text('pre-crisis median, 85 a day');
 const last=sm[sm.length-1];svg.append('text').attr('x',x(last.d)+4).attr('y',y(last.tanker+last.cargo)-8).attr('text-anchor','end').style('font-weight',600).style('fill','var(--color-fg)').text(`${rows[rows.length-1].total} on ${fD(rows[rows.length-1].date)}`);
 if(oil.length){const y2=d3.scaleLinear().domain(d3.extent(oil,r=>r.v)).nice().range([H-M.b,H-M.b-H2]);
  svg.append('g').selectAll('text').data(y2.ticks(3)).join('text').attr('x',W-M.r+6).attr('y',v=>y2(v)).attr('dy','0.35em').text(v=>'$'+v);
  svg.append('g').selectAll('line').data(y2.ticks(3)).join('line').attr('x1',M.l).attr('x2',W-M.r).attr('y1',v=>y2(v)).attr('y2',v=>y2(v)).style('stroke','var(--cds-chart-grid)');
  svg.append('path').datum(oil).attr('d',d3.line().x(r=>x(r.d)).y(r=>y2(r.v)).curve(d3.curveMonotoneX)).style('fill','none').style('stroke',dash.colors[2]).style('stroke-width',1.8);
  svg.append('text').attr('x',M.l+4).attr('y',H-M.b-H2+2).attr('dy','0.7em').text('Brent, $ a barrel')}
 svg.append('g').attr('transform',`translate(0,${H-M.b})`).call(d3.axisBottom(x).ticks(Math.max(3,Math.floor(W/110))).tickFormat(d3.utcFormat('%b %Y'))).call(g=>g.select('.domain').style('stroke','var(--cds-chart-axis)')).call(g=>g.selectAll('line').style('stroke','var(--cds-chart-axis)'));
 const tip=window.WR.tipOf(e),bis=d3.bisector(r=>r.d).center;
 svg.append('rect').attr('x',M.l).attr('y',M.t).attr('width',W-M.l-M.r).attr('height',H-M.t-M.b).style('fill','transparent')
  .on('pointermove',ev=>{const [mx]=d3.pointer(ev);const i=bis(rows,x.invert(mx)),r=rows[i];const ob=oil.length?oil[Math.max(0,Math.min(oil.length-1,d3.bisector(o=>o.d).center(oil,r.d)))]:null;
   window.WR.showTip(e,tip,ev,[d3.utcFormat('%-d %B %Y')(r.d),`${r.total} transits (${r.tanker} tankers, ${r.cargo} cargo)`,`7-day average ${(sm[i].tanker+sm[i].cargo).toFixed(1)}`,...(ob&&Math.abs(ob.d-r.d)<3*864e5?[`Brent $${ob.v.toFixed(2)}`]:[])])})
  .on('pointerleave',()=>{tip.hidden=true})});

dash.draw('fl_choke',tb=>{const d=dash.data('chokepoints');tb.replaceChildren();if(d.status==='error'){const td=tb.insertRow().insertCell();td.colSpan=4;td.textContent='Chokepoint data failed to load.';return}if(d.status!=='ok')return;
 const W=160,mx=Math.max(1.3,...d.data.map(r=>(r.pct_pre||0)/100));
 for(const r of d.data.slice().sort((a,b)=>(a.pct_pre??999)-(b.pct_pre??999))){const tr=tb.insertRow();tr.dataset.key=r.key;
  const a=tr.insertCell();a.className='nw';a.append(el('b',null,r.label),el('div','wr-note','Day of '+fD(r.date)));
  const n=tr.insertCell();n.className='n';n.textContent=r.now;
  const c=tr.insertCell();c.className='nw';const bar=el('div','wr-cbar');bar.style.width=W+'px';
  const f=el('i');f.style.width=Math.min(W,(r.pct_pre||0)/100/mx*W)+'px';f.style.background=pctCol(r.pct_pre);const m=el('span');m.style.left=(W/mx)+'px';m.title='Pre-crisis window median';bar.append(f,m);
  c.append(bar,el('div','wr-note',numeric(r.pct_pre) && numeric(r.precrisis) ? `${r.pct_pre}% of ${r.precrisis} (Feb 2025–Feb 2026 median)` : 'Baseline unavailable'));
  const u=tr.insertCell();u.className='wr-note';u.textContent=`Last 30 days: ${r.usual30} a day (${r.pct_30>=100?'+':''}${r.pct_30-100}%). ${r.delta_day>0?'+':''}${r.delta_day} on the day before.`}});

dash.draw('fl_events',ul=>{const d=dash.data('ship_events');ul.replaceChildren();if(d.status!=='ok'){return}
 const seen=new Set();for(const r of d.data){const k=r.title.toLowerCase().replace(/[^a-z ]/g,'').split(' ').slice(0,6).join(' ');if(seen.has(k))continue;seen.add(k);if(seen.size>8)break;
  const li=el('li');const t=el('span','wr-note',fT(r.at)+' · '+(r.type==='ship_incident'?'Ship incident':'Strike')+' · ');
  li.append(t);if(/^https?:\/\//.test(r.url)){const a=el('a',null,r.title);a.href=r.url;a.target='_blank';a.rel='noopener';li.append(a)}else li.append(r.title);li.append(el('span','wr-note',' — '+r.source));ul.append(li)}});
})();
