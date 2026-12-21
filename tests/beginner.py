"""Exercise the production build against a disposable local database."""
import os
import subprocess
from collections import Counter
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
# All choices are synthetic inputs. The final field lists expected counting events.
CASES = [
    (320, "ai", "clear", "skip", []),
    (360, "tickets", "partly", "numbers", ["open/tickets", "finish/tickets", "open/distance"]),
    (390, "graph", "lost", "controls", ["open/graph", "finish/graph", "open/first-fit"]),
    (768, "experience", "clear", "nothing", ["open/experience"]),
    (1280, "ai", "partly", "words", []),
]


def exercise(browser, url, width, lesson, choice, obstacle, events):
    ctx = browser.new_context(viewport={"width": width, "height": 640}, has_touch=width < 800)
    page = ctx.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda err: errors.append(err))
    page.goto(url)

    def activate(selector):
        control = page.locator(selector)
        if width == 1280:
            control.focus()
            control.press("Enter")
        else:
            control.tap()

    activate('nav a[href="#/learn"]')
    expect(page.locator("progress")).to_have_attribute("value", "0")
    if events:
        page.locator("main input[type=checkbox]").check()
    activate(f'a.entry[href="#/learn/story/{lesson}"]')
    if lesson != "tickets":
        activate('[aria-controls="reason"]')
    activate(".footer button.primary")
    if lesson == "experience":
        page.wait_for_selector(".counter")
        page.wait_for_function("""() => JSON.parse(localStorage.getItem(
            'mathtoml.course.v1'))?.places?.experience?.step === 1""")
        page.reload()
        page.wait_for_selector(".counter")
    activate('[aria-label="Increase by one"]')
    if lesson == "tickets":
        activate('button:text-is("Maths")')
        expect(page.locator(".detail")).to_be_visible()
    if lesson == "graph":
        expect(page.locator("svg circle")).to_have_count(1)
    activate(".footer button.primary")
    title = page.locator("main h1").inner_text()
    activate(".lesson-review button" if width != 320 else "app-feedback > button")
    expect(page.locator("dialog .lesson-name")).to_have_text(title)
    if width == 320:
        activate("dialog button.primary")
        assert page.locator("dialog form").evaluate("f => !f.checkValidity()")
    page.locator(f'input[value="{choice}"]').check()
    page.locator("select#obstacle").select_option(obstacle)
    assert page.locator("dialog").evaluate("d => d.scrollWidth <= d.clientWidth")
    if lesson == "graph":
        ctx.set_offline(True)
        activate("dialog button.primary")
        page.wait_for_selector("dialog [role=alert]")
        ctx.set_offline(False)
    activate("dialog button.primary")
    page.wait_for_selector("dialog [role=status]")
    activate("dialog button.plain")
    expect(page.locator(".lesson-review [role=status]")).to_be_visible()
    activate('a:text-matches("Finish lesson")')
    page.wait_for_url(lambda u: not u.endswith("/" + lesson))
    activate('nav a[href="#/learn"]')
    page.wait_for_selector('progress[value="1"]')
    page.wait_for_load_state("networkidle")
    assert not errors, errors
    ctx.close()


def run(url):
    expected = Counter()
    with sync_playwright() as pw:
        client = pw.request.new_context()
        for case in CASES:
            width, lesson, choice, obstacle, events = case
            browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
            try:
                exercise(browser, url, *case)
            finally:
                browser.close()
            expected["feedback", lesson, choice, obstacle] += 1
            for event in events:
                kind, story = event.split("/")
                expected[kind, story, "", ""] += 1
            actual = Counter()
            for row in client.get(url + "/totals").json():
                actual[row["kind"], row["page"], row["clarity"], row["obstacle"]] += row["total"]
            assert actual == expected, (actual, expected)
            print(f"PASS {width}px {lesson}, including database totals")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O to enable assertions")
    with subprocess.Popen(["node", "tests/local-server.mjs"], cwd=ROOT,
                          stdout=subprocess.PIPE, text=True) as server:
        try:
            run(server.stdout.readline().strip())
        finally:
            server.terminate()
