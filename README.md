# Email Signature

An email signature that looks right in Outlook, Gmail and Apple Mail.
Fill in your details, copy, paste into your mail app. Done.

- **Works everywhere.** Built with tables and inline styles, the one format every mail app reads the same way.
- **Private.** Nothing is uploaded. Your details stay in your browser.
- **No account, no ads, no tracking.**

## How it looks

A square with your initials, a thin line in a soft tint of the same colour, then your name and title, with your contact details below.
You pick the colour of the square. Leave a field empty and it stays out of the signature.

Prefer your own logo? Choose **Image** and paste a link to it (an `https://` PNG or JPG on your own website).
Mail apps load it from that link, so nothing is uploaded here. The logo is sized to fit 120 × 52 and is never enlarged.

## Run it

Open `index.html` in a browser. There is no build step and nothing to install.

## Test

```sh
npm test
```

Needs Node 20 or later. The tests cover the signature itself: escaping, initials, colours, links, empty fields.

## Files

| File | What it does |
| --- | --- |
| `signature.js` | Turns your details into the signature HTML |
| `app.js` | Form, preview and copy |
| `style.css` | The page |

## License

MIT
