#!/usr/bin/env python3
"""Open every sheet of Part 3 in each screen shape and report anything that spills sideways or runs off the bottom.
usage: shapes3.py URL OUTDIR [shape ...]"""
import os, sys, time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
SIZES = {"portrait": (390, 780), "landscape": (780, 360), "small": (320, 568), "tablet": (1024, 720)}
shapes = sys.argv[3:] or list(SIZES)
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
# (name, how to open it). Puzzles first, then the paper and the road.
SHEETS = [
    ("books", "window.__p3.open('books')"),
    ("piles", "window.__p3.open('dirichlet')"),
    ("waves", "window.__p3.open('encke')"),
    ("compass", "window.__p3.open('steiner')"),
    ("roots", "window.__p3.open('crelle')"),
    ("letters", "window.__p3.setStage(5); window.__p3.letters()"),
    ("places", "window.__p3.places()"),
    ("petition", "window.__p3.petition()"),
    ("note", "window.__p3.paper('note')"),
    ("pamphlet", "window.__p3.paper('pamphlet')"),
    ("appointment", "window.__p3.appointment()"),
    ("journey", "window.__p3.journey()"),
]
bad = []
MEASURE = """() => {
  const panel = document.querySelector('.panel');
  if (!panel) return null;
  const pr = panel.getBoundingClientRect();
  const over = [];
  for (const e of panel.querySelectorAll('*')) {
    const r = e.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    let p = e.parentElement, clipped = false;
    while (p && p !== panel) { const cs = getComputedStyle(p); if (/(auto|scroll|hidden)/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 1) { clipped = true; break; } p = p.parentElement; }
    if (!clipped && (r.right > pr.right + 1.5 || r.left < pr.left - 1.5)) over.push((e.className || e.tagName) + ':' + Math.round(r.left) + '-' + Math.round(r.right));
  }
  const canvases = [...panel.querySelectorAll('canvas')].map((c) => { const r = c.getBoundingClientRect(); return Math.round(r.width) + 'x' + Math.round(r.height); });
  return { panelW: Math.round(pr.width), panelH: Math.round(pr.height), vw: innerWidth, vh: innerHeight, sw: panel.scrollWidth, cw: panel.clientWidth, sh: panel.scrollHeight, ch: panel.clientHeight, over: over.slice(0, 6), canvases };
}"""
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    for shape in shapes:
        w, h = SIZES[shape]
        page = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=True, is_mobile=True).new_page()
        problems = []
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.on("console", lambda m: problems.append(m.text) if m.type == "error" else None)
        page.goto(url + "?debug=1")
        t0 = time.time()
        while not page.evaluate("window.__p3 !== undefined"):
            page.wait_for_timeout(200)
            assert time.time() - t0 < 120
        page.wait_for_timeout(600)
        page.evaluate("document.querySelector('.panel button.primary').click()")
        page.wait_for_timeout(700)

        def close():
            page.evaluate("document.querySelector('.panel .close')?.click()")
            page.wait_for_timeout(350)
            if page.evaluate("document.querySelectorAll('.panel').length"):
                page.evaluate("document.querySelector('.panel button.primary, .panel button.quiet')?.click()")
                page.wait_for_timeout(350)

        def report(name):
            m = page.evaluate(MEASURE)
            if not m:
                print(f"{shape:9} {name:11} (nothing open)")
                bad.append((shape, name))
                return
            flags = []
            if m["sw"] > m["cw"] + 1: flags.append(f"scrollW {m['sw']}>{m['cw']}")
            if m["over"]: flags.append("spills " + ", ".join(m["over"]))
            if m["panelW"] > m["vw"] + 1: flags.append(f"wider than screen {m['panelW']}>{m['vw']}")
            tall = m["sh"] > m["ch"] + 1
            print(f"{shape:9} {name:11} {'OK  ' if not flags else 'FAIL'} panel {m['panelW']}x{m['panelH']} of {m['vw']}x{m['vh']}{' (scrolls vertically)' if tall else ''} canvas {','.join(m['canvases']) or '-'} {'; '.join(flags)}")
            if flags:
                bad.append((shape, name))
            page.screenshot(path=f"{out}/{shape}-{name}.png")

        for name, how in SHEETS:
            page.evaluate(how)
            page.wait_for_timeout(700)
            report(name)
            close()
        print(f"{shape:9} script errors: {problems[:3]}")
        if problems:
            bad.append((shape, "errors"))
        page.close()
    browser.close()
print("BAD:", bad)
sys.exit(1 if bad else 0)
