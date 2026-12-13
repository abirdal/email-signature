// Form → preview → clipboard. Your details are kept in this browser only (localStorage).

const KEY = "signature";
// The form starts empty; until something is typed, the preview shows this sample person.
const SAMPLE = { name: "Emma Clarke", title: "Operations Manager", company: "Birdal Studio", email: "emma@example.com" }; // in Turkish: a Turkish person (i18n.js)
const MORE = [["#48484a", "Slate"], ["#2f5fd0", "Blue"], ["#3f6f8f", "Steel"], ["#4f7a3a", "Olive"], ["#8a6d3b", "Bronze"], ["#6b4a8a", "Plum"]];
const EASE = "cubic-bezier(0.45, 0, 0.25, 1)"; // moves: one even glide, no long tail that reads as a second step
const SOFT = "cubic-bezier(0.4, 0, 0.2, 1)"; // fades in and out
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const form = document.getElementById("form");
const preview = document.getElementById("signature");
const stage = preview.parentElement; // holds the preview and the fading copies of removed lines
const feedback = document.getElementById("status");
const picker = document.getElementById("picker");
const area = picker.querySelector(".area");
const hue = picker.querySelector("[type=range]");
const hex = picker.querySelector(".hex input");
const state = clean(load());
let hsv = [0, 0, 0];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

// Color: five presets in the form; the last swatch opens the picker.
const swatches = form.querySelector(".swatches");
for (const [value, label] of PRESETS) {
  swatches.insertAdjacentHTML("beforeend", `<label class="swatch"><input type="radio" name="color" value="${value}" aria-label="${label}"></label>`);
  swatches.lastElementChild.style.setProperty("--c", value);
}
swatches.insertAdjacentHTML("beforeend", `<button type="button" class="swatch more" aria-label="More colors" aria-expanded="false" aria-controls="picker"></button>`);
const more = swatches.lastElementChild;
const palette = picker.querySelector(".palette");
for (const [value, label] of MORE) {
  palette.insertAdjacentHTML("beforeend", `<button type="button" class="swatch" data-color="${value}" aria-label="${label}"></button>`);
  palette.lastElementChild.style.setProperty("--c", value);
}

// Social icons: Bootstrap Icons (MIT, © The Bootstrap Authors).
const ICONS = {
  linkedin: "M0 1.146C0 .513.526 0 1.175 0h13.65C15.474 0 16 .513 16 1.146v13.708c0 .633-.526 1.146-1.175 1.146H1.175C.526 16 0 15.487 0 14.854zm4.943 12.248V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z",
  instagram: "M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.9 3.9 0 0 0-1.417.923A3.9 3.9 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.9 3.9 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.9 3.9 0 0 0-.923-1.417A3.9 3.9 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599s.453.546.598.92c.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.5 2.5 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.5 2.5 0 0 1-.92-.598 2.5 2.5 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233s.008-2.388.046-3.231c.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92s.546-.453.92-.598c.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92m-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217m0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334",
  x: "M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75Zm-.86 13.028h1.36L4.323 2.145H2.865z",
  youtube: "M8.051 1.999h.089c.822.003 4.987.033 6.11.335a2.01 2.01 0 0 1 1.415 1.42c.101.38.172.883.22 1.402l.01.104.022.26.008.104c.065.914.073 1.77.074 1.957v.075c-.001.194-.01 1.108-.082 2.06l-.008.105-.009.104c-.05.572-.124 1.14-.235 1.558a2.01 2.01 0 0 1-1.415 1.42c-1.16.312-5.569.334-6.18.335h-.142c-.309 0-1.587-.006-2.927-.052l-.17-.006-.087-.004-.171-.007-.171-.007c-1.11-.049-2.167-.128-2.654-.26a2.01 2.01 0 0 1-1.415-1.419c-.111-.417-.185-.986-.235-1.558L.09 9.82l-.008-.104A31 31 0 0 1 0 7.68v-.123c.002-.215.01-.958.064-1.778l.007-.103.003-.052.008-.104.022-.26.01-.104c.048-.519.119-1.023.22-1.402a2.01 2.01 0 0 1 1.415-1.42c.487-.13 1.544-.21 2.654-.26l.17-.007.172-.006.086-.003.171-.007A100 100 0 0 1 7.858 2zM6.4 5.209v4.818l4.157-2.408z",
};
// In the signature, LinkedIn shows its letters alone and YouTube its play button alone, white on the brand color.
const LINKEDIN_IN = "M4.943 13.394V6.169H2.542v7.225zm-1.2-8.212c.837 0 1.358-.554 1.358-1.248-.015-.709-.52-1.248-1.342-1.248S2.4 3.226 2.4 3.934c0 .694.521 1.248 1.327 1.248zm4.908 8.212V9.359c0-.216.016-.432.08-.586.173-.431.568-.878 1.232-.878.869 0 1.216.662 1.216 1.634v3.865h2.401V9.25c0-2.22-1.184-3.252-2.764-3.252-1.274 0-1.845.7-2.165 1.193v.025h-.016l.016-.025V6.169h-2.4c.03.678 0 7.225 0 7.225z";
const PLAY = "M5.5 3.5v9l7.5-4.5z";

// In the signature each icon is a small rounded square with a white mark, like the initials square:
// in its brand color, or in the signature's color (Mono). Mail apps do not show SVG, so it becomes a PNG,
// twice its size to stay sharp, embedded like the logo. Browsers write bulky PNGs (Safari 1,700 characters
// an icon), so the page writes its own: the shape is worked out once as a palette image (how much badge,
// how much mark, per pixel), and a color only swaps the palette. About 500 characters, in every browser.
const PX = 36;
const shapes = {}; // network → { data: compressed pixels, pairs: [[badge, mark], …] for the palette }
async function shape(k) {
  const cover = (mark) => {
    const ctx = Object.assign(document.createElement("canvas"), { width: PX, height: PX }).getContext("2d", { willReadFrequently: true });
    ctx.scale(2, 2);
    ctx.beginPath();
    ctx.roundRect(0, 0, 18, 18, 4);
    if (!mark) ctx.fill();
    else {
      ctx.clip();
      if (k === "linkedin") ctx.scale(18 / 16, 18 / 16); // the letters already sit where LinkedIn puts them
      else ctx.translate(3.5, 3.5), ctx.scale(11 / 16, 11 / 16);
      ctx.fill(new Path2D(k === "linkedin" ? LINKEDIN_IN : k === "youtube" ? PLAY : ICONS[k]));
    }
    return ctx.getImageData(0, 0, PX, PX).data;
  };
  const badgeAt = cover(false), markAt = cover(true);
  const pairs = [], index = new Map();
  const raw = new Uint8Array(PX * (PX + 1)); // each row starts with filter 0
  for (let y = 0; y < PX; y++)
    for (let x = 0; x < PX; x++) {
      const i = 4 * (y * PX + x) + 3;
      const a = Math.round((badgeAt[i] / 255) * 4) / 4; // 5 steps of edge softness
      const m = a ? Math.round(Math.min(1, markAt[i] / badgeAt[i]) * 8) / 8 : 0; // 9 steps of mark
      const id = `${a} ${m}`;
      if (!index.has(id)) index.set(id, pairs.push([a, m]) - 1);
      raw[y * (PX + 1) + 1 + x] = index.get(id);
    }
  const data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer());
  shapes[k] = { data, pairs };
}
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
function chunk(type, body) {
  const bytes = [...type].map((c) => c.charCodeAt(0)).concat(Array.from(body));
  let crc = ~0;
  for (const b of bytes) crc = CRC[(crc ^ b) & 255] ^ (crc >>> 8);
  const u32 = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  return [...u32(body.length), ...bytes, ...u32(~crc >>> 0)];
}
const drawn = new Map();
function badge(k, fill, ink) {
  const id = `${k} ${fill} ${ink}`;
  if (!drawn.has(id)) {
    const { data, pairs } = shapes[k];
    const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    const [f, n] = [rgb(fill), rgb(ink)];
    const bytes = [
      137, 80, 78, 71, 13, 10, 26, 10,
      ...chunk("IHDR", [0, 0, 0, PX, 0, 0, 0, PX, 8, 3, 0, 0, 0]),
      ...chunk("PLTE", pairs.flatMap(([, m]) => f.map((c, i) => Math.round(c + (n[i] - c) * m)))),
      ...chunk("tRNS", pairs.map(([a]) => Math.round(a * 255))),
      ...chunk("IDAT", data),
      ...chunk("IEND", []),
    ];
    drawn.set(id, `data:image/png;base64,${btoa(String.fromCharCode(...bytes))}`);
  }
  return drawn.get(id);
}
function iconSrc(d) {
  return Object.fromEntries(SOCIAL.filter(([k]) => d[k] && shapes[k]).map(([k, , , brand]) =>
    [k, d.iconStyle === "mono" ? badge(k, d.color, inkOn(d.color)) : badge(k, brand, "#ffffff")]));
}

const TEXT = ["name", "title", "company", "phone", "email", "website", "initials", ...SOCIAL.map(([k]) => k)];
const blank = () => TEXT.every((k) => !state[k]);
const shown = () => (blank() ? { ...state, ...Object.fromEntries(Object.entries(SAMPLE).map(([k, v]) => [k, t(v)])) } : state);
function sign(keyed = false) {
  const d = shown();
  return render({ ...d, iconSrc: iconSrc(d) }, keyed);
}

// A button per network; pressing one opens its row. Closing the row clears it.
const nets = form.querySelector(".nets");
const iconRow = form.querySelector("[data-icons]");
const colorRow = document.getElementById("color").parentElement;
for (const [k, label] of SOCIAL) {
  nets.insertAdjacentHTML("beforeend", `<button type="button" data-net="${k}" aria-label="${label}" title="${label}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="${ICONS[k]}"/></svg></button>`);
  const row = form.querySelector(`[data-social=${k}]`);
  row.hidden = !state[k];
  nets.lastElementChild.addEventListener("click", () => {
    row.hidden = !row.hidden;
    if (row.hidden) state[k] = form.elements[k].value = "";
    else form.elements[k].focus();
    update();
  });
}

function fill() {
  for (const input of form.querySelectorAll("input[name]:not([type=radio])")) input.value = state[input.name];
}
fill();

form.addEventListener("input", (e) => {
  if (!e.target.name) return; // the picker's own fields have their own handlers
  state[e.target.name] = e.target.value;
  update();
  if (e.target.name in CHECKS) check(e.target.name, true);
});

// Email and phone: a quiet note if one looks wrong, once you leave the field. It never stops the copy.
const CHECKS = {
  email: [(v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "This doesn’t look like an email address."],
  phone: [(v) => /^\+?[\d\s().-]+$/.test(v) && v.replace(/\D/g, "").length >= 7, "This doesn’t look like a phone number."],
};
function check(name, typing = false) {
  const input = form.elements[name];
  const hint = input.nextElementSibling;
  const v = input.value.trim();
  const bad = !!v && !CHECKS[name][0](v);
  if (bad && typing) return; // while typing, a note only goes away, it never appears
  hint.textContent = bad ? t(CHECKS[name][1]) : "";
  hint.classList.toggle("warn", bad);
  input.toggleAttribute("aria-invalid", bad);
}
for (const name in CHECKS) {
  form.elements[name].addEventListener("change", () => check(name));
  check(name);
}

// Logo: an image file, made into a small PNG here and embedded in the signature. Nothing is uploaded anywhere.
const fileInput = document.getElementById("file");
const fileName = document.getElementById("file-name");
const choose = document.getElementById("choose");
const logoRow = fileInput.closest(".row");
const note = document.getElementById("logo-note");

choose.addEventListener("click", () => {
  if (!state.logo) return fileInput.click();
  use("");
  tell("");
});
fileInput.addEventListener("change", () => {
  if (fileInput.files[0]) readFile(fileInput.files[0]);
  fileInput.value = "";
});
logoRow.addEventListener("dragover", (e) => { e.preventDefault(); logoRow.classList.add("drop"); });
logoRow.addEventListener("dragleave", () => logoRow.classList.remove("drop"));
logoRow.addEventListener("drop", (e) => {
  e.preventDefault();
  logoRow.classList.remove("drop");
  if (e.dataTransfer.files[0]) readFile(e.dataTransfer.files[0]);
});

function use(logo, w = 0, h = 0, name = "") {
  if (!logo) source = null;
  Object.assign(state, { logo, logoW: w, logoH: h, logoName: name });
  update();
}

// Gmail refuses signatures over 10,000 characters, and an embedded image is written out as text (base64).
// So the logo gets at most 7,000 of them, and the whole signature stays under 9,000 (Gmail rewrites the code a little).
const BUDGET = 7000;
const LIMIT = 9000;

// Kept at twice the size it shows (at most 240 × 104), so it stays sharp on high-resolution screens.
// First choice is a lossless PNG. If that is too long: JPEG on white, a little softer each try, then a smaller copy.
// The logo always shows at the same size in the signature; only the detail behind it changes.
function encode(img, budget) {
  const w = img.naturalWidth || 240;
  const h = img.naturalHeight || 104;
  let best;
  for (const scale of [2, 1.5, 1]) {
    const k = Math.min(1, (120 * scale) / w, (52 * scale) / h);
    const draw = (white) => {
      const canvas = Object.assign(document.createElement("canvas"), { width: Math.max(1, Math.round(w * k)), height: Math.max(1, Math.round(h * k)) });
      const ctx = canvas.getContext("2d");
      if (white) ctx.fillStyle = "#fff", ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas;
    };
    const tries = [[draw(false), "image/png"]];
    const flat = draw(true);
    for (const q of [0.9, 0.8, 0.7]) tries.push([flat, "image/jpeg", q]);
    for (const [canvas, type, q] of tries) {
      const data = canvas.toDataURL(type, q);
      if (!best || data.length < best[0].length) best = [data, canvas.width, canvas.height];
      if (data.length <= budget) return [data, canvas.width, canvas.height];
    }
  }
  return best;
}

// The image as chosen, kept while the page is open: a smaller copy is always made from it, not from a copy.
let source = null;

// Any image the browser can open works, SVG too.
async function readFile(file) {
  if (!file.type.startsWith("image/")) return tell(t("Choose an image file."), true);
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    source = img;
    use(...encode(img, BUDGET), file.name);
    const mark = preview.querySelector("[data-c=mark] img");
    if (!tooLong) tell(mark && img.naturalWidth < 2 * mark.width ? t("Tip: a larger image looks sharper on high-resolution screens.") : "");
  } catch {
    tell(t("Couldn’t open this image. Try a PNG or JPG."), true);
  } finally {
    URL.revokeObjectURL(url);
  }
}

// More icons or a longer text leave the logo less room: it is made a little smaller, never larger.
// If even the smallest copy is too long, say so: Outlook and Apple Mail still take it, Gmail would not.
let tooLong = false;
async function fit() {
  if (state.mark !== "logo" || !state.logo || blank()) return;
  const over = sign().html.length - LIMIT;
  if (over <= 0) return tooLong && (tooLong = false, tell(""));
  const logo = state.logo;
  let img = source;
  if (!img) (img = new Image()).src = logo, await img.decode();
  if (logo !== state.logo) return; // changed meanwhile
  const [data, w, h] = encode(img, logo.length - over);
  if (data.length < logo.length) return use(data, w, h, state.logoName);
  if (!tooLong) tell(t("Too long for Gmail. Try fewer icons or a simpler logo."), true);
  tooLong = true;
}
function tell(text, warn = false) {
  note.textContent = text;
  note.classList.toggle("warn", warn);
}

// Light or dark preview: how the signature looks when a mail app is in dark mode.
// The new look opens as a circle from the button pressed, where the browser can (View Transitions); otherwise colors fade.
const mail = document.querySelector(".mail");
const modes = [...document.querySelectorAll("[data-mode]")];
for (const button of modes) button.addEventListener("click", () => setMode(button));
function setMode(button) {
  const dark = button.dataset.mode === "dark";
  if (dark === mail.classList.contains("dark")) return;
  const apply = () => {
    mail.classList.toggle("dark", dark);
    for (const b of modes) b.setAttribute("aria-checked", b === button);
  };
  if (calm.matches || !document.startViewTransition) return apply();
  const m = mail.getBoundingClientRect();
  const b = button.getBoundingClientRect();
  const x = b.left + b.width / 2 - m.left;
  const y = b.top + b.height / 2 - m.top;
  const r = Math.hypot(Math.max(x, m.width - x), Math.max(y, m.height - y));
  mail.classList.add("switching"); // no color fades inside the circle
  const t = document.startViewTransition(apply);
  const root = document.documentElement;
  root.style.setProperty("--x", `${x}px`);
  root.style.setProperty("--y", `${y}px`);
  // Starts at the button's size and at speed, so the press answers at once; slows as it reaches the far corner.
  const reveal = { duration: 560, easing: "cubic-bezier(0.22, 0.61, 0.36, 1)", fill: "forwards" };
  t.ready.then(() => {
    root.animate({ clipPath: [`circle(${b.width / 2}px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { ...reveal, pseudoElement: "::view-transition-new(mail)" });
    root.animate({ "--reveal": [`${b.width / 2}px`, `${r}px`] }, { ...reveal, pseudoElement: "::view-transition-old(mail)" });
  }).catch(() => {});
  t.finished.finally(() => mail.classList.remove("switching"));
}

// Picker
function showPicker(yes) {
  picker.hidden = !yes;
  more.setAttribute("aria-expanded", yes);
  if (yes) sync();
}
more.addEventListener("click", () => showPicker(picker.hidden));
document.addEventListener("pointerdown", (e) => {
  if (!picker.hidden && !picker.contains(e.target) && !more.contains(e.target)) showPicker(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !picker.hidden) { showPicker(false); more.focus(); }
});
palette.addEventListener("click", (e) => {
  const color = e.target.closest("[data-color]")?.dataset.color;
  if (!color) return;
  setColor(color);
  showPicker(false);
  more.focus();
});
hex.addEventListener("input", () => {
  const color = `#${hex.value.replace(/^#/, "")}`.toLowerCase();
  if (isHex(color)) { setColor(color); sync(); }
});

// Any color: saturation and brightness in the area, hue on the slider. Follows the pointer without lag.
area.addEventListener("pointerdown", (e) => { area.setPointerCapture(e.pointerId); drag(e); });
area.addEventListener("pointermove", (e) => area.hasPointerCapture(e.pointerId) && drag(e));
area.addEventListener("lostpointercapture", () => preview.classList.remove("live"));
hue.addEventListener("input", () => { hsv[0] = +hue.value; free(); });
hue.addEventListener("change", () => preview.classList.remove("live"));
function drag(e) {
  const r = area.getBoundingClientRect();
  const at = (v) => Math.min(1, Math.max(0, v));
  hsv = [hsv[0], at((e.clientX - r.left) / r.width), 1 - at((e.clientY - r.top) / r.height)];
  free();
}
function free() {
  preview.classList.add("live");
  setColor(toHex(hsv));
  sync(false);
}
// Picker controls follow the color; fromColor re-reads hue etc. from the hex.
function sync(fromColor = true) {
  if (fromColor) hsv = toHsv(state.color);
  picker.style.setProperty("--hue", hsv[0]);
  area.style.setProperty("--x", `${hsv[1] * 100}%`);
  area.style.setProperty("--y", `${(1 - hsv[2]) * 100}%`);
  hue.value = hsv[0];
  if (document.activeElement !== hex) hex.value = state.color.slice(1);
}
function toHex([h, s, v]) {
  const f = (n) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, "0");
  };
  return `#${f(5)}${f(3)}${f(1)}`;
}
function toHsv(color) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b);
  const d = v - Math.min(r, g, b);
  const h = d === 0 ? hsv[0] : 60 * (v === r ? ((g - b) / d + 6) % 6 : v === g ? (b - r) / d + 2 : (r - g) / d + 4);
  return [h, v ? d / v : 0, v];
}

function setColor(color) {
  state.color = color;
  update();
}

// Reset: back to the sample. The icon turns once, so the click is felt.
const reset = document.getElementById("reset");
reset.addEventListener("click", () => {
  Object.assign(state, DEFAULTS);
  showPicker(false);
  fill();
  for (const name in CHECKS) check(name);
  for (const row of form.querySelectorAll("[data-social]")) row.hidden = !state[row.dataset.social];
  update();
  tell("");
  if (!calm.matches) reset.firstElementChild.animate({ transform: ["rotate(0)", "rotate(-360deg)"] }, { duration: 600, easing: EASE });
});

function update(animate = true) {
  animate &&= !calm.matches;
  const before = animate && measure();
  morph(preview, Object.assign(document.createElement("template"), { innerHTML: sign(true).html }).content);
  const text = preview.querySelector("td[style*=border-left]"); // the divider is drawn along its left edge
  preview.classList.toggle("marked", !!text);
  if (text) preview.style.setProperty("--edge", `${text.getBoundingClientRect().left - preview.getBoundingClientRect().left}px`);
  preview.style.setProperty("--line", tint(state.color));
  // Only when the layout really changed: typing more letters must not restart a move that is under way.
  if (animate && moved(before, measure())) {
    for (const a of stage.getAnimations({ subtree: true })) if (a.id === "move") a.cancel();
    glide(before, measure());
  }
  form.elements.initials.placeholder = initials(shown().name);
  fileName.textContent = state.logo ? state.logoName || "Logo" : t("Any image");
  fileName.classList.toggle("empty", !state.logo);
  choose.textContent = t(state.logo ? "Remove" : "Choose");
  for (const radio of form.elements.mark) radio.checked = radio.value === state.mark;
  for (const row of form.querySelectorAll("[data-mark]")) row.hidden = !row.dataset.mark.split(" ").includes(state.mark);
  const social = SOCIAL.some(([k]) => !form.querySelector(`[data-social=${k}]`).hidden);
  iconRow.hidden = !social;
  for (const radio of form.elements.iconStyle) radio.checked = radio.value === state.iconStyle;
  colorRow.hidden = state.mark === "none" && !(social && state.iconStyle === "mono");
  for (const b of nets.children) b.setAttribute("aria-pressed", !form.querySelector(`[data-social=${b.dataset.net}]`).hidden);
  for (const radio of form.elements.color) radio.checked = radio.value === state.color;
  for (const b of palette.children) b.setAttribute("aria-pressed", b.dataset.color === state.color);
  more.classList.toggle("on", !PRESETS.some(([c]) => c === state.color));
  more.style.setProperty("--c", state.color);
  reset.disabled = Object.keys(DEFAULTS).every((k) => state[k] === DEFAULTS[k]);
  picker.style.setProperty("--c", state.color);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  fit().catch(() => {});
}

// Where the square and each line are drawn right now (moving ones included), relative to the stage.
function measure() {
  const o = stage.getBoundingClientRect();
  const at = new Map();
  for (const el of preview.querySelectorAll("[data-k]")) {
    const r = el.getBoundingClientRect();
    at.set(el, { x: r.left - o.left, y: r.top - o.top, w: r.width, opacity: getComputedStyle(el).opacity });
  }
  return { at, height: preview.offsetHeight };
}

function moved(before, now) {
  if (before.height !== now.height || before.at.size !== now.at.size) return true;
  for (const [el, r] of now.at) {
    const was = before.at.get(el);
    if (!was || Math.abs(was.x - r.x) > 0.1 || Math.abs(was.y - r.y) > 0.1) return true;
  }
  return false;
}

// The layout changes at once; the eye sees things travel from where they were (FLIP).
// Moves use transforms, which are not rounded to whole pixels, so nothing steps or stalls.
function glide(before, after) {
  const move = { duration: 360, easing: EASE, id: "move" };
  if (before.height !== after.height)
    preview.animate({ height: [`${before.height}px`, `${after.height}px`], overflow: ["hidden", "hidden"] }, move);
  for (const [el, now] of after.at) {
    const was = before.at.get(el);
    if (!was) el.animate({ opacity: [0, 1], filter: ["blur(3px)", "blur(0px)"] }, { duration: 450, easing: SOFT });
    else if (Math.abs(was.x - now.x) > 0.1 || Math.abs(was.y - now.y) > 0.1)
      el.animate({ transform: [`translate(${was.x - now.x}px, ${was.y - now.y}px)`, "none"] }, move);
  }
  for (const [el, was] of before.at) if (!el.isConnected) fadeAway(el, was);
}

// A removed line fades and blurs where it stood, as a copy, while the rest closes the gap.
function fadeAway(el, was) {
  const ghost = el.cloneNode(true);
  Object.assign(ghost.style, { position: "absolute", left: `${was.x}px`, top: `${was.y}px`, width: `${was.w}px`, fontFamily: FONT, pointerEvents: "none" });
  stage.append(ghost);
  ghost.animate({ opacity: [was.opacity, 0], filter: ["blur(0px)", "blur(3px)"] }, { duration: 320, easing: SOFT }).finished.then(() => ghost.remove());
}

// Update the preview in place rather than redrawing it: elements keep their identity,
// so colors glide (CSS transitions) and the glide above knows what moved, came or went.
function morph(from, to) {
  if (keyOf(to.firstElementChild)) return morphKeyed(from, to);
  const old = [...from.childNodes];
  const next = [...to.childNodes];
  next.forEach((node, i) => {
    const cur = old[i];
    if (!cur || cur.nodeName !== node.nodeName) {
      if (cur) cur.replaceWith(node);
      else from.append(node);
    } else if (node.nodeType === 3) {
      if (cur.data !== node.data) cur.data = node.data;
    } else {
      copyAttributes(cur, node);
      morph(cur, node);
    }
  });
  for (const n of old.slice(next.length)) n.remove();
}

// Lines and cells are matched by their key (name, phone…, mark, text), so one in the middle can come and go.
const keyOf = (node) => node?.dataset.k || node?.dataset.c;
function morphKeyed(from, to) {
  const old = new Map([...from.children].map((n) => [keyOf(n), n]));
  const next = [...to.children];
  next.forEach((node, i) => {
    let cur = old.get(keyOf(node));
    old.delete(keyOf(node));
    if (cur) {
      copyAttributes(cur, node);
      morph(cur, node);
    } else cur = node;
    if (from.children[i] !== cur) from.insertBefore(cur, from.children[i] || null);
  });
  for (const n of old.values()) n.remove();
}

function copyAttributes(cur, node) {
  for (const { name, value } of node.attributes) if (cur.getAttribute(name) !== value) cur.setAttribute(name, value);
  for (const { name } of [...cur.attributes]) if (!node.hasAttribute(name)) cur.removeAttribute(name);
}

// Rich copy keeps the look for pasting into mail apps; "Copy HTML" gives the source.
async function copy(rich, button) {
  if (blank()) return say(t("Fill in your details first."), true);
  const { html, text } = sign();
  const parts = rich ? { "text/html": html, "text/plain": text } : { "text/plain": html };
  try {
    const blobs = Object.fromEntries(Object.entries(parts).map(([type, s]) => [type, new Blob([s], { type })]));
    await navigator.clipboard.write([new ClipboardItem(blobs)]);
  } catch {
    if (!legacyCopy(rich ? preview : html)) return say(t("Couldn’t copy. Select the signature and copy it by hand."), true);
  }
  // The button itself says it: "✓ Copied" for a moment. Screen readers hear it from the status line.
  button.classList.remove("ok");
  void button.offsetWidth; // a second click replays it
  button.classList.add("ok");
  clearTimeout(button.timer);
  button.timer = setTimeout(() => button.classList.remove("ok"), 1800);
  say(t(rich ? "Copied. Paste it into your mail app." : "HTML copied."));
}

// Older browsers: copy a selection instead.
function legacyCopy(what) {
  const temp = typeof what === "string" && document.body.appendChild(Object.assign(document.createElement("textarea"), { value: what }));
  if (temp) temp.select();
  else getSelection().selectAllChildren(what);
  const ok = document.execCommand("copy");
  getSelection().removeAllRanges();
  if (temp) temp.remove();
  return ok;
}

let timer;
function say(message, warn = false) {
  feedback.textContent = message;
  feedback.classList.toggle("warn", warn);
  clearTimeout(timer);
  timer = setTimeout(() => (feedback.textContent = ""), 4000);
}

document.getElementById("copy").addEventListener("click", (e) => copy(true, e.currentTarget));
document.getElementById("copy-html").addEventListener("click", (e) => copy(false, e.currentTarget));

// How-to tabs: one pill slides to the chosen app; its steps rise in, one after another.
const tabs = document.querySelector(".tabs");
const tabButtons = [...tabs.querySelectorAll("[data-tab]")];
function place(tab) {
  for (const [k, v] of Object.entries({ x: tab.offsetLeft, y: tab.offsetTop, w: tab.offsetWidth, h: tab.offsetHeight })) tabs.style.setProperty(`--${k}`, `${v}px`);
}
for (const tab of tabButtons) {
  tab.addEventListener("click", () => {
    if (tab.getAttribute("aria-pressed") === "true") return;
    for (const t of tabButtons) t.setAttribute("aria-pressed", t === tab);
    place(tab);
    for (const ol of document.querySelectorAll("[data-steps]")) {
      ol.hidden = ol.dataset.steps !== tab.dataset.tab;
      if (!ol.hidden && !calm.matches)
        [...ol.children].forEach((li, i) =>
          li.animate({ opacity: [0, 1], transform: ["translateY(4px)", "none"] }, { duration: 360, delay: i * 50, easing: SOFT, fill: "backwards" }));
    }
  });
}
// Language: English or Turkish, remembered in this browser. Turkish is the first choice on Turkish devices.
document.getElementById("lang").addEventListener("click", () => {
  lang = lang === "tr" ? "en" : "tr";
  try { localStorage.setItem("lang", lang); } catch {}
  translate();
  tell("");
  feedback.textContent = "";
  update(false);
  place(tabs.querySelector("[aria-pressed=true]"));
});

translate();
place(tabButtons[0]);
tabs.classList.add("ready"); // the pill glides only after its first placement
addEventListener("resize", () => place(tabs.querySelector("[aria-pressed=true]")));

update(false);
Promise.all(SOCIAL.map(([k]) => shape(k))).then(() => update(false));
