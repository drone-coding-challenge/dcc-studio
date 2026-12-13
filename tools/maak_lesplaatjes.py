"""
Maakt de plaatjes voor de lessen uit de eigen app (nepdrones, donkere stijl) en zet ze in cursus/<les>/media/gen/.
Lijst: tools/lesplaatjes.json. Daarna: python tools/maak_cursus.py (koppelt ze aan de stappen) en tools/check_lessen.py.
Playwright is alleen hiervoor nodig, niet voor het paneel of de laptops:  pip install playwright  (gebruikt de Edge van Windows)

    python tools/maak_lesplaatjes.py
"""

import json
import os
import socket
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from maak_handleiding_plaatjes import ROOT, schoon, sluit_buzz_chat, start_server, stop_server  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

LIJST = os.path.join(ROOT, "tools", "lesplaatjes.json")
CURSUS = os.path.join(ROOT, "cursus")


def vrije_poort():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def verbind_drones(page):
    page.click("#check-all")
    page.wait_for_timeout(800)
    page.get_by_role("button", name="Ja").click()
    page.wait_for_selector("#deck-ring:not(.hidden)", timeout=90000)
    page.wait_for_function("document.querySelector('#log').innerText.includes('klaar om te loggen')", timeout=60000)
    page.wait_for_timeout(1500)


def nieuwe_pagina(browser, port, breedte, hoogte):
    page = browser.new_page(viewport={"width": breedte, "height": hoogte})
    page.goto(f"http://localhost:{port}/")
    page.wait_for_timeout(1500)
    page.evaluate("document.documentElement.dataset.theme = 'dark'")
    sluit_buzz_chat(page)
    return page


def opname(page, p, uit):
    """Uitsnede van het element met marge en eventueel een rand in de accentkleur van het thema."""
    if p["scherm"] == "scripts":
        page.click(".tabs button[data-view='scripts']")
        page.wait_for_selector(".sc-item", timeout=10000)
        if p.get("script"):
            page.locator(".sc-item", has_text=p["script"]).first.click()
            page.wait_for_timeout(600)
    schoon(page)
    page.add_style_tag(content="#buzz-dock,#buzz-stage,#buzz-station{display:none !important}")
    for sel in p.get("verberg", []):                     # alleen-simulatie-onderdelen niet in beeld
        page.add_style_tag(content=f"{sel}{{display:none !important}}")
    el = page.locator(p["element"]).first
    el.wait_for(state="visible", timeout=10000)
    accent = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()") or "#009C82"
    if p.get("rand"):
        el.evaluate("(e, c) => { e.style.outline = '3px solid ' + c; e.style.outlineOffset = '-3px'; }", accent)
    box = el.bounding_box()
    m = p.get("marge", 12)
    vp = page.viewport_size
    x, y = max(0, box["x"] - m), max(0, box["y"] - m)
    clip = {"x": x, "y": y, "width": min(vp["width"] - x, box["width"] + 2 * m), "height": min(vp["height"] - y, box["height"] + 2 * m)}
    os.makedirs(os.path.dirname(uit), exist_ok=True)
    page.screenshot(path=uit, clip=clip)
    if p.get("rand"):
        el.evaluate("e => { e.style.outline = ''; e.style.outlineOffset = ''; }")


def main():
    cfg = json.load(open(LIJST, encoding="utf-8"))
    breedte, hoogte = cfg["venster"]
    plaatjes = cfg["plaatjes"]
    gemaakt, fouten = set(), 0
    port = vrije_poort()
    proc, tmp = start_server(port, True)                 # altijd met --sim
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge")
            try:
                for verbonden in (False, True):          # eerst alles zonder drones, dan na het verbinden
                    page = nieuwe_pagina(browser, port, breedte, hoogte)
                    if verbonden:
                        verbind_drones(page)
                    for p in plaatjes:
                        if bool(p.get("verbind")) != verbonden:
                            continue
                        uit = os.path.join(CURSUS, p["les"], "media", "gen", p["naam"])
                        if (p["les"], p["naam"]) in gemaakt:
                            continue
                        if not os.path.isdir(os.path.join(CURSUS, p["les"])):
                            print("  overgeslagen (geen les)", p["les"], p["naam"])
                            continue
                        try:
                            opname(page, p, uit)
                            gemaakt.add((p["les"], p["naam"]))
                            print("  ", os.path.relpath(uit, ROOT))
                        except Exception as e:           # één mislukt plaatje stopt de rest niet
                            fouten += 1
                            print("  FOUT", p["les"], p["naam"], str(e).splitlines()[0])
                    page.close()
            finally:
                browser.close()
    finally:
        stop_server(proc, tmp)
    print(f"{len(gemaakt)} plaatjes gemaakt, {fouten} fouten")
    sys.exit(1 if fouten else 0)


if __name__ == "__main__":
    main()
