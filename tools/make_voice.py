#!/usr/bin/env python3
"""Generate the narration track and word timings for the explainer.

Usage: python3 tools/make_voice.py

Reads   work/voice/script.txt
Writes  media/voice.mp3      full narration, one take
        media/words.json     [[t0, t1, word], ...] in seconds, from the TTS word boundaries
        work/voice/report.txt  length, pace and the longest pauses

Uses edge-tts (Microsoft neural voices). en-NG is tried first so the read sounds Nigerian,
with en-US as a fallback if that voice is unavailable.
"""
import asyncio, json, os, sys

try:
    import edge_tts
except ImportError:
    sys.exit("edge-tts is missing: pip install edge-tts")

SCRIPT = "work/voice/script.txt"
OUT_MP3 = "media/voice.mp3"
OUT_WORDS = "media/words.json"
REPORT = "work/voice/report.txt"
VOICES = ["en-NG-AbeoNeural", "en-NG-EzinneNeural", "en-US-AndrewNeural"]

RATE = "+6%"


async def synth(text, voice):
    com = edge_tts.Communicate(text, voice, rate=RATE)
    audio = bytearray()
    words = []
    async for chunk in com.stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
        elif chunk["type"] == "WordBoundary":
            t0 = chunk["offset"] / 1e7
            t1 = (chunk["offset"] + chunk["duration"]) / 1e7
            words.append([round(t0, 3), round(t1, 3), chunk["text"]])
    return bytes(audio), words


async def main():
    text = open(SCRIPT, encoding="utf-8").read().strip()
    if not text:
        sys.exit("work/voice/script.txt is empty")
    last = None
    for voice in VOICES:
        try:
            audio, words = await synth(text, voice)
        except Exception as e:  # noqa: BLE001
            last = e
            print("voice failed:", voice, e)
            continue
        if audio and words:
            break
        last = RuntimeError("empty audio from " + voice)
    else:
        sys.exit("no voice worked: %s" % last)

    os.makedirs("media", exist_ok=True)
    os.makedirs("work/voice", exist_ok=True)
    open(OUT_MP3, "wb").write(audio)
    json.dump({"voice": voice, "rate": RATE, "words": words}, open(OUT_WORDS, "w"), separators=(",", ":"))

    dur = words[-1][1]
    words_n = len(words)
    gaps = []
    for a, b in zip(words, words[1:]):
        gaps.append((b[0] - a[1], a[1], b[0]))
    gaps.sort(reverse=True)
    lines = [
        "voice: %s (%s)" % (voice, RATE),
        "words: %d" % words_n,
        "speech length: %.2f s" % dur,
        "pace: %.2f words/s" % (words_n / dur if dur else 0),
        "first word at %.2f s" % words[0][0],
        "",
        "longest pauses between words:",
    ]
    for g, a, b in gaps[:12]:
        lines.append("  %.2f s  (%.2f -> %.2f)" % (g, a, b))
    open(REPORT, "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


asyncio.run(main())
