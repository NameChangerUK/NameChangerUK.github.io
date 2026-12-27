# NameChangerUK.github.io

The website at [namechanger.co.uk](https://namechanger.co.uk), served by GitHub Pages. It explains the service and links to the app, where people make their free plan. The sign-up form collects people who'd like news and tips by email.

Done for you (sending people's letters for them, from £50) was taken off the site on 26 December 2026, before anyone had asked for it. The app's own checked sources show that the nine organisations it covered take a name change by online form, app or phone, or, for DVLA, its own form with original proof. Its research on 429 organisations found that those still using post, such as pension schemes and investment platforms, mostly want originals or certified copies. So the promise to send letters "with your proof" couldn't be kept. Any paid service that comes back needs to fit how organisations actually take a name change.

## Files

- `index.html`: the home page.
- `privacy-policy.html`: the privacy policy. Update it if you start collecting different information or use a new service provider (for example a form service or mailing-list tool).
- `assets/site.css`: all the styles. Colours are set at the top (`--purple` is the brand colour).
- `assets/site.js`: the copyright year, the sign-up form and the phone menu.
- `assets/fonts/`: Open Sans, hosted on the site itself (SIL Open Font License).
- `images/`: the logo, icons and photos. The brand files (`name-changer-logo*.png`, `meta-cover.png`, `favicon.png` and so on) are kept here at full size.
- `_originals/`: full-size testimonial photos (`kat.jpg`, `maxx.jpg`). Folders starting with `_` aren't published.
- `sign-up.html`, `log-in.html`, `terms-conditions.html`: old addresses that now redirect to the home page, so old links still work.
- `guides/`: the name change guides, built from `_guides/` (see below).
- `deed-poll/`: the free deed poll maker, built from `_pages/deed-poll.html` with its own `assets/deed-poll.css` and `assets/deed-poll.js` (see below).
- `404.html`, `robots.txt`, `sitemap.xml`: the not-found page and files for search engines. When a page's wording changes, set its `lastmod` in `sitemap.xml` to that day: Google only trusts the dates if they're kept accurate.

## Links to the app

The app, where people make their plan, is at https://app.namechanger.co.uk (its own repo, name-changer-app). The site links to it from the "Make your plan" button in the header of every page, the home page (the hero, "How it works", the Do it yourself package, which is the app and free, the cost and "Can I start now?" questions in the FAQs, and the closing box), the footer, the box at the end of every guide (`CTA` in `_guides/build.py`), the top of the who-to-tell guide, and the deed poll page's "Next" box. If its address changes, change them all: `grep -rn app.namechanger.co.uk --include=*.html --include=*.py .`

## Guides

The guides at `/guides/` are written to be found on Google by people looking to change their name. Each one is checked against GOV.UK, links to its GOV.UK sources, and ends with a box linking to the app.

Don't edit the files in `guides/` directly. The text of each guide lives in `_guides/` (one file per guide, with its title, description and summary at the top, and `updated: YYYY-MM-DD` if it's changed since they were all last checked), and `_guides/build.py` wraps them in the site's header, footer and search data. After changing a guide, or the header or footer in `index.html`, rebuild them all:

```
python3 _guides/build.py .
```

To add a guide, copy one of the files in `_guides/`, add its name to `ORDER` in `build.py`, rebuild, and add it to `sitemap.xml` and the Guides section of `index.html`. Fees and rules change, so check the guides against GOV.UK every few months and update the date in `build.py`.

## The free deed poll maker

`/deed-poll/` lets anyone fill in an unenrolled deed poll and print it or save it as a PDF. Visitors type their names above it and everything else straight onto the deed, with notes beside each part explaining it. It all happens in the visitor's browser: nothing they type is sent anywhere or saved, and the privacy policy says so. If it ever starts sending or storing what people type, update the privacy policy first.

It's the same deed poll as the app's (`components/deed-poll.tsx` and the deed poll styles in `app/globals.css` in name-changer-app), so change both together.

The wording is GOV.UK's, from [Make your own unenrolled deed poll](https://www.gov.uk/change-name-deed-poll/make-unenrolled-deed-poll) (Open Government Licence), except that each witness's name and address go under their signature rather than in the last sentence. The name checks in `assets/deed-poll.js` follow the rules on [Change your name by deed poll](https://www.gov.uk/change-name-deed-poll). Check both when you check the guides, and update the "checked" date at the bottom of `_pages/deed-poll.html`.

The page, and the deed poll guide, name the organisations that only accept an enrolled deed poll, or want a passport or driving licence with one you've made yourself. They come from each organisation's own page, listed in its sources, and match `content/enrol-only.ts` in the app. Re-check them every 6 months, and when the letters sent on 17 December 2026 get replies.

Don't edit `deed-poll/index.html` directly: change `_pages/deed-poll.html` and rebuild with `python3 _guides/build.py .`, which wraps it in the same header and footer as the guides. To add another tool page, add its slug to `PAGES` in `build.py`, with `_pages/<slug>.html`, `assets/<slug>.css` and `assets/<slug>.js`, and add it to `sitemap.xml`.

The deed poll's notes and the foot of the printed page show Name Changer's round icon, `images/deed-poll-icon.png`: `images/favicon.png` cut to a circle with clear corners, so it prints round.

Its sign-up form, for news and tips, is a copy of the home page's (same Web3Forms key), and tells you a sign-up came from the deed poll page.

## The sign-up form

Sign-ups go through [Web3Forms](https://web3forms.com), which emails each one to hello@namechanger.co.uk, the address the Web3Forms account uses (log in there with it to see or change the form). That mail arrives in the support@ inbox through the catch-all (see Email below). The form's access key is the hidden `access_key` field in `index.html`. It's meant to be public, as it only lets people send to that inbox.

`assets/site.js` sends the form in the background and shows a thank-you message. If Web3Forms can't be reached, it asks the visitor to email support@namechanger.co.uk instead. Two hidden fields catch spam bots. If you switch to another form service, change `action` and `data-endpoint` on the form and update the privacy policy, which names Web3Forms.

## Email

Email for namechanger.co.uk runs on STARTBOOK LTD's Google Workspace. support@namechanger.co.uk (the address the site shows) and maxxwell@namechanger.co.uk are aliases on the Startbook admin account, and a Gmail default routing rule (`.+@namechanger.co.uk`, unrecognised addresses only) sends every other address at the domain, including hello@, to maxx@startbook.co.uk, the same inbox. The DNS (MX, SPF, DKIM, DMARC) is in Squarespace.

The email signatures for support@ ("Name Changer", the default, and "Name Changer (Maxx Turing)", both set up in the Startbook Gmail) are in `_originals/email-signature.html`: open it in Chrome, click a "Copy" button and paste it into Gmail's signature settings (the steps are on the page). Their round icon is `images/email-signature-icon.png` on the live site. Don't delete or rename it, or the old wordmark `images/email-signature-logo.png`, which emails already sent still show.

## Changing a photo

Keep the original in `_originals/` and publish a small version (needs `cwebp`, `brew install webp`):

```
cwebp -q 80 -m 6 -resize 240 240 _originals/photo.jpg -o images/photo.webp
```
