"""
Local FastAPI / standard HTTP server for testing backend endpoints locally or in dev.
Routes match API Gateway paths:
POST /briefs
GET  /match?brief_id=...
POST /creators
GET  /creators
POST /deals
PATCH /deals/{deal_id}
GET  /tracker?phone=...
"""
from http.server import HTTPServer, BaseHTTPRequestHandler
import json
import urllib.parse
import os
import sys

# Ensure lambda folder is on sys.path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from brief import lambda_handler as brief_handler
from creator import lambda_handler as creator_handler
from match import lambda_handler as match_handler
from dealpack import lambda_handler as dealpack_handler
from tracker import lambda_handler as tracker_handler

class LocalReachHandler(BaseHTTPRequestHandler):
    def _send_lambda_response(self, res):
        status = res.get("statusCode", 200)
        headers = res.get("headers", {})
        body = res.get("body", "")

        self.send_response(status)
        for k, v in headers.items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(body.encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "*")
        self.send_header("Access-Control-Allow-Methods", "OPTIONS,GET,POST,PUT,PATCH,DELETE")
        self.end_headers()

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        qs = urllib.parse.parse_qs(parsed.query)
        params = {k: v[0] if len(v) == 1 else v for k, v in qs.items()}

        event = {
            "httpMethod": "GET",
            "path": path,
            "queryStringParameters": params
        }

        if path.startswith("/match"):
            res = match_handler(event, None)
            self._send_lambda_response(res)
        elif path.startswith("/creators"):
            res = creator_handler(event, None)
            self._send_lambda_response(res)
        elif path.startswith("/briefs"):
            res = brief_handler(event, None)
            self._send_lambda_response(res)
        elif path.startswith("/tracker"):
            res = tracker_handler(event, None)
            self._send_lambda_response(res)
        else:
            self._send_lambda_response({"statusCode": 404, "body": json.dumps({"error": "Not found"})})

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else ""

        event = {
            "httpMethod": "POST",
            "path": path,
            "body": body
        }

        if path == "/briefs":
            res = brief_handler(event, None)
            self._send_lambda_response(res)
        elif path == "/creators":
            res = creator_handler(event, None)
            self._send_lambda_response(res)
        elif path == "/deals":
            res = dealpack_handler(event, None)
            self._send_lambda_response(res)
        else:
            self._send_lambda_response({"statusCode": 404, "body": json.dumps({"error": "Not found"})})

    def do_PATCH(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path
        content_length = int(self.headers.get("Content-Length", 0))
        body = self.rfile.read(content_length).decode("utf-8") if content_length > 0 else ""

        path_parts = path.strip("/").split("/")
        deal_id = path_parts[1] if len(path_parts) > 1 and path_parts[0] == "deals" else None

        event = {
            "httpMethod": "PATCH",
            "path": path,
            "pathParameters": {"deal_id": deal_id} if deal_id else {},
            "body": body
        }

        if path.startswith("/deals"):
            res = dealpack_handler(event, None)
            self._send_lambda_response(res)
        else:
            self._send_lambda_response({"statusCode": 404, "body": json.dumps({"error": "Not found"})})

def run(port=8000):
    server_address = ('', port)
    httpd = HTTPServer(server_address, LocalReachHandler)
    print(f"LocalReach Local API Server running on http://127.0.0.1:{port}")
    httpd.serve_forever()

if __name__ == '__main__':
    run()
