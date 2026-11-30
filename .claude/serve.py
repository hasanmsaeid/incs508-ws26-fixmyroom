import http.server
import socketserver
import functools

handler = functools.partial(
    http.server.SimpleHTTPRequestHandler,
    directory="/Users/hasan/Downloads/incs508-ws26-fixmyroom",
)

with socketserver.TCPServer(("127.0.0.1", 8743), handler) as httpd:
    httpd.serve_forever()
