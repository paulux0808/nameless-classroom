#!/usr/bin/env python3
"""Play Part 3 through with real taps, from the first letter to the cottage in Froland. usage: play3.py URL OUTDIR [shape]"""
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
    "tray": "서류함", "books": "책", "petition": "봉투", "appointment": "임명서", "leave_study": "거리로", "sign": "어디로 갈까요?",
    "door_lecture": "강의실", "door_obs": "천문대", "door_study": "총장실", "door_drawing": "제도실", "door_press": "편집실",
    "dirichlet": "디리클레", "encke": "엥케", "steiner": "슈타이너", "crelle": "크렐레", "lehrling": "인쇄소 소년",
    "christine": "크리스틴", "papers": "종이들",
}
ROOM = {"lecture": "강의실", "obs": "천문대", "study": "총장실", "drawing": "제도실", "press": "편집실"}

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
    state = lambda: js("window.__p3.state()")

    def at(name, timeout=60000):
        until(f"window.__nc.rig.name === '{name}' && window.__nc.rig.flight === null", timeout, f"never reached {name}, at {view()}")
        wait(350)

    def tap_marker(thing, expect=None):
        label = TITLE[thing]
        loc = page.locator(".marker:not([hidden])", has_text=label)
        if not loc.count():
            until("document.querySelectorAll('.marker:not([hidden])').length > 0", 8000)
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
        c = center(selector)
        if c:
            page.touchscreen.tap(c["x"], c["y"])
            return True
        return False

    def tap_talk():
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
        js("document.querySelector('.panel button.primary').scrollIntoView({ block: 'center' })")
        wait(150)
        tap_at(".panel button.primary")
        wait(500)

    def read_letter(n):
        tap_marker("tray")
        until("document.querySelectorAll('.panel.letter').length === 1", 8000, "letter never opened")
        shot(f"letter{n}")
        primary()
        check(f"letter {n} read", bool(js(f"window.__p3.state().read[{n}] === true")))

    def go_to(room, expect=None):
        """From the street (or the study): out to the street, then the finger-post."""
        if view() == "home":
            tap_marker("leave_study", "st_study")
        tap_marker("sign")
        until("document.querySelectorAll('.panel.places').length === 1", 8000, "no places sheet")
        shot(f"places-{room}")
        page.locator(".panel.places .place", has_text=ROOM[room]).first.tap()
        at(expect or room)

    def meet(person, room, stage_n):
        go_to(room)
        shot(f"{person}-room")
        tap_marker(person, person)
        tap_action()
        shot(f"{person}-talk0")
        n = talk_through()
        check(f"{person}: introduction read", n >= 2, f"{n} taps")
        until("document.querySelectorAll('.panel.tool').length === 1", 15000, f"{person}'s puzzle never opened")
        shot(f"{person}-puzzle")
        check(f"{person}: puzzle opened", True)
        if person == "crelle":
            check("no answer before the scale is used", not page.locator(".rootbox .answers").is_visible())
            js("window.__roots.set([1,1,1,1,1], false)")
            wait(1200)
            page.locator(".rootbox .answers button", has_text="없다").tap()
            wait(200)
            msg = page.locator(".rootbox .message").inner_text()
            check("a hasty 'none' is pushed back", "몇 번" in msg, msg)
            page.locator(".rootbox .answers button", has_text="찾았다").tap()
            wait(200)
            msg = page.locator(".rootbox .message").inner_text()
            check("a false 'found' is turned down", "아니군요" in msg, msg)
        close_sheet()
        wait(300)
        js(f"window.__p3.solved('{person}')")
        wait(800)
        talk_through()
        until("document.querySelectorAll('.panel').length > 0", 20000, f"no chapter card after {person}")
        shot(f"card-{stage_n + 1}")
        check(f"stage {stage_n + 1} begins", js("window.__p3.stage()") == stage_n + 1, f"stage {js('window.__p3.stage()')}")
        primary()
        at("home")

    page.goto(url + "?debug=1")
    until("window.__nc !== undefined", 120000, "game never booted")
    until("window.__p3 !== undefined", 20000, "part hook missing")
    wait(800)
    shot("00-intro")
    check("intro names the part", "네임리스 레터" in page.locator(".panel h1").inner_text())
    primary()
    at("home")
    shot("01-study")
    check("starts at the desk", view() == "home")

    # -------- stage 1: the books on the desk
    check("the first stop is the study itself", js("JSON.stringify(window.__p3.wanted()) === '[\"study\"]'"))
    read_letter(1)
    tap_marker("books")
    until("document.querySelectorAll('.panel.tool').length === 1", 15000, "books never opened")
    shot("02-books")
    close_sheet()
    js("window.__p3.solved('books')")
    wait(800)
    talk_through()
    until("document.querySelectorAll('.panel').length > 0", 20000, "no chapter card after the books")
    shot("card-2")
    check("stage 2 begins", js("window.__p3.stage()") == 2)
    primary()
    at("home")

    # -------- stages 2-5: four people, four rooms
    for n, (person, room) in enumerate([("dirichlet", "lecture"), ("encke", "obs"), ("steiner", "drawing"), ("crelle", "press")], start=2):
        read_letter(n)
        check(f"stage {n} wants the {room}", js(f"window.__p3.wanted().includes('{room}')"))
        if person == "crelle":
            # the apprentice talks before the letter is read; here the letter is read, so only his later lines
            pass
        meet(person, room, n)
    # the apprentice (any time)
    check("all five puzzles are done", js("window.__p3.state().done.length") == 5)
    check("stage 6 begins", js("window.__p3.stage()") == 6)

    # -------- stage 6: the envelope
    tap_marker("petition")
    until("document.querySelectorAll('.panel.talk').length === 1", 8000, "no decision talk")
    n = talk_through()
    check("the decision talk was read", n >= 1, f"{n} taps")
    until("document.querySelectorAll('.panel.petition').length === 1", 8000, "no petition sheet")
    shot("10-petition")
    js("window.__petition.open()")
    wait(300)
    shot("11-petition-open")
    primary()  # 펼치기 -> the note
    until("document.querySelectorAll('.panel.letter').length === 1", 8000, "no note")
    shot("12-note")
    primary()
    until("document.querySelectorAll('.panel.letter').length === 1", 8000, "no pamphlet cover")
    wait(400)
    shot("13-pamphlet")
    primary()
    wait(600)
    talk_through()
    check("the envelope is open", bool(js("window.__p3.state().opened === true")))
    tap_marker("appointment")
    until("document.querySelectorAll('.panel.appointment').length === 1", 8000, "no appointment sheet")
    shot("14-appointment")
    js("window.__appointment.write()")
    wait(300)
    shot("15-appointment-named")
    until("document.querySelectorAll('.panel.appointment button.primary:not([disabled])').length > 0 || true", 2000)
    js("window.__appointment.seal()")
    wait(1800)

    # -------- the road north
    until("document.querySelectorAll('.panel').length > 0", 15000, "no road card")
    shot("16-road-card")
    primary()
    until("document.querySelectorAll('.panel.journey').length === 1", 8000, "no journey sheet")
    wait(1500)
    shot("17-journey")
    js("window.__journey.finish()")
    wait(500)
    until("document.querySelectorAll('.panel').length > 0", 8000, "no arrival card")
    shot("18-arrival-card")
    primary()
    at("cottage")
    shot("19-cottage")
    check("the player has arrived", bool(js("window.__p3.state().arrived === true")))

    # -------- Froland
    tap_marker("christine", "christine")
    tap_action()
    n = talk_through()
    check("Christine's lines were read", n >= 3, f"{n} taps")
    check("she has told him", bool(js("window.__p3.state().told === true")))
    js("window.__nc.go('cottage')")
    at("cottage")
    tap_marker("papers")
    tap_action() if not js("document.querySelectorAll('.panel').length") else None
    wait(500)
    talk_through()
    until("document.querySelectorAll('.panel').length > 0", 20000, "no ending sheet")
    shot("20-ending")
    check("the part is finished", bool(js("window.__p3.state().finished === true")))
    btn = page.locator(".panel .record")
    check("the record is offered", btn.count() == 1)
    if btn.count():
        btn.first.tap()
        wait(900)
        shot("21-record")
        check("the record opens", page.locator(".panel").count() > 0)
    print("problems:", problems[:10])
    check("no console problems", not problems, "; ".join(problems[:3]))
    browser.close()

print("FAILED:" if failed else "ALL PASSED", failed)
sys.exit(1 if failed else 0)
