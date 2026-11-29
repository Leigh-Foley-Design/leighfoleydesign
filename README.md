# leighfoleydesign.com

Plain HTML, CSS and JavaScript with GSAP + ScrollTrigger. Hosted on GitHub Pages.

## Editing pages

- `index.html` (homepage) is edited directly.
- Every other page is built from `tools/pages/*.html` plus the shared nav, footer and booking section.
  After editing one, run `python3 tools/build.py` from the repo root and commit the output.
- Styles: `assets/css/site.css`. Interactions: `assets/js/site.js`.

## Images

All photos and screenshots in `assets/img/` are WebP (quality 80). The social share image stays `og.jpg` because some platforms won't preview WebP. To add a new image, convert it first, for example:

    python3 -c "from PIL import Image; Image.open('in.jpg').save('assets/img/name.webp', 'WEBP', quality=80, method=6)"

## Still to fill in

- Formspree form ID: `tools/pages/trust-fixes.html` (`YOUR_FORM_ID`), then rebuild.
- Social profile links in `index.html` and `tools/_footer.html` (marked `data-todo`).
- FAQ answers marked `[Leigh to confirm]` in `index.html`.
- Privacy/terms placeholders: `[email]`, `[date]`, `[12 months]`, email provider, Formspree and GitHub safeguards.
