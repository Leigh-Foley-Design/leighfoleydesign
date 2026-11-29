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

## Live setup

- Hosted on GitHub Pages from `main` (root), custom domain `leighfoleydesign.com` (see `CNAME`).
- DNS at one.com: four A records (185.199.108–111.153) and `www` CNAME to `leigh-foley-design.github.io`.
- Trust fixes form posts to Formspree form `xjywdnzz` (emails hello@leighfoleydesign.com).
- Bookings: Cal.com, https://cal.com/leigh-foley-sykli2/30min
