// Makes tr/index.html: index.html in Turkish, so search engines find a real Turkish page at /tr/.
// Run `npm run tr` after changing index.html or i18n.js; a test fails until you do.
const fs = require("node:fs");
const path = require("node:path");
const { TR } = require("../i18n.js");

const SITE = "https://sign.aytacbirdal.com/";
const tr = (s) => TR[s] ?? s;

function build(html) {
  return html
    .replace('<html lang="en">', '<html lang="tr">')
    // The page's own files sit one folder up.
    .replace(/(href|src)="(?!https?:|\/|#)([^"]+)"/g, '$1="../$2"')
    .replace('<a id="lang" href="../tr/" hreflang="tr" lang="tr">Türkçe</a>', '<a id="lang" href="../" hreflang="en" lang="en">English</a>')
    .replace(`<link rel="canonical" href="${SITE}">`, `<link rel="canonical" href="${SITE}tr/">`)
    .replace(`<meta property="og:url" content="${SITE}">`, `<meta property="og:url" content="${SITE}tr/">`)
    .replace('<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="tr_TR">', '<meta property="og:locale" content="tr_TR">\n<meta property="og:locale:alternate" content="en_US">')
    .replace(/(<script type="application\/ld\+json">)(.*?)(<\/script>)/, (_, open, json, close) => {
      const data = JSON.parse(json);
      Object.assign(data, { name: tr(data.name), description: tr(data.description), url: `${SITE}tr/`, inLanguage: "tr" });
      return open + JSON.stringify(data) + close;
    })
    // Text between tags, and the attributes people or search engines read.
    .replace(/>([^<>]+)</g, (whole, text) => (text.trim() in TR ? whole.replace(text.trim(), TR[text.trim()]) : whole))
    .replace(/ (placeholder|aria-label|title|content|alt)="([^"]*)"/g, (whole, name, value) => (value in TR ? ` ${name}="${TR[value]}"` : whole));
}

if (require.main === module) {
  const root = path.join(__dirname, "..");
  fs.mkdirSync(path.join(root, "tr"), { recursive: true });
  fs.writeFileSync(path.join(root, "tr/index.html"), build(fs.readFileSync(path.join(root, "index.html"), "utf8")));
  console.log("tr/index.html written");
}

module.exports = { build };
