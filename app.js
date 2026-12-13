// Form → preview → clipboard. Your details are kept in this browser only (localStorage).

const KEY = "signature";
const SAMPLE = { ...DEFAULTS, name: "Deniz Arslan", title: "Operations Manager", company: "Kestrel Studio", phone: "+1 555 010 0100", email: "deniz@example.com", website: "example.com" };
const MORE = [
  ["#1d1d1f", "Graphite"], ["#48484a", "Slate"], ["#1e3a5f", "Navy"], ["#2f5fd0", "Blue"], ["#3f6f8f", "Steel"], ["#1f6f5c", "Forest"],
  ["#4f7a3a", "Olive"], ["#8a6d3b", "Bronze"], ["#b4532a", "Clay"], ["#c2410c", "Orange"], ["#7a2e3b", "Wine"], ["#6b4a8a", "Plum"],
];
const EASE = "cubic-bezier(0.25, 0.8, 0.25, 1)";
const calm = matchMedia("(prefers-reduced-motion: reduce)");

const form = document.getElementById("form");
const preview = document.getElementById("signature");
const feedback = document.getElementById("status");
const picker = document.getElementById("picker");
const hex = picker.querySelector("input");
const state = clean({ ...SAMPLE, ...load() });

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

// Colour: five presets in the form; the last swatch opens the picker with more.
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
  if (!e.target.name) return; // the picker's hex field has its own handler
  state[e.target.name] = e.target.value;
  update();
});

function showPicker(yes) {
  picker.hidden = !yes;
  more.setAttribute("aria-expanded", yes);
  if (yes) hex.value = state.color.slice(1);
}
more.addEventListener("click", () => showPicker(picker.hidden));
picker.addEventListener("click", (e) => {
  const color = e.target.closest("[data-color]")?.dataset.color;
  if (!color) return;
  setColor(color);
  showPicker(false);
  more.focus();
});
hex.addEventListener("input", () => {
  const color = `#${hex.value.replace(/^#/, "")}`;
  if (isHex(color)) setColor(color.toLowerCase());
});
document.addEventListener("pointerdown", (e) => {
  if (!picker.hidden && !picker.contains(e.target) && !more.contains(e.target)) showPicker(false);
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !picker.hidden) { showPicker(false); more.focus(); }
});

function setColor(color) {
  state.color = color;
  update();
}

function update(animate = true) {
  animate &&= !calm.matches;
  const before = preview.offsetHeight;
  for (const a of preview.getAnimations()) a.cancel();
  morph(preview, Object.assign(document.createElement("template"), { innerHTML: render(state).html }).content, animate);
  const after = preview.offsetHeight;
  // The mail window grows and shrinks smoothly as lines come and go.
  if (animate && before !== after) {
    preview.style.overflow = "hidden";
    preview.animate({ height: [`${before}px`, `${after}px`] }, { duration: 400, easing: EASE })
      .finished.then(() => (preview.style.overflow = ""), () => {});
  }
  form.elements.initials.placeholder = initials(state.name);
  for (const radio of form.elements.color) radio.checked = radio.value === state.color;
  for (const b of palette.children) b.setAttribute("aria-pressed", b.dataset.color === state.color);
  more.classList.toggle("on", !PRESETS.some(([c]) => c === state.color));
  more.style.setProperty("--c", state.color);
  picker.style.setProperty("--c", state.color);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

// Update the preview in place rather than redrawing it, so colours glide (CSS transitions) and new lines fade in.
function morph(from, to, animate) {
  const old = [...from.childNodes];
  const next = [...to.childNodes];
  next.forEach((node, i) => {
    const cur = old[i];
    if (!cur || cur.nodeName !== node.nodeName) {
      if (cur) cur.replaceWith(node);
      else from.append(node);
      if (animate && node.nodeType === 1) node.animate({ opacity: [0, 1] }, { duration: 400, easing: EASE });
    } else if (node.nodeType === 3) {
      if (cur.data !== node.data) cur.data = node.data;
    } else {
      for (const { name, value } of node.attributes) if (cur.getAttribute(name) !== value) cur.setAttribute(name, value);
      for (const { name } of [...cur.attributes]) if (!node.hasAttribute(name)) cur.removeAttribute(name);
      morph(cur, node, animate);
    }
  });
  for (const n of old.slice(next.length)) n.remove();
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
