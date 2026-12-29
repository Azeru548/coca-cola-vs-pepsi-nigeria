#!/usr/bin/env python3
"""Generate the narration track and word timings for the explainer.

Usage: python3 tools/make_voice.py

Reads   work/voice/script.txt
Writes  media/voice.mp3       the original, continuous Edge narration stream
        media/words.json      [[t0, t1, word], ...] in seconds
        work/voice/report.txt voice, length, pace and the longest pauses

Uses edge-tts (Microsoft neural voices). en-NG is tried first so the read sounds Nigerian,
with en-US as a fallback if that voice is unavailable.

The MP3 is deliberately not cut, normalised, resampled or re-encoded. Editing the compressed
stream or splicing decoded words introduces audible artefacts; the original single take is the
cleanest narration and its word boundaries already match its natural pauses.
"""
import asyncio, json, os, sys, traceback

try:
    import edge_tts
except ImportError:
    sys.exit("edge-tts is missing: pip install edge-tts")

SCRIPT = "work/voice/script.txt"
OUT_MP3 = "media/voice.mp3"
OUT_WORDS = "media/words.json"
REPORT = "work/voice/report.txt"
VOICES = ["en-NG-AbeoNeural", "en-US-AndrewNeural", "en-US-BrianNeural", "en-GB-RyanNeural"]
RATE = "+4%"


async def synth(text, voice):
    try:
        com = edge_tts.Communicate(text, voice, rate=RATE, boundary="WordBoundary")
    except TypeError:
        com = edge_tts.Communicate(text, voice, rate=RATE)
    audio = bytearray()
    words = []
    kinds = {}
    async for chunk in com.stream():
        t = chunk.get("type")
        kinds[t] = kinds.get(t, 0) + 1
        if t == "audio":
            audio.extend(chunk["data"])
        elif t in ("WordBoundary", "SentenceBoundary"):
            t0 = chunk["offset"] / 1e7
            dur = chunk.get("duration", 0) / 1e7
            words.append([round(t0, 3), round(t0 + dur, 3), chunk["text"]])
    print("  voice=%s kinds=%s audio=%d bytes words=%d" % (voice, kinds, len(audio), len(words)))
    return bytes(audio), words


async def main():
    print("edge-tts", getattr(edge_tts, "__version__", "?"))
    text = open(SCRIPT, encoding="utf-8").read().strip()
    if not text:
        sys.exit("work/voice/script.txt is empty")
    last = None
    voice = None
    audio = words = None
    for v in VOICES:
        try:
            a, w = await synth(text, v)
        except Exception as e:  # noqa: BLE001
            last = e
            print("voice failed:", v, repr(e))
            traceback.print_exc()
            continue
        if a and w:
            voice, audio, words = v, a, w
            break
        last = RuntimeError("empty result from %s (audio=%d, words=%d)" % (v, len(a), len(w)))
    if not voice:
        sys.exit("no voice worked: %s" % last)

    os.makedirs("media", exist_ok=True)
    os.makedirs("work/voice", exist_ok=True)
    open(OUT_MP3, "wb").write(audio)
    json.dump({"voice": voice, "rate": RATE, "words": words}, open(OUT_WORDS, "w"), separators=(",", ":"))

    dur = words[-1][1]
    words_n = len(words)
    gaps = [(b[0] - a[1], a[1], b[0]) for a, b in zip(words, words[1:])]
    gaps.sort(reverse=True)
    lines = [
        "voice: %s (%s)" % (voice, RATE),
        "processing: none; original continuous MP3 stream",
        "words: %d" % words_n,
        "speech length: %.2f s" % dur,
        "pace: %.2f words/s" % (words_n / dur if dur else 0),
        "first word at %.2f s" % words[0][0],
        "longest pause: %.2f s" % (gaps[0][0] if gaps else 0),
        "",
        "longest pauses between words:",
    ]
    for g, a, b in gaps[:12]:
        lines.append("  %.2f s  (%.2f -> %.2f)" % (g, a, b))
    open(REPORT, "w").write("\n".join(lines) + "\n")
    print("\n".join(lines))


asyncio.run(main())
