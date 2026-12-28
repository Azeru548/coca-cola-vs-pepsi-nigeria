#!/usr/bin/env python3
"""Cut a reference video into study material: contact sheets and full-res stills.

Usage: python3 tools/study_reference.py ref.mp4 work/ref [--fps 2] [--per-sheet 16]

Writes:
  sheets/sheet_NN.jpg   contact sheets, 16 frames each, every frame labelled with its time
  stills/t_SS.SS.jpg    full-resolution stills at key moments (every 2 s)
  ref_info.json         duration, size, fps, frame count
"""
import argparse, json, os, subprocess, sys
from PIL import Image, ImageDraw


def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries",
                        "format=duration:stream=codec_type,width,height,r_frame_rate",
                        "-of", "json", path], capture_output=True, text=True)
    info = json.loads(r.stdout or "{}")
    dur = float(info.get("format", {}).get("duration", 0) or 0)
    v = next((s for s in info.get("streams", []) if s.get("codec_type") == "video"), {})
    num, den = (v.get("r_frame_rate", "30/1").split("/") + ["1"])[:2]
    fps = float(num) / float(den or 1) if float(den or 1) else 30.0
    return dur, int(v.get("width", 1280)), int(v.get("height", 720)), fps


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("out")
    ap.add_argument("--fps", type=float, default=2.0)
    ap.add_argument("--per-sheet", type=int, default=16)
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--thumb-width", type=int, default=480)
    a = ap.parse_args()

    dur, W, H, fps = probe(a.video)
    os.makedirs(os.path.join(a.out, "sheets"), exist_ok=True)
    os.makedirs(os.path.join(a.out, "stills"), exist_ok=True)

    frames_dir = os.path.join(a.out, "frames")
    os.makedirs(frames_dir, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", a.video,
                    "-vf", f"fps={a.fps}", os.path.join(frames_dir, "f_%04d.jpg")], check=True)
    files = sorted(os.listdir(frames_dir))
    times = [i / a.fps for i in range(len(files))]

    # contact sheets
    tw = a.thumb_width
    th = int(round(tw * H / W))
    cols = a.cols
    per = a.per_sheet
    rows = (per + cols - 1) // cols
    label_h = 26
    for s in range(0, len(files), per):
        chunk = files[s:s + per]
        sheet = Image.new("RGB", (cols * tw, rows * (th + label_h)), "white")
        d = ImageDraw.Draw(sheet)
        for i, name in enumerate(chunk):
            im = Image.open(os.path.join(frames_dir, name)).convert("RGB").resize((tw, th))
            x, y = (i % cols) * tw, (i // cols) * (th + label_h)
            sheet.paste(im, (x, y))
            d.text((x + 8, y + th + 6), f"{times[s + i]:.2f}s  ({(s + i)}/{len(files)})", fill="black")
        path = os.path.join(a.out, "sheets", f"sheet_{s // per + 1:02d}.jpg")
        sheet.save(path, quality=88)
        print("wrote", path)

    # full-res stills every 2 s
    step = 2.0
    t = 0.0
    while t < dur:
        out = os.path.join(a.out, "stills", f"t_{t:05.2f}.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.2f}", "-i", a.video,
                        "-frames:v", "1", "-q:v", "2", out], check=False)
        t += step
    print("wrote stills at", len(os.listdir(os.path.join(a.out, "stills"))), "times")

    json.dump({"duration": dur, "width": W, "height": H, "fps": fps,
               "frame_count": len(files), "sample_fps": a.fps},
              open(os.path.join(a.out, "ref_info.json"), "w"), indent=1)


if __name__ == "__main__":
    main()
