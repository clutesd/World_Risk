import io
import json
import runpy
import sys
import tempfile
import unittest
from contextlib import redirect_stderr, redirect_stdout
from pathlib import Path
from unittest.mock import patch

COLLECTOR = Path(__file__).resolve().parents[1] / "collector" / "collector.py"


class HistoryTest(unittest.TestCase):
    def collect(self, directory, *args):
        argv = [str(COLLECTOR), "--mock", "1", "--out", str(directory), *args]
        with patch.object(sys, "argv", argv), patch("urllib.request.urlopen", side_effect=OSError("offline")) as network:
            with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
                runpy.run_path(str(COLLECTOR), run_name="__main__")

            network.assert_not_called()

    def test_mock_cannot_overwrite_live_history(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "traffic_state.json"
            path.write_text('{"n":42}')
            with self.assertRaises(SystemExit):
                self.collect(directory)
            self.assertEqual(json.loads(path.read_text()), {"n":42})

    def test_history_survives_repeated_runs_and_invalid_json(self):
        with tempfile.TemporaryDirectory() as directory:
            state = Path(directory) / "traffic_state.json"
            self.collect(directory)
            self.collect(directory)
            self.collect(directory, "--state", str(state))
            self.assertEqual(json.loads(state.read_text())["n"], 3)
            state.write_text("{")
            with self.assertRaises(SystemExit) as error:
                self.collect(directory)
            self.assertEqual(error.exception.code, 2)
            self.assertEqual(state.read_text(), "{")
