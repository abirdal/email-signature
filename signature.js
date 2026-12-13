// Builds the signature. Tables and inline styles only: the one format
// Outlook, Gmail and Apple Mail all read the same way.

const PRESETS = [
  ["#1d1d1f", "Graphite"],
  ["#1e3a5f", "Navy"],
  ["#1f6f5c", "Forest"],
  ["#b4532a", "Clay"],
  ["#7a2e3b", "Wine"],
];
const DEFAULTS = { name: "", title: "", company: "", phone: "", email: "", website: "", linkedin: "", instagram: "", x: "", youtube: "", initials: "", color: "#1d1d1f", mark: "initials", iconStyle: "color", layout: "side", logo: "", logoName: "", logoW: 0, logoH: 0 };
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
  if (!["side", "stack", "compact", "card"].includes(d.layout)) d.layout = "side";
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
function logoSize(w, h, size = SIZE) {
  const k = Math.min(1, (LOGO_W * size) / SIZE / w, size / h);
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

  // The square, or the logo, at a given size. In its own table so a tall text column cannot stretch it.
  // It ends with a space for the same reason the lines do: otherwise the inbox preview reads "ABAytaç".
  const rim = luminance(d.color) < 0.03; // a near-black square keeps a soft edge on dark backgrounds
  const markCell = (size, attrs = "") => {
    if (image) {
      const [w, h] = logoSize(d.logoW, d.logoH, size);
      return `<td${cell("mark")} width="${w}"${attrs} style="width:${w}px;"><img${key("mark")} src="${esc(d.logo)}" width="${w}" height="${h}" alt="${esc(d.company || d.name)}" style="display:block;width:${w}px;height:${h}px;border:0;outline:none;"> </td>`;
    }
    if (!mark) return "";
    const fontSize = Math.round(size * { 1: 0.42, 2: 0.35, 3: 0.29 }[Array.from(mark).length]);
    return `<td${cell("mark")} width="${size}"${attrs} style="width:${size}px;"><table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:separate;"><tr>` +
      `<td${key("mark")} width="${size}" height="${size}" align="center" valign="middle" bgcolor="${d.color}" style="width:${size}px;min-width:${size}px;height:${size}px;${rim ? `box-sizing:border-box;border:1px solid ${tint(d.color, 0.8)};` : ""}background-color:${d.color};border-radius:${Math.round(size / 5.2)}px;color:${inkOn(d.color)};font-size:${fontSize}px;font-weight:700;line-height:${rim ? size - 2 : size}px;mso-line-height-rule:exactly;text-align:center;letter-spacing:0.5px;">${esc(mark)}</td>` +
      `</tr></table> </td>`;
  };
  const table = (inner, style = "") => `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;font-family:${FONT};${style}">${inner}</table>`;

  // Classic: the square on the left, a thin line in your color, then the lines.
  const classic = () => {
    const square = markCell(SIZE, ' valign="middle"');
    const gutter = square && rows.length ? `<td${cell("gutter")} width="18" style="width:18px;font-size:0;line-height:0;">&nbsp;</td>` : "";
    const text = rows.length ? `<td${cell("text")} valign="middle" style="${square ? `border-left:1px solid ${tint(d.color)};padding-left:18px;` : ""}">${rows.join("")}</td>` : "";
    return table(`<tr>${square}${gutter}${text}</tr>`);
  };

  // Stacked: the square on top, then who you are, a short line in your color, then how to reach you.
  const stack = () => {
    const square = markCell(SIZE);
    const accent = who.length && reach.length ? `<div${key("gap")} style="margin:10px 0;width:24px;height:2px;font-size:0;line-height:0;background-color:${d.color};">&nbsp;</div>` : "";
    const lines = [...who, accent, ...reach].filter(Boolean);
    return table(
      (square ? `<tr><td${cell("top")} style="padding-bottom:${lines.length ? 14 : 0}px;">${table(`<tr>${square}</tr>`)}</td></tr>` : "") +
      (lines.length ? `<tr><td${cell("text")}>${lines.join("")}</td></tr>` : ""));
  };

  // Compact: a smaller square beside the name; the contacts on one line, a dot between.
  const compact = () => {
    const square = markCell(40, ' valign="middle"');
    const head = who.length ? `<td${cell("text")} valign="middle" style="${square ? "padding-left:12px;" : ""}">${who.join("")}</td>` : "";
    // The plain space after the dot is where a narrow screen breaks the line; each contact stays whole.
    const dot = `<span style="color:${tint(d.color, 0.6)};">&nbsp;&nbsp;·&nbsp;</span> `;
    const contacts = links.length ? row("reach", 13, INK, links.map(([, h, t]) => `<a href="${esc(h)}" style="color:${INK};text-decoration:none;white-space:nowrap;">${esc(t)}</a>`).join(dot)) : "";
    const below = [contacts, shown.length ? reach.at(-1) : ""].filter(Boolean); // the icons are the last line when there are any
    return table(
      (square || head ? `<tr><td${cell("top")}>${table(`<tr>${square}${head}</tr>`)}</td></tr>` : "") +
      (below.length ? `<tr><td${cell("below")} style="padding-top:${square || head ? 12 : 0}px;">${below.join("")}</td></tr>` : ""));
  };

  // Card: the classic layout on a very light tint of your color. (Outlook draws the corners square.)
  const card = () =>
    table(`<tr><td${cell("card")} bgcolor="${tint(d.color, 0.07)}" style="background-color:${tint(d.color, 0.07)};border-radius:14px;padding:18px 22px;">${classic()}</td></tr>`, "border-collapse:separate;");

  const html = { side: classic, stack, compact, card }[d.layout]();

  return {
    html,
    text: [d.name, role, ...links.map(([, , t]) => t), ...social.map(([, , href]) => href)].filter(Boolean).join("\n"),
  };
}

if (typeof module === "object") module.exports = { render, initials, inkOn, tint, clean, PRESETS, DEFAULTS, SOCIAL };
