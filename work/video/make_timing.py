#!/usr/bin/env python3
"""Build timing.js and cues.csv from the ElevenLabs word timings (scaled to 1.15x speed)."""
import json, csv, pathlib

HERE = pathlib.Path(__file__).parent
K = 1 / 1.15          # voiceover played at atempo=1.15
words = json.loads((HERE / "words_tts.json").read_text())

PHRASES = [
    ("p1",  "s1",  ["since", "1960", "two", "colas"]),
    ("p2",  "s1",  ["have", "fought", "for", "every", "nigerian", "fridge."]),
    ("p3",  "s2a", ["coca-cola", "came", "first."]),
    ("p4",  "s2a", ["nbc", "bottled", "it", "from", "1951."]),
    ("p5",  "s2b", ["then", "in", "1960,"]),
    ("p6",  "s2b", ["seven-up", "brought", "pepsi."]),
    ("p7",  "s3",  ["the", "price", "war:"]),
    ("p8",  "s3",  ["pepsi", "cut", "to", "one", "hundred", "naira."]),
    ("p9",  "s3",  ["coke", "answered", "with", "a", "smaller", "bottle", "at", "the", "same", "price."]),
    ("p10", "s4",  ["but", "the", "real", "attack", "came", "from", "below."]),
    ("p11", "s4",  ["bigi", "and", "big", "cola."]),
    ("p12", "s4",  ["bigger", "bottles,", "lower", "price."]),
    ("p13", "s5",  ["in", "2024,", "the", "regulator", "ruled"]),
    ("p14", "s5",  ["coke's", "less", "sugar", "bottle", "misled", "shoppers."]),
    ("p15", "s5",  ["a", "one", "hundred", "and", "ninety", "million", "naira", "fine."]),
    ("p16", "s6",  ["so,", "does", "coke", "win?", "it", "leads."]),
    ("p17", "s6",  ["no", "public", "data", "gives", "the", "exact", "split."]),
    ("p18", "s6",  ["pepsi", "never", "left."]),
]
KEY = {"1960", "two", "colas", "every", "nigerian", "fridge.", "coca-cola", "nbc", "1951.",
       "1960,", "seven-up", "pepsi.", "price", "war:", "pepsi", "naira.", "coke", "smaller", "same", "price.",
       "real", "attack", "bigi", "big", "cola.", "bigger", "bottles,", "price.",
       "2024,", "regulator", "coke's", "misled", "fine.", "coke", "win?", "leads.", "data", "exact", "split.",
       "pepsi", "never", "left."}

# split words to phrases
tot = sum(len(p[2]) for p in PHRASES)
assert tot == len(words), (tot, len(words))
idx = 0
out_phrases = []
for pid, sec, ws in PHRASES:
    items = []
    for w in ws:
        raw = words[idx]; idx += 1
        txt = raw[0].lower()
        items.append([txt, round(raw[1] * K, 2), raw[1] * K, raw[2] * K])
    out_phrases.append({"id": pid, "sec": sec, "w": items})

first = {p["id"]: p["w"][0][1] for p in out_phrases}
last_end = {p["id"]: p["w"][-1][3] for p in out_phrases}
order = [p["id"] for p in out_phrases]
nxt = {order[i]: (order[i + 1] if i + 1 < len(order) else None) for i in range(len(order))}

# section wipes: start 0.40 s before the first word of the next section
def start_of(pid): return first[pid]
wipes = {
    "s2a": round(start_of("p3") - 0.40, 2),
    "s2b": round(start_of("p5") - 0.40, 2),
    "s3":  round(start_of("p7") - 0.40, 2),
    "s4":  round(start_of("p10") - 0.40, 2),
    "s5":  round(start_of("p13") - 0.40, 2),
    "s6":  round(start_of("p16") - 0.40, 2),
    "s7":  round(last_end["p18"] + 0.10, 2),
}
sec_last = {"s1": "p2", "s2a": "p4", "s2b": "p6", "s3": "p9", "s4": "p12", "s5": "p15", "s6": "p18"}
next_sec = {"s1": "s2a", "s2a": "s2b", "s2b": "s3", "s3": "s4", "s4": "s5", "s5": "s6"}

phr = {}
for p in out_phrases:
    pid = p["id"]; n = nxt[pid]
    out = round(start_of(n) - 0.06, 2) if n else round(wipes["s7"] + 0.2, 2)
    # last phrase of a section is covered by the wipe: do not fade it early
    for sec, lp in sec_last.items():
        if lp == pid and sec in next_sec:
            out = round(wipes[next_sec[sec]] + 0.9, 2)
    if pid == "p18":
        out = round(wipes["s7"] + 0.9, 2)
    ws = []
    for i, w in enumerate(p["w"]):
        ws.append([w[0], round(max(0.05, w[1] - 0.06), 2), "k" if w[0] in KEY else ""])
    phr[pid] = {"out": out, "w": ws}

timings = {
    "duration": round(wipes["s7"] + 0.85 + 2.0, 2),
    "wipes": wipes,
    "phrases": phr,
    "voice_end": round(last_end["p18"], 2),
}
O = {}
O["shelf"] = 0.95
O["timeline"] = round(wipes["s2a"] + 0.62, 2)
O["tiles"] = round(wipes["s2b"] + 0.62, 2)
O["price"] = round(wipes["s3"] + 0.62, 2)
O["size"] = round(start_of("p9") - 0.10, 2)
O["price_out"] = round(O["size"] - 0.10, 2)
O["bars"] = round(wipes["s4"] + 0.62, 2)
O["doc"] = round(wipes["s5"] + 0.62, 2)
O["score"] = round(wipes["s6"] + 0.62, 2)
O["pepsi_row"] = round(start_of("p18") - 0.10, 2)
O["end_icon"] = round(wipes["s7"] + 0.20, 2)
timings["obj"] = O

(HERE / "timing.js").write_text("window.TIMING = " + json.dumps(timings) + ";\n")

# sound cues (plan, types and levels)
cues = []
def add(t, typ, what, level="-6"):
    cues.append([f"{t:0.2f}", typ, what, level])
add(0.95, "whoosh", "shelf card in", "-8")
add(wipes["s2a"], "whoosh", "wipe to indigo", "-3")
add(wipes["s2b"], "whoosh", "wipe to yellow", "-3")
add(wipes["s3"], "riser", "wipe to deep indigo + price war", "-2")
add(O["price_out"], "whoosh", "price card swap", "-6")
add(wipes["s4"], "whoosh", "wipe to mint", "-3")
add(wipes["s5"], "whoosh", "wipe to orange", "-3")
add(round(start_of("p15") + 0.05, 2), "click", "fine reveal", "-4")
add(wipes["s6"], "whoosh", "wipe to light blue", "-3")
add(O["pepsi_row"], "whoosh", "pepsi row in", "-5")
add(wipes["s7"], "whoosh", "wipe to end card", "-3")
cues.sort(key=lambda r: float(r[0]))
with open(HERE / "cues.csv", "w", newline="") as f:
    w = csv.writer(f); w.writerow(["time", "type", "what", "level_db"]); w.writerows(cues)

print("duration", timings["duration"], "voice_end", timings["voice_end"])
print("wipes", wipes)
print("obj", O)
for pid in order:
    print(pid, "out", phr[pid]["out"], "first", phr[pid]["w"][0][1], "last", phr[pid]["w"][-1][1])
print("cues")
for c in cues: print(" ", c)
