#!/usr/bin/env python3
"""Leave Part 3 at three different places, reload the page and resume. usage: resume3.py URL OUTDIR"""
import os, sys, time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
failed = []


def check(label, ok, extra=""):
    print(("PASS " if ok else "FAIL ") + label + (f"  [{extra}]" if extra else ""), flush=True)
    if not ok:
        failed.append(label)


with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    ctx = browser.new_context(viewport={"width": 390, "height": 780}, device_scale_factor=1, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    problems = []
    page.on("pageerror", lambda e: problems.append(f"pageerror: {e}"))
    page.on("console", lambda m: problems.append(m.text) if m.type == "error" else None)
    js, wait = page.evaluate, page.wait_for_timeout

    def boot():
        page.goto(url + "?debug=1")
        t0 = time.time()
        while not js("window.__p3 !== undefined"):
            wait(200)
            assert time.time() - t0 < 120, "never booted"
        wait(700)

    def until(expr, ms=30000, what=""):
        end = time.time() + ms / 1000
        while time.time() < end:
            if js(expr):
                return True
            wait(150)
        raise TimeoutError(what or expr)

    def click(sel):
        js(f"document.querySelector('{sel}').click()")
        wait(600)

    boot()
    click(".panel button.primary")  # a fresh start
    js("window.__p3.setStage(4)")
    wait(300)

    # 1. a visit between two letters
    boot()
    check("the intro offers to resume", js("document.querySelectorAll('.panel.intro button.primary').length") == 1)
    click(".panel.intro button.primary")
    check("stage 4 again", js("window.__p3.stage()") == 4)
    check("four puzzles done are kept", js("window.__p3.state().done.length") == 3, str(js("window.__p3.state().done")))
    check("at the desk", js("window.__nc.rig.name") == "home")
    page.screenshot(path=f"{out}/resume-1.png")

    # 2. after the seal, before the road
    SAVE = "nameless.p3.v1"
    base = "{ started: true, sound: false, stage: 6, done: ['books','dirichlet','encke','steiner','crelle'], read: {1:true,2:true,3:true,4:true,5:true}, talked: {}, decided: true, opened: true, named: true, arrived: false, told: false, laid: false, finished: false, hintLv: {} }"
    js(f"localStorage.setItem('{SAVE}', JSON.stringify({base}))")
    boot()
    click(".panel.intro button.primary")
    until("document.querySelectorAll('.panel').length > 0", 15000, "no road card on resume")
    page.screenshot(path=f"{out}/resume-2-card.png")
    check("a card opens the road again", js("document.querySelectorAll('.panel').length") > 0)

    # 3. at the cottage
    js("localStorage.setItem('nameless.p3.v1', JSON.stringify({ sound: false, stage: 7, done: ['books','dirichlet','encke','steiner','crelle'], read: {1:true,2:true,3:true,4:true,5:true}, opened: true, named: true, arrived: true, told: false, laid: false, finished: false, talked: {}, hintLv: {}, started: true }))")
    boot()
    click(".panel.intro button.primary")
    wait(1800)
    check("resumes in the cottage", js("window.__nc.rig.name") == "cottage", str(js("window.__nc.rig.name")))
    page.screenshot(path=f"{out}/resume-3.png")
    print("problems:", problems[:6])
    check("no console problems", not problems, "; ".join(problems[:3]))
    browser.close()

print("FAILED:" if failed else "ALL PASSED", failed)
sys.exit(1 if failed else 0)
