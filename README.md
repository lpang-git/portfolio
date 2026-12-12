# Leon Pang – Portfolio

Static portfolio site. Plain HTML/CSS/JS, no build step, no dependencies.

## Pages

| Page | File |
|------|------|
| Home (portfolio) | `index.html` |
| About Me | `music.html` (about me, people who shaped me, games I love) |
| Manifest (blog) | `manifest.html` (placeholder) |

The floating menu ball (福, bottom right) fans these pages out as shards. The ball and the shards are traced from the sketch, so a new page needs its own shard drawing: add it to `PAGES` in `nav.js` with its shapes and its label, and add the page to the footer links on each page.

## Look

Colours are in `:root` at the top of `styles.css`:

| Variable | Colour | Used for |
|----------|--------|----------|
| `--bg` | `#070b33` | Background colour, mixed into the backdrop photo |
| `--bg-mist` | `#0a103d` | Average of the backdrop, shown under it while it loads |
| `--white` | `#fefbf6` | Text, the band, the skyline |
| `--cyan` | `#37fff4` | Electric accents, edges, glow |
| `--cyan-soft` | `#9bfff9` | "Leon", links, chips |
| `--orange` | `#f6af43` | "Pang", highlights |
| `--gold` | `#e2b56b` | Menu labels, toolkit labels, faint numbers |
| `--block` | `#040724` | Present Day block face |
| `--block-edge` | `#55185f` | Present Day block outline and depth |
| `--neon-magenta` | `#b700d3` | Present Day neon stripes |
| `--neon-yellow` | `#e8ff3c` | Present Day neon stripes, start date, place, pin |
| `--neon-pink` | `#ea64fe` | "Present day" heading |
| `--mint` | `#48ffc4` | Present Day job title |
| `--teal` | `#45dcac` | Present Day employer line |
| `--violet-dark` | `#1d0953` | "About Me" on its clicked menu shard |
| `--pink-pale` | `#ffd1ea` | "Manifest" on its clicked menu shard |
| `--crimson-dark` | `#3b0713` | "Home" on its clicked menu shard |

Behind every page, fixed to the screen while the page scrolls over it (the "Backdrop" block in `styles.css`):

- **Background**: one layer with the page navy and Leon's photo of a misty field mixed in (soft light at 50%), baked into `assets/img/backdrop.jpg` (1920 × 1080) so nothing is blended while the page moves, with fine light grain over it (an SVG noise pattern). It fills the screen; when the screen is wider than the photo, the ground at the bottom is cut first so the trees stay in view (`background-position` 50% 28%). `--bg-mist` is its average colour, under it. To change the mix, blend the photo over `--bg` again and save it as `backdrop.jpg`.
- **Tears**: thin, straight white lines that rip slowly across the whole screen (about 30 to 50 px a second), from the top or the bottom at random places, led by a glowing tip. A new one starts only every 15 to 45 seconds, and never more than five at once. Each line stays once its tip is off the screen, so lines build up very slowly while the page is open; a reload starts with none. Each tear is one drawing that only slides, so scrolling leaves it alone. No new ones start once there is one for every 5 px of screen width (`backdrop.js`, settings at its top). With reduced motion turned on, lines just appear now and then without moving. Only transforms move them, so the page is never redrawn while they run. With reduced motion turned on, a few still lines show instead.

The opening screen (the "stage" in `index.html` and `styles.css`) is Leon's sketch: the band, photo ring and skyline were traced from his Procreate layers into SVG, in the sketch's 1920 × 1080 units. The whole thing scales with the screen and is placed so that the band's notch sits around the menu ball. Wide screens get the sketch as drawn, placed so that the whole composition (the sketch with the name and roles on its left) is centred (`--mx` in `styles.css`), with a record player left of the band, the Present Day block (Leon's current job) under the photo, growing with the art; phones and portrait tablets use a 390 × 664 layout scaled to the screen (`--ps` in `styles.css`), after Leon's mockup: the photo and the whole skyline fill the top (golden ratio), with the art turned 15° back so the band runs high and the photo moved off the band's corner to sit upright under the skyline; the name sits on the left across the middle of the screen ("Pang" tucked under the L of "Leon"), the roles on the right, tilted up, and all of it fits on the first screen. Positions are in that layout's pixels in the phone block of `styles.css` (`--y` is a line's middle). The menu ball is a plain corner button there, and the band's notch is filled in. The art sits in a frame (`.stage__band`) that reaches a screen's height above and below the opening screen and is cut only at the screen's sides, so the band is still there when the page is pulled down on a phone or tablet (the frame is its own layer, which tablets draw above the top of the page too), and on wide screens its tip continues below the opening screen until it leaves the screen at the side. Two still, soft white sheens (`.glint`) run along a long stretch of the band's cyan edge below the photo and along the cyan arc right under the photo. Eight neon stripes in magenta and yellow run slowly round the edges of the Present Day block, a thin-lined block over circuit traces (`neon.js`): at the lower right corner each stripe tosses its own coin every time, up round the top face or down along the 3D sides, so a stripe never splits; the ways meet again at the top left corner, where stripes now and then run into each other and go on as one until a corner parts them. The stripes stand still for visitors who have reduced motion turned on.

The record player (wide screens only for now; `vibe.js`, "Record player" in `styles.css`) is drawn where Leon placed it in his mockup: a vinyl that turns at 33⅓ rpm (still for reduced motion, paused off screen), a tonearm, and a wooden sign in front of the vinyl saying "I AM VIBING TO". Hovering or focusing the vinyl (not the sign) brings in a cloud with the song: the title in Sedgwick Ave Display, the artists in Changa. The cloud links to the song on YouTube Music (no tracking parameters), and a small YouTube Music icon follows above the pointer while it is on the cloud. On touch screens a tap on the vinyl shows or hides the cloud. To change the song, edit the cloud's two `<text>` lines, its `href` and its screen-reader line in `index.html`; long titles may need a smaller `font-size` in `.vibe__song`.

### Ray text

On wide screens the name and roles come out of the photo ring, and the menu labels out of the ball, like rays: each line points at the circle's centre and its letters shrink towards it. They are real text, so they can be selected, read aloud and restyled. `rays.js` measures the letters in whatever font is set and places them. Each line is a `.ray` in `index.html` (or in `PAGES` in `nav.js` for the menu) with these settings in its `style`:

| Setting | Meaning |
|---------|---------|
| `--a` | Direction from the circle's centre (180deg points left, 90deg down) |
| `--size-out` | Size of the first letter, the one furthest out, in sketch units |
| `--size-in` | Size of the last letter, next to the circle |
| `--r0` | How far from the centre the line ends, in sketch units (defaults in `styles.css`: 278 for the name, 270 for the roles; each menu label sets its own) |
| `--stretch` | How much the big letters widen and the small ones narrow, as if drawn in perspective like the sketch: 0 is off, 1 is full perspective (default 0.5, in `styles.css`) |

Without JavaScript the same lines show at one size.

The menu labels set these as `--a0`, `--r0`, `--so0` and `--si0` (phones) and `--fa`, `--fx`, `--fy`, `--fso` and `--fsi` (desktop, where each label lies along its own shard from near the tip; see `PAGES` in `nav.js`).

On desktop, hovering a role brings out its own drawn tile: a cream, a cyan and a gold piece on top of each other. The shapes are in `SHARDS` in `rays.js` (set with `data-shards` on the role's `.ray`), in the text's own coordinates, so they follow the text at any screen size. Each menu shard has a cyan and a gold copy of its cream shape behind it, moved up a little (`SHADE` in `nav.js`). On desktop, hovering a shard gives it and its label a glow in the page's colour (`tone` in `PAGES`). Clicking or tapping a shard, on any screen, turns the cream shape into the page's own shape from Leon's drawing (`picked` in `PAGES`), glowing in that colour, and the label into its `ink` colour, edged in the page's colour so letters past the shape still read; then the page opens. Hovering a role makes its pieces twitch: all at once when the hover starts, then each on its own now and then, one to three quick jumps to a random spot sideways and down on the screen, then back to rest (`JUMP` and `CALM` in `rays.js`). The script moves them, rather than a CSS animation, so the browser redraws the shapes at each jump and their corners stay sharp.

## Fonts

Self-hosted in `assets/fonts/`:

- **Johnnycyanide** (by reddogf13, [CC BY-ND 3.0](https://creativecommons.org/licenses/by-nd/3.0/), from [1001 Fonts](https://www.1001fonts.com/johnnycyanide-font.html)): "Leon Pang" on the opening screen. The licence needs the credit line in the footer of `index.html`, and the font file may not be changed (no editing or trimming the letters).
- **Sedgwick Ave Display** (SIL Open Font License): the roles and menu labels on the opening screen, section titles, the Present Day job title and the footer nav
- **Changa** (by Eduardo Tunni, SIL Open Font License): body text and small labels (dates, genres, buttons), weights 400 to 700

Licence files are in `assets/fonts/`.

Every text on the site takes its font from a variable in `:root` at the top of `styles.css`, so a font is changed in one place:

| Variable | Used for |
|----------|----------|
| `--font` | Body text |
| `--display` | Section titles, the Present Day job title, the footer nav |
| `--label` | Small labels: tags, dates, buttons |
| `--name-font` | "Leon Pang" on the opening screen (weight, size, family) |
| `--role-font` | The roles around the photo |
| `--menu-font` | The menu labels |

To use a new font, add its file to `assets/fonts/` with an `@font-face` at the top of `styles.css`, then put its name in the variable. The ray text re-measures itself in the new font.

## Publishing changes

The pages load `styles.css` and the scripts with a version tag (`styles.css?v=20261212`). Browsers keep these files for a few minutes, and a visitor who gets the new page with an old stylesheet sees a broken mix. So whenever `styles.css` or a script changes, change the tag in all three pages (`index.html`, `music.html`, `manifest.html`) to a new value, such as today's date, before publishing.

## Run locally

Projects load from `data/projects.json` via `fetch`, so serve the folder instead of opening the file directly:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Add or edit a project

Edit `data/projects.json`. Each entry:

| Field       | Notes |
|-------------|-------|
| `published` | `false` hides the card (Studio Odyssey is hidden until the team clears it) |
| `title`, `genre`, `context`, `role` | Plain text |
| `built`     | List of bullet points: what *you* built |
| `media`     | `{ "type": "gif" \| "image" \| "video", "src": "assets/media/....gif", "alt": "..." }`. An empty `src` shows a placeholder |
| `links`     | Buttons. The first one is highlighted. Links starting with `#` stay on the page |

Cards appear in the order of the file.

## Other data files

All in `data/`. Edit the JSON, push, and the site updates.

| File | What it drives |
|------|----------------|
| `music.json` | "Currently listening to" card under the opening screen. Set `title`, `artist`, optional `cover` (square image) and `url` (Spotify/YouTube link). Delete `"placeholder": true` |
| `games.json` | "Games I love" tabs. One group per tab; each game has `title`, `released`, `genres`, `text` |
| `passions.json` | "Inspiration" cards. Groups with `"published": false` are hidden |
| `places.json` | Cross-cultural tracker map. Each place: `city`, `country`, `lat`, `lng`, `kind` (`home`, `lived`, `studied`, `worked`, `visited`), `note` (what Leon did there, shown on the card that opens from the dot) |

`music.html` is a placeholder page for the full music collection.

The map is deliberately simple: country outlines, one dot per place, and a card that opens from each dot. It needs no map service or API key. The outlines are `data/world.json`, made from Natural Earth's 1:110m countries (public domain, via the `world-atlas` npm package) without Antarctica. Leaflet (bundled in `assets/vendor/leaflet/`) handles zooming and the cards. A country lights up when a place in `places.json` uses its name exactly as `world.json` spells it (for example `United Kingdom`, `United States of America`, `Czechia`). The map only loads when you scroll near it. If it can't load, the cards show as a list instead. On phones, one finger scrolls the page until the map is zoomed in; on computers, the mouse wheel zooms only after the map is clicked.

## Still to add

- [ ] One GIF/screenshot per project → `assets/media/`, set `media.src` in `projects.json`
- [ ] CVs without birth date and phone number → `assets/cv/leon-pang-cv-technical.pdf` and `assets/cv/leon-pang-cv-project-management.pdf`, then remove `hidden` from `#cv` in `index.html`
- [ ] Current song → `data/music.json`
- [ ] More places (trips, other countries) → `data/places.json`
- [ ] Pop culture and hobbies → `data/passions.json` (currently hidden)
- [ ] Domain: make `og:image` / `og:url` absolute in `<head>`
- [ ] 2Sync: use only public or approved material
- [ ] Studio Odyssey: agree with the team on what can be shown, then set `published: true`

Keep GIFs small (under ~3 MB each). A short muted MP4 (`"type": "video"`) is usually 5–10× smaller than the same GIF.

## Deploy

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root. `.nojekyll` is already in place.

**Netlify:** drag the folder onto app.netlify.com/drop, or connect the repo with no build command and publish directory `/`.
