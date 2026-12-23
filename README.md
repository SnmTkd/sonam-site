# Sonam Choden: personal site

Plain HTML, CSS and a little JavaScript. No build step: `public/` is the website.

- `public/index.html`: all the words
- `public/site.css`: colours, type, cut-paper pieces and most sections
- `public/built.css`, `public/built.js`: the two projects and what moves
- `tools/add_demo.sh`: swaps in a new demo GIF. Check every scene for client details first
- `tools/share_card.js`: redraws the picture shown when the link is shared
- `tools/cut_paintings.py`: cuts Sonam's paintings out of the photos in `originals/`
- `tools/cut_medals.py`: cuts the medals out of the photos in `originals/`

`originals/` holds the untouched photos, including colleagues' signatures. It is ignored by git and must not be published.

To add an insight, a feature or a next step to the travel project, look for `ROOM TO GROW` in `index.html`.

## See it on your computer

    python3 -m http.server 8000 -d public

Then open http://localhost:8000

## Put it online (Cloudflare)

Connect this repository in Cloudflare with the project name `sonam-site`. Leave the build command empty and use `npx wrangler deploy` as the deploy command. `wrangler.jsonc` points it at `public/`. Every push to `main` updates the site.
