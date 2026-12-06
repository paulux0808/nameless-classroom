#!/usr/bin/env python3
"""Screenshot the viewpoints at phone sizes. usage: shoot.py URL OUTDIR [view,view...] [shape...]"""
import sys
import time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
views = sys.argv[3].split(",") if len(sys.argv) > 3 else ["home", "diary", "box", "telescope", "board", "frames", "teacher", "stars"]
shapes = sys.argv[4:] or ["portrait", "landscape"]
SIZES = {"portrait": (390, 780), "landscape": (780, 360), "tablet": (1024, 720)}
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=ARGS)
    for shape in shapes:
        w, h = SIZES[shape]
        page = browser.new_page(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=True, is_mobile=True)
        problems = []
        page.on("console", lambda m: problems.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e: problems.append(f"pageerror: {e}"))
        t0 = time.time()
        page.goto(url + "?debug=1")
        page.wait_for_function("window.__nc !== undefined", timeout=90000)
        print(f"{shape}: ready in {time.time() - t0:.1f}s")
        page.screenshot(path=f"{out}/{shape}-intro.png")
        page.locator(".panel button.primary").first.click()
        page.wait_for_timeout(4200)  # let the opening tip fade
        for view in views:
            page.evaluate(f"window.__nc.go('{view}'); 0")
            page.evaluate("window.__nc.invalidate()")
            page.wait_for_timeout(2600)
            page.screenshot(path=f"{out}/{shape}-{view}.png")
        print(shape, page.evaluate("JSON.stringify(window.__nc.info())"))
        for line in problems[:12]:
            print("  ", line[:300])
        page.close()
    browser.close()
