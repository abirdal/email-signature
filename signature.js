// Builds the signature. Tables and inline styles only: the one format
// Outlook, Gmail and Apple Mail all read the same way.

const PRESETS = [
  ["#1d1d1f", "Graphite"],
  ["#1e3a5f", "Navy"],
  ["#1f6f5c", "Forest"],
  ["#b4532a", "Clay"],
  ["#7a2e3b", "Wine"],
];
const DEFAULTS = { name: "", title: "", company: "", phone: "", email: "", website: "", linkedin: "", instagram: "", x: "", youtube: "", initials: "", color: "#1d1d1f", mark: "initials", iconStyle: "color", logo: "", logoName: "", logoW: 0, logoH: 0 };
const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
const INK = "#1d1d1f";
const MUTED = "#6e6e73";
const SIZE = 52;
const LOGO_W = 120; // a logo fits 120 × 52

const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const isHex = (c) => /^#[0-9a-f]{6}$/i.test(c);

function clean(input) {
  const d = { ...DEFAULTS };
  for (const k in DEFAULTS) if (typeof input?.[k] === typeof DEFAULTS[k]) d[k] = typeof d[k] === "string" ? input[k].trim() : input[k];
  d.color = isHex(d.color) ? d.color.toLowerCase() : DEFAULTS.color;
  if (!["none", "initials", "logo"].includes(d.mark)) d.mark = "initials";
  if (!["color", "mono"].includes(d.iconStyle)) d.iconStyle = "color";
  for (const k of ["logoW", "logoH"]) if (!(d[k] > 0 && d[k] < 1e5)) d[k] = 0;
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

// The line: the chosen color, faded towards white, so it echoes the square without competing.
function tint(hex, amount = 0.45) {
  const mix = (i) => Math.round(255 + (parseInt(hex.slice(i, i + 2), 16) - 255) * amount).toString(16).padStart(2, "0");
  return `#${mix(1)}${mix(3)}${mix(5)}`;
}

// WCAG relative luminance, 0 (black) to 1 (white).
function luminance(hex) {
  const lin = (i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(1) + 0.7152 * lin(3) + 0.0722 * lin(5);
}

// White or ink on the square, whichever reads better.
const inkOn = (bg) => (luminance(bg) > 0.2 ? INK : "#ffffff");

// Social profiles: a full link, or just the username. Each has its brand color.
const SOCIAL = [
  ["linkedin", "LinkedIn", "https://www.linkedin.com/in/", "#0a66c2"],
  ["instagram", "Instagram", "https://www.instagram.com/", "#e4405f"],
  ["x", "X", "https://x.com/", "#000000"],
  ["youtube", "YouTube", "https://www.youtube.com/@", "#ff0000"],
];
const ICON = 18;
function profile(base, v) {
  if (/^https?:\/\//i.test(v)) return v;
  if (/^[\w.-]+\.[a-z]{2,}\//i.test(v)) return `https://${v}`;
  return base + encodeURIComponent(v.replace(/^@/, ""));
}

function link(kind, v) {
  if (kind === "phone") return [`tel:${v.replace(/[^\d+]/g, "")}`, v];
  if (kind === "email") return [`mailto:${v}`, v];
  const href = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  return [href, v.replace(/^https?:\/\//i, "").replace(/\/$/, "")];
}

// keyed: the preview marks each line (data-k) so it can animate lines in and out. The copied HTML never has them.
// Even line heights: the centered square then always rests on a whole pixel, so it never snaps the last half pixel late.
const lineHeight = (size) => Math.ceil((size + 6) / 2) * 2;

// Mail apps need the logo's size written out (Outlook ignores CSS sizes): fit it, never enlarge it.
// Even height, like the lines, so it centres on a whole pixel.
function logoSize(w, h) {
  const k = Math.min(1, LOGO_W / w, SIZE / h);
  return [Math.round(w * k), Math.max(2, Math.round((h * k) / 2) * 2)];
}

function render(input, keyed = false) {
  const d = clean(input);
  // The logo is a PNG/JPEG made in the browser and embedded in the signature. Its size must be known.
  const image = d.mark === "logo" && /^data:image\/(png|jpeg);base64,[a-z0-9+/=]+$/i.test(d.logo) && d.logoW && d.logoH;
  const mark = d.mark === "initials" ? initials(d.name, d.initials) : "";
  const role = [d.title, d.company].filter(Boolean).join(", ");
  const links = ["phone", "email", "website"].filter((k) => d[k]).map((k) => [k, ...link(k, d[k])]);

  // Who you are on top, how to reach you below, one item per line.
  const key = (k) => (keyed ? ` data-k="${k}"` : "");
  const cell = (c) => (keyed ? ` data-c="${c}"` : ""); // cells too, so the preview matches them when one comes or goes
  // The trailing space is invisible, but inbox previews (Gmail's list) read the lines as one string: without it "NameTitle" runs together.
  const row = (k, size, color, content, bold) =>
    `<div${key(k)} style="margin:0;font-size:${size}px;line-height:${lineHeight(size)}px;color:${color};${bold ? "font-weight:600;" : ""}">${content} </div>`;
  const who = [d.name && row("name", 15, INK, esc(d.name), true), role && row("role", 13, MUTED, esc(role))].filter(Boolean);
  const reach = links.map(([k, h, t]) => row(k, 13, INK, `<a href="${esc(h)}" style="color:${INK};text-decoration:none;">${esc(t)}</a>`));
  // Social: small square icons the page draws (input.iconSrc, PNG), each linking to the profile.
  // Keyed like the lines, so in the preview each icon comes and goes softly too.
  const social = SOCIAL.filter(([k]) => d[k]).map(([k, label, base]) => [k, label, profile(base, d[k])]);
  const shown = social.filter(([k]) => input?.iconSrc?.[k]);
  if (shown.length)
    reach.push(`<div${key("social")} style="margin:0;padding-top:8px;line-height:${ICON}px;"><table cellpadding="0" cellspacing="0" border="0" role="presentation"><tr>${shown
      .map(([k, label, href], i) => `<td${key(k)} style="${i ? "padding-left:8px;" : ""}"><a href="${esc(href)}"><img src="${esc(input.iconSrc[k])}" width="${ICON}" height="${ICON}" alt="${label}" style="display:block;width:${ICON}px;height:${ICON}px;border:0;"></a></td>`)
      .join("")}</tr></table></div>`);
  const gap = who.length && reach.length ? [`<div${key("gap")} style="font-size:8px;line-height:8px;">&nbsp;</div>`] : [];
  const rows = [...who, ...gap, ...reach];

  if (!rows.length && !mark && !image) return { html: "", text: "" };

  const fontSize = { 1: 22, 2: 18, 3: 15 }[Array.from(mark).length];
  // A near-black square would melt into a mail app's dark mode: a soft rim keeps its edge. Still 52 px in all.
  const rim = luminance(d.color) < 0.03;
  // The square sits in its own table so a tall text column cannot stretch it.
  const [w, h] = image ? logoSize(d.logoW, d.logoH) : [SIZE, SIZE];
  const square = image
    ? `<td${cell("mark")} width="${w}" valign="middle" style="width:${w}px;"><img${key("mark")} src="${esc(d.logo)}" width="${w}" height="${h}" alt="${esc(d.company || d.name)}" style="display:block;width:${w}px;height:${h}px;border:0;outline:none;"></td>`
    : mark
    ? `<td${cell("mark")} width="${SIZE}" valign="middle" style="width:${SIZE}px;"><table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:separate;"><tr>` +
      `<td${key("mark")} width="${SIZE}" height="${SIZE}" align="center" valign="middle" bgcolor="${d.color}" style="width:${SIZE}px;min-width:${SIZE}px;height:${SIZE}px;${rim ? `box-sizing:border-box;border:1px solid ${tint(d.color, 0.8)};` : ""}background-color:${d.color};border-radius:10px;color:${inkOn(d.color)};font-size:${fontSize}px;font-weight:700;line-height:${rim ? SIZE - 2 : SIZE}px;mso-line-height-rule:exactly;text-align:center;letter-spacing:0.5px;">${esc(mark)}</td>` +
      `</tr></table></td>`
    : "";
  const gutter = square && rows.length ? `<td${cell("gutter")} width="18" style="width:18px;font-size:0;line-height:0;">&nbsp;</td>` : "";
  const text = rows.length
    ? `<td${cell("text")} valign="middle" style="${square ? `border-left:1px solid ${tint(d.color)};padding-left:18px;` : ""}">${rows.join("")}</td>`
    : "";

  return {
    html: `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;font-family:${FONT};"><tr>${square}${gutter}${text}</tr></table>`,
    text: [d.name, role, ...links.map(([, , t]) => t), ...social.map(([, , href]) => href)].filter(Boolean).join("\n"),
  };
}

if (typeof module === "object") module.exports = { render, initials, inkOn, tint, clean, PRESETS, DEFAULTS, SOCIAL };
