# Email Signature

**An email signature that looks the same everywhere.**
Fill in your details, copy, paste. It holds up in Outlook, Gmail and Apple Mail.

![Two versions of the same signature, light and dark](og.png)

Free and open source. No account, no ads, no tracking. Your details stay in your browser.

## What you get

- **Your mark, or none.** A square with your initials, your own logo, or just your name.
- **A logo that stays put.** Your image is resized in the browser and built into the signature, so there is no link to break and nothing to host. Logo and icons together stay within Gmail’s 10,000-character limit.
- **Social icons, if you want them.** LinkedIn, Instagram, X and YouTube, in their own colors or in yours. Off by default.
- **Built the old way, on purpose.** Tables and inline styles: the one format every mail app reads the same way.
- **See it in dark mode.** Check the signature on a dark background before you send it.
- **Short steps for each app.** Gmail, Outlook, Apple Mail and iPhone.
- **English and Turkish.**

## Run it

Open `index.html` in a browser. No build step, no dependencies. The whole page is about 23 KB gzipped.

## Test

```sh
npm test
```

Needs Node 20 or later. The tests cover the signature itself: escaping, initials, colors, logos and empty fields.

| File | What it does |
| --- | --- |
| `signature.js` | Turns your details into the signature HTML |
| `app.js` | Form, preview and copy |
| `i18n.js` | Turkish interface |
| `style.css` | The page |

## Feedback

Found a bug or missing something? [Open an issue](https://github.com/abirdal/email-signature/issues), or [write to me](https://aytacbirdal.com/contact/).

## License

MIT
