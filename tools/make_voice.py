#!/usr/bin/env python3
"""Generate the narration track and word timings for the explainer.

Usage: python3 tools/make_voice.py

Reads   work/voice/script.txt
Writes  media/voice.mp3      one continuous take, with long silent gaps shortened
        media/words.json     [[t0, t1, word], ...] in seconds, shifted to match the track
        work/voice/report.txt voice, length, pace and the longest pauses

Uses edge-tts (Microsoft neural voices). en-NG is tried first so the read sounds Nigerian,
with en-US as a fallback if that voice is unavailable.

Pauses between sentences are shortened by cutting ONLY verified silence (RMS well below speech),
with an 8 ms fade on each edge. There is no gain riding, limiter, resampling or mid-speech cut,
and the audio stays at Edge's native 24 kHz to avoid a second conversion.
"""
import array, asyncio, json, os, subprocess, sys, traceback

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
SR = 24000
MAX_GAP = 0.45   # only pauses longer than this are touched
KEEP = 0.32      # a shortened pause is left this long
LEAD = 0.05      # silence kept before the first word
TAIL = 0.30      # silence kept after the last word
FADE = 0.008     # fade per cut edge, in seconds
SILENCE_RMS = 700  # ~-33 dBFS; a cut is only made where the track is genuinely quiet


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


def tighten(audio, words):
    """Shorten long pauses in verified silence; shift every word time to match."""
    if not words:
        return audio, words
    try:
        dec = subprocess.run(
            ["ffmpeg", "-v", "error", "-i", "pipe:0", "-ac", "1", "-ar", str(SR), "-f", "s16le", "pipe:1"],
            input=audio, capture_output=True)
    except OSError as e:
        print("tighten: ffmpeg missing (%s), keeping the original track" % e)
        return audio, words
    if dec.returncode != 0 or not dec.stdout:
        print("tighten: decode failed, keeping the original track")
        return audio, words
    pcm = array.array("h")
    pcm.frombytes(dec.stdout)
    n = len(pcm)
    if n < SR:
        return audio, words
    s = lambda t: max(0, min(n, int(round(t * SR))))
    fade_s = int(FADE * SR)

    def quiet(a, b):
        a, b = max(0, a), min(n, b)
        if b - a < fade_s:
            return True
        acc = 0
        for i in range(a, b):
            v = pcm[i]
            acc += v * v
        return (acc / (b - a)) ** 0.5 < SILENCE_RMS

    cuts = []
    head = s(words[0][0] - LEAD)
    if head > fade_s:
        cuts.append((0, head))
    tail = s(words[-1][1] + TAIL)
    if n - tail > fade_s:
        cuts.append((tail, n))
    keep = int(KEEP * SR)
    for (_, a_end, _), (b_start, _, _) in zip(words, words[1:]):
        g0, g1 = s(a_end), s(b_start)
        if g1 - g0 <= MAX_GAP * SR:
            continue
        a = g0 + keep // 2
        b = g1 - (keep - keep // 2)
        if b <= a or not (quiet(a - fade_s, a) and quiet(b, b + fade_s)):
            continue
        cuts.append((a, b))

    merged = []
    for a, b in sorted(cuts):
        if b <= a:
            continue
        if merged and a <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], b))
        else:
            merged.append((a, b))
    if not merged:
        return audio, words

    out = array.array("h")
    pos = 0
    removed = []
    splices = []
    tot = 0
    for a, b in merged:
        out.extend(pcm[pos:a])
        splices.append(len(out))
        tot += b - a
        removed.append((b, tot))
        pos = b
    out.extend(pcm[pos:])

    # 8 ms fades on the silent edges of each cut; nothing in the speech is altered
    for sp in splices:
        for k in range(fade_s):
            i1 = sp - 1 - k
            if i1 >= 0:
                out[i1] = int(out[i1] * (k / fade_s))
            i2 = sp + k
            if i2 < len(out):
                out[i2] = int(out[i2] * ((k + 1) / fade_s))

    # guard against inter-sample clipping only; no gain riding
    peak = max((abs(v) for v in out), default=0)
    if peak > 32112:
        g = 32112 / peak
        for i in range(len(out)):
            out[i] = int(out[i] * g)

    def shift(t):
        sample = t * SR
        cut = 0
        for b, total in removed:
            if sample >= b:
                cut = total
            else:
                break
        return (sample - cut) / SR

    nw = [[round(shift(a), 3), round(shift(b), 3), w] for a, b, w in words]
    enc = subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "pipe:0",
         "-ar", str(SR), "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "96k", "-f", "mp3", "pipe:1"],
        input=out.tobytes(), capture_output=True)
    if enc.returncode != 0 or not enc.stdout:
        print("tighten: encode failed, keeping the original track")
        return audio, nw
    print("tighten: %.2fs -> %.2fs, %d silent pauses shortened" % (n / SR, len(out) / SR, len(merged)))
    return enc.stdout, nw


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

    audio, words = tighten(audio, words)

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
        "processing: silence-only pause trim, 8 ms edge fades, native 24 kHz, 96k MP3",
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
