(() => {
  if (!window.THREE) return;

  const hScene = new T.Scene();
  hScene.background = new T.Color(0x231b3d);

  const w = $("#w").clientWidth || window.innerWidth;
  const h = $("#w").clientHeight || window.innerHeight;
  const hCam = new T.PerspectiveCamera(48, w / h, 0.1, 100);
  hCam.position.set(0, 9.2, 11.8);
  hCam.lookAt(0, 1.3, 0);

  // Warm cozy lighting
  const hAmb = new T.HemisphereLight(0xfff4df, 0x6b4b3e, 0.85);
  const hKey = new T.DirectionalLight(0xffe7c2, 0.72);
  hKey.position.set(4, 12, 6);
  const hLamp = new T.PointLight(0xffcb80, 0.65, 22);
  hLamp.position.set(0, 5.2, -0.5);
  hScene.add(hAmb, hKey, hLamp);

  const ROOM_W = 12;
  const ROOM_D = 10;
  const WALL_H = 5.4;

  // Cozy plank floor
  const floorTex = paint("home_floor", (x) => {
    x.fillStyle = "#b88255";
    x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 8; i++) {
      x.fillStyle = i % 2 ? "#c28c5e" : "#ae784b";
      x.fillRect(0, i * 32, 256, 30);
      x.fillStyle = "#6e462844";
      x.fillRect(0, i * 32 + 30, 256, 2);
      const seam = (i * 97) % 256;
      x.fillRect(seam, i * 32, 2, 32);
    }
  });
  floorTex.wrapS = floorTex.wrapT = T.RepeatWrapping;
  floorTex.repeat.set(2, 2);
  const floor = new T.Mesh(
    new T.PlaneGeometry(ROOM_W, ROOM_D),
    new T.MeshLambertMaterial({ map: floorTex }),
  );
  floor.rotation.x = -Math.PI / 2;
  hScene.add(floor);

  // Warm wallpaper walls (back + left + right)
  const wallTex = paint("home_wall", (x) => {
    x.fillStyle = "#fff1db";
    x.fillRect(0, 0, 256, 256);
    x.fillStyle = "#f5dfc0";
    for (let i = 0; i < 16; i++) x.fillRect(i * 16, 0, 7, 256);
    // Cute tiny diamonds
    x.fillStyle = "#e8a8b555";
    for (let i = 0; i < 8; i++)
      for (let j = 0; j < 6; j++) {
        x.beginPath();
        x.arc(i * 32 + 12, j * 42 + 18, 4, 0, TAU);
        x.fill();
      }
  });
  const wallMat = new T.MeshLambertMaterial({ map: wallTex });
  const backWall = new T.Mesh(new T.BoxGeometry(ROOM_W, WALL_H, 0.35), wallMat);
  backWall.position.set(0, WALL_H / 2, -ROOM_D / 2);
  hScene.add(backWall);

  const leftWall = new T.Mesh(new T.BoxGeometry(0.35, WALL_H, ROOM_D), wallMat);
  leftWall.position.set(-ROOM_W / 2, WALL_H / 2, 0);
  hScene.add(leftWall);

  const rightWall = new T.Mesh(new T.BoxGeometry(0.35, WALL_H, ROOM_D), wallMat);
  rightWall.position.set(ROOM_W / 2, WALL_H / 2, 0);
  hScene.add(rightWall);

  // Baseboards
  box(ROOM_W, 0.45, 0.44, 0x7c5032, 0, 0.22, -ROOM_D / 2, hScene);
  box(0.44, 0.45, ROOM_D, 0x7c5032, -ROOM_W / 2, 0.22, 0, hScene);
  box(0.44, 0.45, ROOM_D, 0x7c5032, ROOM_W / 2, 0.22, 0, hScene);

  // Window showing live sky day/night
  const winGlass = new T.Mesh(
    new T.PlaneGeometry(2.8, 2.0),
    new T.MeshBasicMaterial({ color: 0x9fd4ff }),
  );
  winGlass.position.set(0, 3.1, -ROOM_D / 2 + 0.2);
  hScene.add(winGlass);
  // Window frame
  box(3.1, 0.22, 0.22, 0x7c5032, 0, 4.12, -ROOM_D / 2 + 0.2, hScene);
  box(3.1, 0.22, 0.22, 0x7c5032, 0, 2.08, -ROOM_D / 2 + 0.2, hScene);
  box(0.22, 2.2, 0.22, 0x7c5032, -1.45, 3.1, -ROOM_D / 2 + 0.2, hScene);
  box(0.22, 2.2, 0.22, 0x7c5032, 1.45, 3.1, -ROOM_D / 2 + 0.2, hScene);
  box(0.12, 2.0, 0.16, 0x7c5032, 0, 3.1, -ROOM_D / 2 + 0.22, hScene);
  box(2.8, 0.12, 0.16, 0x7c5032, 0, 3.1, -ROOM_D / 2 + 0.22, hScene);
  // Cute curtains
  [-1.65, 1.65].forEach((cx) =>
    box(0.55, 2.35, 0.18, 0xf29cb0, cx, 3.1, -ROOM_D / 2 + 0.28, hScene),
  );

  // Cozy warm ceiling fairy string along back wall
  for (let i = -4; i <= 4; i++) {
    const bulb = ball(0.14, 0xfff0a0, i * 1.15, 4.75 - Math.abs(i % 2) * 0.18, -ROOM_D / 2 + 0.35, hScene);
    bulb.material.emissive.set(0xffb733);
  }

  // Cozy Bed (left side)
  const BED_POS = V(-3.8, 0, -2.5);
  const bed = new T.Group();
  bed.position.copy(BED_POS);
  box(2.5, 0.45, 3.2, 0x8a5a44, 0, 0.35, 0, bed); // frame
  box(2.5, 1.35, 0.28, 0x6e432e, 0, 0.85, -1.5, bed); // headboard
  box(2.25, 0.42, 2.9, 0xfffaf2, 0, 0.72, 0, bed); // mattress
  box(2.3, 0.32, 1.95, 0xff8fa3, 0, 0.92, 0.5, bed); // pastel quilt
  box(2.32, 0.18, 0.28, 0xffd6e0, 0, 0.96, -0.45, bed); // quilt fold
  box(1.5, 0.28, 0.7, 0xffffff, 0, 1.0, -0.95, bed); // pillow
  const bedLbl = makeLabelSprite("Bed — Sleep", {
    bg: "rgba(58, 38, 108, 0.88)",
    fg: "#fff8d6",
    border: "#ffd23f",
    badge: "🛏️",
    fontSize: 30,
    height: 0.72,
  });
  bedLbl.position.set(0, 2.4, 0);
  bed.add(bedLbl);
  hScene.add(bed);

  // Welcome mat & Exit door (front center)
  const DOOR_POS = V(0, 0, ROOM_D / 2 - 0.9);
  box(2.2, 0.06, 1.15, 0xd47a6a, 0, 0.03, ROOM_D / 2 - 0.72, hScene);
  const exitLbl = makeLabelSprite("Exit Home", {
    bg: "rgba(38, 72, 56, 0.88)",
    fg: "#ffffff",
    border: "#8ef0b5",
    badge: "🚪",
    fontSize: 30,
    height: 0.68,
  });
  exitLbl.position.set(0, 1.75, ROOM_D / 2 - 0.5);
  hScene.add(exitLbl);

  // Center starter rug
  const baseRug = new T.Mesh(
    new T.CircleGeometry(2.0, 28),
    new T.MeshLambertMaterial({ color: 0xf7d8b5 }),
  );
  baseRug.rotation.x = -Math.PI / 2;
  baseRug.position.set(0, 0.02, 0.2);
  hScene.add(baseRug);

  // Player inside home
  const homeMe = person(0x6a55d9);
  homeMe.position.set(0, 0, 2.2);
  hScene.add(homeMe);

  // Cozy interior decor catalog
  const HOME_ITEMS = {
    Rug: [
      { flower: 2, wood: 1 },
      "🧶",
      () => {
        const g = new T.Group();
        const r = new T.Mesh(
          new T.CircleGeometry(1.5, 24),
          new T.MeshLambertMaterial({ color: 0xffa6c1 }),
        );
        r.rotation.x = -Math.PI / 2;
        r.position.y = 0.04;
        g.add(r);
        const r2 = new T.Mesh(
          new T.CircleGeometry(1.0, 24),
          new T.MeshLambertMaterial({ color: 0xffe4ec }),
        );
        r2.rotation.x = -Math.PI / 2;
        r2.position.y = 0.05;
        g.add(r2);
        return g;
      },
    ],
    Table: [
      { wood: 4 },
      "🪑",
      () => {
        const g = new T.Group();
        box(2.0, 0.18, 1.4, 0xc99364, 0, 0.95, 0, g);
        [-0.8, 0.8].forEach((x) =>
          [-0.5, 0.5].forEach((z) => box(0.16, 0.9, 0.16, 0x7c5032, x, 0.45, z, g)),
        );
        return g;
      },
    ],
    Chair: [
      { wood: 2 },
      "💺",
      () => {
        const g = new T.Group();
        box(0.85, 0.14, 0.85, 0xc99364, 0, 0.58, 0, g);
        box(0.85, 0.85, 0.14, 0xb57c50, 0, 1.0, -0.36, g);
        [-0.32, 0.32].forEach((x) =>
          [-0.32, 0.32].forEach((z) => box(0.12, 0.55, 0.12, 0x6e432e, x, 0.27, z, g)),
        );
        return g;
      },
    ],
    "Potted Plant": [
      { wood: 1, flower: 2 },
      "🪴",
      () => {
        const g = new T.Group();
        mesh(new T.CylinderGeometry(0.42, 0.32, 0.58, 8), 0xc9764f, 0, 0.29, 0, g);
        ball(0.48, 0x52b068, 0, 0.98, 0, g);
        ball(0.32, 0x6fd486, 0.28, 1.25, 0.12, g);
        ball(0.26, 0x459457, -0.25, 1.15, -0.15, g);
        return g;
      },
    ],
    "Floor Lamp": [
      { wood: 2, ore: 1 },
      "🪔",
      () => {
        const g = new T.Group();
        mesh(new T.CylinderGeometry(0.36, 0.4, 0.12, 10), 0x5e4942, 0, 0.06, 0, g);
        mesh(new T.CylinderGeometry(0.06, 0.06, 2.2, 6), 0x5e4942, 0, 1.15, 0, g);
        const shade = mesh(new T.CylinderGeometry(0.32, 0.52, 0.58, 10), 0xffe49e, 0, 2.25, 0, g);
        shade.material.emissive.set(0xd99b26);
        return g;
      },
    ],
    Bookshelf: [
      { wood: 5 },
      "📚",
      () => {
        const g = new T.Group();
        box(2.0, 2.6, 0.72, 0x8c5c3e, 0, 1.3, 0, g);
        [0.6, 1.3, 2.0].forEach((y, row) => {
          [-0.65, -0.35, -0.05, 0.25, 0.55].forEach((x, i) => {
            const cols = [0xff6f91, 0x4c9fc4, 0xffd23f, 0x6fae5a, 0x9b7ed8];
            box(0.22, 0.44, 0.48, cols[(i + row) % 5], x, y, 0.16, g);
          });
        });
        return g;
      },
    ],
    Fireplace: [
      { stone: 5, wood: 3 },
      "🔥",
      () => {
        const g = new T.Group();
        box(2.2, 2.0, 1.1, 0x9c96ab, 0, 1.0, 0, g);
        box(2.5, 0.25, 1.3, 0x7c5032, 0, 2.05, 0, g);
        box(1.15, 1.0, 0.5, 0x262030, 0, 0.58, 0.36, g);
        const f = cone(0.36, 0.78, 0xff922b, 0, 0.56, 0.4, g, 6);
        f.material.emissive.set(0xe8590c);
        return g;
      },
    ],
    Plushie: [
      { flower: 3 },
      "🧸",
      () => {
        const g = new T.Group();
        ball(0.45, 0xf2b5d4, 0, 0.46, 0, g);
        ball(0.36, 0xf7cadb, 0, 0.98, 0, g);
        [-0.24, 0.24].forEach((x) => ball(0.14, 0xf2b5d4, x, 1.28, 0, g));
        [-0.12, 0.12].forEach((x) => ball(0.05, 0x2a1620, x, 1.02, 0.32, g));
        return g;
      },
    ],
    "Tea Set": [
      { flower: 2, shell: 1 },
      "🍵",
      () => {
        const g = new T.Group();
        box(1.2, 0.08, 0.8, 0xd8a878, 0, 0.04, 0, g);
        ball(0.24, 0xfff5f7, -0.22, 0.26, 0, g);
        mesh(new T.CylinderGeometry(0.12, 0.1, 0.18, 8), 0x8ef0b5, 0.25, 0.16, 0.1, g);
        mesh(new T.CylinderGeometry(0.12, 0.1, 0.18, 8), 0xffd23f, 0.32, 0.16, -0.18, g);
        return g;
      },
    ],
    Cushion: [
      { flower: 2 },
      "🛋️",
      () => {
        const g = new T.Group();
        const c = ball(0.62, 0xb28dff, 0, 0.22, 0, g);
        c.scale.set(1.15, 0.48, 1.15);
        return g;
      },
    ],
    "Star Globe": [
      { crystal: 1, ore: 1 },
      "🔮",
      () => {
        const g = new T.Group();
        mesh(new T.CylinderGeometry(0.32, 0.4, 0.22, 8), 0x7c5032, 0, 0.11, 0, g);
        const orb = ball(0.45, 0x9cf7ff, 0, 0.62, 0, g);
        orb.material.emissive.set(0x3a7fe8);
        return g;
      },
    ],
    "Mini Aquarium": [
      { fish: 1, crystal: 1 },
      "🐠",
      () => {
        const g = new T.Group();
        box(1.6, 0.72, 0.8, 0x7c5032, 0, 0.36, 0, g);
        const tank = new T.Mesh(
          new T.BoxGeometry(1.45, 0.85, 0.68),
          new T.MeshLambertMaterial({ color: 0x4cc9f0, transparent: true, opacity: 0.75 }),
        );
        tank.position.set(0, 1.12, 0);
        g.add(tank);
        ball(0.12, 0xff922b, 0.25, 1.1, 0.1, g);
        return g;
      },
    ],
  };

  let decorObjs = [];
  let homeDecorating = null;
  let lastStepHome = 0;

  function rebuildDecor() {
    decorObjs.forEach((d) => hScene.remove(d.o));
    decorObjs = [];
    (S.homeDecor || []).forEach((item) => {
      const def = HOME_ITEMS[item.n];
      if (!def) return;
      const o = def[2]();
      o.position.set(item.x, 0, item.z);
      o.rotation.y = item.r || 0;
      hScene.add(o);
      decorObjs.push({ data: item, o });
    });
  }
  rebuildDecor();

  // Transition fade curtain (used for entering/exiting home & sleeping)
  const fade = document.createElement("div");
  fade.id = "fade";
  fade.innerHTML = '<div id="fade-txt"></div>';
  document.getElementById("w").append(fade);

  function withFade(text, ms, midFn) {
    fade.querySelector("#fade-txt").innerHTML = text;
    fade.classList.add("on");
    setTimeout(() => {
      if (midFn) midFn();
      setTimeout(() => fade.classList.remove("on"), ms);
    }, 360);
  }

  function enter() {
    if (window.inHome) return;
    window.PC_AUDIO?.sfx.door();
    rebuildDecor();
    withFade("🏠 Entering your cozy home...", 320, () => {
      inHome = true;
      window.inHome = true;
      homeMe.position.set(0, 0, 2.3);
      homeMe.rotation.y = Math.PI;
      fishing = 0;
      cancelDecor();
      const m = document.getElementById("menu");
      if (m) m.style.display = "none";
      hud();
      say("Welcome home! Walk to the Bed to sleep, Door to exit, or Build & bag to decorate.");
    });
  }

  function exit() {
    if (!window.inHome) return;
    window.PC_AUDIO?.sfx.door();
    cancelDecor();
    withFade("🌿 Stepping outside...", 320, () => {
      inHome = false;
      window.inHome = false;
      const m = document.getElementById("menu");
      if (m) m.style.display = "none";
      hud();
      say(`Back on ${PLANETS[S.planet][0]}.`);
    });
  }

  function sleep() {
    window.PC_AUDIO?.sfx.sleep();
    window.PC_AUDIO?.vibrate([25, 40, 25]);
    withFade(
      '<div class="zzz">🌙 Zzz...</div><div>Sweet dreams on ' +
        PLANETS[S.planet][0] +
        "</div>",
      1500,
      () => {
        S.day = (S.day || 1) + 1;
        S.t = 20;
        regrowAll();
        save();
        hud();
        say(`Good morning! Day ${S.day} begins. Everything outside has regrown!`);
        window.PC_AUDIO?.sfx.chime();
      },
    );
  }

  function startHomeDecor(name) {
    const def = HOME_ITEMS[name];
    if (!def) return;
    const cost = def[0];
    if (Object.entries(cost).some(([k, v]) => has(k) < v)) {
      window.PC_AUDIO?.sfx.error();
      return say(`Not enough materials for ${name}.`);
    }
    const ghost = def[2]();
    ghost.traverse((m) => {
      if (m.isMesh && m.material) {
        m.material = m.material.clone();
        m.material.transparent = true;
        m.material.opacity = 0.6;
        if (m.material.emissive) m.material.emissive.set(0x3b8f5a);
      }
    });
    hScene.add(ghost);
    homeDecorating = { mode: "home", name, cost, ghost, rot: 0, x: 0, z: 0 };
    window.setDecorating(homeDecorating);
    const m = document.getElementById("menu");
    if (m) m.style.display = "none";
    say(`Walk where you want ${name}, then press Place (Space). R to rotate.`);
    window.PC_AUDIO?.sfx.ui();
  }

  function confirmDecor() {
    if (!homeDecorating) return;
    const { name, cost, ghost, rot, x, z } = homeDecorating;
    if (Object.entries(cost).some(([k, v]) => has(k) < v)) {
      window.PC_AUDIO?.sfx.error();
      return cancelDecor();
    }
    for (const k in cost) S.bag[k] -= cost[k];
    hScene.remove(ghost);
    const item = { n: name, x: +x.toFixed(2), z: +z.toFixed(2), r: rot };
    S.homeDecor = S.homeDecor || [];
    S.homeDecor.push(item);
    save();
    rebuildDecor();
    homeDecorating = null;
    window.setDecorating(null);
    window.PC_AUDIO?.sfx.place();
    window.PC_AUDIO?.sfx.chime();
    say(`Placed ${name} in your home!`);
    done();
  }

  function cancelDecor() {
    if (!homeDecorating) return;
    if (homeDecorating.ghost) hScene.remove(homeDecorating.ghost);
    homeDecorating = null;
    if (window.decorating && window.decorating.mode === "home") {
      window.setDecorating(null);
    }
  }

  function removeNearby() {
    const near = decorObjs
      .filter(
        (d) =>
          Math.hypot(d.data.x - homeMe.position.x, d.data.z - homeMe.position.z) < 2.6,
      )
      .sort(
        (a, b) =>
          Math.hypot(a.data.x - homeMe.position.x, a.data.z - homeMe.position.z) -
          Math.hypot(b.data.x - homeMe.position.x, b.data.z - homeMe.position.z),
      )[0];
    if (!near) {
      window.PC_AUDIO?.sfx.error();
      return say("Walk closer to a piece of furniture to pick it up.");
    }
    const cost = HOME_ITEMS[near.data.n]?.[0] || {};
    for (const k in cost) give(k, cost[k]);
    S.homeDecor = S.homeDecor.filter((x) => x !== near.data);
    save();
    rebuildDecor();
    window.PC_AUDIO?.sfx.pluck();
    say(`Picked up ${near.data.n}. Materials returned!`);
    done();
  }

  function renderDecorMenu(m) {
    const body = document.createElement("div");
    body.className = "menu-body";
    const hdr = document.createElement("div");
    hdr.className = "menu-sec";
    hdr.textContent = "🛋️ Decorate Your Home (aim & place inside)";
    body.append(hdr);
    const grid = document.createElement("div");
    grid.className = "recipe-grid";
    for (const [n, [cost, icon]] of Object.entries(HOME_ITEMS)) {
      const ok = Object.entries(cost).every(([k, v]) => has(k) >= v);
      const b = document.createElement("button");
      b.className = "recipe-btn" + (ok ? " can-craft" : " no-craft");
      const pills = Object.entries(cost)
        .map(
          ([k, v]) =>
            `<span class="mat-pill ${has(k) >= v ? "ok" : "miss"}">${window.ITEM_ICON?.[k] || ""}${has(k)}/${v}</span>`,
        )
        .join("");
      b.innerHTML = `<span class="rec-name">${icon} ${n}</span><span class="rec-mats">${pills}</span>`;
      b.onclick = () => startHomeDecor(n);
      grid.append(b);
    }
    body.append(grid);
    const acts = document.createElement("div");
    acts.className = "menu-actions";
    const pk = document.createElement("button");
    pk.textContent = "🧺 Pick up nearby furniture";
    pk.onclick = () => {
      m.style.display = "none";
      removeNearby();
    };
    const ex = document.createElement("button");
    ex.textContent = "🚪 Exit home";
    ex.onclick = () => exit();
    acts.append(pk, ex);
    body.append(acts);
    m.append(body);
  }

  function homeUse() {
    if (homeDecorating) return confirmDecor();
    const px = homeMe.position.x,
      pz = homeMe.position.z;
    if (Math.hypot(px - BED_POS.x, pz - BED_POS.z) < 2.8) return sleep();
    if (Math.hypot(px - DOOR_POS.x, pz - DOOR_POS.z) < 2.4) return exit();
    say("Walk to the Bed to sleep, Door to exit, or Build & bag to decorate!");
  }

  function nearPrompt() {
    const px = homeMe.position.x,
      pz = homeMe.position.z;
    if (Math.hypot(px - BED_POS.x, pz - BED_POS.z) < 2.8) return "Sleep";
    if (Math.hypot(px - DOOR_POS.x, pz - DOOR_POS.z) < 2.4) return "Exit";
    return "Home";
  }

  function update(dt, x, z, now) {
    const l = Math.hypot(x, z);
    if (l > 0.15) {
      if (l > 1) {
        x /= l;
        z /= l;
      }
      homeMe.position.x = Math.max(-5.1, Math.min(5.1, homeMe.position.x + x * 6.5 * dt));
      homeMe.position.z = Math.max(-4.0, Math.min(4.1, homeMe.position.z + z * 6.5 * dt));
      homeMe.rotation.y = Math.atan2(x, z);
    }
    // Walk sprite animation matching player avatar
    const sp = homeMe.children[0];
    const moving = l > 0.15;
    homeMe.gait = moving ? (homeMe.gait || 0) + dt * 9 : 0;
    const step = moving ? 1 + ((homeMe.gait | 0) % 8) : 0;
    let view = "front",
      flip = false;
    if (moving) {
      if (Math.abs(x) > Math.abs(z) * 0.7) {
        view = "side";
        flip = x < 0;
      } else view = z < 0 ? "back" : "front";
    }
    sp.material.map =
      view === "side"
        ? paint(["you", "s", step, +flip, "", "0.0"].join(), side("you", step, flip, "", 0))
        : paint("you" + "" + false + step + (view === "back"), critter("you", "", false, step, view === "back"));
    sp.position.y = moving ? Math.abs(Math.sin((homeMe.gait * Math.PI) / 4)) * 0.12 : 0;
    if (step !== lastStepHome && (step === 1 || step === 5)) {
      window.PC_AUDIO?.sfx.step("wood");
    }
    lastStepHome = step;

    // Live home decor ghost follows slightly in front of player
    if (homeDecorating && homeDecorating.ghost) {
      const fx = Math.sin(homeMe.rotation.y) * 1.9;
      const fz = Math.cos(homeMe.rotation.y) * 1.9;
      homeDecorating.x = Math.max(-4.9, Math.min(4.9, homeMe.position.x + fx));
      homeDecorating.z = Math.max(-3.8, Math.min(3.6, homeMe.position.z + fz));
      homeDecorating.ghost.position.set(homeDecorating.x, 0, homeDecorating.z);
      homeDecorating.ghost.rotation.y = homeDecorating.rot;
    }

    // Show/hide Bed & Exit labels warmly based on proximity
    bedLbl.visible = Math.hypot(homeMe.position.x - BED_POS.x, homeMe.position.z - BED_POS.z) < 6.5;
    exitLbl.visible = Math.hypot(homeMe.position.x - DOOR_POS.x, homeMe.position.z - DOOR_POS.z) < 5.5;

    // Window mirrors live planet sky
    const night = Math.max(0, Math.sin((S.t / 180) * 6.283 - 3.5));
    winGlass.material.color.copy(
      new T.Color(0x9fd4ff).lerp(new T.Color(0x161238), night),
    );
    hLamp.intensity = 0.5 + night * 0.65;

    // Smooth camera follow
    hCam.position.x += (homeMe.position.x * 0.32 - hCam.position.x) * Math.min(1, dt * 5);
    hCam.position.z += (11.6 + homeMe.position.z * 0.16 - hCam.position.z) * Math.min(1, dt * 5);
    hCam.lookAt(homeMe.position.x * 0.25, 1.35, -0.3);
  }

  window.PC_HOME = {
    scene: hScene,
    cam: hCam,
    enter,
    exit,
    sleep,
    use: homeUse,
    update,
    nearPrompt,
    renderDecorMenu,
    cancelDecor,
    confirmDecor,
    removeNearby,
    HOME_ITEMS,
  };
})();
