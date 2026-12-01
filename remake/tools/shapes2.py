#!/usr/bin/env python3
"""Open every sheet of Part 2 in each screen shape and report anything that spills sideways or runs off the bottom.
usage: shapes2.py URL OUTDIR [shape ...]"""
import os, sys, time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
SIZES = {"portrait": (390, 780), "landscape": (780, 360), "small": (320, 568), "tablet": (1024, 720)}
shapes = sys.argv[3:] or list(SIZES)
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
WIDGETS = ["geiger", "ball", "cards", "lens", "scope", "ledger", "weather", "drop"]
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
  return { panelW: Math.round(pr.width), panelH: Math.round(pr.height), vw: innerWidth, vh: innerHeight, sw: panel.scrollWidth, cw: panel.clientWidth, sh: panel.scrollHeight, ch: panel.clientHeight, over: over.slice(0, 6) };
}"""
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    for shape in shapes:
        w, h = SIZES[shape]
        page = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=True, is_mobile=True).new_page()
        problems = []
        page.on("pageerror", lambda e: problems.append(str(e)))
        page.goto(url + "?debug=1")
        t0 = time.time()
        while not page.evaluate("window.__p2 !== undefined"):
            page.wait_for_timeout(200)
            assert time.time() - t0 < 120
        page.wait_for_timeout(600)
        page.evaluate("document.querySelector('.panel button.primary').click()")
        page.wait_for_timeout(700)
        def close():
            page.evaluate("document.querySelector('.panel .close')?.click()")
            page.wait_for_timeout(350)
        def report(name):
            m = page.evaluate(MEASURE)
            if not m:
                print(f"{shape:9} {name:10} (nothing open)"); bad.append((shape, name)); return
            flags = []
            if m["sw"] > m["cw"] + 1: flags.append(f"scrollW {m['sw']}>{m['cw']}")
            if m["over"]: flags.append("spills " + ", ".join(m["over"]))
            if m["panelW"] > m["vw"] + 1: flags.append(f"wider than screen {m['panelW']}>{m['vw']}")
            tall = m["sh"] > m["ch"] + 1
            print(f"{shape:9} {name:10} {'OK  ' if not flags else 'FAIL'} panel {m['panelW']}x{m['panelH']} of {m['vw']}x{m['vh']}{' (scrolls vertically)' if tall else ''} {'; '.join(flags)}")
            if flags: bad.append((shape, name))
            page.screenshot(path=f"{out}/{shape}-{name}.png")
        for wdg in WIDGETS:
            ident = {"geiger": "emilio", "ball": "john", "cards": "richard", "lens": "george", "scope": "luis", "ledger": "hans", "weather": "kenneth", "drop": "enrico"}[wdg]
            page.evaluate(f"window.__p2.open('{ident}')")
            page.wait_for_timeout(700)
            report(wdg)
            close()
        print(f"{shape:9} script errors: {problems[:3]}")
        page.close()
    browser.close()
print("BAD:", bad)
sys.exit(1 if bad else 0)
