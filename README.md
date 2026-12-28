# Coca-Cola vs Pepsi — the battle for Nigeria's soft drink market

A 39-second motion explainer in the style of the "Claude Creative Masterclass" promo (see `work/style_card.md`). One fixed layout: a kinetic phrase builds bottom-left, 3D-style cards with real brand assets sit on the right, a circle wipe changes the ground colour at each beat, whooshes land on the moves, and the film ends on a logo lockup with expanding rings.

## Beat order (move, then counter-move)

1. Hook: since 1960, two colas have fought for every Nigerian fridge.
2. Origin: Coca-Cola came first; NBC bottled it from 1951.
3. Answer: in 1960, Seven-Up brought Pepsi.
4. Price war: Pepsi cut 50cl to ₦100 (July 2017). Coke answered with a smaller bottle at the same price (60cl ₦150, 50cl ₦100, 35cl ₦100).
5. Attack from below: Bigi and Big Cola — bigger bottles, lower price.
6. Regulator: FCCPC final order (29 July 2024) on the Less Sugar label; ₦190m fine, upheld in 2025.
7. Verdict: Coke leads (Euromonitor public summary). No public data gives the exact split. Pepsi never left.

Every claim on screen has a source. See `work/storyboard/STORYBOARD.md`.

## What is in this repo

- `work/style_card.md` — the learned style card (measured rules, palette, type, motion, sound map).
- `work/storyboard/BRIEF.md`, `script.txt`, `STORYBOARD.md` — brief, voiceover script, shot list and sources.
- `work/video/scene.html` — the motion scene (1920x1080, 30 fps, 38.92 s).
- `work/video/make_timing.py` + `work/video/words_tts.json` — retimes every word and wipe to the voiceover, and writes `timing.js`.
- `work/video/cues_sfx.csv` — sound cue sheet (time, file, gain, fade).
- `work/video/DELIVERY.md` — QA result, licences and credits.

## Not in this repo

Large binaries stay in the Freebuff cloud workspace: `final.mp4`, still frames, `voiceover.wav`, logo and photo assets, Poppins fonts, and audio stems. `work/video/timing.js` is generated — run `python3 work/video/make_timing.py` to rebuild it.

## How it was made

- Voiceover: ElevenLabs voice "Liam", one take, sped up 15% to match the reference pace (2.7 words/s; reference 2.8).
- Timing: on-screen words start at the voiceover word time minus 60 ms; section wipes start 0.40 s before the first word of the next section.
- Scene: HTML/CSS/SVG motion, rendered frame by frame with Recut `render_motion.py` (Playwright Chromium).
- Sound: 11 cues — three whoosh variants, one riser, one click — mixed under the voice and mastered to -14 LUFS.
- QA: all checks PASS; one WARN for the silent end-card hold (as in the reference).

## Credits and licences

- Brand logos and bottle photos: Wikimedia Commons / Flickr (CC BY, CC BY-SA); trademarks belong to their owners. Full list in `work/video/DELIVERY.md`.
- Font: Poppins (SIL Open Font License).
- No footage, voice, logo or watermark from the reference video is used.
