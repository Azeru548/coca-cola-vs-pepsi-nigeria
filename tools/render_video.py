#!/usr/bin/env python3
"""Render index.html to a recorded file using headless Chromium.

Usage (with a local server on http://127.0.0.1:8765):
    python3 tools/render_video.py

Clicks the page's own Export button, waits for MediaRecorder to finish the full timeline,
and saves the resulting download as work/video/export.mp4 or export.webm. The workflow then
transcodes that file to final.mp4 (H.264 + AAC).
"""
import os
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

URL = os.environ.get("RENDER_URL", "http://127.0.0.1:8765/index.html")
OUT_DIR = Path(os.environ.get("RENDER_OUT", "work/video"))
ARGS = [
    "--autoplay-policy=no-user-gesture-required",
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
    "--disable-background-timer-throttling",
    "--disable-renderer-backgrounding",
    "--disable-backgrounding-occluded-windows",
    "--disable-features=CalculateNativeWinOcclusion",
    "--no-sandbox",
]


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    logs: list[str] = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=ARGS)
        context = browser.new_context(
            viewport={"width": 1920, "height": 1080},
            device_scale_factor=1,
            accept_downloads=True,
            locale="en-US",
            timezone_id="Africa/Lagos",
        )
        page = context.new_page()
        page.on("console", lambda m: logs.append(f"[console.{m.type}] {m.text}"))
        page.on("pageerror", lambda e: logs.append(f"[pageerror] {e}"))
        page.on("requestfailed", lambda r: logs.append(f"[requestfailed] {r.url}: {r.failure}"))

        resp = page.goto(URL, wait_until="load", timeout=60000)
        if resp is None or not resp.ok:
            print("page failed to load:", resp.status if resp else "no response")
            print("\n".join(logs[-40:]))
            return 1

        page.wait_for_function("() => !document.querySelector('#play').disabled", timeout=90000)
        info = page.evaluate("() => window.sceneInfo()")
        print("scene:", info, flush=True)
        if not info.get("phrases") or info.get("matched") != info.get("phrases"):
            print("caption timing mismatch; refusing to render")
            return 1

        status = page.evaluate("() => document.querySelector('#status').textContent")
        if status and "could not be loaded" in status:
            print("narration failed to load:", status)
            print("\n".join(logs[-40:]))
            return 1

        page.locator("#save").wait_for(state="visible", timeout=30000)
        if not page.locator("#save").is_enabled():
            print("#save (Export) is disabled")
            return 1

        total = float(info.get("total") or 125.0)
        print(f"clicking Export; timeline {total:.2f}s", flush=True)
        page.locator("#save").click()

        deadline = time.time() + total + 180
        state = None
        while time.time() < deadline:
            state = page.evaluate(
                "() => ({hidden: document.querySelector('#link').hidden,"
                " status: document.querySelector('#status').textContent,"
                " saveDisabled: document.querySelector('#save').disabled})"
            )
            if not state["hidden"]:
                break
            if state.get("status") and ("blocked" in state["status"] or "could not" in state["status"]):
                print("export stopped:", state["status"], flush=True)
                print("\n".join(logs[-40:]))
                return 1
            page.wait_for_timeout(2000)
        else:
            print("export never produced a download link; last state:", state)
            print("\n".join(logs[-40:]))
            return 1

        print("recording finished; state:", state, flush=True)
        with page.expect_download(timeout=120000) as dl_info:
            page.locator("#link").click()
        download = dl_info.value
        suffix = Path(download.suggested_filename).suffix or ".webm"
        path = OUT_DIR / ("export" + suffix)
        if path.exists():
            path.unlink()
        download.save_as(str(path))
        size = path.stat().st_size
        print("downloaded:", path, size, "bytes", flush=True)
        if not logs:
            print("console: clean", flush=True)
        else:
            print("\n".join(logs[-60:]), flush=True)
        browser.close()
        if size < 1_000_000:
            print("download is unexpectedly small")
            return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
