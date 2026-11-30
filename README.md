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
- `guides/`: the name change guides, built from `_guides/` (see below).
- `404.html`, `robots.txt`, `sitemap.xml`: the not-found page and files for search engines.

## Guides

The guides at `/guides/` are written to be found on Google by people looking to change their name. Each one is checked against GOV.UK, links to its GOV.UK sources, and ends with a register-interest box.

Don't edit the files in `guides/` directly. The text of each guide lives in `_guides/` (one file per guide, with its title, description and summary at the top), and `_guides/build.py` wraps them in the site's header, footer and search data. After changing a guide, or the header or footer in `index.html`, rebuild them all:

```
python3 _guides/build.py .
```

To add a guide, copy one of the files in `_guides/`, add its name to `ORDER` in `build.py`, rebuild, and add it to `sitemap.xml` and the Guides section of `index.html`. Fees and rules change, so check the guides against GOV.UK every few months and update the date in `build.py`.

## The register-interest form

Sign-ups go through [Web3Forms](https://web3forms.com), which emails each one to hello@namechanger.co.uk, the address the Web3Forms account uses (log in there with it to see or change the form). That mail arrives in the support@ inbox through the catch-all (see Email below). The form's access key is the hidden `access_key` field in `index.html`. It's meant to be public, as it only lets people send to that inbox.

`assets/site.js` sends the form in the background and shows a thank-you message. If Web3Forms can't be reached, it asks the visitor to email support@namechanger.co.uk instead. Two hidden fields catch spam bots. If you switch to another form service, change `action` and `data-endpoint` on the form and update the privacy policy, which names Web3Forms.

## Email

Email for namechanger.co.uk runs on STARTBOOK LTD's Google Workspace. support@namechanger.co.uk (the address the site shows) and maxxwell@namechanger.co.uk are aliases on the Startbook admin account, and a Gmail default routing rule (`.+@namechanger.co.uk`, unrecognised addresses only) sends every other address at the domain, including hello@, to maxx@startbook.co.uk, the same inbox. The DNS (MX, SPF, DKIM, DMARC) is in Squarespace.

The email signature for support@ is in `_originals/email-signature.html`: open it in Chrome, click "Copy signature" and paste it into Gmail's signature settings (the steps are on the page). Its logo is `images/email-signature-logo.png` on the live site, so don't delete or rename that file.

## Changing a photo

Keep the original in `_originals/` and publish a small version (needs `cwebp`, `brew install webp`):

```
cwebp -q 80 -m 6 -resize 240 240 _originals/photo.jpg -o images/photo.webp
```
