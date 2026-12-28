const World2D = (() => {
  const canvas = document.getElementById("world-canvas");
  const ctx = canvas.getContext("2d");
  const toastEl = document.getElementById("interact-toast");

  const GROUND_Y = 236;
  const keys = new Set();
  let hotspots = [];
  let theme = "shrine";
  let onInteract = null;
  let rafId = null;
  let time = 0;
  let hitFlash = 0;
  const afterimages = [];
  const embers = Array.from({ length: 26 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * GROUND_Y,
    r: 1.5 + Math.random() * 2.8,
    speedY: 0.25 + Math.random() * 0.65,
    drift: Math.random() * Math.PI * 2,
  }));

  const player = {
    x: 120,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    w: 28,
    h: 46,
    facing: 1,
    grounded: true,
    dashCooldown: 0,
    dashTimer: 0,
    runCycle: 0,
  };

  const PALETTES = {
    shrine: { skyTop: "#1a103c", skyBot: "#db2777", hill: "#120b24", accent: "#38bdf8", glow: "#f472b6" },
    bridge: { skyTop: "#0f172a", skyBot: "#7c3aed", hill: "#1e1b4b", accent: "#facc15", glow: "#c084fc" },
    gate: { skyTop: "#062033", skyBot: "#0d9488", hill: "#042f2e", accent: "#2dd4bf", glow: "#60a5fa" },
    victory: { skyTop: "#064e3b", skyBot: "#10b981", hill: "#022c22", accent: "#fde047", glow: "#6ee7b7" },
    danger: { skyTop: "#3b0712", skyBot: "#e11d48", hill: "#1f050b", accent: "#fb7185", glow: "#fb923c" },
  };

  function setKey(code, pressed) {
    if (pressed) {
      const wasDown = keys.has(code);
      keys.add(code);
      if (!wasDown) {
        if ((code === "Space" || code === "ArrowUp" || code === "KeyW") && player.grounded) {
          player.vy = -10.8;
          player.grounded = false;
          SoundFX.jump();
        }
        if ((code === "ShiftLeft" || code === "ShiftRight") && player.dashCooldown <= 0) {
          player.dashTimer = 10;
          player.dashCooldown = 36;
          player.vx = player.facing * 12.5;
          SoundFX.dash();
        }
        if (code === "KeyE") {
          triggerNearestHotspot();
        }
      }
    } else {
      keys.delete(code);
    }
  }

  function nearestHotspot() {
    let best = null;
    let bestDist = 72;
    for (const h of hotspots) {
      const d = Math.abs(player.x - h.x);
      if (d < bestDist) {
        best = h;
        bestDist = d;
      }
    }
    return best;
  }

  function triggerNearestHotspot() {
    const h = nearestHotspot();
    if (h && typeof onInteract === "function") {
      onInteract(h);
    }
  }

  function setSceneWorld({ theme: nextTheme, hotspots: nextHotspots, onInteract: cb }) {
    theme = nextTheme || "shrine";
    hotspots = nextHotspots || [];
    onInteract = cb;
    player.x = 110;
    player.y = GROUND_Y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
  }

  function triggerHitFlash() {
    hitFlash = 12;
  }

  function update() {
    time += 0.04;
    if (player.dashCooldown > 0) player.dashCooldown -= 1;
    if (hitFlash > 0) hitFlash -= 1;

    const moveLeft = keys.has("ArrowLeft") || keys.has("KeyA");
    const moveRight = keys.has("ArrowRight") || keys.has("KeyD");

    if (player.dashTimer > 0) {
      player.dashTimer -= 1;
      afterimages.push({ x: player.x, y: player.y, facing: player.facing, alpha: 0.55 });
    } else {
      const accel = 1.1;
      const maxSpeed = 4.6;
      if (moveLeft) {
        player.vx = Math.max(-maxSpeed, player.vx - accel);
        player.facing = -1;
      } else if (moveRight) {
        player.vx = Math.min(maxSpeed, player.vx + accel);
        player.facing = 1;
      } else {
        player.vx *= 0.78;
        if (Math.abs(player.vx) < 0.12) player.vx = 0;
      }
    }

    player.vy += 0.56;
    player.x += player.vx;
    player.y += player.vy;

    if (player.y >= GROUND_Y) {
      player.y = GROUND_Y;
      player.vy = 0;
      player.grounded = true;
    }

    player.x = Math.max(36, Math.min(canvas.width - 36, player.x));

    if (player.grounded && Math.abs(player.vx) > 0.6) {
      player.runCycle += Math.abs(player.vx) * 0.08;
    } else {
      player.runCycle = 0;
    }

    for (let i = afterimages.length - 1; i >= 0; i--) {
      afterimages[i].alpha -= 0.07;
      if (afterimages[i].alpha <= 0) afterimages.splice(i, 1);
    }

    for (const e of embers) {
      e.y -= e.speedY;
      e.x += Math.sin(time + e.drift) * 0.45;
      if (e.y < -10) {
        e.y = GROUND_Y + 10;
        e.x = Math.random() * canvas.width;
      }
    }

    const near = nearestHotspot();
    if (near) {
      toastEl.hidden = false;
      toastEl.textContent = `Press E or click: ${near.label}`;
    } else {
      toastEl.hidden = true;
    }
  }

  function drawBackground(pal) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Anime sun / moon disc
    ctx.save();
    ctx.fillStyle = pal.accent;
    ctx.globalAlpha = 0.25;
    ctx.beginPath();
    ctx.arc(650, 74, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Distant torii silhouette
    ctx.fillStyle = "rgba(9, 13, 22, 0.42)";
    ctx.fillRect(585, 108, 12, 128);
    ctx.fillRect(675, 108, 12, 128);
    ctx.fillRect(566, 104, 140, 12);
    ctx.fillRect(576, 126, 120, 8);

    // Parallax ridge
    ctx.fillStyle = pal.hill;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    ctx.lineTo(0, 196);
    ctx.lineTo(190, 152);
    ctx.lineTo(410, 192);
    ctx.lineTo(620, 142);
    ctx.lineTo(820, 188);
    ctx.lineTo(820, canvas.height);
    ctx.closePath();
    ctx.fill();

    // Ground deck
    ctx.fillStyle = "#090d16";
    ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
    ctx.fillStyle = pal.accent;
    ctx.fillRect(0, GROUND_Y, canvas.width, 3);
  }

  function drawHotspots(pal) {
    for (const h of hotspots) {
      const pulse = 6 + Math.sin(time * 2.2 + h.x) * 3;
      ctx.save();
      ctx.strokeStyle = h.color || pal.accent;
      ctx.fillStyle = h.color || pal.accent;
      ctx.lineWidth = 2.5;

      // Beacon pillar
      ctx.globalAlpha = 0.22;
      ctx.fillRect(h.x - 14, GROUND_Y - 76, 28, 76);

      ctx.globalAlpha = 0.95;
      ctx.beginPath();
      ctx.arc(h.x, GROUND_Y - 62, pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = "600 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(h.label, h.x, GROUND_Y - 84);
      ctx.restore();
    }
  }

  function drawCharacter(x, y, facing, alpha = 1, stride = 0, pal) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    ctx.scale(facing, 1);

    // Flowing anime scarf
    const wave = Math.sin(time * 3.5) * 6;
    ctx.strokeStyle = pal.glow;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, -32);
    ctx.quadraticCurveTo(-20, -34 + wave * 0.5, -32, -22 + wave);
    ctx.stroke();

    // Legs
    const legSwing = Math.sin(stride) * 8;
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-5, -16);
    ctx.lineTo(-5 - legSwing, 0);
    ctx.moveTo(5, -16);
    ctx.lineTo(5 + legSwing, 0);
    ctx.stroke();

    // Jacket / torso
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-12, -35, 24, 21, 6);
    ctx.fill();
    ctx.stroke();

    // Head + spiky hair accent
    ctx.fillStyle = "#fde68a";
    ctx.beginPath();
    ctx.arc(0, -43, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.accent;
    ctx.beginPath();
    ctx.moveTo(-11, -45);
    ctx.lineTo(-4, -58);
    ctx.lineTo(3, -51);
    ctx.lineTo(11, -57);
    ctx.lineTo(11, -45);
    ctx.closePath();
    ctx.fill();

    // Visor / eye glint
    ctx.fillStyle = "#090d16";
    ctx.fillRect(3, -45, 5, 3);
    ctx.restore();
  }

  function draw() {
    const pal = PALETTES[theme] || PALETTES.shrine;
    drawBackground(pal);

    // Spirit embers
    ctx.fillStyle = pal.glow;
    for (const e of embers) {
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawHotspots(pal);

    // Dash afterimages
    for (const img of afterimages) {
      drawCharacter(img.x, img.y, img.facing, img.alpha * 0.65, 0, pal);
    }

    drawCharacter(player.x, player.y, player.facing, 1, player.runCycle, pal);

    // Dash speed lines
    if (player.dashTimer > 0) {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.5)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const y = 30 + i * 42;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }
    }

    if (hitFlash > 0) {
      ctx.fillStyle = `rgba(244, 63, 94, ${hitFlash * 0.03})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
  }

  function loop() {
    update();
    draw();
    rafId = requestAnimationFrame(loop);
  }

  canvas.addEventListener("click", (e) => {
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const clicked = hotspots.find((h) => Math.abs(h.x - clickX) < 42);
    if (clicked && typeof onInteract === "function") {
      onInteract(clicked);
    }
  });

  if (!rafId) loop();

  return { setSceneWorld, setKey, triggerHitFlash };
})();