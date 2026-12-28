const STORAGE_KEY = "astral_gate_endings_v1";

const ENDINGS = {
  ending_ascension: "Celestial Ascension",
  ending_lantern: "Quiet Lantern",
  ending_overload: "Rift Overload",
};

const STORY = {
  shrine: {
    badge: "ACT I · SKY SHRINE",
    theme: "shrine",
    text: "Above a neon-lit metropolis, a spirit lantern flickers beside a broken torii. Walk up to the lantern to claim the Star Seal, or dash straight toward the Spirit Bridge.",
    hotspots: [
      { x: 330, label: "Star Lantern", color: "#facc15", action: "take_seal" },
      { x: 660, label: "Bridge Warp", color: "#38bdf8", action: "go_bridge" },
    ],
    choices: [
      { label: "Claim the Star Seal from the lantern", next: "bridge", giveItem: "Star Seal", sfx: "pickup" },
      { label: "Cross the Spirit Bridge immediately", next: "bridge", hpDelta: -15, shake: true, sfx: "portal" },
    ],
  },
  bridge: {
    badge: "ACT II · SPIRIT BRIDGE",
    theme: "bridge",
    text: "Phantom arcs crackle across the floating bridge. A guardian bell chimes ahead, guarding the Astral Gate.",
    hotspots: [
      { x: 410, label: "Guardian Bell", color: "#f472b6", action: "heal_bell" },
      { x: 690, label: "Astral Gate", color: "#2dd4bf", action: "go_gate" },
    ],
    choices: [
      { label: "Ring the Guardian Bell (+20 HP)", next: "gate", hpDelta: 20, sfx: "pickup" },
      { label: "Enter the Astral Gate", next: "gate", sfx: "portal" },
      { label: "Return to the shrine and rest", next: "ending_lantern", ending: "ending_lantern", sfx: "endingNeutral" },
    ],
  },
  gate: {
    badge: "ACT III · ASTRAL GATE",
    theme: "gate",
    text: "The Astral Gate hums with twin resonance locks. With the Star Seal, you can stabilize the rift; without it, forcing the seal risks a backlash.",
    hotspots: [
      { x: 520, label: "Resonance Lock", color: "#fde047", action: "try_ascend" },
    ],
    choices: [
      {
        label: "Channel the Star Seal into the Gate",
        next: "ending_ascension",
        requiresItem: "Star Seal",
        ending: "ending_ascension",
        sfx: "victory",
      },
      {
        label: "Overclock your aura barehanded",
        next: "ending_overload",
        hpDelta: -85,
        shake: true,
        ending: "ending_overload",
        sfx: "damage",
      },
      { label: "Step back and keep the lantern lit", next: "ending_lantern", ending: "ending_lantern", sfx: "endingNeutral" },
    ],
  },
  ending_ascension: {
    badge: "ENDING 1/3 · CELESTIAL ASCENSION",
    theme: "victory",
    hotspots: [],
    text: "Golden ribbons spiral across the sky as the Astral Gate opens cleanly. Your name echoes in the city's legends.",
    choices: [],
  },
  ending_lantern: {
    badge: "ENDING 2/3 · QUIET LANTERN",
    theme: "shrine",
    hotspots: [],
    text: "You choose warmth over spectacle. Rain patters gently on the shrine tiles while your lantern stays bright.",
    choices: [],
  },
  ending_overload: {
    badge: "ENDING 3/3 · RIFT OVERLOAD",
    theme: "danger",
    hotspots: [],
    text: "Crimson lightning fractures the seal, draining your stamina before the sky resets.",
    choices: [],
  },
};

let state = { scene: "shrine", hp: 100, inventory: [] };
let unlockedEndings = loadEndings();
let typingTimer = null;

const cardEl = document.getElementById("scene-card");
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
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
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
  }, 15);
}

function renderEndingsBar() {
  const entries = Object.entries(ENDINGS);
  endingsEl.textContent = `Endings: ${unlockedEndings.length}/${entries.length}`;
  chipsEl.innerHTML = "";
  for (const [id, title] of entries) {
    const chip = document.createElement("span");
    const found = unlockedEndings.includes(id);
    chip.className = `chip ${found ? "unlocked" : ""}`;
    chip.textContent = found ? `✓ ${title}` : "??? Locked";
    chipsEl.appendChild(chip);
  }
}

function handleHotspot(hotspot) {
  if (hotspot.action === "take_seal") {
    if (!state.inventory.includes("Star Seal")) state.inventory.push("Star Seal");
    SoundFX.pickup();
    state.scene = "bridge";
    render(false);
  } else if (hotspot.action === "go_bridge") {
    state.hp -= 15;
    SoundFX.portal();
    state.scene = "bridge";
    render(true);
  } else if (hotspot.action === "heal_bell") {
    state.hp = Math.min(100, state.hp + 20);
    SoundFX.pickup();
    state.scene = "gate";
    render(false);
  } else if (hotspot.action === "go_gate") {
    SoundFX.portal();
    state.scene = "gate";
    render(false);
  } else if (hotspot.action === "try_ascend") {
    if (state.inventory.includes("Star Seal")) {
      saveEnding("ending_ascension");
      SoundFX.victory();
      state.scene = "ending_ascension";
      render(false);
    } else {
      state.hp -= 85;
      saveEnding("ending_overload");
      SoundFX.damage();
      state.scene = "ending_overload";
      render(true);
    }
  }
}

function render(shake = false) {
  const scene = STORY[state.scene];
  state.hp = Math.max(0, Math.min(100, state.hp));
  const dead = state.hp === 0;

  document.body.dataset.theme = dead ? "danger" : scene.theme;
  badgeEl.textContent = dead ? "STAMINA DEPLETED" : scene.badge;
  hpEl.textContent = `HP: ${state.hp}`;
  invEl.textContent = `Relics: ${state.inventory.length ? state.inventory.join(", ") : "none"}`;
  renderEndingsBar();

  World2D.setSceneWorld({
    theme: dead ? "danger" : scene.theme,
    hotspots: dead ? [] : scene.hotspots,
    onInteract: handleHotspot,
  });

  if (shake) {
    cardEl.classList.remove("shake");
    void cardEl.offsetWidth;
    cardEl.classList.add("shake");
    World2D.triggerHitFlash();
  }

  typeText(
    sceneTextEl,
    dead ? "Your aura collapses into static. Press R to reboot the timeline." : scene.text
  );

  choicesEl.innerHTML = "";
  const available = dead
    ? []
    : scene.choices.filter((c) => !c.requiresItem || state.inventory.includes(c.requiresItem));

  available.forEach((choice, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "choice-btn";
    btn.innerHTML = `<span>${choice.label}</span><span class="choice-key">${idx + 1}</span>`;
    btn.addEventListener("click", () => {
      if (choice.sfx && SoundFX[choice.sfx]) SoundFX[choice.sfx]();
      if (choice.hpDelta) state.hp += choice.hpDelta;
      if (choice.giveItem && !state.inventory.includes(choice.giveItem)) {
        state.inventory.push(choice.giveItem);
      }
      if (choice.ending) saveEnding(choice.ending);
      state.scene = choice.next;
      render(Boolean(choice.shake));
    });
    choicesEl.appendChild(btn);
  });
}

function restartGame() {
  SoundFX.reset();
  state = { scene: "shrine", hp: 100, inventory: [] };
  render(false);
}

document.querySelectorAll(".pad-btn").forEach((btn) => {
  const code = btn.dataset.key;
  btn.addEventListener("pointerdown", () => World2D.setKey(code, true));
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) =>
    btn.addEventListener(ev, () => World2D.setKey(code, false))
  );
});

soundBtn.addEventListener("click", () => {
  const next = !SoundFX.isEnabled();
  SoundFX.setEnabled(next);
  soundBtn.textContent = next ? "SFX: ON" : "SFX: OFF";
  soundBtn.setAttribute("aria-pressed", String(!next));
  if (next) SoundFX.click();
});

restartBtn.addEventListener("click", restartGame);

window.addEventListener("keydown", (e) => {
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "Space"].includes(e.code)) e.preventDefault();
  if (e.key.toLowerCase() === "r") {
    restartGame();
    return;
  }
  const num = Number(e.key);
  if (num >= 1 && num <= 9) {
    const btns = choicesEl.querySelectorAll(".choice-btn");
    if (btns[num - 1]) btns[num - 1].click();
    return;
  }
  World2D.setKey(e.code, true);
});

window.addEventListener("keyup", (e) => World2D.setKey(e.code, false));

render(false);