# Code map — NomSou Services site

This is a plain website: HTML pages, stylesheets, a little JavaScript.
You do not need to install anything. Open `index.html` in a browser, or use
the live site at https://www.nomsouservices.com.

## Pages (the words visitors read)

| File | What it is |
| --- | --- |
| `index.html` | Homepage: hero, work, services, process, about me, contact |
| `ai-services.html` | AI services page |
| `work/fieldnote-provisions.html` | Case study |
| `work/tallgrass-landscape.html` | Case study |
| `work/ventline.html` | Case study |
| `404.html` | “Page not found” |

To change wording, open the matching HTML file and edit the text between the tags.
Search titles and sharing descriptions are in the `<head>` of each page.

## Colors and fonts

- Colors, type sizes, and spacing live at the top of `css/style.css` under **Design tokens**. Change a value there and it updates across the site.
- Extra layout for the AI page is in `css/ai-services.css`.
- Font files are in `assets/fonts/`. `css/fonts.css` tells the browser to use them.
- Headings use **Newsreader**. Body text, navigation, and buttons use **Manrope**. The header logo decode intro reuses the **Bricolage Grotesque** outlines of the SVG wordmark.
- License files for the two new fonts: `assets/fonts/OFL-Newsreader.txt` and `assets/fonts/OFL-Manrope.txt`.

Brand colors: charcoal `#111827`, orange `#FF6B35`, off-white `#F8FAFC`, deep orange `#B43A11`. Never put white text on `#FF6B35`, and never put `#FF6B35` text on `#F8FAFC`. Use `#B43A11` when orange needs to be readable as text on a light background.

## Photos, logo, and other files

- Logo wordmarks: `assets/nomsou-wordmark-light.svg` (dark letters) and `assets/nomsou-wordmark-dark.svg` (light letters, used in the footer).
- The **header** logo is the same drawing, copied into each HTML page. Search for `brand__wordmark` in the HTML.
- Photos and video: `assets/media/`
- Homepage hero video and poster: `assets/media/hero-loop.mp4`, `hero-poster.webp`, `hero-fallback.webp`
- Case study photos: `assets/media/cover-*.webp` and the matching before/after and interior shots
- Browser tab icon: `favicon.ico` and `assets/favicon.svg`

## Logo animation

Each time a page loads or is refreshed, the header logo runs a short decode: each letter of “NomSou” flickers through code-like characters, then locks in from left to right. An orange terminal caret follows the letters and snaps into the orange square. After the square lands, there is a short pause (280ms), then one soft orange glow that fades in and out over 1 second. The whole intro lasts about 2.2 seconds. The footer logo does not animate.

**Where it lives**

- Overlay letters and caret: a `brand__decode` block in the header of each HTML page, next to the wordmark.
- Look and timing of the overlay and the orange glow: `css/style.css`, in the header section (search for `logo intro` and `brand__glow`).
- Start switch: a short script in the `<head>` of each HTML page (search for `logo-intro`). It runs on every load and refresh.
- The scramble itself: `js/main.js`, section 8. If the browser restores a page from the back/forward cache, that section shows the finished logo instead of leaving the intro stuck.

**How to turn it off**

1. In every HTML page, delete the small `<script>` in the `<head>` that adds the `logo-intro` class. The logo will show immediately, with no animation.
2. Optional: delete the `brand__decode` overlay from each header, the `logo intro` CSS block in `css/style.css`, and section 8 in `js/main.js`.

If a visitor has “reduce motion” turned on in their device settings, the animation is already skipped and the logo appears at once.

## Other files you might touch

- `js/config.js` — contact form keys
- `js/main.js` — menu, scroll fades, form, hero video, logo decode intro
- `README.md` — how to run and deploy the site
