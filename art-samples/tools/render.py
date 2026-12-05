import sys, time
from playwright.sync_api import sync_playwright
def render(jobs):
    """jobs: list of (svg_path, png_path, w, h, transparent, scale)"""
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for svg, png, w, h, tr in jobs:
            pg = b.new_page(viewport={"width": w, "height": h})
            pg.goto("file://" + svg)
            pg.screenshot(path=png, omit_background=tr)
            pg.close()
        b.close()
