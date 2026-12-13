const test = require("node:test");
const assert = require("node:assert/strict");
const { render, initials, inkOn, tint, DEFAULTS } = require("../signature.js");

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
  assert.match(html, /border-left:1px solid #9abeb6/);
  assert.match(html, />DA<\/td>/);
  assert.match(html, /href="tel:\+15550100100"/);
  assert.match(html, /href="mailto:deniz@example.com"/);
  assert.match(html, /href="https:\/\/example.com"[^>]*>example.com</);
});

test("line is a soft tint of the colour", () => {
  assert.equal(tint("#1f6f5c"), "#9abeb6");
  assert.equal(tint("#000000"), "#8c8c8c");
  assert.equal(tint("#ffffff"), "#ffffff");
});

test("line keys only in the preview, never in the copy", () => {
  assert.doesNotMatch(render(full).html, /data-k/);
  const keys = [...render(full, true).html.matchAll(/data-k="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(keys, ["name", "role", "gap", "phone", "email", "website"]);
});

test("line heights are even, so the centred square sits on whole pixels", () => {
  const heights = [...render(full).html.matchAll(/line-height:(\d+)px;[^"]*color/g)].map((m) => +m[1]);
  assert.ok(heights.length >= 5 && heights.every((h) => h % 2 === 0), heights.join(","));
});

test("plain text version", () => {
  assert.equal(render(full).text, "Deniz Arslan\nOperations Manager, Kestrel Studio\n+1 555 010 0100\ndeniz@example.com\nexample.com");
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
  assert.equal((html.match(/<div /g) || []).length, 3); // name, gap, email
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
  assert.match(render({ name: "A B", color: "red" }).html, new RegExp(`bgcolor="${DEFAULTS.color}"`));
  assert.match(render({ name: "A B", color: "#ABCDEF" }).html, /bgcolor="#abcdef"/);
  assert.doesNotMatch(render({ name: "A B", color: "#fff;x:y" }).html, /x:y/);
});

test("no gap line unless both parts are there", () => {
  assert.doesNotMatch(render({ name: "A B", title: "Designer" }).html, /font-size:8px/);
  assert.doesNotMatch(render({ email: "a@example.com" }).html, /font-size:8px/);
});

test("odd input does not throw", () => {
  assert.doesNotThrow(() => render(null));
  assert.doesNotThrow(() => render({ name: 42, title: {}, color: null }));
});
