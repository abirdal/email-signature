// The two pages search engines see: index.html (English) and tr/index.html (Turkish, made by scripts/tr.js).
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { build } = require("../scripts/tr.js");
const { TR } = require("../i18n.js");

const read = (f) => fs.readFileSync(path.join(__dirname, "..", f), "utf8");
const en = read("index.html");
const tr = read("tr/index.html");
const head = (html, re) => (html.match(re) || [])[1];

test("tr/index.html is up to date: run `npm run tr` after changing index.html or i18n.js", () => {
  assert.equal(tr, build(en));
});

test("each page names its own language, title, address and the other page", () => {
  for (const [html, lang, url] of [[en, "en", "https://sign.aytacbirdal.com/"], [tr, "tr", "https://sign.aytacbirdal.com/tr/"]]) {
    assert.equal(head(html, /<html lang="(\w+)">/), lang);
    assert.equal(head(html, /<link rel="canonical" href="([^"]+)">/), url);
    assert.equal(head(html, /<meta property="og:url" content="([^"]+)">/), url);
    assert.match(html, /<link rel="alternate" hreflang="en" href="https:\/\/sign\.aytacbirdal\.com\/">/);
    assert.match(html, /<link rel="alternate" hreflang="tr" href="https:\/\/sign\.aytacbirdal\.com\/tr\/">/);
    assert.match(html, /<link rel="alternate" hreflang="x-default" href="https:\/\/sign\.aytacbirdal\.com\/">/);
    const data = JSON.parse(head(html, /<script type="application\/ld\+json">([\s\S]*?)<\/script>/));
    assert.equal(data.url, url);
    assert.equal(data.inLanguage, lang);
    assert.equal(data.description, head(html, /<meta name="description" content="([^"]+)">/));
  }
  assert.match(head(en, /<title>([^<]+)<\/title>/), /Email Signature Generator/);
  assert.match(head(tr, /<title>([^<]+)<\/title>/), /Mail İmzası Oluşturucu/);
});

test("titles and descriptions fit in a search result", () => {
  for (const html of [en, tr]) {
    assert.ok(head(html, /<title>([^<]+)<\/title>/).length <= 60);
    const d = head(html, /<meta name="description" content="([^"]+)">/).length;
    assert.ok(d >= 110 && d <= 160, `description is ${d} characters`);
  }
});

test("the Turkish page loads its files from one folder up and links back to English", () => {
  for (const f of ["style.css", "signature.js", "i18n.js", "app.js", "favicon.svg"]) assert.ok(tr.includes(`"../${f}"`), f);
  assert.match(tr, /<a id="lang" href="\.\.\/" hreflang="en" lang="en">English<\/a>/);
  assert.match(en, /<a id="lang" href="tr\/" hreflang="tr" lang="tr">Türkçe<\/a>/);
});

test("no English is left on the Turkish page", () => {
  const body = tr.slice(tr.indexOf("<body>"));
  for (const key of Object.keys(TR)) if (/^[A-Z]/.test(key) && key.length > 3 && !/^(Gmail|Outlook|Apple Mail|iPhone|LinkedIn|Instagram|YouTube|Mail →)/.test(key))
    assert.ok(!body.includes(`>${key}<`) && !body.includes(`="${key}"`), key);
});
