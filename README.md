# Leon Pang – Portfolio

Static portfolio site. Plain HTML/CSS/JS, no build step, no dependencies.

## Pages

| Page | File |
|------|------|
| Home (portfolio) | `index.html` |
| Music | `music.html` (placeholder) |
| Manifest (blog) | `manifest.html` (placeholder) |

The floating shard menu (bottom right) lists these pages. To add a page, add it to `PAGES` in `nav.js` and to the footer links in each page.

## Fonts

Self-hosted in `assets/fonts/`, both under the SIL Open Font License (copyleft for fonts; licence files included):

- **Sedgwick Ave Display**: titles, the shard menu and footer nav
- **Inter**: body text and small labels (dates, genres, buttons)

To swap the display font, replace the `@font-face` for it at the top of `styles.css` and the `--display` variable.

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
| `music.json` | "Currently listening to" card under the hero. Set `title`, `artist`, optional `cover` (square image) and `url` (Spotify/YouTube link). Delete `"placeholder": true` |
| `games.json` | "Games I love" tabs. One group per tab; each game has `title`, `released`, `genres`, `text` |
| `passions.json` | "Inspiration" cards. Groups with `"published": false` are hidden |
| `places.json` | Cross-cultural tracker map. Each place: `city`, `country`, `lat`, `lng`, `kind` (`home`, `lived`, `studied`, `worked`, `visited`), `note` |

`music.html` is a placeholder page for the full music collection.

The map uses Leaflet (bundled in `assets/vendor/leaflet/`) with CARTO dark tiles. It only loads when you scroll near it.

## Still to add

- [ ] One GIF/screenshot per project → `assets/media/`, set `media.src` in `projects.json`
- [ ] CVs → `assets/cv/leon-pang-cv-technical.pdf` and `assets/cv/leon-pang-cv-game-design.pdf`
- [ ] Email in `#contact`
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
