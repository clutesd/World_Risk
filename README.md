# World Risk

A live dashboard of world risk today: hotspots, forecasts with a scored track record, Persian- and English-language evidence, shipping flows through the main chokepoints, and an hourly watch of ship (AIS) and aircraft (ADS-B) traffic that highlights patterns for investigation.

The live version runs as a Claude data artifact. This repository is a copy of its page and scripts plus the collector that feeds it, taken on 16 December 2026.

## What's here

```
dashboard/
  index.html     page layout, styles, KPIs, hotspot/forecast/evidence tables, scoring
  map3d.js       world map and the 3D terrain view of each hotspot (WebGL)
  fx.js          3D models and effects: site structures, ships, ports, water, missiles
  city.js        generated city blocks inside real urban footprints
  landmarks.js   24 named landmarks modelled from published dimensions
  live.js        live ship and aircraft markers, tracks, 24-hour replay, dark-vessel rings
  flows.js       chokepoint transits, Brent, Gulf AIS snapshot (IMF PortWatch via straits.live)
collector/
  collector.py   hourly AIS / ADS-B / sanctions / shipping-flow collector and anomaly rules
  requirements.txt
docs/
  scheduled-tasks.md
```

## Running the dashboard

From the repository root, run `python3 dashboard/build.py` and open **World_Risk.html** in a browser. The build downloads D3 7.9.0 once per build. For an offline build, pass `--d3 path/to/d3.min.js` with a trusted D3 7 browser bundle. The resulting file works without a server. The original `dashboard/index.html` still expects the hosted artifact runtime.

The default report is a simulation. To use your own records, run `python3 dashboard/build.py --data out --output report.html`. Supply a nonempty `hotspots.json` and any companion datasets listed in `dashboard/build.py` as arrays of records or objects containing a rows array. See `dashboard/example.json` for field names. The collector supplies traffic and shipping data only. Provide assessments, forecasts, evidence and map locations separately. No sample records are added to your exports. The default coastline is simplified public-domain Natural Earth 1:110m land. Supply a GeoJSON FeatureCollection in `basemap.json` to replace it.

Rebuild after each update. The HTML contains all supplied report records, including positions. Review them before sharing. Feed age and open forecast windows follow the viewing device clock. Terrain tours require exported terrain grids. With locations alone, map markers open filtered evidence.

Run checks with Python 3.12+ and Node using `python3 -m unittest discover -s tests` and `node --test tests/dashboard.test.cjs`.

## Running the collector

```bash
pip install -r collector/requirements.txt
export AISSTREAM_KEY=...            # optional; free key from aisstream.io
export OPENSKY_CLIENT_ID=...        # optional; only used if adsb.lol fails
export OPENSKY_CLIENT_SECRET=...
python3 collector/collector.py --state out/traffic_state.json --out out/
```

It writes `traffic.json`, `traffic_flags.json`, `traffic_boxes.json`, the shipping-flow files and an updated `traffic_state.json` into `out/`. Reuse the output state path on every run. A missing file starts a new history. Invalid or unreadable state stops collection so the history can be recovered. The dashboard marks hourly feeds stale after 90 minutes, allowing 30 minutes for collection and publishing. Run it hourly; usual levels take about a day to form. `--mock N` runs offline on synthetic data. Use a separate output directory for mock runs. Older unmarked history is treated as live. A convergence flag requires ship and aircraft alerts in the same run and excludes lagged PortWatch counts.

Keys are read from environment variables only. Never commit them.

## Data sources

- Ships: AISStream.io (key), Finland's Digitraffic coastal AIS (no key)
- Aircraft: adsb.lol, OpenSky Network as fallback
- Sanctioned vessels: OpenSanctions maritime list (CC BY-NC 4.0, non-commercial use)
- Shipping flows: IMF PortWatch daily transits, Brent/WTI and incident log via the straits.live GitHub mirror
- Terrain and reference: ETOPO1, Natural Earth

## Limits

Hotspot levels and forecasts are analyst judgements, not measurements. Volunteer receiver coverage is thin in parts of the Gulf, Red Sea and Iran; most warships and many military aircraft don't broadcast; AIS and ADS-B can be spoofed. Each flag is a lead to check, not a confirmed event. City blocks and animated activity in the 3D views are illustrative; only the live markers are real reported positions. This is a decision aid, not advice.
