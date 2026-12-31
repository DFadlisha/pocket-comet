(() => {
  if (!window.THREE) return;
  const d = document.createElement("div");
  d.id = "av";
  document.getElementById("w").append(d);
  const DEF = {
    name: "",
    eyes: "Round",
    eyeColor: "#2a1620",
    mouth: "Smile",
    gender: "Girl",
    outfit: "Tee",
    skin: "#f6cfae",
    hair: "#6b3f30",
    style: "Long",
    shirt: "#e8637a",
    pants: "#3a4a6b",
  };
  const OPT = {
    skin: ["Skin", ["#f9dcc4", "#f6cfae", "#d9a077", "#a86f4c", "#73482f"]],
    gender: ["Gender", ["Girl", "Boy"]],
    eyes: ["Eyes", ["Round", "Oval", "Lashes", "Sleepy", "Sparkle"]],
    eyeColor: [
      "Eye color",
      [
        "#2a1620",
        "#5c3a21",
        "#9c6b30",
        "#3b8c52",
        "#3ea3b5",
        "#3d6fe0",
        "#7d5ce6",
        "#e0679a",
        "#c9384e",
        "#d9a520",
        "#7f8fa6",
        "#1f2937",
      ],
    ],
    mouth: ["Mouth", ["Smile", "Grin", "Cat", "Pout", "Open"]],
    style: ["Hairstyle", []],
    outfit: ["Outfit", []],
    hair: [
      "Hair color",
      ["#2a2024", "#6b3f30", "#d8a657", "#c9472f", "#e77fb3", "#5a7fd6"],
    ],
    shirt: [
      "Color",
      ["#e8637a", "#4c9fc4", "#6fae5a", "#f2a541", "#9b7ed8", "#fdfaf5"],
    ],
    pants: ["Trousers", ["#3a4a6b", "#2d2933", "#8a5a44", "#4f8f5b"]],
  };
  let look;
  const STYLES = {
    Girl: ["Long", "Curly", "Bob", "Ponytail", "Twin tails", "Braids", "Buns"],
    Boy: ["Short", "Spiky", "Curly", "Buzz", "Side part", "Man bun"],
  };
  const FITS = {
    Girl: ["Tee", "Dress", "Hoodie", "Overalls", "Stripes", "Jacket"],
    Boy: ["Tee", "Suit", "Hoodie", "Overalls", "Stripes", "Jacket"],
  };
  function fix() {
    if (!STYLES[look.gender].includes(look.style))
      look.style = STYLES[look.gender][0];
    if (!FITS[look.gender].includes(look.outfit)) look.outfit = "Tee";
    OPT.style[1] = STYLES[look.gender];
    OPT.outfit[1] = FITS[look.gender];
  }
  function apply() {
    Object.assign(AV, {
      hair: look.hair,
      pants: look.pants,
      style: look.style,
      outfit: look.outfit,
      eyes: look.eyes,
      eyeColor: look.eyeColor || "#2a1620",
      mouth: look.mouth,
    });
    LOOK.you = [look.skin, look.shirt];
    for (const k in texCache)
      if (k.startsWith("you")) {
        texCache[k].dispose();
        delete texCache[k];
      }
  }
  function show() {
    fix();
    d.innerHTML =
      '<h2>Create your character</h2><img alt="Your character"><br><input maxlength="14" placeholder="Your name" aria-label="Your name">';
    const img = d.querySelector("img"),
      inp = d.querySelector("input"),
      preview = () => {
        apply();
        img.src = paint(
          "youpreview",
          critter("you", "", false),
        ).image.toDataURL();
      };
    inp.value = look.name;
    inp.oninput = () => (look.name = inp.value);
    inp.onkeydown = inp.onkeyup = (e) => e.stopPropagation();
    for (const [key, [title, list]] of Object.entries(OPT)) {
      const row = document.createElement("div");
      row.innerHTML = `<p style="margin:6px 0 0">${title}</p>`;
      list.forEach((v, i) => {
        const b = document.createElement("button");
        if (v[0] === "#") {
          b.className = "sw";
          b.style.background = v;
          b.setAttribute("aria-label", `${title} ${i + 1}`);
        } else b.textContent = v;
        b.setAttribute("aria-pressed", look[key] === v);
        b.onclick = () => {
          look[key] = v;
          if (key === "gender") {
            show();
            return;
          }
          row
            .querySelectorAll("button")
            .forEach((o) => o.setAttribute("aria-pressed", o === b));
          preview();
        };
        row.append(b);
      });
      d.append(row);
    }
    const ok = document.createElement("button");
    ok.textContent = "Start my life here";
    ok.style.cssText =
      "font-size:20px;margin:14px;background:#ffd23f;color:#3a2450";
    ok.onclick = () => {
      S.avatar = { ...look };
      save();
      apply();
      d.style.display = "none";
    };
    d.append(ok);
    d.style.display = "block";
    preview();
  }
  look = { ...DEF, ...S.avatar };
  fix();
  apply();
  const oldMenu = menu;
  menu = function () {
    oldMenu();
    const b = document.createElement("button");
    b.textContent = "Change my look";
    b.onclick = () => {
      document.getElementById("menu").style.display = "none";
      look = { ...DEF, ...S.avatar };
      show();
    };
    document.getElementById("menu").append(b);
  };
  setInterval(() => {
    if (
      !S.avatar &&
      d.style.display !== "block" &&
      !document.getElementById("title")
    ) {
      look = { ...DEF };
      show();
    }
  }, 200);
  addEventListener(
    "keydown",
    (e) => {
      if (
        d.style.display === "block" &&
        e.target.tagName !== "INPUT" &&
        e.code === "Space"
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );
})();
