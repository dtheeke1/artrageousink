# Artrageous Ink website — instructions for Claude

The website for Artrageous Ink, a tattoo studio at 1035 Main Street, Green Bay, Wisconsin, open since 1995.
Live at https://artrageousink.com, published by GitHub Pages from the `main` branch of `dtheeke1/artrageousink`.

Owner: David Theeke (owner and tattoo artist). David is not a programmer.

## Non-negotiables

1. **This repo is PUBLIC.** Never commit passwords, API keys, tokens, customer names or details, phone numbers of clients, or anything private. If in doubt, leave it out and ask.
2. **Pushing to `main` changes the live site within about a minute.** Ask David before pushing unless he has already said to in this conversation.
3. **Ask before anything that costs money or deletes data.**
4. **Never guess when something hasn't been decided.** Ask. Don't invent prices, policies, hours, artist details or quotes.
5. **Explain in plain language**, with the reasoning, not just the result.
6. **Pull before you work.** David's Mac copy has fallen behind GitHub before. Run `git pull` first, every time.

## How to talk and write for this site

- Site copy must be **articulate and classy**. Polished, confident, professional.
- No slang, no gimmicks, no "walk around Green Bay and you'll see our work" style lines, no forced cleverness.
- Short, clear sentences. Say what the studio does well and invite the visitor in.
- When offering copy options, keep them in that register. One strong option plus one alternate beats a pile of cute ones.

## Stack

- Plain HTML and CSS, a little vanilla JavaScript. **No framework, no build step.**
- One shared stylesheet: `css/site.css`. One shared script: `js/site.js` (uses GSAP, ScrollTrigger and Lenis from `js/vendor/`).
- Fonts are self-hosted in `fonts/`: Rye (display), Bodoni Moda italic (accents), Archivo (body).
- `CNAME` holds the custom domain. Don't touch it.

## Folder map

| Path | What it is |
|---|---|
| `index.html` | Home: hero film + music, studio intro, stats, reel, etc. |
| `about.html` | Studio story and the artist cards |
| `artists.html` | All artists |
| `artists/<slug>.html` | One page per artist: `david-theeke`, `rob-jensen`, `eric-ebbole`, `steve-wickert` |
| `work.html` | Full portfolio, filterable by artist |
| `styles.html` | Work grouped by tattoo style |
| `reviews.html`, `faq.html`, `booking.html`, `aftercare.html`, `contact.html`, `areas-we-serve.html` | Content pages |
| `404.html` | Not-found page |
| `css/site.css`, `js/site.js` | Shared styling and behaviour for every page |
| `img/artists/` | Artist portraits, 900x1125, `.jpg` + `.webp` |
| `img/work/` | Tattoo photos (`<artist>-NN.jpg`, `-sm` = small version) |
| `img/logo.png` | David's own transparent logo PNG. Never replace with a hand-cut version |
| `media/` | Hero film, poster image, hero music |
| `sitemap.xml`, `robots.txt` | SEO. Add new pages to the sitemap |
| `family/` | A separate private-ish Theeke family photo site. Not part of the business site. Hidden from search by `robots.txt`. Don't edit unless asked |
| `scripts/stamp-version.sh` | Cache-busting helper (see below) |
| `docs/decisions.md` | Every design and content decision David has made. **Read it before changing anything visual** |

## Publishing workflow

1. `git pull`
2. Make the change.
3. **If you changed `css/site.css` or `js/site.js`, run `scripts/stamp-version.sh`.** GitHub Pages lets browsers cache CSS/JS for 10 minutes. The stamp changes `?v=` on every page so visitors get the new files right away. Without it, David sees new HTML with old styling and thinks the site is broken.
4. Check the page (desktop and phone width).
5. Commit with a plain-English message that says what changed on the site.
6. Ask David, then push to `main`.
7. Confirm on https://artrageousink.com after about a minute.

## Rollback

The pre-redesign site is saved on branch `old-site` (commit `d67cdc8`). To roll back, ask David first, then restore from that branch.

## Key rules (details in docs/decisions.md)

- Black background everywhere, gold as the main color, crimson as the accent. No cream backgrounds.
- Photo frames in any set are all the **same size and square**. The whole photo shows inside, with a blurred copy filling the space. Never crop a tattoo.
- 16 photos per artist portfolio. Grids are 4 across, 2 across under 700px.
- When David drops a photo, remove it **everywhere**: artist page, work page, styles page, home reel, artist-card hover previews.
- David's aftercare section is a verbatim copy of his own artist page. Never reword or restyle it.
- Artists are independent contractors. Each artist page carries that artist's own aftercare.
