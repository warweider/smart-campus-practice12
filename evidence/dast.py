import sys, json
from playwright.sync_api import sync_playwright
OUT=sys.argv[1]; res=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg=b.new_page(viewport={"width":1280,"height":900})
    dialogs=[]; pg.on("dialog", lambda d: (dialogs.append(d.message), d.dismiss()))
    pg.goto("http://localhost:4173/"); pg.wait_for_load_state("networkidle")
    for s,e in [("abc","720"),("-5","60"),("99999","100000"),("1e3","1060"),("<b>x</b>","720")]:
        pg.get_by_placeholder("e.g. 660").fill(s); pg.get_by_placeholder("e.g. 720").fill(e)
        pg.get_by_role("button", name="Check availability").click(); pg.wait_for_timeout(200)
        body=pg.inner_text("body"); i=body.find("Reset")
        res.append({"start":s,"end":e,"accepted_value":pg.get_by_placeholder("e.g. 660").input_value(),"result":body[i+5:i+120].strip().replace("\n"," | ")})
    pg.get_by_placeholder("e.g. 660").fill("660"); pg.get_by_placeholder("e.g. 720").fill("720")
    pg.get_by_role("button", name="Check availability").click(); pg.wait_for_timeout(200)
    payload='<img src=x onerror="console.log(1)"><b>BOLD</b><script>console.log(2)</script>'
    pg.get_by_placeholder("e.g. Why is this slot unavailable?").fill(payload)
    pg.get_by_role("button", name="Explain availability").click(); pg.wait_for_timeout(1500)
    html=pg.content()
    res.append({"xss_payload_in_question":payload,
      "img_elements_injected": pg.locator("img[src='x']").count(),
      "bold_tag_rendered": pg.locator("b:has-text('BOLD')").count(),
      "dialogs": dialogs})
    pg.screenshot(path=f"{OUT}/code_dast_xss.png", full_page=True)
    b.close()
json.dump(res, open(f"{OUT}/dast_log.json","w"), indent=1); print(json.dumps(res,indent=1))
