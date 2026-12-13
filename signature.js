// Builds the signature. Tables and inline styles only: the one format
// Outlook, Gmail and Apple Mail all read the same way.

const PRESETS = [
  ["#1d1d1f", "Graphite"],
  ["#1e3a5f", "Navy"],
  ["#1f6f5c", "Forest"],
  ["#b4532a", "Clay"],
  ["#d2d2d7", "Silver"],
];
const DEFAULTS = { name: "", title: "", company: "", phone: "", email: "", website: "", initials: "", square: "#1f6f5c", line: "#1f6f5c" };
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const INK = "#1d1d1f";
const MUTED = "#6e6e73";
const SIZE = 52;

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c);

function clean(input) {
  const d = { ...DEFAULTS };
  for (const k in DEFAULTS) if (typeof input?.[k] === "string") d[k] = input[k].trim();
  if (!isHex(d.square)) d.square = DEFAULTS.square;
  if (!isHex(d.line)) d.line = DEFAULTS.line;
  d.square = d.square.toLowerCase();
  d.line = d.line.toLowerCase();
  return d;
}

// First letters of the first and last word: "Aytaç Birdal" → "AB". Typed initials win (up to 3).
function initials(name, own = "") {
  const typed = Array.from(own.replace(/\s+/g, "")).slice(0, 3).join("");
  if (typed) return typed.toLocaleUpperCase();
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "";
  const first = (w) => Array.from(w)[0];
  return (first(words[0]) + (words.length > 1 ? first(words.at(-1)) : "")).toLocaleUpperCase();
}

// White or ink on the square, whichever reads better (WCAG luminance).
function inkOn(bg) {
  const lin = (i) => {
    const v = parseInt(bg.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  const l = 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5);
  return l > 0.2 ? INK : "#ffffff";
}

function link(kind, v) {
  if (kind === "phone") return [`tel:${v.replace(/[^\d+]/g, "")}`, v];
  if (kind === "email") return [`mailto:${v}`, v];
  const href = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  return [href, v.replace(/^https?:\/\//i, "").replace(/\/$/, "")];
}

function render(input) {
  const d = clean(input);
  const mark = initials(d.name, d.initials);
  const role = [d.title, d.company].filter(Boolean);
  const links = ["phone", "email", "website"].filter((k) => d[k]).map((k) => link(k, d[k]));

  const dot = `<span style="color:#c7c7cc;">&nbsp;&middot;</span> `; // lines may break after a dot, never inside an item
  const row = (size, color, content, bold) =>
    `<div style="margin:0;font-size:${size}px;line-height:${size + 6}px;color:${color};${bold ? "font-weight:600;" : ""}">${content}</div>`;
  const rows = [
    d.name && row(15, INK, esc(d.name), true),
    role.length && row(13, MUTED, role.map(esc).join(dot)),
    links.length && row(13, MUTED, links.map(([h, t]) => `<a href="${esc(h)}" style="color:${MUTED};text-decoration:none;white-space:nowrap;">${esc(t).replace(/ /g, "&nbsp;")}</a>`).join(dot)),
  ].filter(Boolean);

  if (!rows.length && !mark) return { html: "", text: "" };

  const fontSize = { 1: 22, 2: 18, 3: 15 }[Array.from(mark).length];
  // The square sits in its own table so a tall text column cannot stretch it.
  const square = mark
    ? `<td width="${SIZE}" valign="middle" style="width:${SIZE}px;"><table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;"><tr>` +
      `<td width="${SIZE}" height="${SIZE}" align="center" valign="middle" bgcolor="${d.square}" style="width:${SIZE}px;min-width:${SIZE}px;height:${SIZE}px;background-color:${d.square};border-radius:10px;color:${inkOn(d.square)};font-size:${fontSize}px;font-weight:700;line-height:${SIZE}px;mso-line-height-rule:exactly;text-align:center;letter-spacing:0.5px;">${esc(mark)}</td>` +
      `</tr></table></td>` +
      (rows.length ? `<td width="16" style="width:16px;font-size:0;line-height:0;">&nbsp;</td>` : "")
    : "";
  const text = rows.length
    ? `<td valign="middle" style="${mark ? `border-left:2px solid ${d.line};padding-left:16px;` : ""}">${rows.join("")}</td>`
    : "";

  return {
    html: `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;font-family:${FONT};"><tr>${square}${text}</tr></table>`,
    text: [d.name, role.join(" · "), links.map(([, t]) => t).join(" · ")].filter(Boolean).join("\n"),
  };
}

if (typeof module === "object") module.exports = { render, initials, inkOn, PRESETS, DEFAULTS };
