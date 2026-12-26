import contextlib
import io
import unittest
from email.message import Message
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from unittest.mock import patch
from urllib.request import Request, build_opener

from tools import spacetraders_preflight as review


class Reply(io.BytesIO):
    def __init__(self, status=204, headers=None, body=b""):
        super().__init__(body)
        self.status = status
        self.headers = Message()
        for name, value in (headers or ()):
            self.headers[name] = value


CORS = [
    ("Access-Control-Allow-Origin", review.LOCAL),
    ("Access-Control-Allow-Methods", "POST, GET"),
    ("Access-Control-Allow-Headers", "Content-Type, AUTHORIZATION"),
]


class OriginReview(unittest.TestCase):
    def test_only_four_options_even_on_success(self):
        calls = []

        class Receiver:
            def open(self, req, timeout):
                calls.append((req, timeout))
                return Reply(headers=CORS)

        with patch.object(review.time, "sleep"), contextlib.redirect_stdout(io.StringIO()):
            review.preflight(review.LOCAL, Receiver())
        self.assertEqual([req.full_url for req, _ in calls], [review.API + p for _, p in review.READS])
        for req, timeout in calls:
            self.assertEqual(timeout, 12)
            self.assertEqual(req.get_method(), "OPTIONS")
            self.assertIsNone(req.data)
            self.assertEqual({k.lower(): v for k, v in req.header_items()}, {
                "origin": review.LOCAL, "access-control-request-method": "GET",
                "access-control-request-headers": "authorization"})

    def test_cors_and_fail_closed(self):
        wildcard_origin = [("Access-Control-Allow-Origin", "*"), *CORS[1:]]
        review.cors_verdict(200, Reply(headers=wildcard_origin).headers, review.LOCAL)
        for status, headers in [
            (200, CORS[:2]), (200, [*CORS[:2], ("Access-Control-Allow-Headers", "*")]),
            (200, [CORS[0], ("Access-Control-Allow-Methods", "get"), CORS[2]]),
            (200, [CORS[0], ("Access-Control-Allow-Methods", "POST"), CORS[2]]),
            (200, [("Access-Control-Allow-Origin", "null"), *CORS[1:]]),
            (200, [*CORS, CORS[0]]), (302, CORS), (401, CORS), (429, CORS), (502, CORS)
        ]:
            with self.subTest(status=status, headers=headers), self.assertRaises(review.CheckFailed):
                review.cors_verdict(status, Reply(headers=headers).headers, review.LOCAL)

    def test_refuses_shared_or_ambiguous_hosts_before_transport(self):
        for host in ["https://jmbjr.github.io", "https://a.pages.dev/path",
                     "https://a.pages.dev:443", "https://a.pages.dev?x", "https://a.pages.dev#x",
                     "https://user@a.pages.dev", "https://preview.a.pages.dev",
                     "https://branch--a.netlify.app", "http://a.pages.dev", "null"]:
            with self.subTest(host=host), self.assertRaises(review.CheckFailed):
                review.preflight(host, None)
        review.check_origin("https://candidate.pages.dev")
        review.check_origin("https://candidate.netlify.app")

    def test_real_http_redirect_sends_no_followup(self):
        calls = []

        class Fixture(BaseHTTPRequestHandler):
            def do_OPTIONS(self):
                calls.append(self.command)
                self.send_response(302)
                self.send_header("Location", "/other")
                self.end_headers()

            def do_GET(self):
                calls.append(self.command)
                self.send_error(405)

            def log_message(self, *args):
                pass

        with HTTPServer(("127.0.0.1", 0), Fixture) as server:
            thread = Thread(target=server.serve_forever, daemon=True)
            thread.start()
            try:
                req = Request(f"http://127.0.0.1:{server.server_port}/probe", method="OPTIONS")
                with review.response_for(req, build_opener(review.StopRedirect())) as reply:
                    self.assertEqual(reply.status, 302)
            finally:
                server.shutdown()
                thread.join()
        self.assertEqual(calls, ["OPTIONS"])

    def test_site_checks_entry_and_error_content_and_policy(self):
        origin = "https://fixture.pages.dev"
        headers = [("Content-Type", "text/html")] + [
            line.strip().split(": ", 1)
            for line in (review.PROBE / "_headers").read_text().splitlines()[1:]
        ]
        index = (review.PROBE / "index.html").read_bytes()
        missing = (review.PROBE / "404.html").read_bytes()
        self.assertEqual({f.name for f in review.PROBE.iterdir()}, {"index.html", "_headers", "404.html"})
        self.assertNotRegex((index + missing).lower(), b"<(?:script|form|input|iframe)|https?://")
        self.assertIn("connect-src 'none'", dict(headers)["Content-Security-Policy"])
        for failure in ["", "injected", "cookie", "missing-policy", "soft-404"]:
            class Site:
                def open(self, req, timeout):
                    self_test.assertEqual(req.get_method(), "GET")
                    self_test.assertEqual(req.header_items(), [])
                    if req.full_url == origin + "/":
                        return Reply(200, headers, index)
                    self_test.assertEqual(req.full_url, origin + "/st2b-missing-check")
                    if failure == "cookie":
                        return Reply(404, [*headers, ("Set-Cookie", "fixture")], missing)
                    if failure == "missing-policy":
                        return Reply(404, headers[:1], missing)
                    return Reply(200 if failure == "soft-404" else 404, headers,
                                 missing + b"changed" if failure == "injected" else missing)
            self_test = self
            with self.subTest(failure=failure), contextlib.redirect_stdout(io.StringIO()):
                if failure:
                    with self.assertRaises(review.CheckFailed):
                        review.check_site(origin, Site())
                else:
                    review.check_site(origin, Site())

    def test_failures_stop_without_echo_or_retry(self):
        class Denied:
            calls = 0

            def open(self, req, timeout):
                self.calls += 1
                return Reply(429, [("X-Error", "planted-marker")], b"planted-marker")

        denied = Denied()
        output = io.StringIO()
        with patch.object(review, "build_opener", return_value=denied), \
             contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            self.assertEqual(review.main(["preflight", review.LOCAL]), 1)
        self.assertEqual(denied.calls, 1)
        self.assertNotIn("planted-marker", output.getvalue())
