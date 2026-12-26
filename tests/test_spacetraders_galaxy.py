from copy import deepcopy
import unittest

from tools.spacetraders_galaxy import collect


class ResetIndex(unittest.TestCase):
    def setUp(self):
        self.status = {"resetDate": "2030-01-01", "serverResets": {"next": "2030-02-01T00:00:00Z"},
                       "stats": {"systems": 21}}
        self.rows = [{"symbol": f"X1-S{i}", "x": -i, "y": i, "type": "RED_STAR",
                      "waypoints": [], "unrelated": "discard"} for i in range(21)]
        self.calls = []

    def read(self, path):
        self.calls.append(path)
        if not path:
            return deepcopy(self.status)
        page = len(self.calls) - 1
        self.assertEqual(path, f"systems?page={page}&limit=20")
        return {"meta": {"page": page, "limit": 20, "total": 21},
                "data": self.rows[(page-1)*20:page*20]}

    def test_minimal_projection_and_stable_reset(self):
        result = collect(self.read, lambda: 1893499200)
        self.assertEqual(len(self.calls), 4)
        self.assertEqual(len(result["stars"]), 21)
        self.assertEqual(result["stars"][0], ["X1-S0", 0, 0, "RED_STAR"])
        self.assertFalse(any("discard" in row for row in result["stars"]))

    def test_incomplete_duplicate_and_reset_change_fail(self):
        self.rows[-1] = self.rows[0]
        with self.assertRaises(ValueError):
            collect(self.read, lambda: 1893499200)
        self.calls.clear()
        self.rows.pop()
        with self.assertRaises(ValueError):
            collect(self.read, lambda: 1893499200)
        self.setUp()
        def reset_during(path):
            data = self.read(path)
            if len(self.calls) == 4:
                data["resetDate"] = "2030-01-02"
            return data
        with self.assertRaises(ValueError):
            collect(reset_during, lambda: 1893499200)
