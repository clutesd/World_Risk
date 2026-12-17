import json
import runpy
import tempfile
import unittest
from pathlib import Path
from types import SimpleNamespace

builder = runpy.run_path(str(Path(__file__).resolve().parents[1] / "dashboard/build.py"))


class SnapshotTest(unittest.TestCase):
    def test_no_sample_fallback_for_missing_exports(self):
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaisesRegex(ValueError, "hotspots"):
                builder["load_snapshot"](Path(tmp))

    def test_embeds_scripts_and_only_report_data(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            (folder / "traffic_state.json").write_text('{"secret":"private history"}')
            (folder / "hotspots.json").write_text(json.dumps({"rows": [
                {"name": "</ScRiPt><script>bad()</script>"}
            ]}))
            d3 = folder / "d3.js"
            d3.write_text("// local dependency")
            output = folder / "report.html"
            builder["build"](SimpleNamespace(data=folder, d3=d3, output=output))
            page = output.read_text(encoding="utf-8")
            self.assertNotIn("private history", page)
            self.assertNotIn("<script>bad()", page)
            self.assertNotIn("<script src=", page)
            self.assertIn("Offline snapshot", page)
            self.assertNotIn("Sample shipping feed", page)

    def test_sample_has_map_and_separate_forecast_windows(self):
        data = builder["load_snapshot"](None)
        self.assertTrue(data["basemap"]["features"])
        self.assertGreater(len({r["closes_3m"] for r in data["forecasts"]}), 1)
