"""Photograph figview scenes. usage: figshot.py OUTDIR WxH "name:x,y,z,lx,ly,lz[,fov]" ... (builds must already be in build/figview)"""
import os, sys, threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
out, size = sys.argv[1], sys.argv[2]
w, h = [int(v) for v in size.split("x")]
root = os.environ.get("FIGVIEW", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "build", "figview"))
os.makedirs(out, exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
handler = functools.partial(Quiet, directory=root)
srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    page = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=1).new_page()
    problems = []
    page.on("console", lambda m: problems.append(m.text) if m.type in ("error", "warning") and "GPU stall" not in m.text else None)
    page.on("pageerror", lambda e: problems.append(str(e)))
    page.goto(f"http://127.0.0.1:{port}/index.html")
    page.wait_for_function("window.__ready === true", timeout=120000)
    for spec in sys.argv[3:]:
        name, nums = spec.split(":")
        page.evaluate("v => window.shot(v)", [float(x) for x in nums.split(",")])
        page.wait_for_timeout(150)
        page.screenshot(path=f"{out}/{name}.png")
    print("problems:", problems[:6])
    b.close()
srv.shutdown()
