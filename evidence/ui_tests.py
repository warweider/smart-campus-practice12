import sys, json
from playwright.sync_api import sync_playwright
OUT = sys.argv[1]
URL = "http://localhost:4173/"
cases = [  # name, start, duration, blocked
 ("T1", "700", 60, False), ("T2", "630", 60, False), ("T3", "700", 60, True),
 ("T4", "700", 0, False), ("T5", "700", 121, False), ("T6", "480", 60, False), ("T7", "660", 60, False)]
log = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1280, "height": 900})
    pg.goto(URL); pg.wait_for_load_state("networkidle")
    pg.screenshot(path=f"{OUT}/code_baseline.png", full_page=True)
    sw = pg.get_by_role("switch")
    def bookings_text():
        return pg.locator("text=Existing bookings").locator("..").inner_text()
    before = bookings_text()
    for name, s, d, blk in cases:
        if (sw.get_attribute("aria-checked") == "true") != blk: sw.click()
        pg.get_by_placeholder("e.g. 660").fill(s)
        pg.get_by_placeholder("e.g. 720").fill(str(int(s) + d))
        pg.get_by_role("button", name="Check availability").click()
        pg.wait_for_timeout(300)
        panel = pg.locator("main").inner_text() if pg.locator("main").count() else pg.inner_text("body")
        pg.screenshot(path=f"{OUT}/code_{name}.png", full_page=True)
        # result text = lines after the inputs
        body = pg.inner_text("body")
        idx = body.find("Reset")
        log.append({"case": name, "start": s, "end": int(s)+d, "blocked": blk, "reason_code": pg.get_by_test_id("reason-code").inner_text() if pg.get_by_test_id("reason-code").count() else None, "result_excerpt": body[idx+5: idx+110].strip().replace("\n", " | ")})
    if sw.get_attribute("aria-checked") == "true": sw.click()
    after = bookings_text()
    log.append({"case": "T8", "bookings_before": before.replace("\n"," | "), "bookings_after": after.replace("\n"," | "), "unchanged": before == after})
    pg.screenshot(path=f"{OUT}/code_T8.png", full_page=True)
    # narrow screen
    m = b.new_page(viewport={"width": 375, "height": 812}, device_scale_factor=2)
    m.goto(URL); m.wait_for_load_state("networkidle")
    m.get_by_placeholder("e.g. 660").fill("630"); m.get_by_placeholder("e.g. 720").fill("690")
    m.get_by_role("button", name="Check availability").click(); m.wait_for_timeout(300)
    m.screenshot(path=f"{OUT}/code_narrow_375px.png", full_page=True)
    log.append({"narrow_scroll_width": m.evaluate("document.documentElement.scrollWidth"), "viewport": 375})
    b.close()
json.dump(log, open(f"{OUT}/ui_tests_log.json", "w"), indent=1)
print(json.dumps(log, indent=1))
