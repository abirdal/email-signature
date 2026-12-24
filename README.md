# Email Signature

**A signature that looks the same everywhere.**
Fill in your details, copy, paste. Made for Gmail, Apple Mail and Outlook.

**[Use it at sign.aytacbirdal.com](https://sign.aytacbirdal.com/)** · [Türkçe](https://sign.aytacbirdal.com/tr/)

![Two signatures made with it: Classic and Compact](og.png)

Free and open source. No account, no ads, no tracking. Nothing leaves your browser.

## What you get

- **Your mark, or none.** A square with your initials, your own logo, or just your name.
- **A logo that stays put.** Your image is resized in the browser and built into the signature, so there is no link to break and nothing to host. Logo and icons together stay within Gmail’s 10,000-character limit.
- **Social icons, if you want them.** LinkedIn, Instagram, X and YouTube, in their own colors or in yours. Off by default.
- **Built the old way, on purpose.** Tables and inline styles: the one format every mail app reads the same way.
- **Four layouts.** Classic, Stacked, Compact or Card.
- **Short steps for each app.** Gmail, Outlook, Apple Mail and iPhone.
- **Works on small phones.** Down to 280 px wide. A wide signature is shown smaller in the preview; the copy keeps its size.
- **English and Turkish.**

## Run it

Open `index.html` in a browser. No build step, no dependencies. The whole page is about 26 KB gzipped.

The Turkish page, `tr/index.html`, is made from `index.html` and `i18n.js`. After changing either, run `npm run tr`; a test fails until you do.

## Test

```sh
npm test
```

Needs Node 20 or later. The tests cover the signature itself (escaping, initials, colors, logos, layouts, empty fields, how inbox previews read it) and the two pages search engines see.

| File | What it does |
| --- | --- |
| `signature.js` | Turns your details into the signature HTML |
| `app.js` | Form, preview and copy |
| `i18n.js` | Turkish text |
| `scripts/tr.js` | Makes the Turkish page |
| `style.css` | The page |
| `wrangler.jsonc`, `_headers` | Hosting on Cloudflare; not needed to run it yourself |

## Feedback

Found a bug or missing something? [Open an issue](https://github.com/abirdal/email-signature/issues), or [write to me](https://aytacbirdal.com/contact/).

## License

MIT
