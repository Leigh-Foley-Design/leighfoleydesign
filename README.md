# leighfoleydesign.com

Plain HTML, CSS and JavaScript with GSAP + ScrollTrigger. Hosted on GitHub Pages.

## Editing pages

- `index.html` (homepage) is edited directly.
- Every other page is built from `tools/pages/*.html` plus the shared nav, footer and booking section.
  After editing one, run `python3 tools/build.py` from the repo root and commit the output.
- Styles: `assets/css/site.css`. Interactions: `assets/js/site.js`.

## Images to add before launch

Files in `assets/img/` marked PLACEHOLDER need replacing with real exports (same filename):

| File | What it is | Suggested size |
|---|---|---|
| akkermy-home-desktop.jpg | Full-page Akkermy homepage capture, desktop | 2200 px wide (2×) |
| akkermy-home-mobile.jpg | Akkermy homepage, mobile, top of page | 780 × 1688 |
| akkermy-jar.png | Akkermy jar, transparent background | 144 × 144 |
| akkermy-before.jpg / akkermy-after.jpg | Old and new Akkermy hero | 1600 × 1000 |
| ivf-home-desktop.jpg / ivf-home-mobile.jpg | IVF Matters homepage, desktop + mobile | 2000 wide / 780 × 1688 |
| ivf-before.png / ivf-after.png | Success-rates chart before, stat cards after | 1184 × 800 |
| og.jpg | Social share image | 1200 × 630 |

Already real: `headshot.jpg`, `card-desavery.jpg`, `card-akkermy.jpg`, `akkermy-beach.jpg`, `akkermy-customer.jpg`, `card-ivf.jpg`, `card-clearjar.jpg`, `ivf-hero-original.jpg`, `logo.svg`, `shopify.svg`.

## Still to fill in

- Formspree form ID: `tools/pages/trust-fixes.html` (`YOUR_FORM_ID`), then rebuild.
- Social profile links in `index.html` and `tools/_footer.html` (marked `data-todo`).
- FAQ answers marked `[Leigh to confirm]` in `index.html`.
- Privacy/terms placeholders: `[email]`, `[date]`, `[12 months]`, email provider, Formspree and GitHub safeguards.
