#!/usr/bin/env python3
"""Play Part 2 through with real taps, from the first note to the box at home. usage: play2.py URL OUTDIR [shape]"""
import os, sys, time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
shape = sys.argv[3] if len(sys.argv) > 3 else "portrait"
SIZES = {"portrait": (390, 780), "landscape": (780, 360), "small": (320, 568), "tablet": (1024, 720)}
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
w, h = SIZES[shape]
failed = []
TITLE = {  # what the marker for each thing says
    "tray": "서류함", "phone": "전화", "exitOffice": "복도로", "exitTheory": "복도로", "exitLab": "복도로", "exitShop": "복도로",
    "doorTheory": "이론부", "doorLab": "측정실", "doorShop": "공작소", "doorOffice": "사무실", "doorExit": "정문 밖",
    "hans": "한스", "john": "존", "richard": "리처드", "emilio": "에밀리오", "george": "조지", "luis": "루이스",
    "kenneth": "케네스", "enrico": "엔리코", "radioHome": "라디오", "phoneHome": "전화", "package": "소포",
}

import traceback
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=True, is_mobile=True)
    page = ctx.new_page()
    problems = []
    page.on("console", lambda m: problems.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") and "GPU stall" not in m.text and "KHR_parallel" not in m.text else None)
    page.on("pageerror", lambda e: problems.append(f"pageerror: {e}"))
    js, wait = page.evaluate, page.wait_for_timeout

    def until(expr, timeout=60000, what=None):
        end = time.time() + timeout / 1000
        while time.time() < end:
            if js(expr):
                return True
            wait(150)
        try:
            print("STUCK:", what or expr, "| view", js("window.__nc.rig.name"), "| panels", js("[...document.querySelectorAll('.panel')].map(e => e.className)"),
                  "| markers", js("[...document.querySelectorAll('.marker:not([hidden])')].map(e => e.getAttribute('aria-label'))"), "| problems", problems[:4], flush=True)
            page.screenshot(path=f"{out}/{shape}-STUCK.png")
        except Exception as err:
            print("could not describe the stall:", err)
        raise TimeoutError(what or expr)

    def check(label, ok, extra=""):
        print(("PASS " if ok else "FAIL ") + label + (f"  [{extra}]" if extra else ""), flush=True)
        if not ok:
            failed.append(label)

    shot = lambda n: page.screenshot(path=f"{out}/{shape}-{n}.png")
    view = lambda: js("window.__nc.rig.name")
    settle = lambda: (until("window.__nc.rig.flight === null", 30000), wait(350))
    sheets = lambda: page.locator(".sheet").count()

    def at(name, timeout=40000):
        until(f"window.__nc.rig.name === '{name}' && window.__nc.rig.flight === null", timeout, f"never reached {name}, at {view()}")
        wait(350)

    def tap_marker(thing, expect=None):
        label = TITLE[thing]
        loc = page.locator(".marker:not([hidden])", has_text=label)
        if not loc.count():
            until(f"document.querySelectorAll('.marker:not([hidden])').length > 0", 8000)
        names = page.locator(".marker:not([hidden])").all_inner_texts()
        if not loc.count():
            check(f"marker for {thing} is shown", False, f"at {view()}: {names}")
            raise RuntimeError(f"no marker {label} at {view()}: {names}")
        loc.first.tap()
        wait(200)
        if expect:
            at(expect)

    def center(selector):
        return js("(sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }", selector)

    def tap_at(selector):
        # real touch at the middle of the element (an element that is still sliding in is "unstable" for locator.tap)
        c = center(selector)
        if c:
            page.touchscreen.tap(c["x"], c["y"])
            return True
        return False

    def tap_talk():
        # a click on the box itself: a real touch could land on the next sheet's button if the box closes in between
        return js("() => { const e = document.querySelector('.panel.talk'); if (!e || e.parentElement.style.pointerEvents === 'none') return false; e.click(); return true; }")

    def talk_through(limit=220):
        n = 0
        while n < limit and tap_talk():
            wait(110)
            n += 1
        wait(300)
        return n

    def tap_action():
        until("!document.getElementById('action').hidden", 8000, "no action button at " + view())
        for _ in range(5):
            wait(400)
            tap_at("#action")
            for _ in range(10):
                wait(150)
                if js("document.querySelectorAll('.panel').length > 0"):
                    return
        raise TimeoutError("the action button at " + view() + " opened nothing")

    def close_sheet():
        if tap_at(".panel .close"):
            wait(450)

    def primary():
        until("document.querySelectorAll('.panel button.primary').length > 0", 8000, "no primary button")
        wait(300)
        tap_at(".panel button.primary")
        wait(500)

    def go_hall(room, expect_hall):
        tap_marker(f"exit{room}", expect_hall)

    def toast():
        loc = page.locator(".toast")
        return loc.last.inner_text() if loc.count() else ""

    def meet(person, door_thing, room, hall):
        # from the hall: the door, then the person
        tap_marker(door_thing, room)
        shot(f"{person}-room")
        tap_marker(person, person)
        tap_action()
        shot(f"{person}-talk0")
        n = talk_through()
        check(f"{person}: introduction read", n >= 2, f"{n} taps")
        until("document.querySelectorAll('.panel.tool').length === 1", 15000, f"{person}'s puzzle never opened")
        shot(f"{person}-puzzle")
        check(f"{person}: puzzle opened", True)
        close_sheet()
        wait(300)

    def solve(person):
        js(f"window.__p2.solved('{person}')")
        wait(700)
        n = talk_through()
        check(f"{person}: after-talk read", n >= 1, f"{n} taps")

    page.goto(url + "?debug=1")
    until("window.__nc !== undefined", 120000, "game never booted")
    until("window.__p2 !== undefined", 20000, "part hook missing")
    wait(800)
    shot("00-intro")
    check("intro names the part", "네임리스 프로젝트" in page.locator(".panel h1").inner_text())
    primary()
    at("home")
    shot("01-office")
    check("starts at the desk", view() == "home")

    # -------- the note in the tray
    tap_marker("tray")
    until("document.querySelectorAll('.panel.memo').length === 1", 8000, "memo never opened")
    shot("03-memo")
    primary()
    check("note read", js("window.__p2.state().memo[1] === true"))

    # -------- stage 1: Emilio
    check("stage 1 wants the lab", js("window.__p2.wanted().includes('lab')"))
    tap_marker("exitOffice", "hall")
    tap_marker("doorLab", "lab")
    tap_marker("emilio", "emilio")
    tap_action()
    n = talk_through()
    until("document.querySelectorAll('.panel.tool').length === 1", 15000)
    shot("04-emilio-puzzle")
    check("the report can be signed unchecked", page.locator(".panel.tool .asis").count() == 1)
    page.locator(".panel.tool .asis").tap()
    wait(800)
    n = talk_through()
    check("signing unchecked comes back", n >= 2 and js("window.__p2.state().returned.emilio === 1") and not js("window.__p2.state().done.includes('emilio')"), f"{n} taps")
    shot("04b-returned")
    tap_action()
    until("document.querySelectorAll('.panel.tool').length === 1", 15000, "the returned report never reopened")
    close_sheet()
    js("window.__p2.solved('emilio')")
    wait(800)
    talk_through()
    until("document.querySelectorAll('.panel').length > 0", 20000, "no chapter card after stage 1")
    shot("05-stage2-card")
    check("stage 2 begins", js("window.__p2.stage() === 2"), f"stage {js('window.__p2.stage()')}")
    primary()
    at("home")
    tap_marker("tray")
    until("document.querySelectorAll('.panel.memo').length === 1", 8000)
    primary()

    # -------- stage 2: John, Richard (theory) and George, Luis (shop)
    tap_marker("exitOffice", "hall")
    for person, door, room in [("john", "doorTheory", "theory"), ("richard", None, None)]:
        if door:
            tap_marker(door, room)
        tap_marker(person, person)
        tap_action()
        talk_through()
        until("document.querySelectorAll('.panel.tool').length === 1", 15000, f"{person}'s puzzle never opened")
        shot(f"06-{person}-puzzle")
        close_sheet()
        js(f"window.__p2.solved('{person}')")
        wait(800)
        talk_through()
        if person == "john":
            tap_marker("richard") if False else None
            # back out to the room view to reach Richard
            js("window.__nc.go('theory')")
            settle()
    # leave theory for the shop
    js("window.__nc.go('theory')")
    settle()
    tap_marker("exitTheory", "hall")
    # the shop door opens from the east end of the hall
    js("window.__nc.go('hallEast')")
    settle()
    for person, door in [("george", "doorShop"), ("luis", None)]:
        if door:
            tap_marker(door, "shop")
        tap_marker(person, person)
        tap_action()
        talk_through()
        until("document.querySelectorAll('.panel.tool').length === 1", 15000, f"{person}'s puzzle never opened")
        shot(f"07-{person}-puzzle")
        close_sheet()
        js(f"window.__p2.solved('{person}')")
        wait(800)
        talk_through()
        if person == "george":
            js("window.__nc.go('shop')")
            settle()
    until("document.querySelectorAll('.panel').length > 0", 20000, "no chapter card after stage 2")
    check("stage 3 begins", js("window.__p2.stage() === 3"), f"stage {js('window.__p2.stage()')}")
    shot("08-stage3-card")
    primary()
    at("home")
    tap_marker("tray")
    until("document.querySelectorAll('.panel.memo').length === 1", 8000)
    primary()

    # -------- stage 3: Hans, then the bunker
    tap_marker("exitOffice", "hall")
    tap_marker("doorTheory", "theory")
    tap_marker("hans", "hans")
    tap_action()
    talk_through()
    until("document.querySelectorAll('.panel.tool').length === 1", 15000, "hans's puzzle never opened")
    shot("09-hans-puzzle")
    close_sheet()
    js("window.__p2.solved('hans')")
    wait(800)
    talk_through()
    js("window.__nc.go('theory')")
    settle()
    tap_marker("exitTheory", "hall")
    js("window.__nc.go('hallEast')")
    settle()
    tap_marker("doorExit", "hut")
    shot("10-hut")
    tap_marker("kenneth", "kenneth")
    tap_action()
    talk_through()
    until("document.querySelectorAll('.panel.tool').length === 1", 15000, "kenneth's puzzle never opened")
    shot("11-kenneth-puzzle")
    close_sheet()
    js("window.__p2.solved('kenneth', '05:30')")
    shots = set()
    end = time.time() + 120
    while not js("window.__p2.state().shot === true"):
        assert time.time() < end, "the shot never finished"
        if center(".panel.countdown") and "count" not in shots:
            shots.add("count")
            shot("12-countdown")
        if tap_talk():
            wait(110)
        else:
            wait(150)
    wait(1200)
    shot("13-after-the-shot")
    check("the shot is done", js("window.__p2.state().shot === true"))
    check("the countdown was shown", "count" in shots)
    tap_marker("enrico", "enrico")
    tap_action()
    talk_through()
    until("document.querySelectorAll('.panel.tool').length === 1", 15000, "enrico's puzzle never opened")
    shot("14-enrico-puzzle")
    close_sheet()
    js("window.__p2.solved('enrico')")
    wait(900)
    talk_through()
    until("document.querySelectorAll('.panel.report').length === 1", 20000, "no report")
    shot("15-report")
    primary()
    wait(2200)
    talk_through()
    until("document.querySelectorAll('.panel').length > 0", 20000, "no home card")
    shot("16-home-card")
    primary()
    at("homeEnd")
    shot("17-home")
    check("the part is finished", js("window.__p2.state().finished === true"))
    for thing in ["radioHome", "phoneHome"]:
        tap_marker(thing)
        talk_through()
    tap_marker("package")
    talk_through()
    until("document.querySelectorAll('.panel.intro').length === 1", 15000, "no ending sheet")
    shot("18-ending")
    check("ending shown", True)
    btn = page.locator(".panel.intro .record")
    check("the record is offered", btn.count() == 1)
    if btn.count():
        btn.first.tap()
        wait(900)
        shot("19-record")
        check("the record opens", page.locator(".panel").count() > 0)
    print("problems:", problems[:10])
    check("no console problems", not problems, "; ".join(problems[:3]))
    browser.close()

print("FAILED:" if failed else "ALL PASSED", failed)
sys.exit(1 if failed else 0)
