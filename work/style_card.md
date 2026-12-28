# Style card: Claude Creative Masterclass promo (motion explainer)

Sources:
- https://drive.google.com/file/d/14dafS6c9_5QFOXXDvVahJK5RzbqcoTfb/view (TikTok repost, handle watermark top right)
Measured with: scripts/analyze.py + scripts/breakdown.py (10 fps, transcribe) on 2026-12-28

## Reference and role
| Ref | File / library id | Take | Leave |
|---|---|---|---|
| ref.mp4 | work/ref.mp4 | motion, sound (kinetic captions, background wipes, synced whooshes) | footage, logo art, voice, TikTok watermark |

## Format
- Aspect / resolution / fps: 16:9, 1024x576 (deliver at 1920x1080), 30 fps
- Typical length: 36 s (35.73 s)

## Cuts
- 0 hard cuts; the film is one continuous shot divided by 6 background wipes (2.7, 4.7, 7.5, 10.2, 17.4, 22.5, 27.2, 33.1 s)
- Visual change every ~0.12 s (84 changes per 10 s) — word reveals and object swaps inside one layout
- Cut on: words. Every new phrase lands with a background wipe or an object change

## Captions
- System: minimal kinetic, one phrase built word by word on the left, visual builds on the right
- Body words: rounded grotesk (Poppins / Inter class), medium weight, lowercase, dark charcoal #444040 (off-white #F5F3F4 on deep indigo), ~7% of frame height, left edge at ~12% width, lower-middle band (y ~55-65%)
- Words arrive one at a time in sync with the voice and stay until the phrase ends (1.2 to 2.8 s per phrase); no hero word in a different size, no bounce
- Timing: word on screen 0 to 60 ms after the spoken word; 3 to 5 frames slide-in/soft fade; phrase exits by fading

## Type
- Families and weights: one rounded sans family, 2 weights (regular/medium + semibold for contrast words like "drastically", "entire", "easily", "way easier")
- Signature devices: 3D-style rounded cards with soft shadows; phone mockups; icon tiles that flip through logos; folder with flying file cards; rising bar chart; circular node diagram; end card with logo + wordmark

## Colour
- Palette (screen share): ground #B3D1E3 / #F8CA9D / #E96935 / #413BBB / #F5F3F4, text and shadow #444040
- Section grounds: peach #F8CA9D -> orange #E96935 (0-4.5 s), lavender/indigo #413BBB (4.5-10.2 s, with a warm yellow pause at 7.5-9.4 s), deep indigo #413BBB (10.2-17.4 s), mint green (17.4-22.5 s), orange #E96935 (22.5-27.2 s), light blue #B3D1E3 (27.2-33.1 s), peach end card (33.1-35.7 s)
- Grade: warm, bright (0.68), medium saturation (0.42), flat illustration look, no footage

## Motion
- Signature move: text built word by word on the left while the right-side 3D object morphs (cards -> phone -> folder -> chart -> phone -> card) with soft scale and slide
- Transition family: big circle/arc wipe that floods the frame in a new ground colour at each section change (0.5 to 1.2 s), followed by a fast scale-in of the new object
- Easing and durations: ease-out on reveals, 0.3 to 0.6 s for object morphs, 1.5 to 2.5 s holds
- Camera: subtle scale punches on key words (drastically, easily, way easier); object slowly drifts/scales while the phrase holds

## Screen mix
- 100% design (HTML/CSS motion graphics with 3D-style assets); no live footage. Small real portrait cut-outs appear inside cards and phone UI

## Sound
- Music: not heard/measured as a bed; voiceover over SFX (voice at roughly -16 LUFS integrated)
- SFX: 7 events in 35.7 s (2.0 per 10 s): 5 whooshes, 1 riser, 1 click/speech-like hit. Every wipe and big object morph gets a whoosh; riser into a section
- Loudness: -16.0 LUFS integrated, true peak -2.2 dBFS

## Sound for each move (from breakdown.py)
| Move | Sound type | Peak vs move (ms) | Level (dB) |
|---|---|---|---|
| text / element change (2.74 s) | whoosh | +20 | -3.9 |
| key word "drastically" (4.02 s) | whoosh | -32 | -7.1 |
| section change (4.71 s) | riser | -22 | -2.8 |
| wipe into indigo (10.26 s) | whoosh | n/a | -2.3 |
| text "entire" (13.36 s) | whoosh | +20 | -2.7 |
| "click" (23.37 s) | click / speech | -29 | -1.8 |
| "and" (30.21 s) | whoosh | +34 | -2.1 |

## Structure
- Hook (0 to 2 s): "For a couple of days now" on peach; text starts at 0.3 s, image card slides in by 1.4 s
- Beats: 6 sections, each a phrase group with its own ground colour and object story:
  1. 0-4.5 s peach: "y'all noticed my video edits changed, drastically." (portrait card, then orange flood)
  2. 4.5-10.2 s indigo -> yellow: "and I made some motion graphics too. I told you it's Claude and you asked how." (stacked cards, then Claude starburst logo)
  3. 10.2-17.4 s deep indigo: "So I sat down, explained the entire process visually for you as of course you can learn easily." (ringed portrait, node diagram, checklist card)
  4. 17.4-22.5 s mint: "Plus some additional tips and files to make your learning of the skill way easier." (folder, flying cards, rising bars, phone)
  5. 22.5-27.2 s orange: "So just click on the link in my bio and select the Claude Creative Masterclass." (phone UI scroll, tap)
  6. 27.2-33.1 s light blue: "You learn how to edit videos in any style on the internet and make motion graphics like what you just watched." (edit card, logo tiles, collage)
- End card (33.1-35.7 s): logo + "Claude Creative Masterclass" + "MARTED" wordmark on peach, expanding rings; holds ~2 s

## Rules (measurable)
1. One layout for the whole film: kinetic phrase bottom-left (12% left margin, ~7% text height), object story on the right 45% of frame.
2. Every phrase is built word by word, one word at a time within 60 ms of the voice; words stay until the phrase ends.
3. One phrase per 1.2 to 2.8 s; change the right-side object with each new phrase.
4. Change the ground colour with a big circle/arc wipe (0.5 to 1.2 s) at each section, 6 to 8 sections in 36 s.
5. Use one rounded sans family, lowercase, 2 weights; emphasise at most one word per phrase by weight, not by size or colour.
6. Right-side objects are 3D-style rounded cards, phone mockups, icon tiles, a folder and a bar chart, with soft shadows and a slow drift or scale while they hold.
7. Every wipe and big morph gets a whoosh; one riser into a section; about 2 sound events per 10 s, peak within 35 ms of the move.
8. No hard cuts, no bounce, no glows, no sparkles; reveal motion is ease-out slide + soft fade over 0.3 to 0.6 s.
9. End on a centred logo + wordmark card with expanding rings, held 2 s.
10. Voice: fast, friendly explainer, about 2.8 words per second (99 words in 35 s), first person, direct address.

## Do not copy
Footage, music, logos and voice from the source stay theirs. The Claude logo, portrait and "MARTED" mark are not reused; use the user's own assets.
