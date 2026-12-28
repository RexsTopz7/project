const STORY = {
  start: {
    text: "Your research rover stalls at the edge of a glass canyon. A faint radio ping echoes from an old relay tower, while a maintenance drone hovers near the ridge.",
    choices: [
      { label: "Inspect the maintenance drone", next: "drone", giveItem: "keycard" },
      { label: "Walk straight toward the relay tower", next: "tower", hpDelta: -20 },
    ],
  },
  drone: {
    text: "The drone is dormant. You pry loose a glowing keycard before a dust gust knocks you back.",
    choices: [
      { label: "Head to the relay tower with the keycard", next: "tower" },
      { label: "Retreat back to the rover", next: "ending_safe" },
    ],
  },
  tower: {
    text: "The relay door is locked with a magnetic slot. Static hums behind the steel.",
    choices: [
      {
        label: "Unlock the door using the keycard",
        next: "ending_signal",
        requiresItem: "keycard",
      },
      { label: "Force the panel open with your bare hands", next: "ending_shock", hpDelta: -80 },
      { label: "Turn back before the storm hits", next: "ending_safe" },
    ],
  },
  ending_signal: {
    text: "Ending 1/3 — Signal Restored: The keycard clicks in. You reroute power and broadcast coordinates home.",
    choices: [],
  },
  ending_safe: {
    text: "Ending 2/3 — Safe Return: You seal the rover cabin and wait out the storm. Alive, though the mystery remains.",
    choices: [],
  },
  ending_shock: {
    text: "Ending 3/3 — Lights Out: A surge arcs across the console, knocking you cold before the log finishes.",
    choices: [],
  },
};

let state = { scene: "start", hp: 100, inventory: [] };

const sceneTextEl = document.getElementById("scene-text");
const choicesEl = document.getElementById("choices");
const hpEl = document.getElementById("hp-display");
const invEl = document.getElementById("inv-display");
const restartBtn = document.getElementById("restart-btn");

function render() {
  const scene = STORY[state.scene];
  state.hp = Math.max(0, state.hp);

  hpEl.textContent = `HP: ${state.hp}`;
  invEl.textContent = `Bag: ${state.inventory.length ? state.inventory.join(", ") : "empty"}`;
  sceneTextEl.textContent = scene.text;
  choicesEl.innerHTML = "";

  const available = scene.choices.filter(
    (c) => !c.requiresItem || state.inventory.includes(c.requiresItem)
  );

  if (state.hp === 0) {
    sceneTextEl.textContent = "Your suit telemetry drops to zero. The canyon claims another signal.";
    return;
  }

  for (const choice of available) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = choice.label;
    btn.addEventListener("click", () => {
      if (choice.hpDelta) state.hp += choice.hpDelta;
      if (choice.giveItem && !state.inventory.includes(choice.giveItem)) {
        state.inventory.push(choice.giveItem);
      }
      state.scene = choice.next;
      render();
    });
    choicesEl.appendChild(btn);
  }
}

restartBtn.addEventListener("click", () => {
  state = { scene: "start", hp: 100, inventory: [] };
  render();
});

render();