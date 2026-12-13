// Form → preview → clipboard. Your details are kept in this browser only (localStorage).

const KEY = "signature";
const SAMPLE = { ...DEFAULTS, name: "Deniz Arslan", title: "Operations Manager", company: "Kestrel Studio", phone: "+1 555 010 0100", email: "deniz@example.com", website: "example.com" };
const MORE = [["#48484a", "Slate"], ["#2f5fd0", "Blue"], ["#3f6f8f", "Steel"], ["#4f7a3a", "Olive"], ["#8a6d3b", "Bronze"], ["#6b4a8a", "Plum"]];
const EASE = "cubic-bezier(0.25, 0.8, 0.25, 1)";
const SOFT = "cubic-bezier(0.4, 0, 0.2, 1)"; // even start and finish: no long creeping tail after a line lands
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const form = document.getElementById("form");
const preview = document.getElementById("signature");
const feedback = document.getElementById("status");
const picker = document.getElementById("picker");
const area = picker.querySelector(".area");
const hue = picker.querySelector("[type=range]");
const hex = picker.querySelector(".hex input");
const state = clean({ ...SAMPLE, ...load() });
const leaving = new Set();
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

for (const input of form.querySelectorAll("input[name]:not([type=radio])")) input.value = state[input.name];

form.addEventListener("input", (e) => {
  if (!e.target.name) return; // the picker's own fields have their own handlers
  state[e.target.name] = e.target.value;
  update();
});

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
  update();
}

function update(animate = true) {
  animate &&= !calm.matches;
  const before = preview.offsetHeight;
  for (const a of preview.getAnimations()) a.cancel();
  morph(preview, Object.assign(document.createElement("template"), { innerHTML: render(state, true).html }).content, animate);
  const after = preview.offsetHeight;
  // Lines animate themselves; this smooths the rest (the square coming or going).
  if (animate && before !== after) preview.animate({ height: [`${before}px`, `${after}px`], overflow: ["hidden", "hidden"] }, { duration: 450, easing: SOFT });
  form.elements.initials.placeholder = initials(state.name);
  for (const radio of form.elements.color) radio.checked = radio.value === state.color;
  for (const b of palette.children) b.setAttribute("aria-pressed", b.dataset.color === state.color);
  more.classList.toggle("on", !PRESETS.some(([c]) => c === state.color));
  more.style.setProperty("--c", state.color);
  picker.style.setProperty("--c", state.color);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

// Update the preview in place rather than redrawing it: colours glide (CSS transitions),
// and lines (marked data-k) open and close softly instead of jumping.
function morph(from, to, animate) {
  if (to.firstElementChild?.dataset.k) return morphLines(from, to, animate);
  const old = [...from.childNodes];
  const next = [...to.childNodes];
  next.forEach((node, i) => {
    const cur = old[i];
    if (!cur || cur.nodeName !== node.nodeName) {
      if (cur) cur.replaceWith(node);
      else from.append(node);
      if (animate && node.nodeType === 1) node.animate({ opacity: [0, 1] }, { duration: 450, easing: SOFT });
    } else if (node.nodeType === 3) {
      if (cur.data !== node.data) cur.data = node.data;
    } else {
      copyAttributes(cur, node);
      morph(cur, node, animate);
    }
  });
  for (const n of old.slice(next.length)) n.remove();
}

function morphLines(from, to, animate) {
  const next = [...to.children];
  const keys = new Set(next.map((n) => n.dataset.k));
  const old = new Map();
  for (const n of [...from.children]) {
    if (keys.has(n.dataset.k)) old.set(n.dataset.k, n);
    else if (!leaving.has(n)) animate ? line(n, false) : n.remove();
  }
  let prev = null;
  for (const node of next) {
    let cur = old.get(node.dataset.k);
    if (cur) {
      if (leaving.delete(cur)) for (const a of cur.getAnimations()) a.cancel(); // came back while leaving
      copyAttributes(cur, node);
      morph(cur, node, animate);
    } else cur = node;
    let ref = prev ? prev.nextSibling : from.firstChild;
    while (ref && ref !== cur && leaving.has(ref)) ref = ref.nextSibling; // leaving lines close where they stand
    if (cur !== ref) from.insertBefore(cur, ref);
    if (cur === node && animate) line(cur, true);
    prev = cur;
  }
}

// A line opens (height, fade, a touch of blur) or closes the same way, then leaves.
function line(el, opening) {
  const shut = { height: "0px", opacity: 0, filter: "blur(3px)", overflow: "hidden" };
  const full = { height: `${el.offsetHeight}px`, opacity: 1, filter: "blur(0px)", overflow: "hidden" };
  if (!opening) leaving.add(el);
  el.animate(opening ? [shut, full] : [full, shut], { duration: opening ? 450 : 380, easing: SOFT, fill: opening ? "none" : "forwards" })
    .finished.then(() => leaving.delete(el) && el.remove(), () => {});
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
