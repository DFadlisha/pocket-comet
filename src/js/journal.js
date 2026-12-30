(() => {
  if (!window.THREE) return;
  const b = document.createElement("button"),
    j = document.createElement("div");
  b.id = "jb";
  b.textContent = "Journal";
  j.id = "j";
  j.className = "p";
  (document.getElementById("control-dock") || $("#w")).append(b);
  $("#w").append(j);
  const TASKS = [
    ["Gather 6 wood", "Face a tree and press Chop."],
    [
      "Help a neighbor",
      "Talk to one, find what they ask for, then talk again.",
    ],
    ["Craft a lamp", "3 wood and 1 ore, under Build and bag."],
    ["Build a house", "20 wood and 10 stone."],
    ["Craft the rocket", "15 wood, 5 ore, 3 crystals."],
    ["Fly to a new planet", "Press Launch at the grey round launch pad."],
  ];
  function show(tab) {
    j.innerHTML = "";
    ["Tasks", "Rocket", "Collection", "Memo", "Close"].forEach((n) => {
      const t = document.createElement("button");
      t.textContent = n;
      t.onclick = () => (n === "Close" ? (j.style.display = "none") : show(n));
      j.append(t);
    });
    const d = document.createElement("div");
    j.append(d);
    if (tab === "Tasks")
      d.innerHTML =
        "<ul>" +
        TASKS.map(
          ([n, h], i) =>
            `<li>${i < (S.goal || 0) ? "✅" : "⬜"} <b>${n}</b><br>${h}</li>`,
        ).join("") +
        "</ul>";
    if (tab === "Rocket")
      d.innerHTML = `<p><b>Materials</b></p><ul>${Object.entries(
        RECIPES.Rocket[0],
      )
        .map(([k, v]) => `<li>${k}: ${Math.min(has(k), v)} of ${v}</li>`)
        .join(
          "",
        )}</ul><ol><li>Wood: chop trees.</li><li>Ore: mine grey rocks with gold spots.</li><li>Crystals: mine the tall blue shards in the white snow region, on the far underside of the planet. Keep walking one way to get there.</li><li>Open Build and bag, then tap Rocket.</li><li>Walk to the launch pad and press Launch.</li></ol><p>${S.rocket ? "Your rocket is built." : "Not built yet."}</p>`;
    if (tab === "Collection") {
      const all = [
        ["Trees", SPECIES.tree.map((x) => x[0])],
        ["Flowers", SPECIES.flower.map((x) => x[0])],
        ["Insects", SPECIES.moth.map((x) => x[0])],
        ["Fish", FISH],
      ];
      d.innerHTML = all
        .map(
          ([h, l]) =>
            `<p><b>${h}</b><br>${l.map((n) => (S.found && S.found[n] ? `${n} ×${S.found[n]}` : "???")).join(", ")}</p>`,
        )
        .join("");
    }
    if (tab === "Memo") {
      const t = document.createElement("textarea");
      t.placeholder = "Write your own notes here";
      t.value = S.memo || "";
      t.oninput = () => {
        S.memo = t.value;
        save();
      };
      t.onkeydown = t.onkeyup = (e) => e.stopPropagation();
      d.append(t);
    }
    j.style.display = "block";
  }
  b.onclick = () => {
    b.blur();
    j.style.display === "block" ? (j.style.display = "none") : show("Tasks");
  };
})();
