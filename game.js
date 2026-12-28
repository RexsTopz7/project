const STORAGE_KEY = "signal_lost_endings_v1";

const ENDINGS = {
  ending_signal: "Signal Restored",
  ending_safe: "Safe Return",
  ending_shock: "Lights Out",
};

const ART = {
  canyon: `
    <svg viewBox="0 0 800 220" role="img">
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
          <stop offset="100%" stop-color="#fb7185" stop-opacity="0.35"/>
        </linearGradient>
      </defs>
      <circle cx="650" cy="60" r="44" fill="#fde047" opacity="0.8" class="float-slow"/>
      <polygon points="0,220 180,105 360,220" fill="#090d16"/>
      <polygon points="240,220 510,75 800,220" fill="url(#g1)"/>
      <rect x="95" y="142" width="84" height="32" rx="8" fill="#f8fafc" class="float-slow"/>
      <circle cx="116" cy="178" r="10" fill="#38bdf8"/>
      <circle cx="158" cy="178" r="10" fill="#38bdf8"/>
    </svg>`,
  drone: `
    <svg viewBox="0 0 800 220" role="img">
      <g class="float-slow">
        <ellipse cx="400" cy="112" rx="92" ry="34" fill="#1e293b" stroke="#f472b6" stroke-width="4"/>
        <circle cx="400" cy="112" r="18" fill="#facc15"/>
        <line x1="250" y1="84" x2="550" y2="84" stroke="#38bdf8" stroke-width="5"/>
        <circle cx="250" cy="84" r="14" fill="#38bdf8"/>
        <circle cx="550" cy="84" r="14" fill="#38bdf8"/>
      </g>
    </svg>`,
  tower: `
    <svg viewBox="0 0 800 220" role="img">
      <rect x="355" y="34" width="90" height="186" rx="10" fill="#0f172a" stroke="#2dd4bf" stroke-width="3"/>
      <line x1="400" y1="4" x2="400" y2="34" stroke="#facc15" stroke-width="4"/>
      <circle cx="400" cy="12" r="8" fill="#facc15" class="float-slow"/>
      <rect x="382" y="110" width="36" height="50" rx="5" fill="#2dd4bf" opacity="0.85"/>
    </svg>`,
  victory: `
    <svg viewBox="0 0 800 220" role="img">
      <circle cx="400" cy="110" r="34" fill="#34d399" class="float-slow"/>
      <circle cx="400" cy="110" r="64" fill="none" stroke="#34d399" stroke-width="3" opacity="0.65"/>
      <circle cx="400" cy="110" r="96" fill="none" stroke="#fde047" stroke-width="2" opacity="0.45"/>
    </svg>`,
  neutral: `
    <svg viewBox="0 0 800 220" role="img">
      <rect x="250" y="64" width="300" height="104" rx="22" fill="#0f172a" stroke="#38bdf8" stroke-width="3"/>
      <rect x="282" y="92" width="130" height="48" rx="8" fill="#38bdf8" opacity="0.25"/>
      <circle cx="485" cy="116" r="24" fill="#34d399" opacity="0.75" class="float-slow"/>
    </svg>`,
  danger: `
    <svg viewBox="0 0 800 220" role="img">
      <polyline points="200,26 420,104 360,118 590,196" fill="none" stroke="#fb7185" stroke-width="7" stroke-linecap="round"/>
      <circle cx="400" cy="112" r="56" fill="#f97316" opacity="0.22" class="float-slow"/>
    </svg>`,
};

const STORY = {
  start: {
    badge: "SECTOR 01 · GLASS CANYON",
    theme: "canyon",
    art: "canyon",
    text: "Your rover stalls at the edge of a neon-lit canyon. A radio ping pulses from an old relay tower while a maintenance drone hums nearby.",
    choices: [
      { label: "Inspect the maintenance drone", next: "drone", giveItem: "keycard", sfx: "pickup" },
      { label: "Sprint straight toward the relay tower", next: "tower", hpDelta: -20, shake: true, sfx: "damage" },
    ],
  },
  drone: {
    badge: "SECTOR 02 · RIDGE DRONE",
    theme: "drone",
    art: "drone",
    text: "The drone sparks awake and drops a glowing keycard before a magenta dust squall rattles your visor.",
    choices: [
      { label: "Head to the relay tower with the keycard", next: "tower", sfx: "click" },
      { label: "Seal the rover cabin and wait it out", next: "ending_safe", ending: "ending_safe", sfx: "endingNeutral" },
    ],
  },
  tower: {
    badge: "SECTOR 03 · RELAY GATE",
    theme: "tower",
    art: "tower",
    text: "Static crackles across the relay door. A magnetic slot glows softly beside the steel latch.",
    choices: [
      {
        label: "Slot the keycard and reroute power",
        next: "ending_signal",
        requiresItem: "keycard",
        ending: "ending_signal",
        sfx: "victory",
      },
      { label: "Force the panel open barehanded", next: "ending_shock", hpDelta: -80, shake: true, ending: "ending_shock", sfx: "damage" },
      { label: "Retreat to the rover before impact", next: "ending_safe", ending: "ending_safe", sfx: "endingNeutral" },
    ],
  },
  ending_signal: {
    badge: "ENDING 1/3 · SIGNAL RESTORED",
    theme: "victory",
    art: "victory",
    text: "Harmonic chimes lock in. Your coordinates blaze across orbital relays—rescue is officially inbound.",
    choices: [],
  },
  ending_safe: {
    badge: "ENDING 2/3 · SAFE RETURN",
    theme: "canyon",
    art: "neutral",
    text: "Cabin lights glow warm against the storm. You survive intact, leaving the tower's secret for another expedition.",
    choices: [],
  },
  ending_shock: {
    badge: "ENDING 3/3 · LIGHTS OUT",
    theme: "danger",
    art: "danger",
    text: "A crimson arc snaps across the console, dropping your suit telemetry to zero in a burst of static.",
    choices: [],
  },
};

let state = { scene: "start", hp: 100, inventory: [] };
let unlockedEndings = loadEndings();
let typingTimer = null;

const cardEl = document.getElementById("scene-card");
const artEl = document.getElementById("art-stage");
const badgeEl = document.getElementById("scene-badge");
const sceneTextEl = document.getElementById("scene-text");
const choicesEl = document.getElementById("choices");
const hpEl = document.getElementById("hp-display");
const invEl = document.getElementById("inv-display");
const endingsEl = document.getElementById("endings-display");
const chipsEl = document.getElementById("ending-chips");
const soundBtn = document.getElementById("sound-btn");
const restartBtn = document.getElementById("restart-btn");

function loadEndings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveEnding(id) {
  if (!id || unlockedEndings.includes(id)) return;
  unlockedEndings.push(id);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(unlockedEndings));
  } catch {}
}

function typeText(target, text) {
  clearInterval(typingTimer);
  target.textContent = "";
  let i = 0;
  typingTimer = setInterval(() => {
    target.textContent += text[i];
    i += 1;
    if (i >= text.length) clearInterval(typingTimer);
  }, 16);
}

function renderEndingsBar() {
  const total = Object.keys(ENDINGS).length;
  endingsEl.textContent = `Endings: ${unlockedEndings.length}/${total}`;
  chipsEl.innerHTML = "";

  for (const [id, title] of Object.entries(ENDINGS)) {
    const chip = document.createElement("span");
    const found = unlockedEndings.includes(id);
    chip.className = `chip ${found ? "unlocked" : ""}`;
    chip.textContent = found ? `✓ ${title}` : "??? Locked";
    chipsEl.appendChild(chip);
  }
}

function triggerShake() {
  cardEl.classList.remove("shake");
  void cardEl.offsetWidth;
  cardEl.classList.add("shake");
}

function render(shake = false) {
  const scene = STORY[state.scene];
  state.hp = Math.max(0, state.hp);

  document.body.dataset.theme = state.hp === 0 ? "danger" : scene.theme;
  badgeEl.textContent = state.hp === 0 ? "CRITICAL FAILURE" : scene.badge;
  artEl.innerHTML = ART[state.hp === 0 ? "danger" : scene.art] || "";

  hpEl.textContent = `HP: ${state.hp}`;
  invEl.textContent = `Bag: ${state.inventory.length ? state.inventory.join(", ") : "empty"}`;
  renderEndingsBar();

  cardEl.style.animation = "none";
  void cardEl.offsetWidth;
  cardEl.style.animation = "cardEnter 0.35s ease";
  if (shake) triggerShake();

  const finalText =
    state.hp === 0
      ? "Your suit telemetry hits zero. Static swallows the canyon before rescue locks on."
      : scene.text;
  typeText(sceneTextEl, finalText);

  choicesEl.innerHTML = "";
  const available = scene.choices.filter(
    (c) => !c.requiresItem || state.inventory.includes(c.requiresItem)
  );

  available.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `<span>${choice.label}</span><span class="choice-key">${idx + 1}</span>`;
    btn.addEventListener("click", () => selectChoice(choice));
    choicesEl.appendChild(btn);
  });
}

function selectChoice(choice) {
  if (choice.sfx && SoundFX[choice.sfx]) SoundFX[choice.sfx]();
  if (choice.hpDelta) state.hp += choice.hpDelta;
  if (choice.giveItem && !state.inventory.includes(choice.giveItem)) {
    state.inventory.push(choice.giveItem);
  }
  if (choice.ending) saveEnding(choice.ending);
  state.scene = choice.next;
  render(Boolean(choice.shake));
}

function restartGame() {
  SoundFX.reset();
  state = { scene: "start", hp: 100, inventory: [] };
  render(false);
}

soundBtn.addEventListener("click", () => {
  const next = !SoundFX.isEnabled();
  SoundFX.setEnabled(next);
  soundBtn.textContent = next ? "SFX: ON" : "SFX: OFF";
  soundBtn.setAttribute("aria-pressed", String(!next));
  if (next) SoundFX.click();
});

restartBtn.addEventListener("click", restartGame);

document.addEventListener("keydown", (e) => {
  if (e.key.toLowerCase() === "r") {
    restartGame();
    return;
  }
  const num = Number(e.key);
  if (num >= 1 && num <= 9) {
    const btns = choicesEl.querySelectorAll(".choice-btn");
    if (btns[num - 1]) btns[num - 1].click();
  }
});

render(false);