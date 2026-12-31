(() => {
  if (!window.THREE) return;
  const mk = (t, id) => {
      const e = document.createElement(t);
      e.id = id;
      (
        id === "qb"
          ? document.getElementById("control-dock") ||
            document.getElementById("w")
          : document.getElementById("w")
      ).append(e);
      return e;
    },
    btn = mk("button", "qb"),
    q = mk("div", "q");
  btn.textContent = "Tasks";
  q.className = "p";
  const NAMES = {
    wood: "Gather wood",
    fruit: "Pick fruit",
    stone: "Mine stone",
    ore: "Mine ore",
    crystal: "Mine crystals",
    flower: "Pick flowers",
    shell: "Collect shells",
    fish: "Catch fish",
    moth: "Catch insects",
    dish: "Cook dishes",
    gift: "Help neighbors",
    build: "Build things",
  };
  const DAILY = {
    wood: 12,
    fruit: 8,
    stone: 4,
    ore: 2,
    flower: 4,
    shell: 3,
    fish: 3,
    moth: 3,
    dish: 2,
    gift: 2,
  };
  const XP = [
    "Newcomer",
    "Forager",
    "Good Neighbor",
    "Island Builder",
    "Star Keeper",
    "Comet Legend",
  ];
  let prev = null;
  function init() {
    S.total = S.total || {};
    S.tier = S.tier || {};
    S.xp = S.xp || 0;
    S.hearts = S.hearts || {};
  }
  const count = () => {
    const o = {};
    for (const k in S.bag)
      o[DISHES[k] ? "dish" : k] =
        (o[DISHES[k] ? "dish" : k] || 0) + S.bag[k];
    o.gift = Object.values(S.friend).reduce((a, b) => a + b, 0);
    o.build = S.built.length + (S.rocket ? 1 : 0);
    return o;
  };
  function daily() {
    if (S.dailyDay === S.day && S.daily) return;
    const keys = Object.keys(DAILY)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3),
      lvl = 1 + Math.min(3, (S.day / 5) | 0);
    S.daily = keys.map((k) => ({
      k,
      need: DAILY[k] * lvl,
      have: 0,
      done: false,
    }));
    S.dailyDay = S.day;
    save();
  }
  const rank = () => Math.min(XP.length - 1, Math.floor(Math.sqrt(S.xp / 60)));
  function reward(coins, text) {
    S.coins += coins;
    const before = rank();
    S.xp += coins / 4;
    say(
      `${text} +${coins} coins.${rank() > before ? ` New rank: ${XP[rank()]}!` : ""}`,
    );
  }
  const goal = (k) =>
    [10, 30, 75, 150, 300, 600, 1000][S.tier[k] || 0] ??
    1000 + ((S.tier[k] || 0) - 6) * 500;
  function tick() {
    init();
    daily();
    const now = count();
    if (prev && prev.s === S) {
      for (const k in now) {
        const d = now[k] - (prev.c[k] || 0);
        if (d > 0) {
          S.total[k] = (S.total[k] || 0) + d;
          S.daily.forEach((t) => {
            if (t.k === k) t.have += d;
          });
        }
      }
    }
    prev = { s: S, c: now };
    S.daily.forEach((t) => {
      if (!t.done && t.have >= t.need) {
        t.done = true;
        reward(30 + t.need * 3, `Daily task done: ${NAMES[t.k]}!`);
        if (S.daily.every((x) => x.done)) reward(100, "All daily tasks done!");
        save();
      }
    });
    for (const k in NAMES)
      if ((S.total[k] || 0) >= goal(k)) {
        reward(40 * ((S.tier[k] || 0) + 1), `Milestone: ${NAMES[k]} ${goal(k)}!`);
        S.tier[k] = (S.tier[k] || 0) + 1;
        save();
      }
    for (const n in S.friend) {
      const h = Math.floor(S.friend[n] / 3);
      if (h > (S.hearts[n] || 0)) {
        S.hearts[n] = h;
        reward(60 * h, `${n} likes you more (${h} hearts)!`);
        save();
      }
    }
  }
  const row = (label, have, need, done) =>
    `<p style="margin:6px 0">${done ? "✅" : "⬜"} ${label}: ${Math.min(have, need)} of ${need}<progress max="${need}" value="${Math.min(have, need)}"></progress></p>`;
  function draw() {
    const r = rank();
    const sc = window.PC_STORY_CURRENT ? window.PC_STORY_CURRENT() : null;
    const storyBox = sc
      ? `<div class="q-story"><b>★ Story Chapter ${(S.chapter || 0) + 1}: ${sc[0]}</b><br>${sc[3]} Talk to <b>${sc[1]}</b> (look for the golden ★!).</div>`
      : `<div class="q-story"><b>★ Story Complete!</b><br>The sky is whole again. Keep decorating and exploring!</div>`;
    q.innerHTML = `${storyBox}<b>Rank: ${XP[r]}</b>${r < XP.length - 1 ? ` (${Math.ceil(60 * (r + 1) ** 2 - S.xp)} XP to next)` : ""}<h3>Today's Task List (Day ${S.day})</h3>${S.daily.map((t) => row(NAMES[t.k], t.have, t.need, t.done)).join("")}<h3>Milestones</h3>${Object.keys(NAMES).map((k) => row(`${NAMES[k]} (level ${(S.tier[k] || 0) + 1})`, S.total[k] || 0, goal(k))).join("")}<h3>Friendship</h3><p>${folk.map((f) => `${f.n} ${"❤️".repeat(Math.min(5, S.hearts[f.n] || 0)) || "🤍"}`).join("<br>")}</p><p>Give a neighbor 3 gifts for each new heart.</p>`;
  }

  // Collapsible on-screen Task List HUD widget
  const hudList = document.createElement("div");
  hudList.id = "taskhud";
  hudList.className = "p";
  let collapsed = false;
  let lastHudKey = "";
  document.getElementById("w").append(hudList);

  function updateTaskHud() {
    if (!S.daily) return;
    const sc = window.PC_STORY_CURRENT ? window.PC_STORY_CURRENT() : null;
    const key = [
      collapsed ? 1 : 0,
      S.chapter || 0,
      S.day,
      S.goal || 0,
      ...S.daily.map((t) => `${t.k}:${Math.min(t.have, t.need)}/${t.need}:${t.done ? 1 : 0}`),
    ].join("|");
    if (key === lastHudKey) return;
    lastHudKey = key;
    const doneCnt = S.daily.filter((t) => t.done).length;
    const items = collapsed
      ? ""
      : `<div class="th-items">
          ${sc ? `<div class="th-item th-story">★ <b>${sc[1]}</b>: ${sc[0]}</div>` : ""}
          ${S.daily
            .map(
              (t) =>
                `<div class="th-item ${t.done ? "done" : ""}">${t.done ? "✅" : "⬜"} ${NAMES[t.k]} <span>${Math.min(t.have, t.need)}/${t.need}</span></div>`,
            )
            .join("")}
          <button class="th-all">View full list</button>
        </div>`;
    hudList.innerHTML = `<button class="th-head" aria-expanded="${!collapsed}">📋 Task List (${doneCnt}/3) <span>${collapsed ? "▸" : "▾"}</span></button>${items}`;
    hudList.querySelector(".th-head").onclick = () => {
      collapsed = !collapsed;
      lastHudKey = "";
      window.PC_AUDIO?.sfx.ui();
      updateTaskHud();
    };
    const allBtn = hudList.querySelector(".th-all");
    if (allBtn) {
      allBtn.onclick = () => {
        tick();
        draw();
        q.style.display = "block";
        window.PC_AUDIO?.sfx.ui();
      };
    }
  }

  btn.onclick = () => {
    btn.blur();
    if (q.style.display === "block") q.style.display = "none";
    else {
      tick();
      draw();
      q.style.display = "block";
    }
  };
  setInterval(() => {
    tick();
    updateTaskHud();
  }, 450);
})();
