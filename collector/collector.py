#!/usr/bin/env python3
_z='COLLECT_NOW'
_y='US government'
_x='surveillance'
_w='maritime patrol'
_v='levant'
_u='Taiwan Strait'
_t='taiwan'
_s='first_fix'
_r='transits'
_q='7700'
_p='reg'
_o='imo'
_n='len'
_m='dest'
_l='unknown'
_k='cargo'
_j='c_'
_i='value'
_h='tankers'
_g='trk'
_f='desc'
_e='squawk'
_d='twn'
_c='title'
_b='label'
_a='military'
_Z='hormuz'
_Y='civil'
_X='at'
_W='usual30'
_V='bad'
_U='mil'
_T='baltic'
_S='date'
_R='bab'
_Q='baseline'
_P='severity'
_O='key'
_N='tanker'
_M='hot'
_L=True
_K='seabed'
_J='lon'
_I='now'
_H='lat'
_G='mmsi'
_F='name'
_E=False
_D='air'
_C='type'
_B='pos'
_A=None
import argparse,asyncio,gzip,hashlib,json,math,os,random,statistics,sys,time,urllib.parse,urllib.request,csv,io
from datetime import datetime,timezone
VERSION='1.1'
GH='https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/'
SHIP_BOXES=[(_Z,'Strait of Hormuz',_Z,[24.5,54.5,27.5,58.5]),(_R,'Bab el-Mandeb',_R,[11.,41.,16.,45.5]),('suez','Suez and northern Red Sea',_R,[27.,32.,31.5,35.]),(_T,'Baltic and Gulf of Finland','balt',[54.,17.,60.6,30.5]),('blacksea','Black Sea','ukr',[41.,28.,47.,42.]),(_t,_u,_d,[22.,118.,26.5,122.]),('emed','Eastern Mediterranean','leb',[31.,32.,36.,36.2]),('gof','Gulf of Finland',_K,[59.2,22.,60.8,30.3])]
AIR_BOXES=[('iran','Iran and the Gulf','irn',[24.,44.,4e1,63.],['Iran']),(_v,'Iraq, Syria and the Levant','leb',[29.,34.,37.,48.],['Iraq','Syria','Israel','Lebanon','Jordan']),('ukraine','Ukraine and the Black Sea','ukr',[43.,28.,53.,41.],['Ukraine']),(_T,'Baltic','balt',[53.,14.,6e1,3e1],['Russia']),('redsea','Red Sea and Yemen',_R,[11.,38.,2e1,46.],['Yemen']),(_t,_u,_d,[21.,117.,27.,123.],[])]
CABLES=[('Estlink 1 and 2',_K,[[25.6,60.3],[25.9,6e1],[26.6,59.6],[27.05,59.36]]),('Balticconnector',_K,[[24.,60.05],[24.05,59.7],[24.05,59.35]]),('C-Lion1 (Helsinki-Rostock)',_K,[[24.9,60.1],[23.,59.6],[20.5,58.6],[19.,57.],[16.,55.6],[13.4,54.9],[12.1,54.2]]),('BCS East-West (Lithuania-Gotland)',_K,[[21.05,56.05],[19.5,56.6],[18.5,57.1]]),('Latvia-Gotland cable',_K,[[21.,57.4],[19.6,57.4],[18.7,57.5]]),('NordBalt',_K,[[21.1,55.7],[18.8,55.6],[16.4,56.1]]),('Red Sea cable corridor',_R,[[32.6,29.6],[34.,27.4],[36.5,23.],[38.6,19.],[40.6,15.6],[42.4,13.4],[43.3,12.6],[44.5,11.9]]),('Taiwan-Matsu cables',_d,[[119.95,26.15],[120.4,25.6],[121.,25.1]]),('Taiwan Strait cables',_d,[[119.6,23.6],[120.2,23.2],[120.5,22.6]])]
WATERWAYS=[[29.8,32.1,31.4,32.7],[44.6,28.4,45.7,3e1],[46.3,31.4,48.,35.3],[46.8,38.8,47.7,40.6],[59.7,29.9,60.1,30.7]]
PIN={'s:gof':(59.9,25.5),'s:hormuz':(26.55,56.55),'s:bab':(12.6,43.35),'s:suez':(29.7,32.6),'s:baltic':(59.6,24.5),'s:blacksea':(43.5,34.),'s:taiwan':(24.2,119.7),'s:emed':(33.5,34.5),'a:iran':(32.,53.),'a:levant':(33.,42.),'a:ukraine':(49.,32.),'a:baltic':(57.,21.),'a:redsea':(15.5,44.),'a:taiwan':(24.,12e1)}
MIL_HEX=[(11403264,11534335,'US military'),(4440064,4444159,'UK military'),(3842048,3866623,'French military'),(4104192,4112383,'German military'),(3407616,3407871,'Italian military'),(5046272,5047295,'NATO')]
MIL_CS={'FORTE':'surveillance drone','HOMER':_w,'JAKE':_x,'PELCN':_w,'NATO':'NATO AWACS','LAGR':_N,'QID':_N,'TARTN':_N,'RRR':'RAF','ASCOT':'RAF transport','RCH':'military airlift','CNV':'US Navy','DUKE':_x,'SPAR':_y,'SAM':_y,'IAM':'Italian air force','GAF':'German air force','CTM':'French air force','PLF':'Polish air force','CFC':'Canadian forces','HKY':_a}
SHIP_CAT=lambda t:_N if 80<=t<=89 else _k if 70<=t<=79 else'passenger'if 60<=t<=69 else _a if t==35 else'law enforcement'if t==55 else'fishing'if t==30 else'other'if t else _l
NOW=datetime.fromisoformat(os.environ[_z])if os.environ.get(_z)else datetime.now(timezone.utc)
ISO=NOW.strftime('%Y-%m-%dT%H:%M:%SZ')
def short_err(e):
	t=f"{type(e).__name__}: {e}"
	if'403'in t and('proxy'in t or'Tunnel'in t):return'Blocked: this host is not allowed in the network settings'
	if'401'in t or'Unauthorized'in t:return'Key or credentials rejected'
	if'429'in t:return'Rate limit reached (OpenSky daily credits used up)'
	return t[:160]
def log(*a):print(*a,file=sys.stderr,flush=_L)
def km(a,b,c,d):p=math.pi/180;h=math.sin((c-a)*p/2)**2+math.cos(a*p)*math.cos(c*p)*math.sin((d-b)*p/2)**2;return 12742*math.asin(min(1,math.sqrt(h)))
def inside(lat,lon,b):return b[0]<=lat<=b[2]and b[1]<=lon<=b[3]
def edge_km(lat,lon,b):return min(km(lat,lon,b[0],lon),km(lat,lon,b[2],lon),km(lat,lon,lat,b[1]),km(lat,lon,lat,b[3]))
def seg_km(lat,lon,path):
	best=1e9;kx=math.cos(lat*math.pi/180)
	for((x1,y1),(x2,y2))in zip(path,path[1:]):ax,ay,bx,by=(x1-lon)*kx,y1-lat,(x2-lon)*kx,y2-lat;dx,dy=bx-ax,by-ay;t=max(0,min(1,-(ax*dx+ay*dy)/(dx*dx+dy*dy or 1)));best=min(best,math.hypot(ax+t*dx,ay+t*dy)*111.2)
	return best
def http(url,data=_A,headers=_A,timeout=60):
	cache=os.environ.get('REF_CACHE')
	if cache and url.startswith(GH):
		p=os.path.join(cache,url.rsplit('/',1)[1])
		if os.path.exists(p):return 200,{},open(p,'rb').read()
	req=urllib.request.Request(url,data=data,headers=headers or{})
	with urllib.request.urlopen(req,timeout=timeout)as r:out=r.status,dict(r.headers),r.read()
	if cache and url.startswith(GH):os.makedirs(cache,exist_ok=_L);open(os.path.join(cache,url.rsplit('/',1)[1]),'wb').write(out[2])
	return out
class Ref:
	def __init__(self, offline=False):
		D='properties';C='coordinates';B='features';A='geometry';self.ports,self.land,self.countries=[],_A,{}
		self.offline = offline
		if offline:return
		try:_,_,b=http(GH+'ne_10m_ports.geojson');self.ports=[(f[A][C][1],f[A][C][0])for f in json.loads(b)[B]]
		except Exception as e:log('ports unavailable:',e)
		try:
			from shapely.geometry import shape,box,Point;from shapely.ops import unary_union;from shapely.prepared import prep;self.Point=Point;_,_,b=http(GH+'ne_50m_land.geojson');area=unary_union([box(w,s,e,n)for(_,_,_,(s,w,n,e))in SHIP_BOXES]);land=unary_union([shape(f[A]).buffer(0)for f in json.loads(b)[B]]).intersection(area.buffer(1));self.land=prep(land.buffer(-.05));_,_,b=http(GH+'ne_110m_admin_0_countries.geojson');want={c for(*_,cs)in AIR_BOXES for c in cs}
			for f in json.loads(b)[B]:
				nm=f[D].get('NAME')or f[D].get('ADMIN')
				if nm in want:self.countries[nm]=prep(shape(f[A]))
		except Exception as e:log('land/countries unavailable:',e)
	def port_km(self,lat,lon):
		# Without port data we cannot establish that a ship is offshore.
		if not self.ports and not self.offline:return 0
		return min((km(lat,lon,a,b)for(a,b)in self.ports if abs(a-lat)<1 and abs(b-lon)<1.5),default=999)
	def on_land(self,lat,lon):
		if not self.land or any(inside(lat,lon,w)for w in WATERWAYS):return _E
		return self.land.contains(self.Point(lon,lat))
	def country(self,lat,lon,names):
		for n in names:
			g=self.countries.get(n)
			if g and g.contains(self.Point(lon,lat)):return n
async def ais_collect(key,seconds):
	C='Message';B='error';A='ShipStaticData';import websockets;ships,msgs={},{b[0]:0 for b in SHIP_BOXES};sub={'APIKey':key,'BoundingBoxes':[[[s,w],[n,e]]for(_,_,_,(s,w,n,e))in SHIP_BOXES],'FilterMessageTypes':['PositionReport','StandardClassBPositionReport',A]};end=time.time()+seconds
	async with websockets.connect('wss://stream.aisstream.io/v0/stream',open_timeout=20,max_size=2**22)as ws:
		await ws.send(json.dumps(sub))
		while time.time()<end:
			try:raw=await asyncio.wait_for(ws.recv(),timeout=max(1,end-time.time()))
			except asyncio.TimeoutError:break
			m=json.loads(raw)
			if B in m:raise RuntimeError(m[B])
			md,mt=m.get('MetaData',{}),m.get('MessageType');mm=md.get('MMSI')
			if not mm:continue
			v=ships.setdefault(str(mm),{_G:str(mm),_F:(md.get('ShipName')or'').strip(),_C:0,_B:[]})
			if mt==A:s=m[C][A];v[_C]=s.get('Type')or v[_C];v[_m]=(s.get('Destination')or'').strip();v['draught']=s.get('MaximumStaticDraught');d=s.get('Dimension')or{};v[_n]=(d.get('A')or 0)+(d.get('B')or 0)or _A;v[_o]=s.get('ImoNumber')or _A;continue
			p=m[C].get(mt,{});lat,lon=md.get('latitude'),md.get('longitude')
			if lat is _A or lon is _A or abs(lat)>90 or abs(lon)>180:continue
			for b in SHIP_BOXES:
				if inside(lat,lon,b[3]):msgs[b[0]]+=1
			t=time.time();rec=t,lat,lon,p.get('Sog')or 0,p.get('Cog')or 0,p.get('TrueHeading'),p.get('NavigationalStatus')
			if not v[_B]or t-v[_B][-1][0]>=30 or len(v[_B])==1:
				v[_B].append(rec)
				if len(v[_B])>9:del v[_B][1]
			else:v[_B][-1]=rec
	return ships,msgs
ADSB_PTS=[(35.5,51.5),(29.5,52.5),(27.,57.5),(33.,36.5),(33.,44.),(48.,31.),(46.,37.),(57.,18.),(57.,25.),(15.5,42.),(24.,12e1)]
def adsblol_collect(passes=3,gap=40):
	C='nac_p';B='nic';A='seen_pos';seen,tracks,tref={},{},int(time.time())
	for k in range(passes):
		if k:time.sleep(gap)
		for(la,lo)in ADSB_PTS:
			_,_,b=http(f"https://api.adsb.lol/v2/point/{la}/{lo}/250",headers={'User-Agent':'world-risk-dashboard/1.0'});j=json.loads(b);now=(j.get(_I)or time.time()*1000)/1000;tref=int(now)
			for a in j.get('ac')or[]:
				if a.get(_H)is _A or a.get(_J)is _A:continue
				h=a['hex'].lstrip('~');tp=now-(a.get(A)or 0);tr=tracks.setdefault(h,[])
				if not tr or tp-tr[-1][2]>5:tr.append((a[_H],a[_J],int(tp)))
				seen[h]=a,now
	out={}
	for(h,(a,now))in seen.items():
		ab=a.get('alt_baro');ground=ab=='ground';bad=a.get(B)is not _A and a[B]<7 or a.get(C)is not _A and a[C]<8;tp=now-(a.get(A)or 0);vec=[h,a.get('flight'),_A,int(now-60)if bad else int(tp),int(now-(a.get('seen')or 0)),a[_J],a[_H],_A if ground or ab is _A else ab*.3048,ground,(a.get('gs')or 0)/1.944,a.get('track')or a.get('true_heading')or 0,a.get('baro_rate'),_A,(a.get('alt_geom')or 0)*.3048 or _A,a.get(_e),_E,0,{_C:a.get('t')or'',_p:a.get('r')or'',_U:bool((a.get('dbFlags')or 0)&1),_V:bad,_f:a.get(_f)or'',_g:';'.join(f"{p[0]:.4f},{p[1]:.4f},{p[2]}"for p in tracks.get(h,[])[-6:])}]
		for(bid,_,_,bb,_)in AIR_BOXES:
			if inside(a[_H],a[_J],bb):out.setdefault(bid,[tref,[]])[1].append(vec);break
	return{k:(v[0],v[1])for(k,v)in out.items()}|{b[0]:(tref,[])for b in AIR_BOXES if b[0]not in out},'adsb.lol',_A
def opensky_collect(cid,csec):
	hdr,auth={},'anonymous'
	if cid and csec:_,_,b=http('https://auth.opensky-network.org/auth/realms/opensky-network/protocol/openid-connect/token',urllib.parse.urlencode({'grant_type':'client_credentials','client_id':cid,'client_secret':csec}).encode(),{'Content-Type':'application/x-www-form-urlencoded'});hdr['Authorization']='Bearer '+json.loads(b)['access_token'];auth='account'
	out,left={},_A
	for(bid,_,_,(s,w,n,e),_)in AIR_BOXES:q=urllib.parse.urlencode({'lamin':s,'lomin':w,'lamax':n,'lomax':e});_,h,b=http('https://opensky-network.org/api/states/all?'+q,headers=hdr);j=json.loads(b);out[bid]=j.get('time')or int(time.time()),j.get('states')or[];left=h.get('X-Rate-Limit-Remaining',left)
	return out,auth,left
def mock_feeds(step,ref):
	rnd=random.Random(7);ships={}
	for(bid,_,_,(s,w,n,e))in SHIP_BOXES:
		k=60 if not(bid==_Z and step>=30)else 22
		for i in range(k):
			mm=f"{100+[b[0]for b in SHIP_BOXES].index(bid)}{i:05d}";lat,lon=s+(n-s)*rnd.random(),w+(e-w)*rnd.random()
			while ref.land and(ref.land.contains(ref.Point(lon,lat))or ref.port_km(lat,lon)<30 or ref.on_land(lat+.06,lon)or ref.on_land(lat,lon+.06)or ref.on_land(lat-.06,lon)or ref.on_land(lat,lon-.06)):lat,lon=s+(n-s)*rnd.random(),w+(e-w)*rnd.random()
			if bid==_T and i<2 and step>=31:lat,lon=59.75+i*.01,24.06
			sog=.6 if bid==_T and i<2 and step>=31 else 8+rnd.random()*6;t0=time.time();ships[mm]={_G:mm,_F:f"MOCK {bid.upper()} {i}",_C:80+i%10 if i%3==0 else 70+i%10,_B:[(t0,lat,lon,sog,90,90,0),(t0+200,lat+.005,lon+.005,sog,90,90,0)]}
		if bid=='emed'and step>=30:
			for i in range(4):mm=f"9990{i}";ships[mm]={_G:mm,_F:f"SPOOF {i}",_C:80,_B:[(time.time(),33.85+i*.001,35.9,9,0,0,0)]}
	msgs={b[0]:400 for b in SHIP_BOXES};air={}
	for(bid,_,_,(s,w,n,e),_)in AIR_BOXES:
		st,tnow=[],int(time.time());k=120 if not(bid=='iran'and step>=30)else 25
		for i in range(k):lat,lon=s+(n-s)*rnd.random(),w+(e-w)*rnd.random();stale=bid==_T and step>=30 and 55.<lat<56.;st.append([f"{rnd.randrange(16**6):06x}",f"MCK{i:03d}",'X',tnow-(90 if stale else 2),tnow-1,lon,lat,10000,_E,230,90,0,_A,10100,_q if bid==_v and i==0 and step>=30 else'1000',_E,0])
		if bid==_T and step>=30:
			for i in range(6):st.append([f"{11407360+i:06x}",f"FORTE{i}"if i<2 else f"LAGR{i}",'United States',tnow-2,tnow-1,20+i*.2,57.5,15000,_E,160,0,0,_A,15100,_A,_E,0]);st.append([f"{7798784+i:06x}",f"X{i}",'X',tnow-70,tnow-1,20.5+i*.1,55.5,9000,_E,200,0,0,_A,9100,_A,_E,0])
		air[bid]=tnow,st
	return ships,msgs,air
SL='https://raw.githubusercontent.com/jasonhjohnson/strait-of-hormuz-data/main/data/'
CHOKE_POS={_Z:(26.57,56.25,_Z),'bab-el-mandeb':(12.6,43.33,_R),'suez':(30.6,32.34,_R),'cape':(-34.36,18.47,''),'malacca':(2.5,101.2,'')}
def maritime(out):
	J='escalationProbability';I='band';H='crisisPressure';G='ma7';F='brent_usd';E='precrisis';D='chokepoints';C='verdict';B='wti';A='brent';import csv,io;get=lambda f:http(SL+f,timeout=60)[2].decode('utf-8');st=json.loads(get('status.json'));num=lambda v:_A if v in(_A,'')else float(v);rows=[]
	for c in st.get(D)or[]:la,lo,hot=CHOKE_POS.get(c[_O],(_A,_A,''));pre,b30,n=c.get('preCrisisBaselineMedian'),c.get('baselineMedian'),c.get('nTotal');rows.append({_O:c[_O],_b:c[_b],_H:la,_J:lo,_M:hot,_S:c.get(_S),_I:n,_W:b30,E:pre,'delta_day':c.get('deltaDay'),'pct_pre':round(100*n/pre)if n is not _A and pre else _A,'pct_30':round(100*n/b30)if n is not _A and b30 else _A})
	tr=list(csv.DictReader(io.StringIO(get('transits.csv'))));trows=[{_S:r[_S],'total':int(r['n_total']or 0),_N:int(r['n_tanker']or 0),_k:int(r['n_cargo']or 0)}for r in tr];oil=list(csv.DictReader(io.StringIO(get('oil.csv'))));daily={}
	for r in oil:
		if r.get(F):daily[r['timestamp_iso'][:10]]=float(r[F]),num(r.get('wti_usd'))
	orows=[{_S:d,A:b,B:w}for(d,(b,w))in sorted(daily.items())];ev=list(csv.DictReader(io.StringIO(get('events.csv'))));erows=[{_X:r['occurred_at_iso'],_C:r[_C],_P:r.get(_P)or'',_c:r[_c],'source':r.get('source_name')or'','url':r.get('source_url')or''}for r in ev];erows.sort(key=lambda r:r[_X],reverse=_L);hi=st.get('hormuzIndex')or{};dt=st.get('dailyTransits')or{};tx=st.get(_r)or{};srow={'as_of':st.get('asOf'),C:(st.get(C)or{}).get('short'),'verdict_long':(st.get(C)or{}).get('long'),_r:tx.get('count'),'transits_date':tx.get('asOfDate'),'transits_age_days':tx.get('asOfAgeDays'),E:tx.get(_Q),'throughput_pct':tx.get('throughputPct'),G:dt.get(G),_h:dt.get('nTanker'),_k:dt.get('nCargo'),'tanker_capacity_t':dt.get('capacityTanker'),'holding':st.get('stranded'),'holding_coverage_thin':st.get('strandedOffshoreCoverageThin'),_s:st.get('aisFirstFixInZone'),'stale_fix':st.get('aisStaleFixInZone'),'measured':st.get('measuredPopulation'),A:st.get(A),'brent_change_pct':st.get('change24h'),B:st.get(B),'crisis_pressure':(hi.get(H)or{}).get(_i),'crisis_band':(hi.get(H)or{}).get(I),'escalation':(hi.get(J)or{}).get(_i),'escalation_band':(hi.get(J)or{}).get(I),'brief':(st.get('dailyBrief')or{}).get('summary'),'rial_per_usd':(st.get('iranRate')or{}).get('midRial')}
	for(nm,data)in((D,rows),('hormuz_transits',trows),('oil_daily',orows),('ship_events',erows[:40]),('hormuz_status',[srow])):json.dump({'rows':data},open(os.path.join(out,nm+'.json'),'w'),separators=(',',':'),ensure_ascii=_E)
	return rows,srow,st

# ---------- v1.1: extra AIS source, sanctions list, flag state, tracks, dark vessels ----------
DT_BOXES={'gof','baltic'}  # where Finnish coastal AIS adds coverage; analysed alone only in 'gof'
UA={'User-Agent':'world-risk-dashboard/1.1'}
def _json_body(h,b):
	enc=(h.get('Content-Encoding')or h.get('content-encoding')or'').lower()
	if enc=='gzip'or b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
	return json.loads(b)
def digitraffic_collect(fresh_s=1800):
	"""Latest AIS position and metadata of every ship heard by Finnish coastal stations (no key)."""
	H={'Digitraffic-User':'world-risk-dashboard/1.1','Accept-Encoding':'gzip','Accept':'application/json'}
	now=time.time();base='https://meri.digitraffic.fi/api/ais/v1/'
	h,b=http(base+f'locations?from={int((now-fresh_s)*1000)}',headers=H,timeout=90)[1:];loc=_json_body(h,b)
	try:h,b=http(base+f'vessels?from={int((now-2*86400)*1000)}',headers=H,timeout=90)[1:];meta=_json_body(h,b)
	except Exception as e:log('digitraffic metadata unavailable:',e);meta=[]
	md={str(v.get('mmsi')):v for v in(meta or[])if v.get('mmsi')}
	ships,msgs={},{b[0]:0 for b in SHIP_BOXES}
	for f in(loc.get('features')or[]):
		p=f.get('properties')or{};g=(f.get('geometry')or{}).get('coordinates')or[];mm=str(f.get('mmsi')or p.get('mmsi')or'')
		if not mm or len(g)<2:continue
		lon,lat=float(g[0]),float(g[1]);t=(p.get('timestampExternal')or now*1000)/1000
		if abs(lat)>90 or abs(lon)>180 or now-t>fresh_s:continue
		for bx in SHIP_BOXES:
			if inside(lat,lon,bx[3]):msgs[bx[0]]+=1
		m=md.get(mm,{});hd=p.get('heading');ra,rb=m.get('referencePointA')or 0,m.get('referencePointB')or 0
		ships[mm]={_G:mm,_F:(m.get('name')or'').strip(),_C:m.get('shipType')or 0,_m:(m.get('destination')or'').strip(),'draught':m.get('draught'),_n:(ra+rb)or _A,_o:m.get('imo')or _A,'src':'dt',
			_B:[(t,lat,lon,float(p.get('sog')or 0),float(p.get('cog')or 0),hd if hd not in(_A,511)else _A,p.get('navStat'))]}
	return ships,msgs
def merge_ships(a,b):
	for mm,v in b.items():
		o=a.get(mm)
		if not o:a[mm]=v;continue
		if v[_B]and(not o[_B]or v[_B][-1][0]>o[_B][-1][0]):o[_B]=(o[_B]+v[_B])[-9:]
		for k in(_F,_C,_m,_n,_o,'draught'):
			if not o.get(k)and v.get(k):o[k]=v[k]
		o['src']='ais+dt'
	return a
MID={201:'Albania',203:'Austria',205:'Belgium',207:'Bulgaria',209:'Cyprus',210:'Cyprus',211:'Germany',212:'Cyprus',215:'Malta',218:'Germany',219:'Denmark',220:'Denmark',224:'Spain',225:'Spain',226:'France',227:'France',228:'France',229:'Malta',230:'Finland',231:'Faroe Islands',232:'United Kingdom',233:'United Kingdom',234:'United Kingdom',235:'United Kingdom',236:'Gibraltar',237:'Greece',238:'Croatia',239:'Greece',240:'Greece',241:'Greece',244:'Netherlands',245:'Netherlands',246:'Netherlands',247:'Italy',248:'Malta',249:'Malta',250:'Ireland',251:'Iceland',255:'Portugal (Madeira)',256:'Malta',257:'Norway',258:'Norway',259:'Norway',261:'Poland',263:'Portugal',264:'Romania',265:'Sweden',266:'Sweden',271:'Turkey',272:'Ukraine',273:'Russia',275:'Latvia',276:'Estonia',277:'Lithuania',304:'Antigua and Barbuda',305:'Antigua and Barbuda',308:'Bahamas',309:'Bahamas',311:'Bahamas',312:'Belize',316:'Canada',319:'Cayman Islands',338:'United States',341:'Saint Kitts and Nevis',351:'Panama',352:'Panama',353:'Panama',354:'Panama',355:'Panama',356:'Panama',357:'Panama',366:'United States',367:'United States',368:'United States',369:'United States',370:'Panama',371:'Panama',372:'Panama',373:'Panama',374:'Panama',375:'Saint Vincent and the Grenadines',376:'Saint Vincent and the Grenadines',377:'Saint Vincent and the Grenadines',403:'Saudi Arabia',408:'Bahrain',412:'China',413:'China',414:'China',416:'Taiwan',419:'India',422:'Iran',425:'Iraq',428:'Israel',431:'Japan',432:'Japan',440:'South Korea',441:'South Korea',445:'North Korea',447:'Kuwait',450:'Lebanon',461:'Oman',463:'Pakistan',466:'Qatar',468:'Syria',470:'United Arab Emirates',471:'United Arab Emirates',473:'Yemen',475:'Yemen',477:'Hong Kong',511:'Palau',518:'Cook Islands',525:'Indonesia',533:'Malaysia',538:'Marshall Islands',548:'Philippines',563:'Singapore',564:'Singapore',565:'Singapore',566:'Singapore',567:'Thailand',574:'Vietnam',576:'Vanuatu',577:'Vanuatu',610:'Benin',613:'Cameroon',620:'Comoros',621:'Djibouti',622:'Egypt',626:'Gabon',636:'Liberia',637:'Liberia',657:'Nigeria',667:'Sierra Leone',668:'Sao Tome and Principe',671:'Togo',677:'Tanzania'}
def flag_state(mm):
	mm=str(mm or'')
	return MID.get(int(mm[:3]),'')if len(mm)==9 and mm.isdigit()else''
WATCH_URL='https://data.opensanctions.org/datasets/latest/maritime/'
def load_watch(state):
	"""OpenSanctions maritime list (CC BY-NC 4.0), refreshed at most once a day and kept in the state file."""
	w=state.get('watch')or{}
	if w.get('at')and(NOW-datetime.fromisoformat(w['at'].replace('Z','+00:00'))).total_seconds()<20*3600:return w,_A
	try:
		url=WATCH_URL+'maritime.csv'
		try:
			h,b=http(WATCH_URL+'index.json',headers=UA,timeout=60)[1:];ix=_json_body(h,b)
			for r in ix.get('resources')or[]:
				if str(r.get('name','')).endswith('maritime.csv')and r.get('url'):url=r['url']
		except Exception as e:log('watch index unavailable:',e)
		h,b=http(url,headers=UA,timeout=120)[1:]
		if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
		im,ms,n={},{},0
		for r in csv.DictReader(io.StringIO(b.decode('utf-8','replace'))):
			if str(r.get('type','')).lower()not in('vessel',''):continue
			cap=(r.get('caption')or'')[:40];risk=(r.get('risk')or'').split(';')[0][:40]
			for x in(r.get('imo')or'').replace(';',' ').split():
				x=''.join(c for c in x if c.isdigit())
				if len(x)==7:im[x]=[cap,risk];n+=1
			for x in(r.get('mmsi')or'').replace(';',' ').split():
				x=''.join(c for c in x if c.isdigit())
				if len(x)==9:ms[x]=[cap,risk]
		if not im and not ms:raise RuntimeError('sanctions list parsed empty')
		return{'at':ISO,'n':len(set(map(tuple,im.values()))|set(map(tuple,ms.values()))),'i':im,'m':ms},_A
	except Exception as e:
		return w,short_err(e)
def watch_hit(w,v):
	if not w:return _A
	x=(w.get('i')or{}).get(str(v.get(_o)or''))or(w.get('m')or{}).get(str(v.get(_G)or''))
	return x
RISK_TXT={'sanction':'sanctioned','sanction.linked':'linked to a sanctioned party','mare.shadow':'shadow fleet','mare.detained':'detained before','mare.sts':'ship-to-ship transfers','export.risk':'export risk','debarment':'debarred'}
def watch_label(x):
	return f"{x[0]}: {RISK_TXT.get(x[1],x[1].replace('.',' ')or'listed')} (OpenSanctions)"
def update_tracks(state,ships,ok_src):
	"""Hourly-thinned 24-hour position history per vessel, kept across runs."""
	tr=state.get('trk')or{};cut=time.time()-86400
	if ok_src:
		for mm,v in ships.items():
			if not v[_B]:continue
			t,lat,lon=v[_B][-1][:3];h=tr.get(mm)or[]
			if not h or t-h[-1][0]>=900:h.append([int(t),round(lat,4),round(lon,4)])
			tr[mm]=h[-30:]
	for mm in list(tr):
		tr[mm]=[p for p in tr[mm]if p[0]>=cut]
		if not tr[mm]:tr.pop(mm)
	state['trk']=tr;return tr
def trk_text(hist,cur):
	t_cut=cur[0][0]-60 if cur else 1e18
	pts=[(p[1],p[2],p[0])for p in hist if p[0]<t_cut]+[(p[1],p[2],int(p[0]))for p in cur]
	return';'.join(f"{a:.4f},{o:.4f},{t}"for(a,o,t)in pts[-32:])
BASE={}
SKIP=set()
def baseline(kind,box,metric,hour_match):
	if hour_match:
		e=BASE.get(f"{kind[0]}|{box}|{metric}|{NOW.hour//4}")
		if e and e[1]>=3:return round(e[0],1),e[1]
	e=BASE.get(f"{kind[0]}|{box}|{metric}");return(round(e[0],1),e[1])if e and e[1]>=12 else(_A,e[1]if e else 0)
def learn(kind,box,m):
	for(met,v)in m.items():
		if met==_V or(kind,box,met)in SKIP:continue
		keys=[f"{kind[0]}|{box}|{met}"]+([f"{kind[0]}|{box}|{met}|{NOW.hour//4}"]if kind==_D and(met==_Y or met.startswith(_j))else[])
		for k in keys:e=BASE.get(k);a=1/(e[1]+1)if e and e[1]<6 else .15 if k.count('|')==3 else .08;BASE[k]=[v,1]if not e else[round(e[0]+a*(v-e[0]),2),min(e[1]+1,9999)]
def main():
	AI='opensky';AH='last_seen';AG='aircraft';AF='gov_ships';AE='cable_loiter';AD='not yet known';AC='ship_spoof';AB='unnamed';AA='ship_surge';A9='ship_drop';A8='loiter';A7='candidates';A6='No AISStream key set';A5='traffic_state.json';A4='failed';A3='feed';A2='cleared';A1='7500';A0='baseline forming';z='ais_dark';w='dark';u='id';q='gov';l='msgs';j='rule';h='cleared_at';Z='first_seen';Y='convergence';X='choke_drop';W='sts';V='gnss';U=', ';T='family';S='hotspot';R='confidence';Q='unchecked';P='extra';O='ratio';N='n_runs';M='kind';L='k';K='underway';J='detail';I='runs';H='active';G='Low';F='n';E='ok';D='box';C='Medium';B='status';A='ships';ap=argparse.ArgumentParser();ap.add_argument('--state',help='Previous state, defaults to traffic_state.json inside --out');ap.add_argument('--out',default='out');ap.add_argument('--mock',type=int,default=_A);ap.add_argument('--ais-seconds',type=int,default=int(os.environ.get('AIS_SECONDS',240)));a=ap.parse_args();os.makedirs(a.out,exist_ok=_L)
	state_path = a.state or os.path.join(a.out, A5)
	try:
		with open(state_path, encoding='utf-8') as previous:
			state = json.load(previous)
		if not isinstance(state, dict):
			raise ValueError('expected a JSON object')
	except FileNotFoundError:
		log('Starting new history, no state at', state_path)
		state = {}
	except (OSError, ValueError) as error:
		ap.error(f'Cannot read state {state_path}: {error}')
	mode = 'mock' if a.mock is not None else 'live'
	if state and state.get('mode', 'live') != mode:
		ap.error('Use separate output directories for mock and live history')
	state['mode'] = mode
	BASE.update(state.get('base',{}));feeds=[];ref=Ref(offline=mode=='mock');ships,msgs,air,ais_err,air_err,auth,credits={},{},{},_A,_A,'',_A;dt_err,dt_n=_A,0
	if a.mock is not _A:ships,msgs,air=mock_feeds(a.mock,ref);auth='mock';dt_n=sum(1 for v in ships.values()if v[_B]and inside(v[_B][-1][1],v[_B][-1][2],[59.2,22.,60.8,30.3]))
	else:
		key=os.environ.get('AISSTREAM_KEY','')
		if key:
			try:ships,msgs=asyncio.run(ais_collect(key,a.ais_seconds))
			except Exception as e:ais_err=short_err(e)
		else:ais_err=A6
		try:
			s2,m2=digitraffic_collect();merge_ships(ships,s2)
			for k_,n_ in m2.items():msgs[k_]=msgs.get(k_,0)+n_
			dt_n=len(s2)
		except Exception as e:dt_err=short_err(e)
		try:air,auth,credits=adsblol_collect()
		except Exception as e1:
			try:air,auth,credits=opensky_collect(os.environ.get('OPENSKY_CLIENT_ID'),os.environ.get('OPENSKY_CLIENT_SECRET'))
			except Exception as e:air_err='adsb.lol: '+short_err(e1)+' · OpenSky: '+short_err(e)
	box_ok={b[0]:(not ais_err)or(b[0]=='gof'and not dt_err and dt_n>0)for b in SHIP_BOXES}
	sig={b[0]:'+'.join(x for(x,ok_)in(('ais',not ais_err),('dt',not dt_err and dt_n>0 and b[0]in DT_BOXES))if ok_)for b in SHIP_BOXES};osig=state.get('srcsig')or{}
	for(bid,sg)in sig.items():
		if sg and osig.get(bid)and osig[bid]!=sg:
			for k_ in[k_ for k_ in BASE if k_.startswith(f"s|{bid}|")]:BASE.pop(k_)
			log(f"{bid}: AIS sources changed ({osig[bid]} -> {sg}); usual levels reset")
		if sg:osig[bid]=sg
	state['srcsig']=osig;any_ship=any(box_ok.values())
	watch,watch_err=load_watch(state) if a.mock is None else (None,'Disabled for mock runs')
	if watch:state['watch']=watch
	tracks=update_tracks(state,ships,any_ship);dark=state.get('dark')or{};back={}
	for mm in list(dark):
		if mm in ships:back[mm]=dark.pop(mm)
		elif(NOW-datetime.fromisoformat(dark[mm]['since'].replace('Z','+00:00'))).total_seconds()>86400:dark.pop(mm)
	log(f"ships {len(ships)} (AISStream {ais_err or E}; Digitraffic {dt_err or str(dt_n)+' ships'}), aircraft boxes {len(air)} ({air_err or E}), sanctions list {watch_err or E}");mar_err,chokes,hst=_A,[],{}
	try:
		if a.mock is None:chokes,hst,_=maritime(a.out)
		else:mar_err='Disabled for mock runs'
	except Exception as e:mar_err=short_err(e)
	rows,flags,boxes,cur=[],[],[],{'t':ISO,A:{},_D:{}}
	def flag(rule,label,sev,hot,box,lat,lon,title,detail,conf=C,subject='',value=_A,base=_A,family=_A,metric=_A):
		if metric:SKIP.add(metric)
		if rule in(W,AE)or str(subject).startswith('tk'):
			if any(f0[j]==rule and f0.get('_s')==subject for f0 in flags):return
		flags.append({_O:hashlib.sha1(f"{rule}|{box}|{subject}".encode()).hexdigest()[:12],j:rule,_b:label,_P:sev,R:conf,S:hot,D:box,_H:round(lat,3),_J:round(lon,3),_c:title,J:detail,_i:value,_Q:base,T:family or rule,'_s':subject})
	prev=state.get(A7,{});loiter_prev=set(state.get(A8,[]));cands,loiter_now={},[]
	if any_ship:
		seen_rows=set()
		for(bid,bname,hot,bb)in SHIP_BOXES:
			if not box_ok[bid]:continue
			vs=[v for v in ships.values()if v[_B]and inside(v[_B][-1][1],v[_B][-1][2],bb)];und=[v for v in vs if v[_B][-1][3]>=2];tank=[v for v in und if SHIP_CAT(v[_C])==_N];gov=[v for v in vs if v[_C]in(35,55)];m={F:len(vs),K:len(und),_h:len(tank),l:msgs.get(bid,0),q:len(gov)}
			wl=[]
			for v in vs:
				wh=watch_hit(watch,v)
				if wh:wl.append((v,wh))
				if v[_G]in seen_rows:continue
				seen_rows.add(v[_G]);t,lat,lon,sog,cog,hdg,nav=v[_B][-1];hist=tracks.get(v[_G])or[];bk=back.get(v[_G])
				rows.append({L:'ship',u:v[_G],_F:v[_F]or v[_G],_H:round(lat,5),_J:round(lon,5),'hdg':hdg if hdg not in(_A,511)else round(cog),'cog':round(cog),'spd':round(sog,1),'alt':_A,'cat':SHIP_CAT(v[_C]),D:bid,_M:hot,_m:v.get(_m,''),_n:v.get(_n),_o:v.get(_o),'nav':nav,'t':int(t),'fs':flag_state(v[_G]),'src':v.get('src','ais'),'watch':watch_label(wh)if wh else'','since':hist[0][0]if hist else int(t),'gap_h':round((int(t)-int(bk['t']))/3600,1)if bk else _A,_g:trk_text(hist,v[_B][-8:])})
			mb,nb=baseline(A,bid,l,_E);cov_bad=mb is not _A and m[l]<.5*mb;m[_V]=cov_bad
			for(met,lab)in((K,'ships under way'),(_h,'tankers under way')):
				b,nr=baseline(A,bid,met,_E)
				if b and not cov_bad and b>=8:
					r=m[met]/b
					if r<=.6:flag(A9,'Shipping drop',3 if r<=.4 else 2,hot,bid,*PIN['s:'+bid],f"{bname}: {lab} down to {m[met]} from a usual {b:g}",f"{round(100*(1-r))}% below the usual level over {nr} runs, with receiver coverage normal. Ships holding back or diverting often precede official warnings.",C,met,m[met],b,A,(A,bid,met))
					elif r>=1.7 and m[met]-b>=10:flag(AA,'Shipping surge',1,hot,bid,*PIN['s:'+bid],f"{bname}: {lab} up to {m[met]} from a usual {b:g}",'Unusual bunching; can mean queues, convoys or a reopened route.',G,met,m[met],b,A,(A,bid,met))
			gone=[c for(mm,c)in prev.items()if c[5]==bid and mm not in ships];m[w]=len(gone)
			if not cov_bad:
				for(mm,c)in prev.items():
					if c[5]==bid and mm not in ships and mm not in dark:dark[mm]={'lat':c[0],'lon':c[1],'spd':c[2],'cat':c[3],'name':c[4],'box':bid,'hot':hot,'since':ISO,'t':(tracks.get(mm)or[[int(time.time())]])[-1][0],'cog':c[6]if len(c)>6 else _A}
			if not cov_bad and gone:
				db,nr=baseline(A,bid,w,_E);tk=[c for c in gone if c[3]=='t']
				if len(gone)>=max(3,2.5*(db or 0)+2):c0=gone[0];flag(z,'AIS gone dark',2 if len(gone)<8 else 3,hot,bid,c0[0],c0[1],f"{bname}: {len(gone)} tankers or unidentified ships stopped transmitting mid-area",f"Seen under way well inside the area last run, silent now while other ships are heard normally (usual: {db if db is not _A else A0}). Includes {U.join(c[4]or AB for c in gone[:5])}.",C if db is not _A else G,'cluster',len(gone),db,A,(A,bid,w))
				for c in tk[:3]:flag(z,'Tanker gone dark',1,hot,bid,c[0],c[1],f"Tanker {c[4]or AB} stopped transmitting",f"Last seen at {c[2]} kn, {edge_km(c[0],c[1],bb):.0f} km inside the area. Dark tankers are a sanctions-evasion and shadow-fleet signal.",G,'tk'+c[4],_A,_A,A)
			for v in und:
				t,lat,lon,sog=v[_B][-1][:4]
				if sog>4 and SHIP_CAT(v[_C])in(_N,_l)and edge_km(lat,lon,bb)>max(30,sog*1.852*1.25+10)and ref.port_km(lat,lon)>25 and len(cands)<400:cands[v[_G]]=[round(lat,3),round(lon,3),round(sog),SHIP_CAT(v[_C])[0],v[_F][:24],bid,round(v[_B][-1][4])]
			onl=[v for v in vs if ref.on_land(v[_B][-1][1],v[_B][-1][2])and ref.port_km(v[_B][-1][1],v[_B][-1][2])>20];jumps=[]
			for v in vs:
				if len(v[_B])>=2:
					(t0,a0,o0,*_),(t1,a1,o1,*_)=v[_B][0],v[_B][-1];d=km(a0,o0,a1,o1)
					if d>5 and t1>t0 and d/((t1-t0)/3600)/1.852>60:jumps.append(v)
			m['spoof']=len(onl)+len(jumps)
			if len(onl)>=3 or len(jumps)>=3:v0=(onl or jumps)[0][_B][-1];flag(AC,'Ship GPS spoofing',2 if len(onl)+len(jumps)<6 else 3,hot,bid,v0[1],v0[2],f"{bname}: {len(onl)} ships reported on land, {len(jumps)} jumping implausibly",'Several ships at once reporting impossible positions points to GPS spoofing in the area, which usually precedes or accompanies military activity. Single cases are often bad transponders.',C,'spoof',len(onl)+len(jumps),_A,V)
			for v in onl[:20]:
				for rr in rows:
					if rr[u]==v[_G]:rr['flag']='position on land'
			slow=[v for v in vs if v[_B][-1][3]<1 and SHIP_CAT(v[_C])in(_N,_l)];pairs=[]
			for(i,x)in enumerate(slow):
				for y in slow[i+1:]:
					if km(x[_B][-1][1],x[_B][-1][2],y[_B][-1][1],y[_B][-1][2])<.8 and ref.port_km(x[_B][-1][1],x[_B][-1][2])>25:pairs.append((x,y))
			m[W]=len(pairs);sb,_=baseline(A,bid,W,_E)
			for(x,y)in pairs[:4]:p=x[_B][-1];lw=watch_hit(watch,x)or watch_hit(watch,y);flag(W,'Ship-to-ship transfer',min(3,(2 if sb is not _A and len(pairs)>sb+2 else 1)+(1 if lw else 0)),hot,bid,p[1],p[2],f"Possible ship-to-ship transfer: {x[_F]or x[_G]} and {y[_F]or y[_G]}",f"Two tankers stopped within 800 m of each other, more than 25 km from any port ({len(pairs)} such pairs in the area now, usual {sb if sb is not _A else AD}).{' One is on a sanctions list: '+watch_label(lw)+'.'if lw else''}",G,''.join(sorted([x[_G],y[_G]])),len(pairs),sb,A);flags and flags[-1].get('_s')==''.join(sorted([x[_G],y[_G]]))and flags[-1].__setitem__('ids',[x[_G],y[_G]])
			for(nm,chot,path)in CABLES:
				for v in vs:
					t,lat,lon,sog=v[_B][-1][:4]
					if sog<3 and seg_km(lat,lon,path)<3 and ref.port_km(lat,lon)>10:
						key=f"{v[_G]}|{nm}";loiter_now.append(key);again=key in loiter_prev;lw=watch_hit(watch,v);flag(AE,'Loitering over a cable',min(3,(2 if again else 1)+(1 if lw else 0)),chot,bid,lat,lon,f"{v[_F]or v[_G]} ({SHIP_CAT(v[_C])}) slow over {nm}",f"Moving at {sog:.1f} kn within 3 km of the route{" for at least two runs in a row"if again else""}.{' On a sanctions list: '+watch_label(lw)+'.'if lw else''} Dragged anchors caused the Baltic cable breaks of 2023 and 2024; routes are approximate.",C if again else G,key,round(sog,1),_A,_K)
						if flags and flags[-1].get('_s')==key:flags[-1]['ids']=[v[_G]]
			if gov:
				gb,_=baseline(A,bid,q,_E)
				if gb is not _A and len(gov)>=max(3,2*gb+1):p=gov[0][_B][-1];flag(AF,'Naval or coast guard surge',2,hot,bid,p[1],p[2],f"{bname}: {len(gov)} naval or law-enforcement ships broadcasting",f"Usual is {gb:g}. Most warships don't broadcast AIS, so a rise in those that do is a lower bound.",G,q,len(gov),gb,A)
			m['listed']=len(wl);m['dark24']=len([1 for c in dark.values()if c['box']==bid])
			if wl:
				lb_,_=baseline(A,bid,'listed',_E);v0=wl[0][0][_B][-1];sev=2 if lb_ is not _A and len(wl)>=max(3,1.6*lb_+2)else 1
				flag('watch_ships','Sanctioned ships present',sev,hot,bid,v0[1],v0[2],f"{bname}: {len(wl)} ship{'s'if len(wl)!=1 else''} on sanctions lists broadcasting",f"Usual: {round(lb_)if lb_ is not _A else AD}. Includes {U.join((x[0][_F]or x[0][_G])for x in wl[:5])}. Matched by IMO or MMSI against the OpenSanctions maritime list; a match is a lead, not proof of wrongdoing.",G if lb_ is _A else C,'listed',len(wl),lb_,A,(A,bid,'listed'))
			cur[A][bid]=m;ub=baseline(A,bid,K,_E);boxes.append({M:A,D:bid,_F:bname,_M:hot,_I:m[K],_Q:ub[0],N:ub[1],O:round(m[K]/ub[0],2)if ub[0]else _A,P:f"{m[_h]} tankers · {m[F]} ships in all"+(f" · {len(wl)} on sanctions lists"if wl else'')+(f" · {m['dark24']} gone dark in 24 h"if m['dark24']else'')+(' · Finnish coastal AIS only'if sig.get(bid)=='dt'else''),B:'coverage low'if cov_bad else E if ub[0]else A0})
	if not air_err:
		cells=state.get('cells',{})
		for(bid,bname,hot,bb,ctry)in AIR_BOXES:
			tref,sts=air.get(bid,(0,[]));airb=[s for s in sts if not s[8]and s[5]is not _A and s[6]is not _A];civ,mil,stale,cnt,sq=[],[],[],{c:0 for c in ctry},[]
			for s in airb:
				hx=int(s[0],16)if s[0]else 0;cs=(s[1]or'').strip();ex=s[17]if len(s)>17 and isinstance(s[17],dict)else{};role=(_a if ex.get(_U)else _A)or next((r for(a_,b_,r)in MIL_HEX if a_<=hx<=b_),_A)or next((r for(p,r)in MIL_CS.items()if cs.startswith(p)and cs[len(p):len(p)+1].isdigit()),_A);(mil if role else civ).append(s)
				if s[3]and tref-s[3]>30 and tref-s[4]<15:stale.append(s)
				if s[14]in(A1,'7600',_q):sq.append(s)
				c=ref.country(s[6],s[5],ctry)if ctry else _A
				if c:cnt[c]+=1
				rows.append({L:_D,u:s[0],_F:cs or s[0],_H:round(s[6],4),_J:round(s[5],4),'hdg':round(s[10]or 0),'spd':round((s[9]or 0)*1.944),'alt':round(s[13]or s[7]or 0),'cat':_a if role else _Y,'role':role or'',D:bid,_M:hot,'flag':'GPS degraded'if s in stale else'',_C:ex.get(_C,''),_p:ex.get(_p,''),_f:ex.get(_f,''),'vr':s[11],'t':int(s[3]or tref),_g:ex.get(_g,'')})
			m={F:len(airb),_Y:len(civ),_U:len(mil),'stale':len(stale),**{_j+k:v for(k,v)in cnt.items()}};b,nr=baseline(_D,bid,_Y,_L)
			if b and b>=10:
				r=len(civ)/b
				if r<=.6:flag('air_drop','Airspace emptying',3 if r<=.35 else 2,hot,bid,*PIN['a:'+bid],f"{bname}: civil flights down to {len(civ)} from a usual {b:g} at this hour",f"{round(100*(1-r))}% below the usual level for this time of day ({nr} runs). Airlines and regulators clear airspace ahead of strikes, often hours before any announcement.",C,_Y,len(civ),b,_D,(_D,bid,_Y))
			for c in ctry:
				cb,nr=baseline(_D,bid,_j+c,_L)
				if cb and cb>=6 and cnt[c]<=.5*cb:flag('air_avoid','Airspace avoidance',3 if cnt[c]<=.25*cb else 2,hot,bid,*PIN['a:'+bid],f"Flights over {c} down to {cnt[c]} from a usual {cb:g}","Traffic is routing around this country's airspace while flying elsewhere in the area.",C,c,cnt[c],cb,_D,(_D,bid,_j+c))
			mb,_=baseline(_D,bid,_U,_L)
			if mil and(mb is _A and len(mil)>=4 or mb is not _A and len(mil)>=max(4,2*mb+2)):kinds=sorted({next((r for(p,r)in MIL_CS.items()if(x[1]or'').startswith(p)),_a)for x in mil});flag('mil_air','Military air activity',2 if mb is not _A else 1,hot,bid,mil[0][6],mil[0][5],f"{bname}: {len(mil)} military aircraft visible ({U.join(kinds[:4])})",f"Usual is {round(mb)if mb is not _A else AD}. Only aircraft that broadcast are seen, so this is a lower bound; surveillance and tanker tracks clustering near a border often precede operations.",G if mb is _A else C,_U,len(mil),mb,_D,(_D,bid,_U))
			for s in sq:lab={A1:'hijack','7600':'radio failure',_q:'general emergency'}[s[14]];flag(_e,'Emergency squawk',3 if s[14]==A1 else 2,hot,bid,s[6],s[5],f"{(s[1]or s[0]).strip()} squawking {s[14]} ({lab})","Transponder emergency code. Usually a technical or medical issue; worth checking against the area's situation.",'High',s[0],_A,_A,_e)
			g={}
			for s in airb:
				k=f"{math.floor(s[6])},{math.floor(s[5])}";g.setdefault(k,[0,0])[0]+=1
				if s in stale:g[k][1]+=1
			for(k,(n,st_))in g.items():
				if n<3:continue
				share=st_/n;ema,seen_n=cells.get(k,[.0,0])
				if n>=5 and st_>=3 and share>=.3:chronic=seen_n>=24 and ema>=.3;la,lo=(int(x)+.5 for x in k.split(','));flag(V,'GPS jamming',1 if chronic else 2,hot,bid,la,lo,f"{bname}: {st_} of {n} aircraft near {la:.1f}°, {lo:.1f}° reported a degraded or missing GPS position",'Aircraft reported low navigation accuracy or stopped reporting positions while still transmitting, the usual sign of GPS jamming. '+('This cell is jammed most of the time, so this is a persistent pattern rather than a change.'if chronic else'This is new or stronger than usual here.'if seen_n>=24 else'Too few past runs to say whether this is usual here.'),G if chronic or seen_n<24 else C,k,round(share,2),round(ema,2)if seen_n>=24 else _A,V)
				ema=share if seen_n==0 else ema+.05*(share-ema)
				if ema>=.05 or seen_n>=1:cells[k]=[round(ema,3),seen_n+1]
				if ema<.05 and seen_n>48:cells.pop(k,_A)
			cur[_D][bid]=m;boxes.append({M:AG,D:bid,_F:bname,_M:hot,_I:len(civ),_Q:b,N:nr,O:round(len(civ)/b,2)if b else _A,P:f"{len(mil)} military · {len(stale)} with degraded GPS",B:E if b else A0})
		state['cells']=cells
	for c in chokes:
		if c[_I]is _A or not c[_W]or c[_W]<10 or not c[_H]:continue
		r=c[_I]/c[_W]
		if r<=.6:flag(X,'Chokepoint transits down',3 if r<=.35 else 2,c[_M]or'global','pw:'+c[_O],c[_H],c[_J],f"{c[_b]}: {c[_I]} transits on {c[_S]}, against {c[_W]:g} a day over the last 30 days",'IMF PortWatch daily count from AIS, published with a lag of a few days. A sharp fall usually follows an attack, a warning or insurers pulling cover.','High',c[_O],c[_I],c[_W],A)
	if hst and hst.get(_s)and hst.get('holding')and hst[_s]>=15 and(hst.get(_r)or 0)<=10:0
	# PortWatch reports lag. Navigation anomalies may use the same
	# transponders as traffic counts, so group by feed, not alert type.
	ship_rules={X,A9,AA,z,AC,W,AE,AF,'watch_ships'}
	by={}
	for f in flags:
		if f[_P]<2 or f[j]==X or f[T]==_e:continue
		source='ships' if f[j] in ship_rules else 'aircraft'
		by.setdefault(f[S],{})[source]=f
	for hot,sources in by.items():
		if len(sources)<2:continue
		f0=sources['ships']
		flag(Y,'Signals converging',3,hot,f0[D],f0[_H],f0[_J],
		     'Ship and aircraft alerts in the same collection run',
		     'Check coverage and timing. These alerts may have different causes.',C,'conv',2,_A,Y)
	old=state.get('flags',{});seen={}
	for f in flags:
		o=old.get(f[_O]);live=o and o.get(B)in(H,Q);f[Z]=o[Z]if live else ISO;f[I]=o[I]+1 if live else 1;f[AH],f[B]=ISO,H
		if f[I]>=3 and f[R]==G:f[R]=C
		seen[f[_O]]=f
	for(k,o)in old.items():
		if k in seen:continue
		r=o.get(j);failed=r==X and mar_err or r in ship_rules and r!=X and not box_ok.get(o.get(D),_E)or air_err and r not in ship_rules and r!=Y or r==Y and(not any_ship or air_err)
		if r in (A9,AA,z,Y) and cur[A].get(o.get(D),{}).get(_V):failed=True
		if r in (z,W,AE,AC) and not ref.ports and not ref.offline:failed=True
		if r=='watch_ships' and not watch:failed=True
		if r==Y and not box_ok.get(o.get(D)):failed=True
		if failed and o.get(B)in(H,Q):seen[k]={**o,B:Q};continue
		if o.get(B)in(H,Q):o={**o,B:A2,h:ISO}
		if o.get(B)==A2 and(NOW-datetime.fromisoformat(o[h].replace('Z','+00:00'))).total_seconds()<86400:seen[k]=o
	boxes.insert(0,{M:A3,_X:ISO,D:'ais',_F:'AISStream.io (ships)',_M:'',_I:sum(1 for v in ships.values()if v.get('src')!='dt'),_Q:_A,N:state.get(F,0)+1,O:_A,P:f"{sum(msgs.values())} position messages in {a.ais_seconds} s"if not ais_err else ais_err,B:'waiting'if ais_err==A6 else A4 if ais_err else E});boxes.insert(1,{M:A3,_X:ISO,D:'digitraffic',_F:'Digitraffic (Finnish coastal AIS, ships)',_M:'',_I:dt_n,_Q:_A,N:state.get(F,0)+1,O:_A,P:dt_err or f"{dt_n} ships heard in the last 30 min · Gulf of Finland, no key needed",B:A4 if dt_err else E if dt_n else'waiting'});boxes.insert(0,{M:A3,_X:ISO,D:'portwatch',_F:'Shipping flows (IMF PortWatch, straits.live)',_M:'',_I:len(chokes),_Q:_A,N:state.get(F,0)+1,O:_A,P:mar_err or f"Hormuz AIS snapshot {hst.get("as_of","")[:16].replace("T"," ")} UTC; daily transits to {chokes[0][_S]if chokes else"?"}",B:A4 if mar_err else E});boxes.insert(2,{M:A3,_X:ISO,D:AI,_F:'Aircraft (adsb.lol, OpenSky fallback)',_M:'',_I:sum(len(v[1])for v in air.values()),_Q:_A,N:state.get(F,0)+1,O:_A,P:air_err or f"{auth} access{U+str(credits)+" credits left today"if credits else""}",B:A4 if air_err else E})
	if any_ship:state[A7]={mm:c for(mm,c)in cands.items()};state[A8]=loiter_now
	for b in SHIP_BOXES:
		if not box_ok[b[0]]:cur[A][b[0]]={_V:_L}
	state['dark']=dark
	for(mm,c)in dark.items():
		hist=tracks.get(mm)or[];wh=watch_hit(watch,{_G:mm})
		rows.append({L:'dark',u:mm,_F:c.get('name')or mm,_H:c['lat'],_J:c['lon'],'hdg':c.get('cog')or 0,'cog':c.get('cog')or 0,'spd':c.get('spd')or 0,'alt':_A,'cat':{'t':_N,'u':_l}.get(c.get('cat'),'other'),D:c['box'],_M:c.get('hot',''),'t':int(c.get('t')or 0),'fs':flag_state(mm),'src':'','watch':watch_label(wh)if wh else'','since':c['since'],'flag':'AIS off','checked':box_ok.get(c['box'],_E),_g:trk_text(hist,[])})
	feeds_w={M:A3,_X:ISO,D:'watch',_F:'Sanctions list (OpenSanctions maritime)',_M:'',_I:(watch or{}).get('n',0),_Q:_A,N:state.get(F,0)+1,O:_A,P:(f"{(watch or{}).get('n',0)} listed vessels, list from {str((watch or{}).get('at',''))[:10]}"+(f" (refresh failed: {watch_err})"if watch_err else''))if watch else watch_err or'',B:E if watch else A4};boxes.insert(3,feeds_w);fo={'portwatch':0,'ais':1,'digitraffic':2,'watch':3,AI:4};boxes.sort(key=lambda r:fo.get(r[D],9)if r[M]==A3 else 10)
	last_success = state.setdefault('last_success', {})
	for feed in boxes:
		if feed[M] != A3:
			continue
		if mode == 'mock':
			feed['mock'] = True
			feed[_F] = 'Simulated · ' + feed[_F]
		source = feed[D]
		if source == 'watch':
			last_success[source] = (watch or {}).get('at') or last_success.get(source)
		elif feed[B] == E:
			last_success[source] = ISO
		feed['last_success'] = last_success.get(source)
	if air_err:
		for b in AIR_BOXES:cur[_D][b[0]]={_V:_L}
	for kind in(A,_D):
		for(bid,m)in cur[kind].items():
			if not m.get(_V):learn(kind,bid,m)
	state['base']=BASE;state[F]=state.get(F,0)+1;state.pop(I,_A)
	for f in seen.values():f[J]=(f.get(J)or'')[:240];f.pop('_s',_A)
	state['flags']={k:{x:f.get(x)for x in(j,_b,_P,R,S,D,_H,_J,_c,J,_i,_Q,T,Z,AH,I,B,h)}for(k,f)in seen.items()};state['version']=VERSION;state['updated']=ISO;order={H:0,Q:1,A2:2};frows=sorted(seen.values(),key=lambda f:(order[f[B]],-f[_P],f[Z]))
	for f in frows:f.setdefault(h,_A);f.setdefault(J,'')
	rows.sort(key=lambda r:(r[L],r[D]))
	for(nm,data)in(('traffic',rows[:4500]),('traffic_flags',frows),('traffic_boxes',boxes)):json.dump({'rows':data},open(os.path.join(a.out,nm+'.json'),'w'),separators=(',',':'))
	import tempfile
	target = os.path.join(a.out, A5)
	with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=a.out, delete=False) as pending:
		try:
			json.dump(state, pending, separators=(',', ':'), ensure_ascii=False)
			pending.close()
			os.replace(pending.name, target)
		finally:
			if os.path.exists(pending.name):
				os.unlink(pending.name)
	act=[f for f in frows if f[B]==H];print(json.dumps({_X:ISO,A:sum(1 for r in rows if r[L]=='ship'),'dark':sum(1 for r in rows if r[L]=='dark'),'listed':sum(1 for r in rows if r.get('watch')),AG:sum(1 for r in rows if r[L]==_D),'ais':ais_err or E,'digitraffic':dt_err or(E if dt_n else'no ships heard'),'sanctions_list':watch_err or E,AI:air_err or E,'shipping_flows':mar_err or E,'active_flags':len(act),'top':[f"[{f[_P]}] {f[_c]}"for f in act[:8]],I:state[F]}))
if __name__=='__main__':main()
