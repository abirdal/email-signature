// Form → preview → clipboard. Your details are kept in this browser only (localStorage).

const KEY = "signature";
const SAMPLE = { ...DEFAULTS, name: "Deniz Arslan", title: "Operations Manager", company: "Kestrel Studio", phone: "+1 555 010 0100", email: "deniz@example.com", website: "example.com" };

const form = document.getElementById("form");
const preview = document.getElementById("signature");
const feedback = document.getElementById("status");
const state = clean({ ...SAMPLE, ...load() });

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}

// Colour pickers: the presets, then one custom colour.
for (const box of form.querySelectorAll(".swatches")) {
  const key = box.dataset.key;
  for (const [value, label] of PRESETS) {
    box.insertAdjacentHTML("beforeend", `<label class="swatch"><input type="radio" name="${key}" value="${value}" aria-label="${label}"></label>`);
    box.lastElementChild.style.setProperty("--c", value);
  }
  box.insertAdjacentHTML("beforeend", `<label class="swatch custom"><input type="color" data-key="${key}" aria-label="Custom colour"></label>`);
}

for (const input of form.querySelectorAll("input[name]:not([type=radio])")) input.value = state[input.name];

form.addEventListener("input", (e) => {
  state[e.target.dataset.key || e.target.name] = e.target.value;
  update();
});

function update() {
  const { html } = render(state);
  preview.innerHTML = html;
  form.elements.initials.placeholder = initials(state.name);
  for (const key of ["square", "line"]) {
    const value = state[key];
    for (const radio of form.querySelectorAll(`input[name=${key}]`)) radio.checked = radio.value === value;
    const custom = form.querySelector(`input[data-key=${key}]`);
    custom.value = value;
    custom.parentElement.classList.toggle("on", !PRESETS.some(([c]) => c === value));
    custom.parentElement.style.setProperty("--c", value);
  }
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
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

update();
