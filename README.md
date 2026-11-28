# NameChangerUK.github.io

The website at [namechanger.co.uk](https://namechanger.co.uk), served by GitHub Pages. It's a pre-launch page: it explains the service and collects people's interest until Name Changer opens.

## Files

- `index.html`: the home page.
- `privacy-policy.html`: the privacy policy. Update it if you start collecting different information or use a new service provider (for example a form service or mailing-list tool).
- `assets/site.css`: all the styles. Colours are set at the top (`--purple` is the brand colour).
- `assets/site.js`: the copyright year and the register-interest form.
- `assets/fonts/`: Open Sans, hosted on the site itself (SIL Open Font License).
- `images/`: the logo, icons and photos. The brand files (`name-changer-logo*.png`, `meta-cover.png`, `favicon.png` and so on) are kept here at full size.
- `_originals/`: full-size testimonial photos (`kat.jpg`, `maxx.jpg`). Folders starting with `_` aren't published.
- `sign-up.html`, `log-in.html`, `terms-conditions.html`: old addresses that now redirect to the home page, so old links still work.
- `404.html`, `robots.txt`, `sitemap.xml`: the not-found page and files for search engines.

## The register-interest form

Right now the form opens the visitor's email app with a message to hello@namechanger.co.uk, already filled in with their details. They have to press Send.

To collect sign-ups directly instead, create a form with a form service that accepts posts from your own HTML form (such as Formspree), then put its URL in the form's `data-endpoint` attribute in `index.html`:

```html
<form id="register" ... data-endpoint="https://formspree.io/f/your-form-id">
```

The page then sends the first name, email and reason to that service and shows a thank-you message. Add the service to the privacy policy when you do this.

## Changing a photo

Keep the original in `_originals/` and publish a small version (needs `cwebp`, `brew install webp`):

```
cwebp -q 80 -m 6 -resize 240 240 _originals/photo.jpg -o images/photo.webp
```
