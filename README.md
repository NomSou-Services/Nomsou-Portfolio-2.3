# NomSou Services — studio site

A static marketing and portfolio site for NomSou Services LLC. Plain HTML, CSS,
and JavaScript: no framework, no build step, no npm install. Open `index.html`
in a browser and it works.

---

## What is in here

```
index.html                  Homepage
404.html                    Not-found page
work/
  cornerstone-realty.html   Case study 01 — brokerage
  ridgeline-property.html   Case study 02 — property management
  fieldnote-provisions.html Case study 03 — local retail
  tallgrass-landscape.html  Case study 04 — home services
  ventline.html             Case study 05 — dryer vent demo
css/
  style.css                 All styling. Section 1 holds every color and size.
  fonts.css                 The two typefaces, served from this site
js/
  config.js                 >> The only file you must edit: Supabase keys <<
  supabase-client.js        Talks to Supabase over plain fetch
  main.js                   Menu, scroll animation, contact form, view counter
assets/
  cover-*.svg               Project cover artwork
  figure-*.svg              In-page project visuals
  fonts/                    Archivo + IBM Plex Mono (woff2)
  nomsou-wordmark-*.svg     Option 3 compact NomSou. wordmarks
  favicon.svg               Browser tab icon
supabase/
  schema.sql                Run this once in Supabase to create the tables
netlify.toml                Deploy settings, headers, pretty URLs
robots.txt, sitemap.xml     Search engine basics
```

---

## Running it locally

Double-clicking `index.html` works for most things. To have everything behave
exactly as it will live (including the fonts), run a tiny local server:

```bash
cd nomsou-portfolio
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

---

## Connecting Supabase (contact form + view counters)

**1. Create the tables.** In your Supabase project, open **SQL Editor → New
query**, paste the whole of `supabase/schema.sql`, and press Run. That creates:

- `inquiries` — every contact form submission
- `project_views` — one row per case study with a view count
- `increment_project_view()` — the only way a browser can add to a count

Row level security is switched on. The public key can add an inquiry and read
view counts, and nothing else. **Nobody can read your inquiries from the
browser** — you read them in the Supabase dashboard under Table Editor →
inquiries.

**2. Paste your keys.** Open `js/config.js` and replace the two placeholders:

```js
SUPABASE_URL: "https://abcdefgh.supabase.co",
SUPABASE_ANON_KEY: "eyJhbGciOi...",
```

Both come from **Settings → API** in Supabase. Use the key labelled
**anon / public** — never the `service_role` key, which must not go in a
website.

**3. Test it.** Load the site, send yourself a message through the contact
form, and check the `inquiries` table. Open a case study and the view counter
appears under the project details.

Until the keys are filled in, the form shows a clear error and the view counter
stays hidden. Nothing breaks.

**Optional — get emailed on a new inquiry.** In Supabase go to
**Database → Webhooks**, create a webhook on the `inquiries` table for INSERT,
and point it at an email service or a Netlify function.

---

## Deploying to Vercel

The repo is ready to deploy as-is: `vercel.json` sets the security and cache
headers. Case-study links keep the `.html` so the folder still opens off the
desktop, and a rewrite also serves `/work/fieldnote-provisions`,
`/work/tallgrass-landscape`, and `/work/ventline` without the extension. `cleanUrls` stays off:
with it on, Vercel redirects `*.html` to the extensionless path, and those
paths 404'd for the case studies. There is no build step — Vercel serves the folder.

1. Push this folder to GitHub (see below).
2. In Vercel: **Add New → Project**, import the repo.
3. Framework preset: **Other**. Leave the build command empty and the output
   directory as the repo root.
4. Deploy.

Every push to `main` redeploys automatically after that. Pull requests get
their own preview URL.

One detail worth knowing: the public case-study addresses in `sitemap.xml`
and the `canonical` tags have no `.html`
(`/work/fieldnote-provisions`, `/work/tallgrass-landscape`, `/work/ventline`). The links inside
the pages still say `.html` so the folder also works when you open
`index.html` straight off your desktop. The rewrites in `vercel.json` and
`netlify.toml` serve the same HTML at the extensionless address, with status
200, so neither form 404s.

### First push

```bash
cd nomsou-portfolio
git init
git add .
git commit -m "NomSou Services studio site"
git branch -M main
git remote add origin https://github.com/souher88/YOUR-REPO-NAME.git
git push -u origin main
```

`js/config.js` holds only the public anon key, which is safe in a public repo —
as long as you ran `supabase/schema.sql`, which is what makes it safe.

## Deploying to Netlify

`netlify.toml` is included too, if you would rather host there.

1. Push this folder to GitHub.
2. In Netlify: **Add new site → Import an existing project**, pick the repo.
3. Leave the build command empty and set the publish directory to `.`
   (`netlify.toml` already says this, so Netlify should fill it in for you).
4. Deploy.

---

## Making changes

**Change a color anywhere on the site.** Open `css/style.css` and edit the
values at the top under `:root`. Every screen updates.

| Token | Value | Where it shows |
| --- | --- | --- |
| `--navy-deep` / `--brand-charcoal` | `#111827` | Dark bands, body and heading ink |
| `--gold` / `--copper` | `#FF6B35` | Primary CTAs, dark-surface accents |
| `--copper-ink` | `#B43A11` | Links and labels on light backgrounds |
| `--copper-bright` | `#FF824F` | Primary CTA hover |
| `--copper-active` | `#F25524` | Primary CTA pressed |
| `--mist` / `--paper` | `#F8FAFC` | Light section background; body text on dark |

`--copper-ink` exists because signature orange is 2.71:1 on off-white — too low
to read as text. Deep orange hits 5.65:1. Primary buttons use orange fill,
charcoal text, and a charcoal border on light backgrounds. Never put white
text on orange, and never put `#FF6B35` text on `#F8FAFC`.

**Add another case study.**

1. Copy any file in `work/` and rename it.
2. Edit the text. The page structure is commented section by section.
3. Change `data-project-slug="..."` near the top to your new slug.
4. Add that slug to `project_views` in Supabase:
   `insert into project_views (slug) values ('your-new-slug');`
5. Add a card to the work grid in `index.html` and a link in both footers.

**Swap the placeholder artwork.** The `assets/*.svg` files are placeholders
for real screenshots. Replace them with images of the same shape
(covers 1400×600, figures 1200×700) and keep the file names, or update the
`src` attributes.

---

## Accessibility and quality notes

The build was checked with axe-core against WCAG 2.1 A and AA on desktop and
mobile, with zero violations, and the HTML validates. Also handled:

- Every interactive element has a visible keyboard focus ring.
- The mobile menu is fully hidden from keyboard and screen readers when closed.
- Scroll animations are skipped entirely for visitors who have "reduce motion"
  turned on, and the `<noscript>` block shows all content if JavaScript fails.
- The header logo intro plays on each page load and refresh. It is skipped when
  "reduce motion" is on, and the finished logo still shows if JavaScript fails.
- The contact form reports errors in text next to the field, not by color alone.
- No horizontal scrolling at 360px through 1440px.
