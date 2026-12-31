(() => {
  if (!window.THREE) return;
  const mk = (t, id) => {
    const e = document.createElement(t);
    e.id = id;
    (
      id === "mb"
        ? document.getElementById("control-dock") ||
          document.getElementById("w")
        : document.getElementById("w")
    ).append(e);
    return e;
  };
  const btn = mk("button", "mb"),
    map = mk("div", "map"),
    way = mk("div", "way");
  btn.innerHTML = '<canvas width="240" height="240"></canvas>';
  btn.setAttribute("aria-label", "Open map");
  const mini = btn.firstChild.getContext("2d");
  map.className = way.className = "p";
  way.innerHTML = "<span>⬆</span><b></b>";
  map.innerHTML =
    '<canvas width="340" height="340" aria-label="Planet map"></canvas><div></div><p>You are in the middle. The rim is the far side of the planet. Pick a place to get a guide arrow.</p>';
  const c = map.querySelector("canvas").getContext("2d"),
    list = map.querySelector("div");
  const PLACES = {
    Home: ["house", "🏠"],
    Shop: ["shop", "🏪"],
    "Craft table": ["table", "🛠️"],
    "Cooking pot": ["stove", "🍲"],
    "Launch pad": ["pad", "🚀"],
    Pond: ["pond", "💧"],
    Ore: ["ore", "🟡"],
    Crystals: ["crystal", "💎"],
  };
  let goal = null;
  const spot = (name) => {
    if (name === "Home") {
      const s = local();
      return (window.builtObjs || [])
        .filter((b) => b.n === "House")
        .sort((a, b) => s.angleTo(a.dir) - s.angleTo(b.dir))[0];
    }
    if (PLACES[name]) {
      const s = local();
      return things
        .filter((t) => t.kind === PLACES[name][0] && t.off <= 0)
        .sort((a, b) => s.angleTo(a.dir) - s.angleTo(b.dir))[0];
    }
    return folk.find((f) => f.n === name);
  };
  const view = (d) => d.clone().applyQuaternion(world.quaternion);
  function project(d) {
    const p = view(d),
      a = Math.acos(Math.max(-1, Math.min(1, p.y))),
      h = Math.atan2(p.z, p.x),
      r = (a / Math.PI) * 160;
    return [170 + Math.cos(h) * r, 170 + Math.sin(h) * r];
  }
  function draw() {
    const inv = world.quaternion.clone().invert(),
      p = PLANETS[S.planet],
      hex = (n) => "#" + n.toString(16).padStart(6, "0");
    const zones = [
      [V(1, 0.2, 0).normalize(), p[2], 0.62],
      [V(-1, 0, 0.3).normalize(), p[3], 0.62],
      [V(0, -1, 0), p[4], 0.62],
    ];
    c.clearRect(0, 0, 340, 340);
    for (let x = 10; x < 330; x += 5)
      for (let y = 10; y < 330; y += 5) {
        const dx = x - 168,
          dy = y - 168,
          r = Math.hypot(dx, dy);
        if (r > 160) continue;
        const a = (r / 160) * Math.PI,
          h = Math.atan2(dy, dx),
          d = V(
            Math.sin(a) * Math.cos(h),
            Math.cos(a),
            Math.sin(a) * Math.sin(h),
          ).applyQuaternion(inv);
        let col = p[1];
        zones.forEach(([z, k, m]) => {
          if (d.dot(z) > m) col = k;
        });
        c.fillStyle = hex(col);
        c.fillRect(x, y, 5, 5);
      }
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "18px serif";
    const mark = (d, t) => {
      const [x, y] = project(d);
      c.fillStyle = "#fff";
      c.fillText(t, x, y);
    };
    Object.keys(PLACES).forEach((n) => {
      const k = PLACES[n][0];
      if (k === "house") {
        (window.builtObjs || [])
          .filter((b) => b.n === "House")
          .forEach((b) => mark(b.dir, PLACES[n][1]));
        return;
      }
      things
        .filter((t) => t.kind === k && t.off <= 0)
        .forEach((t) => mark(t.dir, PLACES[n][1]));
    });
    const storyNpc = window.PC_STORY_NPC ? window.PC_STORY_NPC() : null;
    folk.forEach((f) => {
      const [x, y] = project(f.dir);
      const isStory = f.n === storyNpc;
      if (isStory) {
        c.fillStyle = "#ffd23f";
        c.beginPath();
        c.arc(x, y, 13, 0, 7);
        c.fill();
      }
      c.fillStyle = isStory ? "#603808" : "#fff";
      c.beginPath();
      c.arc(x, y, 8, 0, 7);
      c.fill();
      c.fillStyle = isStory ? "#ffe58f" : "#2c2555";
      c.font = "700 11px sans-serif";
      c.fillText(isStory ? "★" : f.n[0], x, y);
      c.font = "18px serif";
    });
    c.fillStyle = "#e8325a";
    c.beginPath();
    c.arc(170, 170, 7, 0, 7);
    c.fill();
  }
  function open() {
    list.innerHTML = "";
    [
      ...Object.keys(PLACES),
      ...folk.map((f) => f.n),
      "Stop guide",
      "Close",
    ].forEach((n) => {
      const b = document.createElement("button");
      b.textContent = n;
      b.onclick = () => {
        if (n !== "Close") goal = n === "Stop guide" ? null : n;
        map.style.display = "none";
      };
      list.append(b);
    });
    map.style.display = "block";
    draw();
  }
  btn.onclick = () => {
    btn.blur();
    map.style.display === "block" ? (map.style.display = "none") : open();
  };
  addEventListener("keydown", (e) => {
    if (e.code === "KeyM" && e.target.tagName !== "TEXTAREA") btn.onclick();
  });
  setInterval(() => {
    draw();
    const t = goal && spot(goal);
    mini.clearRect(0, 0, 240, 240);
    mini.drawImage(c.canvas, 90, 90, 160, 160, 0, 0, 240, 240);
    mini.fillStyle = "#fff";
    mini.font = "700 24px sans-serif";
    mini.textAlign = "center";
    mini.fillText("▲", 120, 24);
    if (t) {
      const q = view(t.dir),
        a = Math.atan2(q.z, q.x),
        r = Math.min(
          100,
          (Math.acos(Math.max(-1, Math.min(1, q.y))) / Math.PI) * 240,
        ),
        x = 120 + Math.cos(a) * r,
        y = 120 + Math.sin(a) * r;
      mini.strokeStyle = "#ffd23f";
      mini.lineWidth = 6;
      mini.setLineDash([10, 8]);
      mini.beginPath();
      mini.moveTo(120, 120);
      mini.lineTo(x, y);
      mini.stroke();
      mini.setLineDash([]);
      mini.beginPath();
      mini.arc(x, y, 17, 0, 7);
      mini.stroke();
    }
    way.style.display = goal ? "block" : "none";
    if (!goal) return;
    if (!t) {
      way.querySelector("b").textContent = `${goal}: none available right now`;
      return;
    }
    const p = view(t.dir),
      steps = Math.round(dist(t.dir));
    way.querySelector("span").style.transform =
      `rotate(${Math.atan2(p.x, -p.z)}rad)`;
    way.querySelector("b").textContent =
      steps < 4 ? `You reached: ${goal}` : `${goal}, ${steps} steps`;
  }, 150);
})();
