# Delivery: Coca-Cola vs Pepsi — the battle for Nigeria's soft drink market

Final video: `final.mp4` (1920x1080, 30 fps, 38.92 s, H.264 + AAC 48 kHz stereo, -14.0 LUFS, true peak -1.4 dBFS). The video itself is not in this repo; it stays in the cloud workspace.
QA sheet: `final_qa.jpg`. Still frames: `stills/`. Scene: `scene.html` + `timing.js`.

## What was built

- **Voiceover:** ElevenLabs voice "Liam", generated as one take, then sped up 15% (`atempo=1.15`) to match the reference pace (96 words in 35.9 s, 2.7 words/s; reference 2.8). `voiceover.wav`.
- **Retimed words:** every on-screen word uses the ElevenLabs word timestamps, scaled by 1/1.15. `words_tts.json` → `make_timing.py` → `timing.js`.
- **Real assets:**
  - Coca-Cola logo (SVG, Wikimedia Commons) — used on shelf, 1951 card, verdict, end card.
  - Pepsi logo (2014 SVG, Wikimedia Commons) — shelf, 1960 portfolio, price card, verdict, end card.
  - 7Up, Mirinda, Mountain Dew, Big Cola logos (Wikimedia Commons).
  - Photos: Coca-Cola glass bottle (RalfR, Wikimedia Commons, CC BY-SA); Pepsi glass bottle (Flickr, CC BY); 7Up bottle (Wikimedia Commons).
- **Detailed components (CSS/SVG, not flat shapes):** shelf with back wall, photo tiles, glass sheen, brand plates, wood shelf board and price tags; indigo timeline card with logo and rail; 2x2 logo tiles; price card with big figures; three SVG PET bottles with gradients, highlights, caps and price labels; glossy bar chart with brand logo tiles; FCCPC order card with dark header bar, text lines, round seal and big fine; verdict scorecard with real logos and hatched "?"; end card lockup of both logos with "vs" medallion and rings.
- **Pacing:** 7 sections + end card, 7 circle wipes timed 0.40 s before the first word of each new section (reference: 6 to 8 wipes), about 1 phrase per 2 s, same grounds (peach, indigo, yellow, deep indigo, mint, orange, light blue, peach end card).
- **Sound:** 11 cues (`cues_sfx.csv`), all generated: 3 whoosh variants, 1 riser, 1 click. Stems in `stems/` (voice, sfx, mix). Master to -14 LUFS.

## QA (qa.py on final.mp4)

- PASS size 1920x1080, fps 30, codec h264 yuv420p, length 39.0 s, loudness -14.0 LUFS, true peak -1.4 dBFS, no black frames, no frozen frames.
- WARN silence: 1 gap over 1.2 s — the silent end-card hold (about 2.8 s), which follows the reference (end card holds with no speech).
- `stems.py` note: whoosh files repeat (3 variants for 8 cues). This follows the reference, which repeats one whoosh texture on every wipe. The three variants differ so no two wipes match.

## Licensing / credits (third-party assets)

- Brand logos: official marks from Wikimedia Commons, used for editorial identification. Trademarks belong to The Coca-Cola Company, PepsiCo, and their owners.
- Photos: Coca-Cola glass bottle by RalfR (Wikimedia Commons, CC BY-SA); Pepsi glass bottle photo (Flickr, CC BY 2.0, photo 7824614306); 7Up bottle (Wikimedia Commons). Attribution is on the end card and in this file.
- Fonts: Poppins (SIL Open Font License).
- Voice and sound effects: generated for this video. No material from the reference video (footage, voice, logo, watermark) is used.

## Sources for on-screen claims

See `work/storyboard/STORYBOARD.md` section "Sources". Key items: FCCPC final order 29 July 2024; FCCPC investigation report; The Guardian Nigeria and Nairametrics (2025, fines upheld); Coca-Cola HBC/NBC history (1951); Seven-Up Bottling Co. (from 1960); The Nation (8 Sep 2017, Pepsi ₦120→₦100); BusinessDay (15 May 2019; 22 Jun 2023; 28 Nov 2019); Euromonitor public summary.
