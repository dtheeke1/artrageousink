# Decisions log

Every design and content decision David has made for the site. Newest changes go at the top of the relevant section with a date. If a request conflicts with something here, ask David before overriding it.

## Brand and look

- Brand = David's logo: "ArtRageous Ink" black lettering with gold and crimson outlines, cream "TATTOO STUDIO" ribbon. The whole site follows its colors.
- Hero logo file = David's own transparent PNG at `img/logo.png` (1800x549). Never use a hand-cut version.
- Palette: black background everywhere (`#0a0807`), gold main color (`#c8943a`, foil gradient on buttons and headings), crimson on the outside (rings, ribbons, rules). No cream backgrounds (the logo's own ribbon is the exception).
- Header: plain text wordmark "Artrageous Ink" in Rye, not the logo.
- Fonts: Rye (flash-sheet display), Bodoni Moda italic (accents), Archivo (body).

## Copy and tone

- 2026-12-10: Copy must be articulate and classy. No slang, gimmicks or forced cleverness.
- 2026-12-10: Home intro heading reads, centered: small gold "Over" / "Thirty years" / gold "on Main Street." ("Over" keeps it true without yearly updates.)
- 2026-12-10: Home intro paragraph: "Since 1995, our artists have been creating tattoos that stand the test of time. Bring a drawing, a photo or simply an idea, and we'll design it, place it and bring it to life with care and precision."
- 2026-12-10: About page stats list (1995 / 19 years / 1986 / 4 artists) removed. It repeated the story, and the "Eric's first year tattooing" line felt off. Home page stats row stays.
- Intro button reads "Our story →".

## Hiring

- 2026-12-17: Added `join-us.html` ("Now hiring"): David is hiring a full-time artist (2+ years, part-time and guest spots possible). Linked as "Hiring" in the main nav, "Now hiring" in the mobile menu and footer. No pay, split or supply details on the page. Remove or hide the nav link once the chair is filled.

## Home page

- Hero: full-screen black-and-white shop film (grade baked into the file). Logo draws itself on black, black dissolves into the film. No pause button.
- 2026-12-26: The opening shop shot is David's own black-and-white storefront photo, used for both the poster image and the first second of the film (tinted to match the rest of the film). It opens wide on the whole building and the sky, pushes in slowly for about 6 seconds, holds, then dissolves (1.2 s) into the film. The ending mirrors it: the same dissolve back to the shop at the close framing, the same hold, then the same push played backwards to the full wide picture, and the page fades to black. The last tattoo shot is slowed down to leave room for the dissolve. The push is baked into the film, so the page adds no zoom of its own. There are three cuts of the film so the whole building shows on every screen: `studio-loop.mp4` (computer), `-tablet`, `-phone`. The sky above the photo is built from the clouds in the same photo.
- Hero logo group sits slightly above center (optical center). It must never disappear.
- Film plays ONCE, then fades to black; the music fades out with it.
- Hero music: "Sport Rock Energetic Intro" by AudioERA (Pixabay License, no credit required). `media/hero-music.mp3` = first 22.2 s with a fade-out, stretched to 41.2 s on 2026-12-26 by repeating bars so it still ends with the longer film. "Sound on" gold pill under the hero buttons (browsers block sound until a tap). The full original track is kept on David's Mac in `_music-source/`, not in the repo.
- "Straight from the chair" reel: plain non-stop slideshow drifting left in a loop (~38 px/s), starting when the section is on screen. No scroll-trapping, no pausing for the mouse, not clickable. Artist name under every card.

## Photos and portfolios

- Every gold frame in a set is the SAME SIZE (square). The whole photo fits inside, never cropped; a blurred, darkened copy fills the leftover space. Applies to the home reel and every portfolio grid.
- 16 photos per artist. Grids 4 across, 2 across under 700px, so 16 always ends on a full row. Tapping a photo opens it full size.
- When David drops a photo, remove it from EVERYWHERE (artist page, work page, styles page, home reel, artist-card hover previews) and refill styles rows so they stay full.
- Removed from David's portfolio (2026-12-10): wolf/dreamcatcher, anime straw hat, compass, pontoon boat.

## Artists

- Artists: David Theeke (owner), Rob Jensen (co-founder), Eric Ebbole (co-founder), Steve Wickert. Brady Buckman was removed completely.
- Portraits: Rob = palm-eye-tattoo photo; David = cap/coffee photo; Steve = kneeling and tattooing a forearm; Eric = original. All cut out on black, gold duotone, gold rim light and halo, bottom fades to black. 900x1125 (4:5), `.jpg` + `.webp`.
- Each artist page: portrait, bio, gallery, own aftercare section (`#aftercare`), reviews, other artists. SEO title, description, canonical and Person JSON-LD are in place.
- Artists are independent contractors, so each page carries that artist's own aftercare.
- David's aftercare is a verbatim copy of his standalone artist page (dtheeke1.github.io), both Traditional / Wet Heal tabs, inside a walled-off `.dt-ac` wrapper with its own CSS, tab script and print layout. Never reword or restyle it. If his artist page changes, re-copy it.
- Rob, Eric and Steve show the shop's general aftercare, labeled as general, until their own instructions arrive.
- One QR code per artist points to that artist's page.
- Every page ends with "Website by Artrageous Web Designs" in small print (David, Dec 28, 2026). Plain text until artrageouswebdesigns.com is online, then make it a link.

## Rejected (don't bring back)

Green/gold v2 theme, old script logo, floating tattoo photos, "INK" zoom effect, video in a picture frame, video on About page, "Idea to fresh ink" process section, duplicate Press Gazette line in the hero.

## Open items

1. Photo picks to reach 16: Eric needs 10 more, Rob needs 16 new picks, Steve needs 8 more.
2. Written aftercare from Rob, Eric and Steve.
3. To confirm with David: artist emails, opening year (1994 vs 1995), "Gold/Gulf Coast" mention, a laser removal page, whether `family/` should stay in this public repo.
