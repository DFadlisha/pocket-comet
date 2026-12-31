(() => {
  if (!window.THREE) return;
  const el = (tag, id, html = "") => {
    const e = document.createElement(tag);
    e.id = id;
    e.innerHTML = html;
    $("#w").append(e);
    return e;
  };
  const goal = el("div", "goal"),
    bar = el("div", "bar"),
    talk = el("div", "talk"),
    dock = el("div", "control-dock"),
    pauseBtn = el("button", "pb", "⏸ Pause"),
    helpBtn = el("button", "hb", "? Help"),
    snd = el("button", "snd", "Sound on"),
    voiceBtn = el("button", "vb", window.PC_AUDIO ? window.PC_AUDIO.voiceLabel() : "Voice: Off"),
    actProg = el("div", "act-prog", '<div id="act-fill"></div><span id="act-label"></span>'),
    pauseEl = el("div", "pause"),
    title = el("div", "title");
  dock.append(pauseBtn, helpBtn, snd, voiceBtn);
  const install = el("button", "install", "Install app");
  install.hidden = true;
  dock.append(install);
  goal.className = bar.className = talk.className = "p";
  actProg.className = "p";
  actProg.style.display = "none";

  // Pause overlay
  pauseEl.innerHTML = `<div class="pause-card p">
    <h2>⏸ Game Paused</h2>
    <p class="pause-sub">Take a breath — your little planet is safe.</p>
    <div class="pause-btns">
      <button data-p="resume" class="p-primary">▶ Resume Game</button>
      <button data-p="tut">📖 Tutorial & Controls</button>
      <button data-p="voice">${window.PC_AUDIO ? window.PC_AUDIO.voiceLabel() : "Voice: Off"}</button>
      <button data-p="snd">${window.PC_AUDIO?.isSfxOn?.() !== false ? "🔊 Sound on" : "🔇 Sound off"}</button>
      <button data-p="save">💾 Save Progress</button>
      <button data-p="title">🏠 Title Screen</button>
    </div>
  </div>`;
  pauseEl.querySelector('[data-p="resume"]').onclick = () => window.setPaused?.(false);
  pauseEl.querySelector('[data-p="tut"]').onclick = () => {
    window.setPaused?.(false);
    window.PC_TUTORIAL?.open?.(0);
  };
  const syncSoundUI = () => {
    const on = window.PC_AUDIO?.isSfxOn?.() !== false;
    snd.textContent = on ? "Sound on" : "Sound off";
    pauseEl.querySelector('[data-p="snd"]').textContent = on ? "🔊 Sound on" : "🔇 Sound off";
  };
  const syncVoiceUI = () => {
    const lbl = window.PC_AUDIO ? window.PC_AUDIO.voiceLabel() : "Voice: Off";
    voiceBtn.textContent = lbl;
    pauseEl.querySelector('[data-p="voice"]').textContent = lbl;
  };
  pauseEl.querySelector('[data-p="voice"]').onclick = () => {
    window.PC_AUDIO?.cycleVoice?.();
    window.PC_AUDIO?.sfx.ui();
    syncVoiceUI();
  };
  pauseEl.querySelector('[data-p="snd"]').onclick = () => {
    window.PC_AUDIO?.setSfx(!(window.PC_AUDIO?.isSfxOn?.() !== false));
    syncSoundUI();
  };
  pauseEl.querySelector('[data-p="save"]').onclick = () => {
    save();
    window.PC_AUDIO?.sfx.chime();
    say("Progress saved!");
  };
  pauseEl.querySelector('[data-p="title"]').onclick = () => {
    save();
    location.reload();
  };

  // Loading screen animation & smooth fade-out into Title screen
  const loadEl = document.getElementById("loading");
  if (loadEl) {
    const tips = [
      "Polishing tiny planets...",
      "Waking up your neighbors...",
      "Painting butterfly wings...",
      "Warming up the cozy cottage...",
      "Tuning the comet chimes...",
    ];
    let p = 0,
      ti = 0;
    const fill = document.getElementById("load-fill");
    const tip = document.getElementById("load-tip");
    const lt = setInterval(() => {
      p = Math.min(100, p + 18 + Math.random() * 16);
      if (fill) fill.style.width = `${p}%`;
      if (tip && p < 95) tip.textContent = tips[++ti % tips.length];
      if (p >= 100) {
        clearInterval(lt);
        if (tip) tip.textContent = "Ready! ✨";
        setTimeout(() => {
          loadEl.classList.add("done");
          setTimeout(() => loadEl.remove(), 450);
        }, 220);
      }
    }, 180);
  }

  const face = (n) => paint(n, critter(n)).image.toDataURL();
  title.innerHTML = `<h1>Pocket Comet</h1><p>A small planet, ten good neighbors</p><div>${["Bibi", "you", "Yuki"].map((n) => `<img alt="${n}" src="${face(n)}">`).join("")}</div><button>Play</button>`;

  const tone = (f, d = 0.15, v = 0.08, type = "sine", when = 0) =>
    window.PC_AUDIO?.tone?.(f, d, v, type, when);
  const chime = () => window.PC_AUDIO?.sfx?.chime?.();

  title.querySelector("button").onclick = () => {
    window.PC_AUDIO?.ensureAC?.();
    title.remove();
    chime();
    window.PC_AUDIO?.startMusic?.();
  };
  pauseBtn.onclick = () => {
    pauseBtn.blur();
    window.togglePause?.();
  };
  helpBtn.onclick = () => {
    helpBtn.blur();
    window.PC_TUTORIAL?.open?.(0);
  };
  snd.onclick = () => {
    window.PC_AUDIO?.setSfx(!(window.PC_AUDIO?.isSfxOn?.() !== false));
    syncSoundUI();
    snd.blur();
  };
  voiceBtn.onclick = () => {
    window.PC_AUDIO?.ensureAC?.();
    window.PC_AUDIO?.cycleVoice?.();
    window.PC_AUDIO?.sfx.ui();
    syncVoiceUI();
    voiceBtn.blur();
  };
  syncSoundUI();
  syncVoiceUI();
  let prompt;
  const ios =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Mac") && navigator.maxTouchPoints > 1);
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    prompt = e;
    install.hidden = false;
  });
  if (ios && !navigator.standalone) install.hidden = false;
  install.onclick = async () => {
    if (prompt) {
      prompt.prompt();
      await prompt.userChoice;
      prompt = null;
      install.hidden = true;
    } else if (ios) {
      alert(
        "To install Pocket Comet: tap Share, then Add to Home Screen.",
      );
    }
  };
  addEventListener("appinstalled", () => {
    install.hidden = true;
    prompt = null;
  });
  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener?.("controllerchange", () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker
      .register("sw.js", { updateViaCache: "none" })
      .then((reg) => reg?.update?.())
      .catch(() => {});
  }
  const pop = (t) => {
    const p = el("div", "", t);
    p.className = "pop";
    setTimeout(() => p.remove(), 1300);
  };
  let prev = "",
    chat = null;
  new MutationObserver(() => {
    const t = $("#msg").textContent;
    if (t === prev && t.startsWith("Bite")) return;
    prev = t;
    const n = t.split(":")[0];
    if (LOOK[n]) {
      const line = t.slice(n.length + 2),
        mood = /wanted|Thank/.test(line) ? "happy" : "sad";
      talk.innerHTML = `<img alt="${n} looking ${mood}"><div><b>${n} ${mood === "happy" ? "💖" : "🥺"}</b><br><span></span></div>`;
      talk.style.display = "flex";
      chat = {
        n,
        mood,
        line,
        t: performance.now(),
        img: talk.querySelector("img"),
        span: talk.querySelector("span"),
      };
      const e = el("div", "", mood === "happy" ? "💖 💖 💖" : "💧");
      e.className = "pop";
      setTimeout(() => e.remove(), 1300);
      window.PC_AUDIO?.speak?.(n, line);
      if (mood === "happy") chime();
    } else if (/^\+|caught|Sold|built|Good morning|placed/.test(t)) {
      pop(t);
    }
  }).observe($("#msg"), {
    childList: true,
    characterData: true,
    subtree: true,
  });
  const GOALS = [
    ["Gather 6 wood", () => has("wood") >= 6, 20],
    ["Help a neighbor", () => Object.keys(S.friend).length, 30],
    ["Craft a lamp", () => S.built.some((b) => b.n === "Lamp"), 40],
    ["Build a house", () => S.built.some((b) => b.n === "House"), 80],
    ["Craft the rocket", () => S.rocket, 100],
    ["Fly to a new planet", () => S.planet > 0, 200],
  ];
  const ICON = {
    wood: "🪵",
    fruit: "🍊",
    stone: "🪨",
    ore: "🟡",
    flower: "🌼",
    shell: "🐚",
    crystal: "💎",
    fish: "🐟",
    moth: "🦋",
    ...Object.fromEntries(Object.entries(DISHES).map(([n, d]) => [n, d[2]])),
  };
  const hooked = new WeakSet();
  let before = 0,
    wasMe = null,
    lastStep = 0,
    leap = 1;
  const lastBob = V(0, 0, 0);
  const line = new T.Line(
      new T.BufferGeometry(),
      new T.LineBasicMaterial({ color: 0xffffff }),
    ),
    bob = ball(0.22, 0xff4d5e, 0, 0, 0, scene),
    fish = new T.Group();
  scene.add(line, fish);
  line.frustumCulled = false;
  ball(0.45, 0x8fd0e8, 0, 0, 0, fish).scale.set(1.5, 0.8, 0.6);
  cone(0.35, 0.5, 0x5aa8c8, -0.85, 0, 0, fish, 4).rotation.z = -Math.PI / 2;
  fish.visible = false;
  new MutationObserver(() => {
    if (/caught a fish/.test($("#msg").textContent)) leap = 0;
  }).observe($("#msg"), { childList: true });
  (function emote(now = 0) {
    requestAnimationFrame(emote);
    let typing = false,
      open = false;
    if (chat) {
      const age = now - chat.t,
        len = Math.max(0, (age / 35) | 0);
      typing = len < chat.line.length;
      open = typing && ((now / 120) | 0) % 2 === 0;
      chat.span.textContent = chat.line.slice(0, len);
      const src = paint(
        chat.n + chat.mood + open,
        critter(chat.n, chat.mood, open),
      ).image.toDataURL();
      if (chat.img.getAttribute("src") !== src) chat.img.src = src;
      if (typing && len % 3 === 0 && len !== chat.last) {
        chat.last = len;
        window.PC_AUDIO?.blip?.(chat.n);
      }
      if (age > chat.line.length * 35 + 3500) {
        chat = null;
        talk.style.display = "none";
      }
    }
    const dt = Math.min((now - before) / 1000, 0.05) || 0;
    before = now;
    me.userData.arm.visible = false;
    const walk = (g, n, v, speed, mood, o) => {
      const sp = g.children[0],
        doing = n === "you" && (act || fishing),
        moving = speed > 0.05 && !doing;
      g.gait = moving ? (g.gait || 0) + dt * Math.min(14, 5 + speed * 1.2) : 0;
      let view = g.view || "front",
        flip = !!g.flip,
        tool = "",
        th = 0;
      if (moving) {
        if (Math.abs(v.x) > Math.abs(v.z) * 0.7) {
          view = "side";
          flip = v.x < 0;
        } else view = v.z < 0 ? "back" : "front";
      } else if (mood) view = "front";
      if (doing) {
        view = "side";
        flip = Math.sin(me.rotation.y) < 0;
        if (fishing) {
          tool = "rod";
          th = -0.1;
        } else {
          tool = act.tool;
          const q = (act.t * 2) % 1;
          th =
            tool === "net"
              ? -2.2 +
                (Math.round(Math.min(1, (act.t / act.d) * 1.3) * 6) / 6) * 2.7
              : tool
                ? q < 0.65
                  ? -0.2 - (Math.round((q / 0.65) * 4) / 4) * 2
                  : 0.45
                : 0;
        }
      }
      if (view !== g.view || flip !== g.flip) g.turn = 0;
      g.view = view;
      g.flip = flip;
      g.turn = Math.min(1, (g.turn || 0) + dt * 7);
      const step = moving ? 1 + ((g.gait | 0) % 8) : 0;
      sp.material.map =
        view === "side"
          ? paint(
              [n, "s", step, +flip, tool, th.toFixed(1)].join(),
              side(n, step, flip, tool, th),
            )
          : paint(
              n + mood + o + step + (view === "back"),
              critter(n, mood, o, step, view === "back"),
            );
      const b = moving ? 0 : Math.sin(now / 450) * 0.015,
        stoop =
          doing && act && !tool ? 0.2 * Math.sin((Math.PI * act.t) / act.d) : 0;
      sp.scale.set(
        3.6 * (0.2 + 0.8 * g.turn) * (1 - b + stoop),
        3.6 * (1 + b - stoop),
        1,
      );
      sp.position.y = moving
        ? Math.abs(Math.sin((g.gait * Math.PI) / 4)) * 0.12
        : 0;
      sp.material.rotation = 0;
      return step;
    };
    things.forEach((t) => {
      const u = t.o.userData;
      if (!u.fish) return;
      u.fish.forEach((f, i) => {
        const a = now / (1600 + i * 500) + i * 2,
          r = 1 + i * 0.6;
        f.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r);
        f.rotation.z = -a - Math.PI / 2;
      });
      u.rings.forEach((m, i) => {
        const q = (now / 2600 + i * 0.5) % 1;
        m.scale.setScalar(0.2 + q * 1.8);
        m.material.opacity = 0.5 * (1 - q);
      });
    });
    const pd = things
      .filter((t) => t.kind === "pond")
      .sort((a, b) => dist(a.dir) - dist(b.dir))[0];
    line.visible = bob.visible = !!fishing && !!pd;
    if (line.visible) {
      const c = pd.dir
        .clone()
        .applyQuaternion(world.quaternion)
        .multiplyScalar(R + 0.3);
      const side_ = c.x < 0 ? -1 : 1;
      me.rotation.y = (side_ * Math.PI) / 2;
      const bite = performance.now() > fishing;
      bob.position.copy(c);
      bob.position.y += bite
        ? -0.2 + Math.sin(now / 40) * 0.15
        : Math.sin(now / 300) * 0.06;
      const tip = me.position
        .clone()
        .add(
          V(1, 0, 0)
            .applyQuaternion(cam.quaternion)
            .multiplyScalar(side_ * 1.4),
        )
        .add(V(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(2.6));
      line.geometry.setFromPoints([
        tip,
        tip
          .clone()
          .lerp(bob.position, 0.5)
          .add(V(0, bite ? 0 : -0.5, 0)),
        bob.position,
      ]);
      line.geometry.computeBoundingSphere();
      lastBob.copy(bob.position);
    }
    if (leap < 1) {
      leap += dt * 1.4;
      fish.visible = leap < 1;
      fish.position.lerpVectors(
        lastBob,
        V(me.position.x, me.position.y + 2, me.position.z),
        Math.min(1, leap),
      );
      fish.position.y += Math.sin(Math.PI * Math.min(1, leap)) * 3;
      fish.rotation.z = leap * 7;
    }
    const here = local(),
      mv = here
        .clone()
        .sub(wasMe || here)
        .applyQuaternion(world.quaternion);
    wasMe = here;
    const step = walk(
      me,
      "you",
      mv,
      dt ? (mv.length() * R) / dt : 0,
      "",
      false,
    );
    if (step !== lastStep && (step === 1 || step === 5) && !window.paused && !window.inHome)
      window.PC_AUDIO?.sfx?.step?.(window.biomeAt ? window.biomeAt(here) : "grass");
    lastStep = step;
    // Live action progress bar
    if (act && act.d > 0) {
      actProg.style.display = "block";
      const pct = Math.min(100, Math.round((act.t / act.d) * 100));
      document.getElementById("act-fill").style.width = `${pct}%`;
      document.getElementById("act-label").textContent =
        act.tool === "axe"
          ? "Chopping..."
          : act.tool === "pick"
            ? "Mining..."
            : act.tool === "net"
              ? "Catching..."
              : act.tool === "hammer"
                ? "Building..."
                : "Working...";
    } else {
      actProg.style.display = "none";
    }
    folk.forEach((f) => {
      const mine = chat && chat.n === f.n,
        mood = mine ? chat.mood : dist(f.dir) < 6 ? "happy" : "",
        v = f.dir
          .clone()
          .sub(f.was || f.dir)
          .applyQuaternion(world.quaternion);
      f.was = f.dir.clone();
      walk(f.o, f.n, v, dt ? (v.length() * R) / dt : 0, mood, mine && open);
      if (mine) {
        const sp = f.o.children[0];
        f.o.view = "front";
        sp.position.y =
          chat.mood === "happy" ? Math.abs(Math.sin(now / 150)) * 0.8 : 0;
        sp.material.rotation = Math.sin(now / 200) * 0.08;
      }
    });
  })();
  (function sfx() {
    requestAnimationFrame(sfx);
  })();
  setInterval(() => {
    const g = GOALS[S.goal || 0];
    if (g && g[1]()) {
      S.coins += g[2];
      S.goal = (S.goal || 0) + 1;
      save();
      pop(`Quest done! +${g[2]} coins`);
      chime();
    }
    goal.textContent = g
      ? `Quest: ${g[0]} (reward ${g[2]})`
      : "All quests done. The planets are yours.";
    const menuOpen = $("#menu").style.display === "block";
    bar.style.display = menuOpen ? "none" : "block";
    bar.textContent =
      Object.entries(S.bag)
        .filter((e) => e[1])
        .map(([k, n]) => (ICON[k] || "📦") + n)
        .join("  ") || "Bag is empty";
    if (window.decorating) {
      $("#use").textContent = "Place";
      return;
    }
    if (window.inHome && window.PC_HOME) {
      $("#use").textContent = window.PC_HOME.nearPrompt();
      return;
    }
    const house = (window.builtObjs || []).find(
      (x) => x.n === "House" && dist(x.dir) < 4.2,
    );
    const t = things.find(
        (t) =>
          t.off <= 0 &&
          dist(t.dir) < (t.kind === "pond" ? 4.5 : t.kind === "shop" ? 4 : 2.8),
      ),
      f = folk.find((f) => dist(f.dir) < 3);
    $("#use").textContent = f
      ? "Talk"
      : house
        ? "Enter"
        : !t
          ? "Use"
          : {
              tree: "Chop",
              pine: "Chop",
              stone: "Mine",
              ore: "Mine",
              crystal: "Mine",
              moth: "Catch",
              pond: "Fish",
              shop: "Sell",
              pad: "Launch",
              table: "Craft",
              stove: "Cook",
            }[t.kind] || "Pick up";
  }, 200);
})();
