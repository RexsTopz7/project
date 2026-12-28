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
    },
  };
})();