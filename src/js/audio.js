(() => {
  let ac = null;
  let sfxOn = localStorage.getItem("pc_sfx") !== "0";
  let voiceMode = localStorage.getItem("pc_voice") || "spoken"; // "spoken" | "cozy" | "off"
  let musicTimer = null;
  let noteIdx = 0;
  let cozyTimer = null;
  let isPaused = false;
  let availableVoices = [];

  const CHAR_VOICE = {
    you: { pitch: 1.12, rate: 1.04, baseHz: 420, wave: "triangle", pref: "f" },
    Bibi: { pitch: 0.78, rate: 0.96, baseHz: 230, wave: "sine", pref: "m" },
    Oto: { pitch: 0.68, rate: 0.9, baseHz: 195, wave: "triangle", pref: "m" },
    Mimo: { pitch: 1.38, rate: 0.92, baseHz: 520, wave: "sine", pref: "f" },
    Pip: { pitch: 1.48, rate: 1.12, baseHz: 560, wave: "triangle", pref: "m" },
    Nori: { pitch: 1.02, rate: 0.98, baseHz: 350, wave: "sine", pref: "f" },
    Yuki: { pitch: 1.52, rate: 0.94, baseHz: 610, wave: "sine", pref: "f" },
    Bao: { pitch: 0.62, rate: 0.85, baseHz: 170, wave: "sine", pref: "m" },
    Waddle: { pitch: 1.28, rate: 1.1, baseHz: 470, wave: "square", pref: "m" },
    Koko: { pitch: 0.92, rate: 0.93, baseHz: 310, wave: "triangle", pref: "f" },
    Hazel: { pitch: 1.16, rate: 0.97, baseHz: 440, wave: "sine", pref: "f" },
  };

  function loadVoices() {
    if (!("speechSynthesis" in window)) return;
    availableVoices = window.speechSynthesis.getVoices() || [];
  }
  if ("speechSynthesis" in window) {
    loadVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
  }

  function ensureAC() {
    if (!ac) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) {
        try {
          ac = new Ctx();
        } catch (e) {}
      }
    }
    if (ac && ac.state === "suspended") ac.resume().catch(() => {});
    return ac;
  }

  function tone(f, d = 0.15, v = 0.08, type = "sine", when = 0, slideTo = null) {
    if (!sfxOn) return;
    const ctx = ac;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(Math.max(40, f), t);
    if (slideTo != null) {
      o.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), t + d);
    }
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + Math.min(0.012, d * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + d + 0.02);
  }

  function noise(d = 0.12, v = 0.12, freq = 900, q = 1.2, when = 0, type = "bandpass") {
    if (!sfxOn) return;
    const ctx = ac;
    if (!ctx || ctx.state !== "running") return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * d));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = type;
    flt.frequency.value = freq;
    flt.Q.value = q;
    const g = ctx.createGain();
    const t = ctx.currentTime + when;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    src.connect(flt).connect(g).connect(ctx.destination);
    src.start(t);
    src.stop(t + d + 0.02);
  }

  function vibrate(pattern = 25) {
    try {
      if (navigator.vibrate) navigator.vibrate(pattern);
    } catch (e) {}
  }

  const sfx = {
    ui: () => tone(580, 0.07, 0.045, "triangle", 0, 740),
    chime: () =>
      [523, 659, 784, 1047].forEach((f, i) =>
        tone(f, 0.28, 0.065, "triangle", i * 0.08),
      ),
    gift: () =>
      [587, 740, 880, 1175].forEach((f, i) =>
        tone(f, 0.32, 0.065, "sine", i * 0.085),
      ),
    sell: () => {
      tone(988, 0.12, 0.09, "triangle", 0);
      tone(1319, 0.28, 0.1, "triangle", 0.07);
      tone(1760, 0.35, 0.06, "sine", 0.15);
      vibrate([20, 25, 35]);
    },
    chop: () => {
      // Woody thud + crisp bark crack
      tone(145 + Math.random() * 25, 0.13, 0.2, "triangle", 0, 62);
      noise(0.09, 0.18, 620 + Math.random() * 220, 1.5);
      tone(420 + Math.random() * 80, 0.05, 0.06, "square", 0.01, 180);
      vibrate(38);
    },
    timber: () => {
      noise(0.28, 0.11, 1100, 0.8, 0, "bandpass");
      tone(120, 0.25, 0.22, "sine", 0.1, 48);
      vibrate([45, 30, 60]);
    },
    mine: (kind = "stone") => {
      if (kind === "crystal") {
        tone(1480 + Math.random() * 260, 0.26, 0.09, "sine", 0, 1820);
        tone(2120 + Math.random() * 180, 0.22, 0.05, "triangle", 0.03);
        noise(0.07, 0.1, 2400, 2.2);
      } else if (kind === "ore") {
        tone(820 + Math.random() * 120, 0.18, 0.11, "triangle", 0, 640);
        tone(1260 + Math.random() * 100, 0.14, 0.06, "sine", 0.02);
        noise(0.08, 0.13, 1400, 1.6);
      } else {
        tone(290 + Math.random() * 50, 0.11, 0.14, "square", 0, 140);
        noise(0.09, 0.16, 1050, 1.4);
      }
      vibrate(32);
    },
    net: () => {
      noise(0.18, 0.12, 1600, 1.1, 0, "bandpass");
      tone(340, 0.12, 0.05, "sine", 0, 620);
    },
    catchBug: () => {
      [660, 880, 1320].forEach((f, i) =>
        tone(f, 0.18, 0.06, "sine", i * 0.06),
      );
      vibrate([20, 20, 40]);
    },
    splash: () => {
      noise(0.22, 0.12, 700, 0.9, 0, "lowpass");
      tone(280, 0.14, 0.07, "sine", 0, 520);
    },
    bite: () => {
      tone(780, 0.08, 0.12, "triangle", 0, 1080);
      tone(980, 0.12, 0.12, "triangle", 0.1, 1280);
      vibrate([40, 40, 60]);
    },
    fishCatch: () => {
      noise(0.2, 0.1, 900, 0.8);
      [523, 659, 784, 1047, 1319].forEach((f, i) =>
        tone(f, 0.25, 0.07, "triangle", i * 0.065),
      );
      vibrate([30, 25, 55]);
    },
    pluck: () => {
      tone(520 + Math.random() * 120, 0.12, 0.08, "sine", 0, 720);
      noise(0.05, 0.06, 2000, 1.5);
      vibrate(15);
    },
    hammer: () => {
      tone(220 + Math.random() * 35, 0.1, 0.16, "triangle", 0, 110);
      tone(540 + Math.random() * 60, 0.07, 0.06, "square", 0.01);
      noise(0.06, 0.12, 850, 1.6);
      vibrate(26);
    },
    cook: () => {
      tone(300 + Math.random() * 160, 0.09, 0.045, "sine", 0, 480 + Math.random() * 120);
      noise(0.07, 0.04, 1800, 1.2);
    },
    step: (surface = "grass") => {
      if (surface === "wood") {
        tone(115 + Math.random() * 20, 0.055, 0.055, "triangle", 0, 75);
      } else if (surface === "snow") {
        noise(0.06, 0.045, 2200, 1.4);
      } else if (surface === "sand") {
        noise(0.055, 0.04, 1300, 0.9);
      } else {
        tone(88 + Math.random() * 16, 0.06, 0.05, "triangle", 0, 60);
        noise(0.04, 0.025, 700, 1.1);
      }
    },
    door: () => {
      tone(260, 0.09, 0.08, "triangle", 0, 190);
      tone(390, 0.16, 0.06, "sine", 0.09, 520);
      vibrate(20);
    },
    sleep: () => {
      [523, 494, 440, 392, 330].forEach((f, i) =>
        tone(f, 0.65, 0.065, "sine", i * 0.22),
      );
      [659, 784, 1047].forEach((f, i) =>
        tone(f, 0.5, 0.05, "triangle", 1.5 + i * 0.14),
      );
    },
    place: () => {
      tone(340, 0.09, 0.09, "triangle", 0, 520);
      tone(580, 0.12, 0.06, "sine", 0.05);
      vibrate(22);
    },
    error: () => {
      tone(260, 0.1, 0.07, "square", 0, 210);
      vibrate([20, 30, 20]);
    },
    launch: () => {
      noise(1.1, 0.14, 420, 0.6, 0, "lowpass");
      tone(110, 0.9, 0.14, "sawtooth", 0, 440);
      vibrate([50, 30, 90, 30, 120]);
    },
  };

  function pickVoice(charName) {
    if (!availableVoices.length) loadVoices();
    const eng = availableVoices.filter((v) => /^en/i.test(v.lang));
    const list = eng.length ? eng : availableVoices;
    if (!list.length) return null;
    const cfg = CHAR_VOICE[charName] || CHAR_VOICE.you;
    // Prefer natural / clear voices if available
    const hash = [...charName].reduce((a, c) => a + c.charCodeAt(0), 0);
    if (cfg.pref === "f") {
      const f = list.filter((v) =>
        /zira|samantha|victoria|karen|moira|aria|jenny|sonia|female|google us english/i.test(
          v.name,
        ),
      );
      if (f.length) return f[hash % f.length];
    } else {
      const m = list.filter((v) =>
        /david|mark|daniel|george|guy|ryan|male|google uk english male/i.test(
          v.name,
        ),
      );
      if (m.length) return m[hash % m.length];
    }
    return list[hash % list.length];
  }

  function stopVoice() {
    if (cozyTimer) {
      clearInterval(cozyTimer);
      cozyTimer = null;
    }
    try {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    } catch (e) {}
  }

  function speakCozy(charName, text) {
    if (!sfxOn) return;
    ensureAC();
    const cfg = CHAR_VOICE[charName] || CHAR_VOICE.you;
    const clean = (text || "").replace(/[^\w\s!?.,']/g, "").trim();
    if (!clean) return;
    const maxLen = Math.min(28, Math.max(5, Math.ceil(clean.length / 2.2)));
    let i = 0;
    const isQ = clean.includes("?");
    cozyTimer = setInterval(() => {
      if (isPaused || i >= maxLen) {
        clearInterval(cozyTimer);
        cozyTimer = null;
        return;
      }
      const ch = clean[i % clean.length];
      if (ch !== " " && ch !== "," && ch !== ".") {
        const up = isQ && i > maxLen - 4 ? (i - (maxLen - 4)) * 45 : 0;
        const hz =
          cfg.baseHz * (0.86 + Math.random() * 0.32) +
          (ch.charCodeAt(0) % 7) * 14 +
          up;
        tone(hz, 0.068, 0.045, cfg.wave, 0, hz * (0.94 + Math.random() * 0.16));
      }
      i++;
    }, 68);
  }

  function speak(charName, text) {
    stopVoice();
    if (!text || voiceMode === "off" || isPaused) return;
    const clean = String(text)
      .replace(/[^\w\s!?.,'"-]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return;

    if (voiceMode === "cozy") {
      speakCozy(charName, clean);
      return;
    }

    // Spoken Web Speech API with cozy fallback
    if ("speechSynthesis" in window) {
      try {
        const cfg = CHAR_VOICE[charName] || CHAR_VOICE.you;
        // Quick subtle character chirp before speaking
        tone(cfg.baseHz, 0.055, 0.025, cfg.wave, 0, cfg.baseHz * 1.12);
        const u = new SpeechSynthesisUtterance(clean);
        const v = pickVoice(charName);
        if (v) u.voice = v;
        u.pitch = cfg.pitch;
        u.rate = cfg.rate;
        u.volume = sfxOn ? 0.9 : 0.65;
        window.speechSynthesis.speak(u);
      } catch (e) {
        speakCozy(charName, clean);
      }
    } else {
      speakCozy(charName, clean);
    }
  }

  function blip(charName) {
    if (!sfxOn || voiceMode !== "cozy" || isPaused) return;
    const cfg = CHAR_VOICE[charName] || CHAR_VOICE.you;
    tone(cfg.baseHz * (0.88 + Math.random() * 0.28), 0.05, 0.032, cfg.wave);
  }

  function startMusic() {
    ensureAC();
    if (musicTimer) return;
    const tune = [0, 4, 7, 9, 7, 4, 2, 4, 0, 7, 12, 9];
    musicTimer = setInterval(() => {
      if (isPaused || !sfxOn) return;
      const inHome = !!window.inHome;
      const n = tune[noteIdx++ % tune.length];
      if (inHome) {
        // Warmer softer music-box lullaby inside home
        tone(392 * 2 ** (n / 12), 1.4, 0.022, "sine");
        if (noteIdx % 4 === 1) tone(196 * 2 ** (n / 12), 2.1, 0.02, "triangle");
      } else {
        tone(262 * 2 ** (n / 12), 1.2, 0.03, "sine");
        if (noteIdx % 4 === 1) tone(131 * 2 ** (n / 12), 2.0, 0.028, "triangle");
      }
    }, 560);
  }

  function setPaused(p) {
    isPaused = !!p;
    if (isPaused) {
      stopVoice();
    }
  }

  function setSfx(val) {
    sfxOn = !!val;
    localStorage.setItem("pc_sfx", sfxOn ? "1" : "0");
    if (!sfxOn && voiceMode === "cozy") stopVoice();
    return sfxOn;
  }

  function cycleVoice() {
    const order = ["spoken", "cozy", "off"];
    voiceMode = order[(order.indexOf(voiceMode) + 1) % order.length];
    localStorage.setItem("pc_voice", voiceMode);
    if (voiceMode === "off") stopVoice();
    return voiceMode;
  }

  const voiceLabel = () =>
    voiceMode === "spoken"
      ? "Voice: Spoken"
      : voiceMode === "cozy"
        ? "Voice: Cozy"
        : "Voice: Off";

  window.PC_AUDIO = {
    ensureAC,
    tone,
    noise,
    vibrate,
    sfx,
    speak,
    stopVoice,
    blip,
    startMusic,
    setPaused,
    setSfx,
    isSfxOn: () => sfxOn,
    getVoiceMode: () => voiceMode,
    setVoiceMode: (m) => {
      voiceMode = m;
      localStorage.setItem("pc_voice", m);
      if (m === "off") stopVoice();
    },
    cycleVoice,
    voiceLabel,
    CHAR_VOICE,
  };
})();
