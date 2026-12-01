#!/usr/bin/env python3
"""Play the finished fragments of Part 1 through with real taps. usage: play.py URL OUTDIR [shape]"""
import os, sys, time
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
shape = sys.argv[3] if len(sys.argv) > 3 else "portrait"
SIZES = {"portrait": (390, 780), "landscape": (780, 360), "small": (320, 568), "tablet": (1024, 720)}
ARGS = ["--use-angle=swiftshader", "--use-gl=angle", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"]
w, h = SIZES[shape]
CARDS = ["newton", "archimedes", "abel", "einstein", "galilei", "gauss"]
failed = []

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), args=ARGS)
    ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=True, is_mobile=True)
    page = ctx.new_page()

    def until(js_expr, timeout=90000):
        # poll from outside: wait_for_function would need eval, which a strict policy forbids
        end = time.time() + timeout / 1000
        while time.time() < end:
            if page.evaluate(js_expr):
                return
            page.wait_for_timeout(150)
        raise TimeoutError(js_expr)

    problems = []
    page.on("console", lambda m: problems.append(f"console.{m.type}: {m.text}") if m.type in ("error", "warning") and "GPU stall" not in m.text and "KHR_parallel" not in m.text else None)
    page.on("pageerror", lambda e: problems.append(f"pageerror: {e}"))
    page.goto(url + "?debug=1")
    until("window.__nc !== undefined")
    js = page.evaluate
    shot = lambda n: page.screenshot(path=f"{out}/{shape}-{n}.png")
    wait = page.wait_for_timeout
    name = lambda: js("window.__nc.rig.name")
    panels = lambda: page.locator(".panel, .scope").count()

    def settle():
        until("window.__nc.rig.flight === null", 20000)
        wait(500)

    def check(label, ok, extra=""):
        print(("PASS " if ok else "FAIL ") + label + (f"  [{extra}]" if extra else ""))
        if not ok:
            failed.append(label)

    def screen_of(thing):
        return js(f"window.__nc.screenOf('{thing}')")

    def tap_thing(thing):
        pt = screen_of(thing)
        page.touchscreen.tap(pt["x"], pt["y"])
        wait(150)
        settle()

    def tap_button(selector):
        page.locator(selector).first.tap()
        wait(450)

    def gone():
        # sheets fade out; on slow software rendering that can outlast a fixed wait
        until("document.querySelectorAll('.panel, .scope, .river, .rewind').length === 0", 15000)

    def tap_marker(label):
        page.locator(".marker:not([hidden])", has_text=label).first.tap()
        wait(150)
        settle()

    shot("00-intro")
    check("intro names the part", "네임리스 클래스룸" in page.locator(".panel h1").inner_text())
    tap_button(".panel button.primary")
    wait(600)
    shot("01-home")
    for thing in ["diary", "box", "telescope", "board", "stars", "teacher", "frames"]:
        pt = screen_of(thing)
        if not (pt["front"] and 0 < pt["x"] < w and 0 < pt["y"] < h):
            print(f"  ({thing} is off screen from home)")
            continue
        got = js(f"window.__nc.pickAt({pt['x']}, {pt['y']})")
        check(f"pick {thing}", got == thing, f"got {got}")

    # box before the diary: nudged to read it first
    tap_thing("box")
    check("tap box flies to box", name() == "box", name())
    tap_button("#action")
    tap_button(".panel button.primary")
    msg = page.locator(".panel .message").inner_text()
    check("untouched diary gets its own message", "일기를 읽어" in msg, msg)
    tap_button(".panel .close")
    gone()
    # tapping the box itself must open the lock without the same tap pressing anything in it
    tap_thing("box")
    wait(600)
    digits = "".join(page.locator(".digit").all_inner_texts())
    check("tapping the box opens the lock untouched", page.locator(".panel.lock").count() == 1 and digits == "00000000", f"{page.locator('.panel.lock').count()} {digits}")
    tap_button(".panel .close")
    gone()
    tap_button("#back")
    settle()

    tap_thing("diary")
    check("tap diary flies to diary", name() == "diary", name())
    shot("02-diary-view")
    tap_button("#action")
    shot("03-diary-sheet")
    check("diary sheet open", page.locator(".panel.notebook").count() == 1)
    tap_button(".panel .close")
    gone()
    check("diary sheet closed", panels() == 0)
    tap_button("#back")
    settle()
    check("back returns home", name() == "home", name())

    tap_thing("telescope")
    check("tap telescope", name() == "telescope", name())
    shot("04-telescope")
    tap_button("#action")
    wait(300)
    shot("05-eyepiece")
    check("eyepiece open", page.locator(".scope").count() == 1)
    tap_button(".scope button.primary")
    gone()
    check("eyepiece closed", panels() == 0)
    tap_button("#back")
    settle()

    tap_marker("과학자 액자")
    check("frames pointer flies to frames", name() == "frames", name())
    shot("06-frames")
    for card in CARDS:
        pt = screen_of(f"sci-{card}")
        got = js(f"window.__nc.pickAt({pt['x']}, {pt['y']})")
        check(f"pick card {card}", got == f"sci-{card}" and 0 < pt["x"] < w and 0 < pt["y"] < h, f"got {got} at {pt['x']:.0f},{pt['y']:.0f}")
    tap_thing("sci-galilei")
    check("tap card opens it", page.locator(".panel.card").count() == 1)
    shot("07-card-galilei")
    box_ = page.locator(".panel.card canvas").bounding_box()
    check("card fits the screen", box_["y"] >= 0 and box_["y"] + box_["height"] <= h + 1, f"{box_}")
    tap_button(".panel .close")
    gone()
    tap_thing("sci-gauss")
    check("second card opens", page.locator(".panel.card").count() == 1)
    shot("08-card-gauss")
    page.go_back()
    wait(500)
    gone()
    check("browser back closes the card", panels() == 0 and name() == "frames", f"{panels()} {name()}")
    page.go_back()
    wait(200)
    settle()
    check("browser back returns home", name() == "home", name())

    tap_thing("box")
    shot("09-box")
    tap_button("#action")
    shot("10-lock")

    def dial(target):
        for i, d in enumerate(target):
            for _ in range(15):
                cur = int(page.locator(".digit").nth(i).inner_text())
                if cur == d:
                    break
                up = (d - cur) % 10 <= 5
                page.locator(".dial").nth(i).locator(".step").nth(0 if up else 1).tap()

    dial([1, 6, 4, 2, 0, 1, 0, 8])
    tap_button(".panel button.primary")
    msg = page.locator(".panel .message").inner_text()
    check("death day gets its own message", "마지막 날" in msg, msg)
    dial([1, 9, 4, 2, 0, 1, 0, 9])
    tap_button(".panel button.primary")
    msg = page.locator(".panel .message").inner_text()
    check("wrong date refused", "꿈쩍" in msg, msg)
    dial([1, 9, 4, 2, 0, 1, 0, 8])
    page.locator(".panel button.primary").first.tap()
    wait(420)
    shot("11-lid-moving")
    page.wait_for_selector(".panel.reward", timeout=30000)
    wait(900)
    shot("12-reward")
    tap_button(".panel.reward button.primary")
    page.wait_for_selector(".panel.intro", timeout=15000)
    wait(500)
    shot("13-done")
    preview = page.get_by_role("button", name="마지막 기록 미리 보기 (스포일러)")
    check("done offers the record preview", preview.count() == 1)
    preview.tap()
    wait(300)
    check("preview needs a second press", page.locator(".panel.record").count() == 0)
    page.get_by_role("button", name="한 번 더 누르면 정체가 보여요").tap()
    wait(600)
    check("record opens", page.locator(".panel.record").count() == 1)
    shot("14-record-top")
    js("(() => { const p = document.querySelector('.panel.record'); p.scrollTop = p.scrollHeight * 0.45; })()")
    wait(300)
    shot("15-record-middle")
    js("(() => { const p = document.querySelector('.panel.record'); p.scrollTop = p.scrollHeight; })()")
    wait(300)
    shot("16-record-end")
    check("record lists eight fragments", page.locator(".record .motifs li").count() == 8)
    tap_button(".panel.record button.primary")
    gone()
    check("record closes", panels() == 0)
    saved = js("localStorage.getItem('nameless.p1.v2')")
    check("progress saved", '"stars":[1]' in (saved or ""), saved)
    shot("17-box-open")

    tap_button("#hint")
    tap_button(".panel button.primary")
    tap_button(".panel button.primary")
    shot("18-hint3")
    tap_button(".panel .close")
    tap_button("#back")
    settle()

    # drag to look around, which must not count as a tap
    before = js("window.__nc.rig.yaw")
    client = ctx.new_cdp_session(page)

    def touch(kind, x, y):
        client.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": [] if kind == "touchEnd" else [{"x": x, "y": y}]})

    touch("touchStart", w * 0.7, h * 0.55)
    for k in range(1, 9):
        touch("touchMove", w * 0.7 - k * 14, h * 0.55)
    touch("touchEnd", 0, 0)
    wait(500)
    after = js("window.__nc.rig.yaw")
    check("drag looks around without navigating", abs(after - before) > 0.05 and name() == "home", f"yaw {before:.2f}->{after:.2f} view {name()}")
    shot("19-dragged")

    tap_button("#menu")
    shot("20-menu")
    check("menu offers the record preview", page.get_by_role("button", name="마지막 기록 미리 보기 (스포일러)").count() == 1)
    page.get_by_role("button", name="이 휴대폰에서 성능 재 보기").tap()
    until("document.getElementById('toast').textContent.includes('초당')", 60000)
    print("measure:", page.locator("#toast").inner_text())
    wait(1500)
    js("(() => { window.__frames = window.__nc.renderer.info.render.frame; })()")
    wait(2500)
    drawn = js("window.__nc.renderer.info.render.frame - window.__frames")
    check("idle draws almost nothing (the wall clock may tick once)", drawn <= 1, f"{drawn} frames in 2.5 s")

    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    labels = page.locator(".panel button").all_inner_texts()
    check("resume offered after reload", "이어서 하기" in labels, str(labels))
    tap_button(".panel button.primary")
    check("box stays open after reload", js("window.__nc.state().opened") is True)
    shot("21-reload")
    # ---------------------------------------------------------- second fragment ----
    FRIENDS = {"peter": "피터", "dave": "데이브", "andy": "앤디", "simon": "사이먼", "nick": "닉"}
    check("notes are not in the first fragment", js("window.__nc.visible('note-peter')") is False)
    if name() != "home":
        tap_button("#back")
        settle()
    tap_marker("일기장")
    tap_button("#action")
    check("the finished diary offers the next page", page.get_by_role("button", name="다음 장 넘기기").count() == 1)
    page.get_by_role("button", name="다음 장 넘기기").tap()
    wait(700)
    check("chapter card", page.locator(".panel.chaptercard").count() == 1)
    shot("30-card")
    tap_button(".panel.chaptercard button.primary")
    gone()
    settle()
    check("header names the second fragment", "친구들이 붙인 별명" in page.locator("#chapter-title").inner_text())
    check("back home", name() == "home", name())
    wait(400)
    shot("31-home2")
    for key in FRIENDS:
        pt = screen_of(f"note-{key}")
        if pt["front"] and 20 < pt["x"] < w - 20 and 90 < pt["y"] < h - 90:
            got = js(f"window.__nc.pickAt({pt['x']}, {pt['y']})")
            check(f"pick note {key}", got == f"note-{key}", f"got {got}")
        else:
            print(f"  (note-{key} is off screen from home)")

    tap_marker("일기장")
    tap_button("#action")
    check("child's diary opens", page.locator(".notebook.childhood .pasted").count() == 1)
    shot("32-childdiary")
    tap_button(".panel .close")
    gone()
    tap_button("#back")
    settle()

    def open_chart():
        if name() != "board":
            if name() != "home":
                tap_button("#back")
                settle()
            tap_marker("칠판")
        tap_button("#action")
        check("chart opens", page.locator(".panel.chart").count() == 1)

    def place(seat, card):
        page.locator(f".chart .tag[data-tag='{card}']").tap()
        page.locator(f".chart .desk[data-seat='{seat}']").tap()
        wait(120)

    open_chart()
    shot("33-board")
    check("check waits for six tags", page.locator(".chart .check").is_disabled())
    WRONG = {"peter": "newton", "dave": "archimedes", "me": "einstein", "andy": "abel", "simon": "galilei", "nick": "gauss"}
    RIGHT = {"peter": "archimedes", "dave": "newton", "me": "einstein", "andy": "abel", "simon": "galilei", "nick": "gauss"}
    for seat, card in WRONG.items():
        place(seat, card)
    check("six tags make the check ready", not page.locator(".chart .check").is_disabled())
    shot("34-chart-wrong")
    tap_button(".chart .check")
    msg = page.locator(".chart .message").inner_text()
    check("unread notes get their own nudge", "쪽지부터" in msg, msg)
    tap_button(".panel .close")
    gone()
    tap_button("#back")
    settle()
    wait(300)
    shot("35-home-tagged")

    for key, who in FRIENDS.items():
        tap_marker(who)
        ok = page.locator(".panel.slip").count() == 1 and who in page.locator(".panel.slip h2").inner_text()
        check(f"note of {key} opens", ok)
        if key == "dave":
            shot("36-slip")
        tap_button(".panel .close")
        gone()
        if name() != "home":
            tap_button("#back")
            settle()

    open_chart()
    seats = js("JSON.stringify(window.__nc.state().seats)")
    check("chart keeps the tags", '"peter":"newton"' in seats, seats)
    tap_button(".chart .peek:not([disabled]) >> nth=0")
    check("a read note can be peeked", "목욕" in page.locator(".chart .peeked").inner_text())
    tap_button(".chart .check")
    msg = page.locator(".chart .message").inner_text()
    check("wrong chart is refused without saying where", "어색" in msg, msg)
    # desk first, then tag: swaps the two that were wrong
    page.locator(".chart .desk[data-seat='peter']").tap()
    check("tapping a filled desk takes its tag off", js("window.__nc.state().seats.peter") is None)
    page.locator(".chart .desk[data-seat='peter']").tap()
    page.locator(".chart .tag[data-tag='archimedes']").tap()
    place("dave", "newton")
    shot("37-chart-right")
    for seat, card in RIGHT.items():
        check(f"seat {seat}", js(f"window.__nc.state().seats['{seat}']") == card)
    fits = page.locator(".panel.chart").evaluate("p => p.scrollHeight - p.clientHeight")
    print(f"  (chart panel scrolls by {fits}px)")
    page.locator(".chart .check").tap()
    page.wait_for_selector(".panel.reward", timeout=30000)
    wait(900)
    shot("38-reward2")
    check("second star carries S", page.locator(".reward .token b").inner_text() == "S")
    tap_button(".panel.reward button.primary")
    page.wait_for_selector(".panel.intro", timeout=15000)
    wait(500)
    shot("39-done2")
    check("second done offers the next page", page.locator(".panel.intro .onward").count() == 1)
    tap_button(".panel .close")
    gone()
    check("two stars", js("window.__nc.state().stars.length") == 2)
    wait(300)
    shot("40-stamped")

    tap_button("#hint")
    check("hints belong to the fragment", "쪽지" in page.locator(".panel.teacher li").first.inner_text())
    tap_button(".panel .close")
    gone()

    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    tap_button(".panel button.primary")
    check("resumes in the second fragment", "친구들이 붙인 별명" in page.locator("#chapter-title").inner_text())
    check("stamp survives the reload", js("window.__nc.state().stamped") is True)
    shot("41-reload2")

    # ---------------------------------------------------------- third fragment ----
    CREW_WRONG = {"s1": "chris", "s2": "anthony", "s4": "howard", "s5": "draymond", "s7": "john", "s8": "james", "cox": "me"}

    def go_home():
        if name() != "home":
            tap_button("#back")
            settle()

    def close_sheet():
        tap_button(".panel .close")
        gone()

    check("coach memo is not in the second fragment", js("window.__nc.visible('clipboard')") is False)
    go_home()
    tap_marker("일기장")
    tap_button("#action")
    page.get_by_role("button", name="다음 장 넘기기").tap()
    wait(700)
    check("third chapter card", page.locator(".panel.chaptercard").count() == 1)
    shot("50-card3")
    tap_button(".panel.chaptercard button.primary")
    gone()
    settle()
    check("header names the third fragment", "대학의 스포츠팀" in page.locator("#chapter-title").inner_text())
    check("coach memo appears", js("window.__nc.visible('clipboard')") is True)
    wait(300)
    shot("51-home3")
    tap_marker("일기장")
    tap_button("#action")
    check("third diary", "1962년 4월 5일" in page.locator(".notebook").inner_text())
    close_sheet()
    go_home()

    def open_crew():
        go_home()
        tap_marker("보트")
        tap_button("#action")
        check("crew board opens", page.locator(".panel.crew").count() == 1)

    def hang(seat, card):
        page.locator(f".crew .tag[data-tag='{card}']").tap()
        page.locator(f".crew .plate[data-seat='{seat}']").tap()
        wait(100)

    open_crew()
    shot("52-crew-empty")
    check("check waits for seven plates", page.locator(".crew .check").is_disabled())
    for seat, card in CREW_WRONG.items():
        hang(seat, card)
    tap_button(".crew .check")
    msg = page.locator(".crew .message").inner_text()
    check("unread memo gets its own nudge", "메모부터" in msg, msg)
    close_sheet()
    go_home()
    tap_marker("코치 메모")
    check("coach memo opens", page.locator(".panel.slip.memo li").count() == 6)
    shot("53-memo")
    close_sheet()
    go_home()
    tap_marker("칠판")
    tap_button("#action")
    check("weigh-in opens large", page.locator(".panel.weigh li").count() == 9)
    shot("54-weigh")
    close_sheet()
    open_crew()
    check("crew board keeps the plates", js("window.__nc.state().crew.s1") == "chris")
    tap_button(".crew .check")
    msg = page.locator(".crew .message").inner_text()
    check("wrong crew is refused", "배가 돌겠는데" in msg, msg)
    shot("55-crew-wrong")
    page.locator(".crew .plate[data-seat='s1']").tap()
    page.locator(".crew .plate[data-seat='s2']").tap()
    hang("s1", "anthony")
    hang("s2", "chris")
    page.locator(".crew .check").tap()
    until("window.__nc.state().crewSet === true", 20000)
    wait(1200)
    settle()
    check("the crew boards the model", name() == "boat", name())
    shot("56-boarded")
    check("the boat offers to start", "출발하기" in page.locator("#action").inner_text())
    tap_button("#action")
    check("river opens", page.locator(".river").count() == 1)
    wait(1500)
    shot("57-river")
    page.locator(".river .auto").tap()
    page.wait_for_selector(".river .arrive:not([hidden])", timeout=150000)
    wait(500)
    shot("58-finish")
    page.locator(".river .arrive").tap()
    page.wait_for_selector(".panel.reward", timeout=30000)
    wait(900)
    shot("59-reward3")
    check("third star carries A", page.locator(".reward .token b").inner_text() == "A")
    tap_button(".panel.reward button.primary")
    page.wait_for_selector(".panel.intro", timeout=15000)
    wait(500)
    shot("60-done3")
    check("third done offers the next page", page.locator(".panel.intro .onward").count() == 1)
    close_sheet()
    check("three stars", js("window.__nc.state().stars.length") == 3)
    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    tap_button(".panel button.primary")
    check("resumes in the third fragment", "대학의 스포츠팀" in page.locator("#chapter-title").inner_text())
    check("the crew is still aboard", js("window.__nc.state().raced") is True)
    shot("61-reload3")

    # ---------------------------------------------------------- fourth fragment ----
    check("balloon is not in the third fragment", js("window.__nc.visible('balloon')") is False)
    go_home()
    tap_marker("일기장")
    tap_button("#action")
    page.get_by_role("button", name="다음 장 넘기기").tap()
    wait(700)
    check("fourth chapter card", page.locator(".panel.chaptercard").count() == 1)
    tap_button(".panel.chaptercard button.primary")
    gone()
    settle()
    check("header names the fourth fragment", "한 점에 대한 연구" in page.locator("#chapter-title").inner_text())
    check("balloon appears", js("window.__nc.visible('balloon')") is True)
    wait(300)
    shot("70-home4")
    tap_marker("풍선")
    until("document.getElementById('toast').textContent.includes('점들이')", 20000)
    shot("71-balloon")
    wait(3200)
    go_home()

    def drag_time(value):
        page.locator(".rewind input").evaluate("(n, v) => { n.value = v; n.dispatchEvent(new Event('input', {bubbles: true})); n.dispatchEvent(new Event('change', {bubbles: true})); }", str(value))
        wait(250)

    def open_rewind():
        go_home()
        tap_marker("칠판")
        tap_button("#action")
        check("sky chart opens", page.locator(".rewind").count() == 1)

    def set_speeds(target):
        for galaxy, want in target.items():
            col = page.locator(f".rewind .col[data-galaxy='{galaxy}']")
            now = int(col.locator("output").inner_text())
            step = col.locator("button.up" if want > now else "button.down")
            for _ in range(abs(want - now)):
                step.tap()

    open_rewind()
    drag_time(0)
    msg = page.locator(".rewind .message").inner_text()
    check("unobserved sky sends you to the telescope", "망원경" in msg, msg)
    tap_button(".rewind > .close")
    gone()
    go_home()
    tap_marker("망원경")
    tap_button("#action")
    check("spectroscope opens", page.locator(".scope.spectro").count() == 1)
    shot("72-spectro")
    for _ in range(4):
        tap_button(".spectro .next")
    shot("73-spectro-cloud")
    check("all five galaxies seen", js("Object.keys(window.__nc.state().sky).length") == 5)
    tap_button(".spectro .foot .primary")
    gone()
    open_rewind()
    set_speeds({"ga": 5, "na": 5, "da": 5, "ra": 5, "ma": 5})
    drag_time(0)
    msg = page.locator(".rewind .message").inner_text()
    check("wrong speeds scatter", "같은 순간" in msg, msg)
    set_speeds({"ga": 2, "na": 5, "da": 3, "ra": 6, "ma": 4})
    drag_time(0)
    msg = page.locator(".rewind .message").inner_text()
    check("proportional but unobserved speeds are told apart", "빛과 달라요" in msg or "같은 순간" in msg, msg)
    drag_time(1250)
    set_speeds({"ga": 4, "na": 10, "da": 6, "ra": 12, "ma": 9})
    drag_time(700)
    shot("74-halfway")
    drag_time(250)
    page.wait_for_selector(".rewind .onward:not([hidden])", timeout=20000)
    wait(1800)
    shot("75-won")
    check("everything meets at one point", "첫날" in page.locator(".rewind .message").inner_text())
    check("the sky chart is marked", js("window.__nc.state().rewound") is True)
    page.locator(".rewind .onward").tap()
    page.wait_for_selector(".panel.reward", timeout=30000)
    wait(900)
    check("fourth star carries H", page.locator(".reward .token b").inner_text() == "H")
    tap_button(".panel.reward button.primary")
    page.wait_for_selector(".panel.intro", timeout=15000)
    wait(500)
    shot("76-done4")
    close_sheet()
    check("four stars", js("window.__nc.state().stars.length") == 4)
    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    tap_button(".panel button.primary")
    check("resumes in the fourth fragment", "한 점에 대한 연구" in page.locator("#chapter-title").inner_text())
    shot("77-reload4")

    tap_button("#menu")
    page.get_by_role("button", name="처음부터").tap()
    page.get_by_role("button", name="한 번 더 누르면 지워져요").tap()
    wait(600)
    check("restart returns to the first fragment", "삼백 년" in page.locator("#chapter-title").inner_text() and js("window.__nc.state().stars.length") == 0)
    check("restart hides the notes", js("window.__nc.visible('note-peter')") is False)

    # progress from the first release carries over
    js("localStorage.removeItem('nameless.p1.v2'); localStorage.setItem('nameless.p1.v1', JSON.stringify({started:true,hints:0,sound:false,read:true,opened:true,collected:true,digits:[1,9,4,2,0,1,0,8]}))")
    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    tap_button(".panel button.primary")
    check("old progress carries over", js("window.__nc.state().stars.join()") == "1")
    check("old progress is told to turn the page", "다음 장" in page.locator("#toast").inner_text(), page.locator("#toast").inner_text())

    # the done sheet's own button turns the page too
    js("localStorage.setItem('nameless.p1.v2', JSON.stringify({started:true,chapter:2,stars:[1],hintLv:{},sound:false,read:true,opened:true,digits:[1,9,4,2,0,1,0,8],"
       "notes:{peter:true,dave:true,andy:true,simon:true,nick:true},seats:{peter:'archimedes',dave:'newton',me:'einstein',andy:'abel',simon:'galilei',nick:'gauss'}}))")
    page.reload()
    until("window.__nc !== undefined")
    wait(600)
    tap_button(".panel button.primary")
    wait(400)
    tap_marker("칠판")
    tap_button("#action")
    page.locator(".chart .check").tap()
    page.wait_for_selector(".panel.reward", timeout=30000)
    wait(600)
    tap_button(".panel.reward button.primary")
    page.wait_for_selector(".panel.intro .onward", timeout=15000)
    wait(300)
    page.locator(".panel.intro .onward").tap()
    wait(700)
    check("the done sheet turns the page", page.locator(".panel.chaptercard").count() == 1)
    tap_button(".panel.chaptercard button.primary")
    gone()
    settle()
    check("and lands in the third fragment", "대학의 스포츠팀" in page.locator("#chapter-title").inner_text())
    for line in problems[:20]:
        print("  ", line[:300])
    print(f"problems: {len(problems)}  failed: {len(failed)}")
    browser.close()
sys.exit(1 if failed or problems else 0)
