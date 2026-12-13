// Form → preview → clipboard. Your details are kept in this browser only (localStorage).

const KEY = "signature";
const SAMPLE = { ...DEFAULTS, name: "Emma Clarke", title: "Operations Manager", company: "Birdal Studio", email: "emma@example.com" };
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
const state = clean({ ...SAMPLE, ...load() });
let hsv = [0, 0, 0];

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

// Colour: five presets in the form; the last swatch opens the picker.
const swatches = form.querySelector(".swatches");
for (const [value, label] of PRESETS) {
  swatches.insertAdjacentHTML("beforeend", `<label class="swatch"><input type="radio" name="color" value="${value}" aria-label="${label}"></label>`);
  swatches.lastElementChild.style.setProperty("--c", value);
}
swatches.insertAdjacentHTML("beforeend", `<button type="button" class="swatch more" aria-label="More colours" aria-expanded="false" aria-controls="picker"></button>`);
const more = swatches.lastElementChild;
const palette = picker.querySelector(".palette");
for (const [value, label] of MORE) {
  palette.insertAdjacentHTML("beforeend", `<button type="button" class="swatch" data-color="${value}" aria-label="${label}"></button>`);
  palette.lastElementChild.style.setProperty("--c", value);
}

function fill() {
  for (const input of form.querySelectorAll("input[name]:not([type=radio])")) input.value = state[input.name];
}
fill();

form.addEventListener("input", (e) => {
  if (!e.target.name || e.target.name === "logo") return; // the picker and the logo link have their own handlers
  state[e.target.name] = e.target.value;
  forgetUndo();
  update();
});

// Logo: a link to an image on your own site. The browser loads it to learn its size; mail apps load it from there too.
const logoInput = form.elements.logo;
const note = document.getElementById("logo-note");
const HINT = "Right-click your logo on your website, then Copy Image Address.";
let probe;
logoInput.addEventListener("input", () => {
  clearTimeout(probe);
  probe = setTimeout(checkLogo, 300);
});
function checkLogo() {
  const url = logoInput.value.trim();
  const use = (logo, w = 0, h = 0) => {
    Object.assign(state, { logo, logoW: w, logoH: h });
    forgetUndo();
    update();
  };
  if (!url) return use(""), tell(HINT);
  if (!/^https:\/\//i.test(url)) return use(""), tell("Use a link that starts with https://", true);
  if (/\.svg([?#]|$)/i.test(url)) return use(""), tell("Use a PNG or JPG. Outlook and Gmail don’t show SVG.", true);
  const img = new Image();
  img.onload = () => {
    if (logoInput.value.trim() !== url) return;
    use(url, img.naturalWidth, img.naturalHeight);
    const shown = preview.querySelector("img");
    tell(shown && img.naturalWidth < 2 * shown.width ? "Tip: a larger image looks sharper on high-resolution screens." : "");
  };
  img.onerror = () => {
    if (logoInput.value.trim() !== url) return;
    use("");
    tell("Couldn’t load an image from this link.", true);
  };
  img.src = url;
}
function tell(text, warn = false) {
  note.textContent = text;
  note.classList.toggle("warn", warn);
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

// Any colour: saturation and brightness in the area, hue on the slider. Follows the pointer without lag.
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
// Picker controls follow the colour; fromColour re-reads hue etc. from the hex.
function sync(fromColour = true) {
  if (fromColour) hsv = toHsv(state.color);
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
  forgetUndo();
  update();
}

// Reset (top right of the preview) goes back to the sample at once; for a few seconds the same button brings your details back.
const reset = document.getElementById("reset");
let undo = null;
let undoTimer;
reset.addEventListener("click", () => {
  const back = undo;
  forgetUndo();
  if (!back) {
    undo = { ...state };
    undoTimer = setTimeout(forgetUndo, 5000);
  }
  Object.assign(state, back || SAMPLE);
  showPicker(false);
  fill();
  update();
  tell(state.logo ? "" : HINT);
});
function forgetUndo() {
  undo = null;
  clearTimeout(undoTimer);
  showReset();
}
function showReset() {
  reset.classList.toggle("undo", !!undo);
  reset.setAttribute("aria-label", undo ? "Undo reset" : "Reset");
  reset.title = undo ? "Undo" : "Reset";
  reset.disabled = !undo && Object.keys(DEFAULTS).every((k) => state[k] === SAMPLE[k]);
}

function update(animate = true) {
  animate &&= !calm.matches;
  const before = animate && measure();
  morph(preview, Object.assign(document.createElement("template"), { innerHTML: render(state, true).html }).content);
  const text = preview.querySelector("td[style*=border-left]"); // the divider is drawn along its left edge
  preview.classList.toggle("marked", !!text);
  if (text) preview.style.setProperty("--edge", `${text.getBoundingClientRect().left - preview.getBoundingClientRect().left}px`);
  preview.style.setProperty("--line", tint(state.color));
  // Only when the layout really changed: typing more letters must not restart a move that is under way.
  if (animate && moved(before, measure())) {
    for (const a of stage.getAnimations({ subtree: true })) if (a.id === "move") a.cancel();
    glide(before, measure());
  }
  form.elements.initials.placeholder = initials(state.name);
  for (const radio of form.elements.mark) radio.checked = radio.value === state.mark;
  for (const row of form.querySelectorAll("[data-mark]")) row.hidden = row.dataset.mark !== state.mark;
  for (const radio of form.elements.color) radio.checked = radio.value === state.color;
  for (const b of palette.children) b.setAttribute("aria-pressed", b.dataset.color === state.color);
  more.classList.toggle("on", !PRESETS.some(([c]) => c === state.color));
  more.style.setProperty("--c", state.color);
  showReset();
  picker.style.setProperty("--c", state.color);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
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
// so colours glide (CSS transitions) and the glide above knows what moved, came or went.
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
async function copy(rich) {
  const { html, text } = render(state);
  if (!html) return say("Nothing to copy yet.");
  const parts = rich ? { "text/html": html, "text/plain": text } : { "text/plain": html };
  try {
    const blobs = Object.fromEntries(Object.entries(parts).map(([type, s]) => [type, new Blob([s], { type })]));
    await navigator.clipboard.write([new ClipboardItem(blobs)]);
  } catch {
    if (!legacyCopy(rich ? preview : html)) return say("Couldn’t copy. Select the signature and copy it by hand.");
  }
  say(rich ? "Copied. Paste it into your mail app." : "HTML copied.");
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
function say(message) {
  feedback.textContent = message;
  clearTimeout(timer);
  timer = setTimeout(() => (feedback.textContent = ""), 4000);
}

document.getElementById("copy").addEventListener("click", () => copy(true));
document.getElementById("copy-html").addEventListener("click", () => copy(false));

for (const tab of document.querySelectorAll("[data-tab]")) {
  tab.addEventListener("click", () => {
    for (const t of document.querySelectorAll("[data-tab]")) t.setAttribute("aria-pressed", t === tab);
    for (const ol of document.querySelectorAll("[data-steps]")) ol.hidden = ol.dataset.steps !== tab.dataset.tab;
  });
}

update(false);
tell(state.logo ? "" : HINT);
