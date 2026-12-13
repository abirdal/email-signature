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
  assert.match(html, /bgcolor="#1d1d1f"/); // Graphite, the first color, is the default
  assert.match(html, /border-left:1px solid #99999a/);
  assert.match(html, />DA<\/td>/);
  assert.match(html, /href="tel:\+15550100100"/);
  assert.match(html, /href="mailto:deniz@example.com"/);
  assert.match(html, /href="https:\/\/example.com"[^>]*>example.com</);
});

test("a near-black square gets a soft rim, so it still shows on dark backgrounds; size stays 52", () => {
  const dark = render({ ...full, color: "#1d1d1f" }).html;
  assert.match(dark, /width="52" height="52"[^>]*style="width:52px;min-width:52px;height:52px;box-sizing:border-box;border:1px solid #4a4a4c;/);
  assert.match(dark, /line-height:50px;/);
  assert.match(dark, /style="border-collapse:separate;"><tr><td width="52"/); // collapsed borders would halve the rim
  for (const color of ["#1f6f5c", "#1e3a5f", "#7a2e3b", "#ffffff"]) {
    const html = render({ ...full, color }).html;
    assert.match(html, /width="52" height="52"/, color);
    assert.doesNotMatch(html, /box-sizing|border:1px solid/, color);
  }
});

test("line is a soft tint of the color", () => {
  assert.equal(tint("#1f6f5c"), "#9abeb6");
  assert.equal(tint("#000000"), "#8c8c8c");
  assert.equal(tint("#ffffff"), "#ffffff");
});

test("line keys only in the preview, never in the copy", () => {
  assert.doesNotMatch(render(full).html, /data-k/);
  const keys = [...render(full, true).html.matchAll(/data-k="(\w+)"/g)].map((m) => m[1]);
  assert.deepEqual(keys, ["mark", "name", "role", "gap", "phone", "email", "website"]);
});

test("line heights are even, so the centered square sits on whole pixels", () => {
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
  assert.match(html, />KS<\/td><\/tr><\/table> <\/td><\/tr><\/table>$/);
  assert.doesNotMatch(html, /border-left|&nbsp;<\/td>/);
});

test("bad colors fall back, good ones are lower-cased", () => {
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

const PNG = "data:image/png;base64,iVBORw0KGgo+/=";
const logo = { ...full, mark: "logo", logo: PNG, logoW: 400, logoH: 100 };

test("logo: an image with fixed size instead of the square", () => {
  const { html } = render(logo);
  assert.match(html, /<img src="data:image\/png;base64,iVBORw0KGgo\+\/=" width="120" height="30" alt="Kestrel Studio" style="display:block;width:120px;height:30px;border:0;outline:none;">/);
  assert.doesNotMatch(html, /bgcolor/);
  assert.match(html, /border-left:1px solid #99999a/); // the line still takes the color
});

test("logo: fits 120x52, never enlarged, even height", () => {
  const size = (logoW, logoH) => render({ ...logo, logoW, logoH }).html.match(/width="(\d+)" height="(\d+)"/).slice(1).join("x");
  assert.equal(size(100, 100), "52x52");
  assert.equal(size(1000, 1000), "52x52");
  assert.equal(size(300, 200), "78x52");
  assert.equal(size(30, 20), "30x20");
  assert.equal(size(31, 21), "31x22");
  assert.equal(size(2000, 100), "120x6");
});

test("logo: an uploaded PNG or JPEG is embedded as is", () => {
  for (const type of ["png", "jpeg"]) {
    const src = `data:image/${type};base64,iVBORw0KGgo+/=`;
    assert.match(render({ ...logo, logo: src }).html, new RegExp(`<img src="data:image/${type};base64,iVBORw0KGgo\\+/=" width="120" height="30"`));
  }
});

test("logo: only an embedded PNG/JPEG with a known size is used", () => {
  for (const bad of ["https://example.com/a.png", "http://example.com/a.png", "javascript:alert(1)", "data:image/svg+xml;base64,AAAA", "data:text/html;base64,AAAA", 'data:image/png;base64,AA"><script>', "//example.com/a.png", ""])
    assert.doesNotMatch(render({ ...logo, logo: bad }).html, /<img/, bad);
  assert.doesNotMatch(render({ ...logo, logoW: 0 }).html, /<img/);
  assert.doesNotMatch(render({ ...logo, logoW: "x" }).html, /<img/);
});

test("logo: alt falls back to the name; initials mode ignores the logo", () => {
  assert.match(render({ ...logo, company: "" }).html, /alt="Deniz Arslan"/);
  assert.doesNotMatch(render({ ...logo, mark: "initials" }).html, /<img/);
  assert.match(render({ ...logo, mark: "initials" }).html, /bgcolor/);
  assert.match(render(logo, true).html, /<img data-k="mark"/);
  assert.match(render({ ...logo, mark: "initials" }, true).html, /<td data-k="mark"/);
  assert.match(render(logo, true).html, /<td data-c="mark"[^]*<td data-c="gutter"[^]*<td data-c="text"/);
  assert.doesNotMatch(render(logo).html + render(full).html, /data-[kc]=/);
});

test("no logo: just the lines, no square and no divider", () => {
  const { html, text } = render({ ...full, mark: "none" });
  assert.doesNotMatch(html, /bgcolor|<img|border-left/);
  assert.match(html, /Deniz Arslan/);
  assert.equal(text, render(full).text);
  assert.equal(render({ mark: "none" }).html, ""); // nothing at all to show
  assert.match(render({ ...full, mark: "odd" }).html, /bgcolor/); // unknown choice falls back to initials
});

test("social: an icon per profile, username or full link", () => {
  const src = { linkedin: "data:image/png;base64,AAAA", x: "data:image/png;base64,BBBB", youtube: "data:image/png;base64,CCCC" };
  const { html, text } = render({ name: "A", linkedin: "deniz", x: "@deniz", youtube: "@deniz", iconSrc: src });
  assert.match(html, /href="https:\/\/www\.linkedin\.com\/in\/deniz"><img src="data:image\/png;base64,AAAA" width="18" height="18" alt="LinkedIn"/);
  assert.match(html, /href="https:\/\/x\.com\/deniz"/);
  assert.match(html, /href="https:\/\/www\.youtube\.com\/@deniz"/);
  assert.equal((html.match(/<img/g) || []).length, 3);
  assert.match(text, /https:\/\/www\.linkedin\.com\/in\/deniz/);
});

test("social: a link without https gets it; nothing without a drawn icon", () => {
  assert.match(render({ instagram: "instagram.com/deniz/", iconSrc: { instagram: "data:image/png;base64,AA" } }).html, /href="https:\/\/instagram\.com\/deniz\/"/);
  assert.doesNotMatch(render({ name: "A", linkedin: "deniz" }).html, /<img/);
});

test("icon style: color or mono, anything else is color", () => {
  const { clean } = require("../signature.js");
  assert.equal(clean({ iconStyle: "mono" }).iconStyle, "mono");
  assert.equal(clean({ iconStyle: "rainbow" }).iconStyle, "color");
  assert.equal(clean({}).iconStyle, "color");
});

test("inbox preview: lines stay apart when the tags are stripped, in every layout", () => {
  for (const layout of ["side", "stack", "compact", "card"]) {
    const plain = render({ ...full, layout }).html.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
    assert.match(plain, /^DA Deniz Arslan Operations Manager, Kestrel Studio \+1 555 010 0100 . deniz@example.com . example.com$|^DA Deniz Arslan Operations Manager, Kestrel Studio \+1 555 010 0100 deniz@example.com example.com$/, layout);
  }
});

test("layouts: classic by default, unknown ones fall back to it", () => {
  assert.equal(render({ ...full, layout: "nope" }).html, render(full).html);
  assert.equal(render({ ...full, layout: "side" }).html, render(full).html);
});

test("layouts: each keeps every detail, and the copy has no preview keys", () => {
  for (const layout of ["side", "stack", "compact", "card"]) {
    const { html } = render({ ...full, layout });
    for (const v of [full.name, "Operations Manager, Kestrel Studio", full.phone, full.email, full.website]) assert.ok(html.includes(v), `${layout}: ${v}`);
    assert.ok(!/data-[kc]=/.test(html), layout);
  }
});

test("layouts: compact puts the contacts on one line; card sits on a light tint", () => {
  const compact = render({ ...full, layout: "compact" }).html;
  assert.match(compact, /deniz@example\.com<\/a><span[^>]*>&nbsp;&nbsp;·&nbsp;<\/span> <a/);
  assert.match(compact, /width="40"/);
  assert.match(render({ ...full, layout: "card", color: "#1f6f5c" }).html, /bgcolor="#eff5f4"/);
});
