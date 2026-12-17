"""Package the dashboard and one dataset snapshot as an offline HTML file."""
import argparse
import json
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parent
SOURCES = ("hotspots places terrain sites features activity indicators forecasts forecast_log "
           "history traffic traffic_flags traffic_boxes chokepoints hormuz_status "
           "hormuz_transits oil_daily ship_events").split()


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def load_snapshot(directory):
    if directory is None:
        data = read_json(ROOT / "example.json")
    else:
        data = {}
        for key in SOURCES:
            path = directory / (key + ".json")
            if path.exists():
                rows = read_json(path)
                if isinstance(rows, dict):
                    rows = rows.get("rows")
                if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
                    raise ValueError(f"{path} must contain an array of records")
                data[key] = rows
        if not data.get("hotspots"):
            raise ValueError("A snapshot requires a nonempty hotspots.json")
    for key in SOURCES:
        data.setdefault(key, [])
    basemap = directory / "basemap.json" if directory else None
    data["basemap"] = read_json(basemap if basemap and basemap.exists() else ROOT / "land.json")
    return data


def script(code):
    return "<script>" + code.replace("</script", r"<\/script") + "</script>\n"


def build(args):
    data = load_snapshot(args.data)
    snapshot = json.dumps(data, allow_nan=False, separators=(",", ":")).replace("<", "\\u003c")
    if args.d3:
        library = args.d3.read_text(encoding="utf-8")
    else:
        with urlopen("https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js", timeout=30) as response:
            library = response.read().decode()
    page = (ROOT / "index.html").read_text(encoding="utf-8")
    for name in ("fx", "city", "landmarks", "map3d", "live", "flows"):
        source = (ROOT / (name + ".js")).read_text(encoding="utf-8")
        page = page.replace(f'<script src="{name}.js"></script>', script(source))
    label = "Offline snapshot" if args.data else "Sample data · illustrative only"
    if any(row.get("mock") for row in data["traffic_boxes"]):
        label = "Offline snapshot · simulated traffic"
    page = page.replace("World risk today", "World Risk").replace("Live traffic watch", "Traffic snapshot")
    page = page.replace(" · Persian and English reporting · Geopolitics, cyber and AI.", " · This report does not refresh automatically.")
    if not args.data:
        page = page.replace("Shipping flows, from public data", "Shipping flows · simulated")
        page = page.replace("Traffic snapshot</h2>", "Traffic snapshot · simulated</h2>")
    page = page.replace("<header id=\"top\">", f'<header id="top"><strong class="wr-source">{label}</strong>')
    prefix = ('<!doctype html><html lang="en"><meta charset="utf-8">'
              '<meta name="viewport" content="width=device-width, initial-scale=1">'
              '<title>World Risk</title><style>body{margin:0;background:#f2f6f8}</style><body>')
    runtime = (ROOT / "standalone.js").read_text(encoding="utf-8")
    output = prefix + script(library) + script("const snapshot = " + snapshot + ";\n" + runtime)
    output += page + script("dash.start()") + "</body></html>"
    args.output.write_text(output, encoding="utf-8")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data", type=Path, help="Directory of exported JSON datasets")
    parser.add_argument("--output", type=Path, default=Path("World_Risk.html"))
    parser.add_argument("--d3", type=Path, help="Local D3 browser bundle for offline builds")
    build(parser.parse_args())
