# Coca-Cola vs Pepsi — the battle for Nigeria's soft drink market

A two-minute motion explainer: a competitive investigation into the cola war in Nigeria, built
in the Recut style (see `work/style_card.md`) — one continuous canvas, kinetic captions on the
left, perspective cards and real photography on the right, circle wipes to new ground colours at
each beat, and a quiet sound bed under a word-timed narration.

Open `index.html` (or the preview link) to play it in the browser: **Play**, scrub, **Export**.

## What the film says

1. **Hook** — Coca-Cola vs Pepsi: two cola giants, one Nigerian shelf, a fight that never stopped.
2. **The real story** — not a popularity contest: a price war, fought bottle by bottle, naira by naira.
3. **Origin** — Coca-Cola first: in 1951 the Nigerian Bottling Company began filling Coke in Nigeria;
   Pepsi arrived nine years later, in 1960, through Seven-Up.
4. **The pattern** — hit the price point shoppers buy; one company moves, the other answers.
5. **July 2017** — Pepsi cuts its 50 cl bottle from ₦120 to ₦100. Coke does not cut the price; it cuts
   the bottle to 35 cl at the same ₦100.
6. **2019–2020** — Coke moves to 50 cl for ₦100 (Sept 2019); Pepsi matches it, 60 cl down to 50 cl (2020).
7. **What ₦100 buys** — ₦200 a litre at 50 cl, about ₦167 a litre at 60 cl. More liquid for the same
   coin is what wins the shelf.
8. **From below** — Bigi and Big Cola push bigger bottles at lower prices; by 2019 Pepsi's own boss
   warns staff about the "b" brands. Brand → value.
9. **The regulator** — July 2024 FCCPC final order: Coke's "Less Sugar" label misled shoppers, ₦190m
   fine on NBC; upheld in 2025.
10. **The verdict** — Euromonitor names Coca-Cola Nigeria the leading company; no public data gives the
    exact split; one estimate puts Coke, Fanta and Pepsi together at ≈70% of demand — three brands,
    not two. Pepsi never left.
11. **End card** — the war never ended; it just moved to the shelf.

Every claim has a source in `work/storyboard/STORYBOARD.md` § Sources.

## What is in this repo

- `index.html`, `scene.js` — the canvas film and its player (play, scrub, export).
- `media/` — photography, brand marks, fonts, and the narration (`voice.mp3` + `words.json`).
- `work/voice/script.txt` — the narration script.
- `tools/make_voice.py` + `.github/workflows/voice.yml` — generate the voice track, cut the silences
  between words and write word-level timings; runs on every script change.
- `work/storyboard/COLA-WAR.md` — the beat-by-beat shot list of this version.
- `work/storyboard/STORYBOARD.md`, `work/style_card.md`, `work/ref/` — the reference study and
  the earlier storyboard.

## How it is made

- **Narration**: edge-tts (`en-NG-AbeoNeural`), one take, then `tools/make_voice.py` cuts every gap
  between words longer than 0.30 s back to 0.20 s so the read never stalls, and shifts the word timings.
- **Timing**: every caption word, card and wipe is driven by `media/words.json`; captions land on the
  spoken word, section wipes start 0.46 s before the next section's first word.
- **Scene**: HTML canvas at 1920x1080, 30 fps, with perspective-projected photo cards and drawn vector
  props (PET bottles, price tags, charts). Photographs and logos are the real, licensed assets.
- **Sound**: a quiet pulse bed plus synthesized whooshes, ticks, a riser and two clicks, mixed under
  the voice in the browser (no external audio files).
- **Re-timing**: change `work/voice/script.txt` and update `NARR` in `scene.js` to match; the
  `voice` workflow regenerates the track, words and timings.

## Credits and licences

- Brand logos and product photos: Wikimedia Commons / Flickr (CC BY, CC BY-SA); trademarks belong to
  their owners and are used for editorial identification. Details in `work/video/DELIVERY.md`.
- Photographs of Nigerian streets, shops, the Ikeja plant and food: Wikimedia Commons contributors
  (CC BY / CC BY-SA); see `work/video/DELIVERY.md`.
- Font: Poppins (SIL Open Font License).
