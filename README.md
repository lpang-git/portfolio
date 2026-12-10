# Leon Pang – Portfolio

Static portfolio site. Plain HTML/CSS/JS, no build step, no dependencies.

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

## Passions section

Edit `data/passions.json`. Each group has a `category`, an `icon` (emoji) and `items`.
Each item: `title`, `note`, optional `image` (e.g. a cover in `assets/img/passions/`, 3:4 portrait works best).
Delete `"placeholder": true` once an item is real.

## Still to add

- [ ] Photo → `assets/img/leon.jpg`, then swap the placeholder in the hero (`index.html`, comment marks the spot)
- [ ] Reel → `assets/media/reel.mp4` (or a YouTube/Vimeo embed), swap the placeholder in `#reel`
- [ ] One GIF/screenshot per project → `assets/media/`, set `media.src` in `projects.json`
- [ ] Case-study GIFs/sketches → replace the `.placeholder` divs in `#case-study`
- [ ] CVs → `assets/cv/leon-pang-cv-technical.pdf` and `assets/cv/leon-pang-cv-game-design.pdf`
- [ ] Email in `#contact`
- [ ] Passions: games, pop culture, inspirations, hobbies → `data/passions.json`
- [ ] Domain: make `og:image` / `og:url` absolute in `<head>`
- [ ] 2Sync: use only public or approved material
- [ ] Studio Odyssey: agree with the team on what can be shown, then set `published: true`

Keep GIFs small (under ~3 MB each). A short muted MP4 (`"type": "video"`) is usually 5–10× smaller than the same GIF.

## Deploy

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root. `.nojekyll` is already in place.

**Netlify:** drag the folder onto app.netlify.com/drop, or connect the repo with no build command and publish directory `/`.
