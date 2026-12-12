# Record player: notes (work in progress, not live)

This branch (`claude/record-player`) holds a first try at the record player on the homepage's first screen. **Don't put it live.** It needs another round first.

## What Leon's friend asked for
- Move the band and the rest of the first screen a bit to the right to make room. Done in this try: `--u` and `--mx` in `styles.css` re-centre the composition on sketch x 922.
- Left of the band: a vinyl on a record player. The vinyl spins, and the sign above it ("I AM VIBING TO") stays still.
- Hovering the vinyl (only the vinyl, not the sign) brings in a cloud with the song title, the artist and a YouTube Music link, with no tracking parameters.
  - Song title in Sedgwick Ave Display. Everything else in Changa.
- Over the cloud, a small YouTube Music icon shows above the mouse. Clicking it opens YouTube Music.

## Feedback on this try (to fix next)
- **Too realistic.** The site is abstract and simple, and the record player has to match.
- **The wood texture is too much.** The sign only needs a few lines suggesting wood, not a photo-like grain.
- **The vinyl and tonearm** should be simplified in the same spirit: flat shapes and a few lines, not gradients and details.
- **The cloud copies the mock-up's cloud too closely.** Make a new one, more like an icon or symbol.
- **Cover art: yes, with a Spotify link.** Put the cover art in (in the vinyl's centre) and link it to Spotify, so there are two ways to the song: the cloud goes to YouTube Music and the cover goes to Spotify.
  - Spotify's guidelines say cover art must not be cropped or altered and must link back to Spotify. A round crop may not be allowed, so keep the cover square and uncropped (for example a square inside the round label).
  - The sandbox can't reach Spotify's image host, so the cover image has to come from Leon or the user, or be fetched another way.
- **Phones:** wide screens only so far. Phones come later.

## Song data
- **Title:** Burn the Sky, by Casey Edwards and Ollie Swift. It's the original song for Dragon's Dogma 2: Dark Arisen, released 2026-10-12.
- **YouTube Music:** https://music.youtube.com/watch?v=cERuBdnJyWQ
- **Spotify:** https://open.spotify.com/track/6DGFqOnYNHHudVzghDxdym

## Where things are (this try)
- **Markup:** `index.html` holds the markup in `<div class="vibe">`, inside the stage after the Present Day block.
- **Styles:** `styles.css` under "Record player", wide media query only.
- **Script:** `vibe.js` handles hover, tap, keyboard, the cursor icon and pausing off screen.
- **Positions:** in sketch units (wide layout, origin `--bx`/`--by`). Measured from the user's mock-up at 1917×993:
  - disc centre (370.1, 826.6), radius 201.2
  - tonearm pivot (284.2, 1026.8), elbow (115.6, 852.7), needle (263.6, 814.7)
  - sign polygon 136.3,613.4 to 581.1,613.4 to 477.8,717.9 to 136.3,717.9
  - cloud box x 370.1, y 884.3, 412 × 160
- **Behaviour that worked and can stay:**
  - The spin is a compositor-only CSS animation, still at 60 fps.
  - The sign blocks hover where it covers the vinyl.
  - There's a 350 ms delay so the pointer can move from the vinyl onto the cloud.
  - On touch screens, a tap toggles the cloud.
  - Escape closes the cloud.
