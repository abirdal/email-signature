const test = require("node:test");
const assert = require("node:assert/strict");
const { render, initials, inkOn, DEFAULTS } = require("../signature.js");

const full = { name: "Deniz Arslan", title: "Operations Manager", company: "Kestrel Studio", phone: "+1 555 010 0100", email: "deniz@example.com", website: "example.com" };

test("initials: first and last word, any script", () => {
  assert.equal(initials("Deniz Arslan"), "DA");
  assert.equal(initials("  Mary Jane   Watson "), "MW");
  assert.equal(initials("Çağla Öztürk"), "ÇÖ");
  assert.equal(initials("Madonna"), "M");
  assert.equal(initials(""), "");
  assert.equal(initials("😀 Smile"), "😀S");
});

test("initials: typed ones win, at most three", () => {
  assert.equal(initials("Deniz Arslan", "ks"), "KS");
  assert.equal(initials("Deniz Arslan", "a b c d"), "ABC");
  assert.equal(initials("Deniz Arslan", "   "), "DA");
});

test("text on the square stays readable", () => {
  assert.equal(inkOn("#1d1d1f"), "#ffffff");
  assert.equal(inkOn("#1f6f5c"), "#ffffff");
  assert.equal(inkOn("#b4532a"), "#ffffff");
  assert.equal(inkOn("#d2d2d7"), "#1d1d1f");
  assert.equal(inkOn("#ffffff"), "#1d1d1f");
});

test("full signature: tables and inline styles only", () => {
  const { html } = render(full);
  assert.match(html, /^<table [^>]*role="presentation"/);
  assert.doesNotMatch(html, /<style|class=|<script|<img/);
  assert.match(html, /bgcolor="#1f6f5c"/);
  assert.match(html, /border-left:2px solid #1f6f5c/);
  assert.match(html, />DA<\/td>/);
  assert.match(html, />\+1&nbsp;555&nbsp;010&nbsp;0100</);
  assert.match(html, /href="tel:\+15550100100"/);
  assert.match(html, /href="mailto:deniz@example.com"/);
  assert.match(html, /href="https:\/\/example.com"[^>]*>example.com</);
});

test("plain text version", () => {
  assert.equal(render(full).text, "Deniz Arslan\nOperations Manager · Kestrel Studio\n+1 555 010 0100 · deniz@example.com · example.com");
});

test("everything the user types is escaped", () => {
  const { html } = render({ name: `<img src=x onerror=alert(1)>`, title: `"quoted" & 'single'`, website: `x.com/"><script>` });
  assert.doesNotMatch(html, /<img|<script/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.match(html, /&quot;quoted&quot; &amp; &#39;single&#39;/);
  assert.match(html, /href="https:\/\/x.com\/&quot;&gt;&lt;script&gt;"/);
});

test("website: scheme added for the link, hidden in the text", () => {
  assert.match(render({ website: "https://Example.com/" }).html, /href="https:\/\/Example.com\/"[^>]*>Example.com</);
  assert.match(render({ website: "http://old.example.com" }).html, /href="http:\/\/old.example.com"[^>]*>old.example.com</);
  assert.match(render({ website: "javascript:alert(1)" }).html, /href="https:\/\/javascript:alert\(1\)"/);
});

test("empty fields leave no gaps", () => {
  const { html, text } = render({ name: "Deniz Arslan", email: "deniz@example.com" });
  assert.equal((html.match(/<div /g) || []).length, 2);
  assert.equal(text, "Deniz Arslan\ndeniz@example.com");
  assert.deepEqual(render({}), { html: "", text: "" });
  assert.deepEqual(render({ name: "   " }), { html: "", text: "" });
});

test("no square without initials, no line without a square", () => {
  const { html } = render({ title: "Designer" });
  assert.doesNotMatch(html, /bgcolor|border-left/);
  assert.match(render({ name: "Deniz", initials: "" }).html, />D<\/td>/);
});

test("square alone when there is no text", () => {
  const { html } = render({ initials: "ks" });
  assert.match(html, />KS<\/td><\/tr><\/table><\/td><\/tr><\/table>$/);
  assert.doesNotMatch(html, /border-left|&nbsp;<\/td>/);
});

test("bad colours fall back, good ones are lower-cased", () => {
  const { html } = render({ name: "A B", square: "red", line: "#ABCDEF" });
  assert.match(html, new RegExp(`bgcolor="${DEFAULTS.square}"`));
  assert.match(html, /border-left:2px solid #abcdef/);
  assert.doesNotMatch(render({ name: "A B", square: "#fff;x:y" }).html, /x:y/);
});

test("odd input does not throw", () => {
  assert.doesNotThrow(() => render(null));
  assert.doesNotThrow(() => render({ name: 42, title: {}, square: null }));
});
