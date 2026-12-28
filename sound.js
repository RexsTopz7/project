const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0, endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    setEnabled(val) {
      enabled = Boolean(val);
      if (enabled) ensureContext();
    },
    click() {
      tone(520, 0.07, "triangle", 0.06, 0, 760);
    },
    pickup() {
      tone(587, 0.09, "sine", 0.08, 0);
      tone(880, 0.14, "sine", 0.08, 0.08);
      tone(1174, 0.2, "triangle", 0.06, 0.16);
    },
    damage() {
      tone(150, 0.22, "sawtooth", 0.09, 0, 55);
      tone(95, 0.26, "square", 0.05, 0.05, 40);
    },
    victory() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        tone(n, 0.24, "triangle", 0.08, i * 0.11);
      });
    },
    endingNeutral() {
      [440, 392, 349].forEach((n, i) => {
        tone(n, 0.22, "sine", 0.07, i * 0.14);
      });
    },
    reset() {
      tone(360, 0.08, "sine", 0.06, 0, 240);
      const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) ctx = new AudioCtx();
    }
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = "sine", gainVal = 0.08, delay = 0, endFreq = null) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    setEnabled(val) {
      enabled = Boolean(val);
      if (enabled) ensureContext();
    },
    click() {
      tone(540, 0.07, "triangle", 0.06, 0, 780);
    },
    jump() {
      tone(280, 0.14, "sine", 0.07, 0, 620);
    },
    dash() {
      tone(920, 0.11, "sawtooth", 0.05, 0, 220);
    },
    pickup() {
      tone(659.25, 0.09, "sine", 0.08, 0);
      tone(880, 0.13, "sine", 0.08, 0.08);
      tone(1318.5, 0.22, "triangle", 0.07, 0.16);
    },
    portal() {
      tone(330, 0.25, "sine", 0.07, 0, 660);
      tone(495, 0.28, "triangle", 0.06, 0.08, 990);
    },
    damage() {
      tone(160, 0.22, "sawtooth", 0.09, 0, 52);
      tone(98, 0.26, "square", 0.05, 0.05, 38);
    },
    victory() {
      [587.33, 739.99, 880, 1174.66].forEach((n, i) => {
        tone(n, 0.24, "triangle", 0.08, i * 0.11);
      });
    },
    endingNeutral() {
      [493.88, 440, 392].forEach((n, i) => {
        tone(n, 0.24, "sine", 0.07, i * 0.14);
      });
    },
    reset() {
      tone(360, 0.08, "sine", 0.06, 0, 240);
    },
  };
})();
    },
  };
})();