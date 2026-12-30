const $ = (s) => document.querySelector(s),
  T = THREE,
  R = 34,
  V = (x, y, z) => new T.Vector3(x, y, z),
  UP = V(0, 1, 0);
const fresh = () => ({
  coins: 20,
  planet: 0,
  day: 1,
  t: 20,
  bag: {},
  built: [],
  friend: {},
  rocket: false,
});
let S = fresh();
try {
  S = { ...S, ...JSON.parse(localStorage.getItem("comet3d")) };
} catch (e) {}
const save = () => {
  try {
    localStorage.setItem("comet3d", JSON.stringify(S));
  } catch (e) {}
};
const PLANETS = [
  ["Clover", 0x78cc7c, 0x2f9a68, 0xf3dc9c, 0xf4f8ff],
  ["Candy", 0xffb6cf, 0xd86fb0, 0xfff0b8, 0xc9f0ff],
  ["Ember", 0xd99a62, 0xa84d4d, 0xf0c27a, 0x8d86c9],
];
const value = {
  wood: 3,
  fruit: 6,
  stone: 4,
  ore: 15,
  flower: 5,
  shell: 8,
  crystal: 25,
  fish: 18,
  moth: 14,
};
const ren = new T.WebGLRenderer({ antialias: true });
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
$("#w").prepend(ren.domElement);
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(50, 1, 0.1, 600),
  world = new T.Group(),
  sun = new T.DirectionalLight(0xfff2d8, 0.7),
  amb = new T.HemisphereLight(0xdfe8ff, 0x6a5a80, 0.7);
sun.position.set(20, 60, 30);
ren.shadowMap.enabled = true;
ren.shadowMap.type = T.PCFSoftShadowMap;
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -25,
  right: 25,
  top: 40,
  bottom: -25,
  near: 1,
  far: 120,
});
sun.shadow.bias = -0.001;
scene.add(world, sun, amb);
cam.position.set(0, R + 10, 14);
cam.lookAt(0, R + 1, -2);
const size = () => {
  const w = $("#w").clientWidth,
    h = $("#w").clientHeight;
  ren.setSize(w, h);
  cam.aspect = w / h;
  cam.fov = w < h ? 65 : 50;
  cam.updateProjectionMatrix();
};
addEventListener("resize", size);
size();
const mat = (c) => new T.MeshLambertMaterial({ color: c, flatShading: true });
const mesh = (g, c, x = 0, y = 0, z = 0, p) => {
  const m = new T.Mesh(g, mat(c));
  m.position.set(x, y, z);
  p && p.add(m);
  return m;
};
const ball = (r, c, x, y, z, p) =>
    mesh(new T.IcosahedronGeometry(r, 1), c, x, y, z, p),
  box = (a, b, d, c, x, y, z, p) =>
    mesh(new T.BoxGeometry(a, b, d), c, x, y, z, p),
  cone = (r, h, c, x, y, z, p, n = 7) =>
    mesh(new T.ConeGeometry(r, h, n), c, x, y, z, p);
const TAU = Math.PI * 2,
  texCache = {};
function paint(key, draw) {
  if (!texCache[key]) {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    draw(c.getContext("2d"));
    texCache[key] = new T.CanvasTexture(c);
  }
  return texCache[key];
}
function sprite(key, draw, w, h = w) {
  const m = new T.Sprite(
    new T.SpriteMaterial({ map: paint(key, draw), alphaTest: 0.35 }),
  );
  m.center.set(0.5, 0.04);
  m.scale.set(w, h, 1);
  return m;
}
function blob(x, cx, cy, rx, ry, col, fur = 1) {
  const g = x.createRadialGradient(
    cx - rx * 0.35,
    cy - ry * 0.45,
    2,
    cx,
    cy,
    Math.max(rx, ry) * 1.15,
  );
  g.addColorStop(0, "#fff8");
  g.addColorStop(0.35, "#fff0");
  g.addColorStop(1, "#3a1c2e55");
  const shape = () => {
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
  };
  shape();
  x.fillStyle = col;
  x.fill();
  x.fillStyle = g;
  x.fill();
  if (fur) {
    x.lineCap = "round";
    x.lineWidth = 2;
    for (let i = 0; i < (rx * ry) / 14; i++) {
      const a = i * 2.39996,
        r = Math.sqrt((i * 0.618) % 1),
        px = cx + Math.cos(a) * r * rx,
        py = cy + Math.sin(a) * r * ry,
        e = r > 0.85 ? 9 : 5;
      x.strokeStyle = i % 2 ? "#ffffff40" : "#5a30202e";
      x.beginPath();
      x.moveTo(px, py);
      x.lineTo(px + Math.cos(a) * e, py + Math.sin(a) * e + 3);
      x.stroke();
    }
  }
}
const LOOK = {
  you: ["#f6cfae", "#e8637a"],
  Bibi: ["#8ccf5f", "#f4b942"],
  Oto: ["#9a6844", "#4c9fc4"],
  Mimo: ["#f7ead9", "#9b7ed8"],
  Pip: ["#e8853a", "#4f8f5b"],
  Nori: ["#9aa0b5", "#d9546e"],
  Yuki: ["#fbf7f4", "#7fc6d9"],
  Bao: ["#fdfaf5", "#6fae5a"],
  Waddle: ["#3d4a6b", "#f2a541"],
  Koko: ["#a9adb8", "#c97b63"],
  Hazel: ["#c58a57", "#e9b7c8"],
};
function extra(x, n, cx, cy, side) {
  if (n === "Bao") {
    [-56, 56].forEach((d) => blob(x, cx + d, cy - 55, 21, 21, "#2d2933"));
    (side ? [34] : [-31, 31]).forEach((d) =>
      blob(x, cx + d, cy, 23, 27, "#2d2933"),
    );
  }
  if (n === "Koko")
    [-72, 72].forEach((d) => {
      blob(x, cx + d, cy - 30, 31, 31, "#a9adb8");
      blob(x, cx + d, cy - 30, 16, 16, "#f3e3ea", 0);
    });
  if (n === "Waddle")
    blob(x, cx + (side ? 24 : 0), cy + 12, side ? 38 : 54, 44, "#ffffff", 0);
  if (n === "Hazel") {
    x.strokeStyle = "#7a5236";
    x.lineWidth = 9;
    x.lineCap = "round";
    [-1, 1].forEach((d) => {
      x.beginPath();
      x.moveTo(cx + d * 28, cy - 55);
      x.lineTo(cx + d * 46, cy - 100);
      x.moveTo(cx + d * 38, cy - 80);
      x.lineTo(cx + d * 64, cy - 88);
      x.stroke();
    });
  }
}
var AV = {
  hair: "#6b3f30",
  pants: "#3a4a6b",
  style: "Short",
  outfit: "Tee",
  eyes: "Round",
  mouth: "Smile",
};
function lock(x, path, flow) {
  x.save();
  x.beginPath();
  path();
  x.closePath();
  const g = x.createLinearGradient(0, 20, 0, 230);
  g.addColorStop(0, AV.hair);
  g.addColorStop(1, AV.hair);
  x.fillStyle = g;
  x.fill();
  x.clip();
  const sh = x.createLinearGradient(0, 30, 0, 220);
  sh.addColorStop(0, "#ffffff30");
  sh.addColorStop(0.5, "#0000");
  sh.addColorStop(1, "#00000066");
  x.fillStyle = sh;
  x.fillRect(-40, -60, 340, 340);
  x.lineCap = "round";
  x.restore();
}
function outfit(x, cx, cy, rx, ry, c, back) {
  const o = AV.outfit,
    line = (a, b, d, e, w, col) => {
      x.strokeStyle = col;
      x.lineWidth = w;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(d, e);
      x.stroke();
    },
    shape = (col, pts) => {
      x.fillStyle = col;
      x.beginPath();
      pts.forEach(([a, b]) => x.lineTo(cx + a, cy + b));
      x.fill();
    };
  x.save();
  if (o === "Dress") {
    shape(c, [
      [-rx * 0.7, -ry * 0.3],
      [rx * 0.7, -ry * 0.3],
      [rx * 1.35, ry + 8],
      [-rx * 1.35, ry + 8],
    ]);
    line(cx - rx * 0.8, cy, cx + rx * 0.8, cy, 6, "#fff");
    [-24, 0, 24].forEach((d) => blob(x, cx + d, cy + ry - 6, 5, 5, "#fff", 0));
  }
  if (o === "Stripes") {
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    x.clip();
    for (let y = -24; y < ry; y += 16)
      line(cx - rx, cy + y, cx + rx, cy + y, 7, "#ffffffdd");
  }
  if (o === "Hoodie") {
    line(
      cx - rx * 0.55,
      cy - ry + 8,
      cx,
      cy - ry + (back ? 34 : 18),
      11,
      "#00000035",
    );
    line(
      cx + rx * 0.55,
      cy - ry + 8,
      cx,
      cy - ry + (back ? 34 : 18),
      11,
      "#00000035",
    );
    if (!back) {
      shape("#00000028", [
        [-22, 6],
        [22, 6],
        [28, 26],
        [-28, 26],
      ]);
      [-8, 8].forEach((d) =>
        line(cx + d, cy - ry + 18, cx + d, cy - 2, 3, "#fff"),
      );
    }
  }
  if (o === "Overalls") {
    shape(AV.pants, [
      [-rx * 0.72, 0],
      [rx * 0.72, 0],
      [rx * 0.82, ry],
      [-rx * 0.82, ry],
    ]);
    [-1, 1].forEach((d) => {
      line(cx + d * rx * 0.55, cy - ry + 5, cx + d * rx * 0.5, cy, 9, AV.pants);
      if (!back) blob(x, cx + d * rx * 0.5, cy + 2, 5, 5, "#ffd23f", 0);
    });
  }
  if ((o === "Jacket" || o === "Suit") && !back) {
    shape("#fdfaf5", [
      [-16, -ry + 3],
      [16, -ry + 3],
      [0, ry * 0.5],
    ]);
    line(cx - 17, cy - ry + 4, cx, cy + ry * 0.5, 6, "#00000050");
    line(cx + 17, cy - ry + 4, cx, cy + ry * 0.5, 6, "#00000050");
    if (o === "Suit")
      shape("#c92f45", [
        [-5, -ry + 8],
        [5, -ry + 8],
        [7, 8],
        [0, 18],
        [-7, 8],
      ]);
    else [14, 26].forEach((y) => blob(x, cx, cy + y, 4, 4, "#ffd23f", 0));
  }
  x.restore();
}
function eye(x, a, y) {
  const t = AV.eyes,
    ink = "#2a1620",
    w = t === "Oval" ? 10 : 14,
    h = t === "Oval" ? 20 : t === "Sleepy" ? 10 : 18;
  blob(x, a, y, w, h, ink, 0);
  blob(x, a - 4, y - h * 0.4, 5, t === "Sleepy" ? 3 : 6, "#fff", 0);
  if (t === "Sparkle") {
    blob(x, a + 5, y + 6, 5, 5, "#fff", 0);
    blob(x, a - 6, y + 8, 2, 2, "#fff", 0);
  }
  x.strokeStyle = ink;
  x.lineWidth = 4;
  x.lineCap = "round";
  if (t === "Lashes") {
    const d = a < 128 ? -1 : 1;
    [
      [12, -10, 23, -18],
      [14, -2, 27, -5],
      [6, -16, 12, -27],
    ].forEach(([b, c, e, f]) => {
      x.beginPath();
      x.moveTo(a + d * b, y + c);
      x.lineTo(a + d * e, y + f);
      x.stroke();
    });
  }
  if (t === "Sleepy") {
    x.lineWidth = 5;
    x.beginPath();
    x.moveTo(a - 17, y - 8);
    x.lineTo(a + 17, y - 8);
    x.stroke();
  }
}
function mouth(x, a, y) {
  const t = AV.mouth;
  x.strokeStyle = "#4a2630";
  x.lineWidth = 4;
  x.lineCap = "round";
  x.beginPath();
  if (t === "Grin") {
    x.arc(a, y - 3, 15, 0, Math.PI);
    x.closePath();
    x.fillStyle = "#8a2f45";
    x.fill();
    x.stroke();
    x.fillStyle = "#fff";
    x.fillRect(a - 10, y - 2, 20, 5);
  } else if (t === "Cat") {
    x.arc(a - 7, y, 7, 0, Math.PI);
    x.stroke();
    x.beginPath();
    x.arc(a + 7, y, 7, 0, Math.PI);
    x.stroke();
  } else if (t === "Pout") blob(x, a, y + 3, 8, 6, "#d9546e", 0);
  else if (t === "Open") blob(x, a, y + 4, 9, 11, "#8a2f45", 0);
  else {
    x.arc(a, y, 11, 0.2 * Math.PI, 0.8 * Math.PI);
    x.stroke();
  }
}
function curl(x, a, b, r) {
  lock(x, () => x.arc(a, b, r, 0, TAU), a);
  x.lineCap = "round";
  x.lineWidth = 3;
  x.strokeStyle = "#00000045";
  x.beginPath();
  x.arc(a, b, r * 0.62, 0.2, 4.2);
  x.stroke();
  x.strokeStyle = "#ffffff38";
  x.beginPath();
  x.arc(a - 1, b - 1, r * 0.38, 3.3, 5.8);
  x.stroke();
}
function hairdo(x, cx, cy) {
  const st = AV.style,
    side = cx < 128,
    oval = (a, b, rx, ry) =>
      lock(x, () => x.ellipse(a, b, rx, ry, 0, 0, TAU), a);
  if (side && st === "Long") {
    lock(
      x,
      () => {
        x.moveTo(cx + 30, cy - 80);
        x.bezierCurveTo(cx - 90, cy - 80, cx - 46, cy + 30, cx - 76, cy + 104);
        x.quadraticCurveTo(cx - 30, cy + 128, cx + 22, cy + 92);
      },
      cx,
    );
    return;
  }
  if (st === "Bob")
    lock(
      x,
      () => {
        x.moveTo(cx, cy - 86);
        x.bezierCurveTo(cx + 112, cy - 82, cx + 92, cy + 30, cx + 80, cy + 62);
        x.quadraticCurveTo(cx, cy + 88, cx - 80, cy + 62);
        x.bezierCurveTo(cx - 92, cy + 30, cx - 112, cy - 82, cx, cy - 86);
      },
      cx,
    );
  if (st === "Ponytail") oval(cx + (side ? -86 : 88), cy + 28, 27, 66);
  if (st === "Twin tails")
    [-90, 90].forEach((d) => oval(cx + d, cy + 40, 24, 62));
  if (st === "Braids")
    [-76, 76].forEach((d) => {
      for (let i = 0; i < 6; i++)
        oval(cx + d + (i % 2 ? 5 : -5), cy + 24 + i * 19, 17 - i, 14);
    });
  if (st === "Curly") {
    const long = AV.gender === "Girl";
    for (let i = 0; i < 13; i++)
      curl(
        x,
        cx + Math.cos(2.9 + i * 0.3) * 78,
        cy + Math.sin(2.9 + i * 0.3) * 70,
        23,
      );
    if (long)
      [-1, 1].forEach((d) =>
        [
          [84, 30],
          [70, 56],
          [92, 58],
          [80, 84],
        ].forEach(([a, b]) => curl(x, cx + d * a, cy + b, 19)),
      );
  }
  if (st === "Man bun") oval(cx - (side ? 30 : 0), cy - 84, 28, 27);
  if (st === "Long" && !side)
    lock(
      x,
      () => {
        x.moveTo(cx, cy - 86);
        x.bezierCurveTo(cx + 116, cy - 84, cx + 70, cy + 50, cx + 98, cy + 108);
        x.quadraticCurveTo(cx + 56, cy + 128, cx + 34, cy + 96);
        x.lineTo(cx - 34, cy + 96);
        x.quadraticCurveTo(cx - 56, cy + 128, cx - 98, cy + 108);
        x.bezierCurveTo(cx - 70, cy + 50, cx - 116, cy - 84, cx, cy - 86);
      },
      cx,
    );
  if (st === "Buns")
    [-58, 58].forEach((d) =>
      lock(x, () => x.arc(cx + d, cy - 62, 32, 0, TAU), cx + d),
    );
  if (st === "Spiky")
    lock(
      x,
      () => {
        x.moveTo(cx - 86, cy + 20);
        [
          [-106, -36],
          [-70, -44],
          [-72, -96],
          [-34, -78],
          [-10, -112],
          [18, -80],
          [58, -106],
          [62, -64],
          [104, -52],
          [80, -28],
          [102, 16],
        ].forEach(([a, b]) => x.lineTo(cx + a, cy + b));
      },
      cx,
    );
}
function cap(x, cx, cy) {
  if (AV.style === "Buzz") return;
  lock(
    x,
    () => {
      x.moveTo(cx - 78, cy + (AV.style === "Short" ? 44 : 30));
      x.bezierCurveTo(cx - 102, cy - 56, cx - 52, cy - 86, cx, cy - 85);
      x.bezierCurveTo(
        cx + 62,
        cy - 86,
        cx + 100,
        cy - 48,
        cx + 78,
        cy + (AV.style === "Short" ? 44 : 30),
      );
      x.quadraticCurveTo(cx, cy + 72, cx - 78, cy + 40);
    },
    cx,
  );
}
function fringe(x, cx, cy, side) {
  const st = AV.style;
  if (side) cx -= 18;
  if (st === "Curly") {
    [
      [-60, -36],
      [-44, -60],
      [-18, -72],
      [12, -74],
      [42, -62],
      [62, -38],
      [-24, -48],
      [6, -50],
      [34, -42],
    ].forEach(([a, b]) => curl(x, cx + a, cy + b, 17));
    return;
  }
  const to = (a, b) => x.lineTo(cx + a, cy + b),
    q = (a, b, c, d) => x.quadraticCurveTo(cx + a, cy + b, cx + c, cy + d);
  if (st === "Buzz") x.globalAlpha = 0.8;
  lock(
    x,
    () => {
      x.moveTo(cx - 75, cy - 6);
      x.bezierCurveTo(cx - 78, cy - 62, cx - 42, cy - 77, cx, cy - 77);
      x.bezierCurveTo(cx + 42, cy - 77, cx + 78, cy - 62, cx + 75, cy - 6);
      if (st === "Long" || st === "Braids") {
        q(34, -24, 2, -66);
        q(-34, -24, -75, -6);
      } else if (st === "Bob" || st === "Twin tails") {
        to(62, -34);
        q(0, -24, -62, -34);
        to(-75, -6);
      } else if (st === "Ponytail" || st === "Side part") {
        q(62, -54, 36, -58);
        q(8, -12, -75, -6);
      } else if (st === "Buns") {
        [
          [58, -42],
          [40, -22],
          [24, -50],
          [2, -28],
          [-18, -52],
          [-42, -22],
          [-56, -44],
        ].forEach(([a, b]) => to(a, b));
      } else if (st === "Short") {
        [
          [64, -44],
          [42, -36],
          [34, -48],
          [12, -38],
          [2, -50],
          [-22, -38],
          [-32, -50],
          [-60, -40],
        ].forEach(([a, b]) => to(a, b));
        to(-75, -6);
      } else if (st === "Spiky") {
        [
          [56, -44],
          [38, -16],
          [20, -50],
          [-2, -18],
          [-22, -50],
          [-46, -18],
          [-56, -42],
        ].forEach(([a, b]) => to(a, b));
      } else {
        q(48, -60, 0, -52);
        q(-48, -60, -75, -6);
      }
    },
    cx + 20,
  );
  x.globalAlpha = 1;
  if (side && st !== "Buzz" && st !== "Man bun")
    lock(
      x,
      () => {
        x.moveTo(cx - 60, cy - 60);
        q(-6, -30, -34, AV.style === "Long" ? 84 : 30);
        q(-70, 32, -78, -20);
      },
      cx - 20,
    );
}
function critter(n, mood, open, step = 0, back = false) {
  return (x) => {
    const [fur, shirt] = LOOK[n],
      frog = n === "Bibi",
      sheep = n === "Mimo",
      you = n === "you";
    if (n === "Pip" || n === "Nori" || n === "Oto")
      blob(x, 194, 190, 27, 46, fur);
    if (you) {
      x.translate(13, 26);
      x.scale(0.9, 0.9);
    }
    if (you && !back) hairdo(x, 128, 100);
    if (n === "Yuki")
      [90, 166].forEach((a) => {
        blob(x, a, 45, 19, 45, fur);
        blob(x, a, 50, 8, 30, "#ffb8c6", 0);
      });
    if (n === "Pip" || n === "Nori")
      [72, 184].forEach((a) => {
        x.fillStyle = fur;
        x.beginPath();
        x.moveTo(a - 32, 92);
        x.lineTo(a + (a < 128 ? -10 : 10), 24);
        x.lineTo(a + 32, 80);
        x.fill();
        blob(x, a, 70, 9, 17, "#ffb8c6", 0);
      });
    if (n === "Oto") [68, 188].forEach((a) => blob(x, a, 62, 19, 19, fur));
    const ph = ((step - 1) / 8) * TAU,
      limb = (ax, ay, bx, by, w, col) => {
        x.strokeStyle = col;
        x.lineWidth = w;
        x.lineCap = "round";
        x.beginPath();
        x.moveTo(ax, ay);
        x.lineTo(bx, by);
        x.stroke();
      };
    [106, 150].forEach((a, k) => {
      const q = ph + k * Math.PI,
        up = step ? Math.max(0, Math.sin(q)) * 24 : 0,
        fx = a + (step ? Math.cos(q) * 9 : 0),
        fy = 237 - up;
      limb(a, 198, fx, fy, 22, you ? AV.pants : fur);
      blob(x, fx, fy, 21, 13, you ? "#7a4b36" : fur, you ? 0 : 1);
    });
    blob(x, 128, 181, 45, 35, shirt, 0);
    if (you) outfit(x, 128, 181, 45, 35, shirt, back);
    [-1, 1].forEach((d, k) => {
      const sw = step ? Math.sin(ph + k * Math.PI) : 0,
        hx = 128 + d * (60 - sw * 6),
        hy = 205 - sw * 17;
      limb(128 + d * 36, 170, hx, hy, 19, shirt);
      blob(x, hx, hy, 13, 13, fur, you ? 0 : 1);
    });
    if (sheep) [60, 196].forEach((a) => blob(x, a, 112, 30, 15, "#d9ab94"));
    if (you) cap(x, 128, 100);
    blob(x, 128, 112, 74, 66, fur, you ? 0 : 1);
    if (you && !back) fringe(x, 128, 112);
    if (sheep)
      for (let i = 0; i < 7; i++)
        blob(x, 68 + i * 20, 58 - Math.sin(i * 0.52) * 20, 23, 21, "#fffaf2");
    if (frog) [82, 174].forEach((a) => blob(x, a, 60, 31, 30, fur));
    if (!back) extra(x, n, 128, 112, false);
    if (back) {
      extra(x, n, 128, 112, false);
      if (you) {
        hairdo(x, 128, 100);
        cap(x, 128, 100);
      }
      if (n === "Pip" || n === "Nori" || n === "Oto")
        blob(x, 128, 200, 20, 34, fur);
      if (n === "Yuki") blob(x, 128, 200, 19, 19, "#ffffff");
      return;
    }
    if (n === "Pip" || n === "Oto" || n === "Nori")
      blob(x, 128, 142, 40, 27, "#fff1e0");
    const ey = frog ? 62 : 112;
    x.strokeStyle = "#2a1620";
    x.lineCap = "round";
    [frog ? 82 : 97, frog ? 174 : 159].forEach((a, k) => {
      if (mood === "happy") {
        x.lineWidth = 7;
        x.beginPath();
        x.arc(a, ey + 6, 13, 1.1 * Math.PI, 1.9 * Math.PI);
        x.stroke();
      } else if (you) eye(x, a, ey);
      else {
        blob(x, a, ey, 14, 18, "#2a1620", 0);
        blob(x, a - 4, ey - 7, 6, 6, "#fff", 0);
        blob(x, a + 5, ey + 7, 3, 3, "#fff", 0);
      }
      if (mood === "sad") {
        const d = k ? -1 : 1;
        x.lineWidth = 5;
        x.beginPath();
        x.moveTo(a - 14 * d, ey - 22);
        x.lineTo(a + 12 * d, ey - 32);
        x.stroke();
      }
    });
    [72, 184].forEach((a) => {
      x.fillStyle = "#ff6f9160";
      x.beginPath();
      x.ellipse(a, 140, 15, 9, 0, 0, TAU);
      x.fill();
    });
    if (n === "Waddle") blob(x, 128, 134, 17, 10, "#f2a541", 0);
    else if (!frog && !you) blob(x, 128, 132, 9, 7, "#4a2630", 0);
    x.strokeStyle = "#4a2630";
    x.lineWidth = 4;
    const my = frog ? 120 : 141;
    if (open) blob(x, 128, my + 9, frog ? 20 : 11, 13, "#8a2f45", 0);
    else if (you && mood !== "sad") mouth(x, 128, my);
    else {
      x.beginPath();
      if (mood === "sad")
        x.arc(128, my + 16, frog ? 22 : 11, 1.2 * Math.PI, 1.8 * Math.PI);
      else x.arc(128, my, frog ? 28 : 11, 0.2 * Math.PI, 0.8 * Math.PI);
      x.stroke();
    }
  };
}
function side(n, step, flip, tool, th) {
  return (x) => {
    const [fur, shirt] = LOOK[n],
      you = n === "you",
      frog = n === "Bibi";
    if (flip) {
      x.translate(256, 0);
      x.scale(-1, 1);
    }
    if (you) {
      x.translate(13, 26);
      x.scale(0.9, 0.9);
    }
    const limb = (a, b, c, d, w, col) => {
      x.strokeStyle = col;
      x.lineWidth = w;
      x.lineCap = "round";
      x.beginPath();
      x.moveTo(a, b);
      x.lineTo(c, d);
      x.stroke();
    };
    const leg = (k) => {
      const q = ((step - 1) / 8) * TAU + k * Math.PI,
        fx = 128 + (step ? Math.sin(q) * 30 : k * 16 - 8),
        fy = 237 - (step ? Math.max(0, Math.cos(q)) * 22 : 0);
      limb(126, 196, fx, fy, 21, you ? (k ? AV.pants : AV.pants) : fur);
      blob(x, fx + 8, fy, 22, 12, you ? "#7a4b36" : fur, you ? 0 : 1);
    };
    const sw = step ? Math.sin(((step - 1) / 8) * TAU) * 30 : 0;
    if (you) hairdo(x, 116, 104);
    leg(0);
    limb(126, 170, 126 - sw, 208, 17, shirt);
    if (n === "Pip" || n === "Nori" || n === "Oto")
      blob(x, 70, 188, 42, 18, fur);
    if (n === "Yuki") blob(x, 88, 190, 17, 17, "#ffffff");
    leg(1);
    blob(x, 126, 180, 34, 37, shirt, 0);
    if (you) outfit(x, 126, 180, 34, 37, shirt, false);
    if (you) cap(x, 116, 104);
    if (n === "Yuki") {
      blob(x, 104, 45, 17, 46, fur);
      blob(x, 132, 42, 17, 46, fur);
    }
    if (n === "Pip" || n === "Nori") {
      x.fillStyle = fur;
      x.beginPath();
      x.moveTo(84, 80);
      x.lineTo(104, 18);
      x.lineTo(146, 66);
      x.fill();
    }
    if (n === "Oto") blob(x, 100, 58, 18, 18, fur);
    blob(x, 134, 110, 66, 62, fur, you ? 0 : 1);
    if (you) fringe(x, 134, 110, true);
    if (n === "Mimo") {
      for (let i = 0; i < 6; i++)
        blob(x, 82 + i * 20, 60 - Math.sin(i * 0.6) * 16, 22, 20, "#fffaf2");
      blob(x, 104, 110, 28, 14, "#d9ab94");
    }
    if (frog) {
      blob(x, 160, 58, 30, 29, fur);
      blob(x, 170, 58, 13, 16, "#2a1620", 0);
      blob(x, 167, 52, 5, 5, "#fff", 0);
    } else {
      if (!you) {
        blob(x, 188, 134, 28, 20, n === "Mimo" ? "#d9ab94" : "#fff1e0");
        blob(x, 212, 128, 8, 7, "#4a2630", 0);
      }
      extra(x, n, 134, 110, true);
      if (n === "Waddle") blob(x, 194, 132, 26, 11, "#f2a541", 0);
      if (you) eye(x, 168, 108);
      else {
        blob(x, 168, 108, 11, 16, "#2a1620", 0);
        blob(x, 165, 102, 5, 5, "#fff", 0);
      }
    }
    x.fillStyle = "#ff6f9160";
    x.beginPath();
    x.ellipse(150, 136, 13, 9, 0, 0, TAU);
    x.fill();
    if (you) mouth(x, 178, 142);
    else limb(176, 148, 192, 146, 4, "#4a2630");
    if (tool) {
      const hx = 132 + Math.cos(th) * 48,
        hy = 172 + Math.sin(th) * 48,
        a = tool === "rod" ? -0.75 : th - 0.5,
        len = tool === "rod" ? 118 : 66,
        tx = hx + Math.cos(a) * len,
        ty = hy + Math.sin(a) * len;
      limb(hx, hy, tx, ty, tool === "rod" ? 5 : 9, "#8a5a44");
      x.save();
      x.translate(tx, ty);
      x.rotate(a);
      x.fillStyle = "#9aa0b0";
      if (tool === "axe") x.fillRect(-18, -2, 22, 32);
      if (tool === "pick") {
        x.beginPath();
        x.ellipse(0, 0, 8, 34, 0, 0, TAU);
        x.fill();
      }
      if (tool === "hammer") x.fillRect(-13, -22, 26, 44);
      if (tool === "net") {
        x.strokeStyle = "#fff";
        x.lineWidth = 6;
        x.beginPath();
        x.arc(20, 0, 24, 0, TAU);
        x.stroke();
        x.fillStyle = "#ffffff55";
        x.fill();
      }
      x.restore();
      limb(128, 168, hx, hy, 19, shirt);
      blob(x, hx, hy, 13, 13, fur, you ? 0 : 1);
    } else limb(128, 170, 128 + sw, 208, 19, shirt);
  };
}
function person(c, kind) {
  const g = new T.Group(),
    n = kind || "you";
  g.add(sprite(n, critter(n), 3.6));
  const sh = new T.Mesh(
    new T.CircleGeometry(0.9, 20),
    new T.MeshBasicMaterial({
      color: 0,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
  );
  sh.rotation.x = -Math.PI / 2;
  sh.position.y = 0.15;
  g.add(sh);
  const arm = new T.Group();
  arm.position.set(1, 1.1, 0.6);
  g.add(arm);
  g.userData = { limbs: [], arm };
  return g;
}
const ART = {
  tree: (x, c) => {
    x.fillStyle = "#8a5a44";
    x.beginPath();
    x.moveTo(100, 252);
    x.quadraticCurveTo(122, 200, 114, 120);
    x.lineTo(144, 120);
    x.quadraticCurveTo(136, 200, 158, 252);
    x.fill();
    [
      [72, 120, 56],
      [184, 120, 56],
      [128, 74, 70],
      [128, 134, 66],
    ].forEach(([a, b, r]) => blob(x, a, b, r, r * 0.9, c));
    [
      [78, 128],
      [170, 96],
      [136, 152],
    ].forEach(([a, b]) => blob(x, a, b, 16, 17, "#ffa22e", 0));
  },
  pine: (x, c) => {
    x.fillStyle = "#8a5a44";
    x.fillRect(114, 200, 28, 52);
    [
      [210, 96],
      [160, 80],
      [110, 62],
    ].forEach(([b, w]) => {
      x.fillStyle = c;
      x.beginPath();
      x.moveTo(128, b - 110);
      x.quadraticCurveTo(128 + w, b, 128 + w, b);
      x.quadraticCurveTo(128, b + 22, 128 - w, b);
      x.fill();
      x.fillStyle = "#fffc";
      x.beginPath();
      x.ellipse(128, b - 84, 17, 9, 0, 0, TAU);
      x.fill();
    });
  },
  flower: (x) => {
    x.strokeStyle = "#2f8a55";
    x.lineWidth = 9;
    [
      [70, 110, "#ff6f91"],
      [132, 60, "#ffd23f"],
      [190, 120, "#b28dff"],
    ].forEach(([a, b, col]) => {
      x.beginPath();
      x.moveTo(128, 250);
      x.quadraticCurveTo(a, 200, a, b);
      x.stroke();
      for (let i = 0; i < 6; i++)
        blob(
          x,
          a + Math.cos(i * 1.047) * 25,
          b + Math.sin(i * 1.047) * 25,
          21,
          21,
          col,
          0,
        );
      blob(x, a, b, 17, 17, "#fff3c4", 0);
    });
  },
  stone: (x) => {
    blob(x, 110, 190, 90, 62, "#a6a2b8");
    blob(x, 190, 215, 50, 38, "#8f8ba3");
  },
  ore: (x) => {
    ART.stone(x);
    [
      [80, 170],
      [134, 200],
      [190, 205],
    ].forEach(([a, b]) => blob(x, a, b, 17, 15, "#ffc93c", 0));
  },
  moth: (x) => {
    [
      [72, 100, "#b9a4ff"],
      [184, 100, "#b9a4ff"],
      [88, 168, "#ffc1dc"],
      [168, 168, "#ffc1dc"],
    ].forEach(([a, b, col]) => blob(x, a, b, 52, 42, col));
    blob(x, 128, 132, 15, 60, "#6b4a55");
  },
};
function oldPerson2(c, kind) {
  const g = new T.Group(),
    limbs = [];
  const part = (geo, col, x, y, z, p = g) => {
      const m = new T.Mesh(
        geo,
        new T.MeshStandardMaterial({ color: col, roughness: 0.8 }),
      );
      m.position.set(x, y, z);
      p.add(m);
      return m;
    },
    orb = (r, col, x, y, z, p) =>
      part(new T.SphereGeometry(r, 20, 16), col, x, y, z, p),
    tube = (a, b, h, col, y, p) =>
      part(new T.CylinderGeometry(a, b, h, 14), col, 0, y, 0, p);
  const n = ["Bibi", "Oto", "Mimo", "Pip", "Nori", "Yuki"].indexOf(kind) + 1,
    skin = [
      0xf0c4a0, 0x6fbf5a, 0x8a5a3c, 0xf3e6d8, 0xe07b32, 0x8d93a8, 0xf7f5f2,
    ][n],
    hair = [
      0x4a2c20, 0x1d1a1a, 0x2b1b14, 0xd8a657, 0xa3472a, 0x111111, 0xdddde6,
    ][n];
  let arm;
  [-1, 1].forEach((s) => {
    [
      [0.18, 1.1, 0x3a4a6b, 0.15, 0.11, 1.05],
      [0.43, 1.85, c, 0.11, 0.08, 0.8],
    ].forEach(([x, y, col, a, b, len], i) => {
      const j = new T.Group();
      j.position.set(s * x, y, 0);
      j.rotation.z = i ? s * 0.12 : 0;
      g.add(j);
      tube(a, b, len, col, -len / 2, j);
      if (i) {
        orb(0.1, skin, 0, -len - 0.05, 0, j);
        if (s > 0) arm = j;
      } else
        part(
          new T.BoxGeometry(0.24, 0.16, 0.4),
          0x5b3a2a,
          0,
          -len + 0.03,
          0.08,
          j,
        );
      limbs.push({ j, s: i ? -s : s });
    });
  });
  tube(0.36, 0.28, 0.9, c, 1.5);
  orb(0.36, c, 0, 1.92, 0).scale.y = 0.45;
  tube(0.11, 0.11, 0.2, skin, 2.08);
  orb(0.36, skin, 0, 2.42, 0).scale.set(0.95, 1.08, 0.95);
  if (!n) {
    [-1, 1].forEach((s) => {
      orb(0.06, 0xffffff, s * 0.13, 2.46, 0.31);
      orb(0.035, 0x2b1d14, s * 0.13, 2.46, 0.36);
      part(new T.BoxGeometry(0.13, 0.03, 0.04), hair, s * 0.13, 2.55, 0.33);
      orb(0.07, skin, s * 0.34, 2.42, 0);
    });
    orb(0.045, skin, 0, 2.37, 0.35);
    part(new T.BoxGeometry(0.13, 0.035, 0.03), 0xa8505a, 0, 2.25, 0.32);
    orb(0.39, hair, 0, 2.55, -0.08).scale.y = 0.85;
  } else {
    const frog = kind === "Bibi",
      wool = kind === "Mimo";
    [-1, 1].forEach((s) => {
      const y = frog ? 2.82 : 2.52,
        z = frog ? 0.25 : 0.32;
      if (frog) orb(0.17, skin, s * 0.22, 2.75, 0.14);
      orb(0.075, 0x1b1420, s * 0.17, y, z);
      orb(0.025, 0xffffff, s * 0.15, y + 0.03, z + 0.065);
    });
    if (!frog) {
      orb(0.18, wool ? 0xc99b86 : 0xfff4e6, 0, 2.33, 0.3).scale.set(
        1.2,
        0.85,
        1,
      );
      orb(0.06, 0x3a2326, 0, 2.39, 0.48);
    } else part(new T.BoxGeometry(0.34, 0.03, 0.04), 0x2f5a28, 0, 2.33, 0.34);
    if (wool)
      for (let i = 0; i < 9; i++)
        orb(
          0.17,
          0xffffff,
          Math.cos(i * 0.7) * 0.3,
          2.72 + (i % 2) * 0.08,
          Math.sin(i * 0.7) * 0.25,
        );
    if (!frog)
      [-1, 1].forEach((s) => {
        if (kind === "Yuki") {
          orb(0.13, skin, s * 0.18, 3.08, 0).scale.set(0.8, 3, 0.6);
          orb(0.07, 0xffb3c1, s * 0.18, 3.08, 0.07).scale.set(0.8, 4, 0.4);
        } else if (kind === "Oto") orb(0.12, skin, s * 0.33, 2.7, 0);
        else if (wool)
          orb(0.11, 0xc99b86, s * 0.42, 2.5, 0).scale.set(1.8, 0.8, 0.7);
        else
          part(
            new T.ConeGeometry(0.17, 0.42, 4),
            skin,
            s * 0.25,
            2.82,
            0,
          ).rotation.z = -s * 0.3;
      });
    if (!frog) {
      const t = orb(0.17, skin, 0, 1.15, -0.42);
      t.scale.set(1, 1, kind === "Yuki" || wool ? 1 : 2.6);
    }
  }
  g.userData = { limbs, arm };
  return g;
}
let act = null,
  chips = [],
  tool = null,
  toolName = "";
function hold(name) {
  if (name === toolName) return;
  if (tool) me.userData.arm.remove(tool);
  toolName = name;
  tool = null;
  if (!name) return;
  tool = new T.Group();
  tool.position.y = -0.85;
  const add = (geo, col, y, z) => {
    const m = mesh(geo, col, 0, y, z, tool);
    return m;
  };
  add(
    new T.CylinderGeometry(0.04, 0.04, name === "rod" ? 2 : 1.1, 6),
    0x8a5a44,
    0,
    name === "rod" ? 0.9 : 0.45,
  ).rotation.x = Math.PI / 2;
  if (name === "axe")
    add(new T.BoxGeometry(0.08, 0.45, 0.3), 0xc8ccd8, -0.15, 0.95);
  if (name === "pick")
    add(new T.BoxGeometry(0.1, 0.9, 0.12), 0x9aa0b0, 0, 0.98);
  if (name === "hammer")
    add(new T.BoxGeometry(0.22, 0.45, 0.25), 0x777f90, 0, 0.98);
  if (name === "net")
    add(new T.TorusGeometry(0.38, 0.04, 6, 18), 0xffffff, 0, 1.3).rotation.x =
      Math.PI / 2;
  me.userData.arm.add(tool);
}
function burst(pos, col) {
  for (let i = 0; i < 8; i++) {
    const m = box(0.14, 0.14, 0.14, col, pos.x, pos.y + 1, pos.z, scene);
    chips.push({
      m,
      v: V(Math.random() * 6 - 3, 3 + Math.random() * 4, Math.random() * 6 - 3),
      life: 0.6,
    });
  }
}
function animate(dt) {
  chips = chips.filter((c) => {
    c.v.y -= 18 * dt;
    c.m.position.addScaledVector(c.v, dt);
    if ((c.life -= dt) > 0) return true;
    scene.remove(c.m);
    return false;
  });
  const arm = me.userData.arm;
  if (!act) {
    if (fishing) {
      hold("rod");
      arm.rotation.x = -1.1;
    } else hold("");
    return;
  }
  hold(act.tool);
  act.t += dt;
  const p = (act.t * 2) % 1;
  arm.rotation.x =
    act.tool === "net"
      ? -2.6 + Math.min(1, (act.t / act.d) * 1.4) * 2
      : p < 0.65
        ? -0.5 - p * 3.5
        : -2.8 + (p - 0.65) * 7;
  me.position.y = R;
  if (p < 0.5 && act.p >= 0.5 && act.hit) act.hit();
  act.p = p;
  if (act.grow)
    act.grow.scale.setScalar(Math.max(0.05, Math.min(1, act.t / act.d)));
  if (act.t >= act.d) {
    const a = act;
    act = null;
    hold("");
    a.end();
  }
}
function oldPerson(c, kind) {
  const g = new T.Group(),
    limbs = [];
  const orb = (r, col, x, y, z, sx = 1, sy = 1, sz = 1, p = g) => {
    const m = new T.Mesh(
      new T.SphereGeometry(r, 20, 16),
      new T.MeshLambertMaterial({ color: col }),
    );
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    p.add(m);
    return m;
  };
  const skin =
    {
      Bibi: 0x8fd672,
      Oto: 0xb98563,
      Mimo: 0xfff1e6,
      Pip: 0xff9d57,
      Nori: 0x9fb4d8,
      Yuki: 0xffffff,
    }[kind] || 0xffdcc0;
  [-1, 1].forEach((s) => {
    [
      [0.27, 0.6, 0x5a4570, 0.2, 0.55],
      [0.72, 1.25, skin, 0.17, 0.6],
    ].forEach(([x, y, col, r, len], i) => {
      const j = new T.Group();
      j.position.set(s * x, y, 0);
      j.rotation.z = i ? s * 0.35 : 0;
      g.add(j);
      orb(r, col, 0, -len / 2, 0, 1, len / r / 1.6, 1, j);
      if (!i) orb(0.22, 0x6b3f35, 0, -0.5, 0.08, 1, 0.7, 1.3, j);
      limbs.push({ j, s: i ? -s : s });
    });
  });
  orb(0.58, c, 0, 0.95, 0, 1, 1.05, 0.85);
  orb(0.95, skin, 0, 2.15, 0, 1.05, 0.95, 0.95);
  [-1, 1].forEach((s) => {
    orb(0.15, 0x2b1d2e, s * 0.33, 2.15, 0.84, 1, 1.35, 0.6);
    orb(0.055, 0xffffff, s * 0.29, 2.23, 0.93);
    orb(0.14, 0xff8fa3, s * 0.6, 1.9, 0.71, 1.2, 0.7, 0.4);
  });
  orb(0.07, 0x8a3b4a, 0, 1.86, 0.89, 1.7, 0.8, 0.5);
  const ears = (r, y, x, sy, col = skin) =>
    [-1, 1].forEach((s) => orb(r, col, s * x, y, 0, 1, sy, 0.7));
  if (!kind) {
    const hair = 0x6b3a2e;
    const h = orb(1, hair, 0, 2.3, -0.14, 1.1, 0.98, 1);
    orb(0.4, hair, -0.45, 2.93, 0.45, 1.5, 0.6, 0.9);
    orb(0.4, hair, 0.4, 2.96, 0.42, 1.4, 0.6, 0.9);
    ears(0.42, 1.85, 1.02, 1.3, hair);
    orb(0.2, 0xffd23f, 0.72, 2.85, 0.45);
  } else if (kind === "Bibi")
    [-1, 1].forEach((s) => {
      orb(0.32, skin, s * 0.5, 2.95, 0.2);
      orb(0.13, 0x2b1d2e, s * 0.5, 3, 0.48);
    });
  else if (kind === "Oto") ears(0.26, 2.95, 0.68, 1);
  else if (kind === "Mimo") {
    for (let i = -2; i <= 2; i++)
      orb(0.36, 0xf4ecff, i * 0.34, 3 - Math.abs(i) * 0.12, 0);
    ears(0.25, 2.3, 1.08, 1.6, 0xffc9d4);
  } else if (kind === "Yuki") ears(0.25, 3.25, 0.4, 2.8);
  else ears(0.34, 3, 0.6, 1.5);
  g.userData.limbs = limbs;
  return g;
}
const swing = (g, a) =>
  g.userData.limbs.forEach((l) => (l.j.rotation.x = a * l.s));
const me = person(0x6a55d9);
me.position.y = R;
me.traverse((m) => (m.castShadow = true));
scene.add(me);
let seed = 1;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rdir = () => V(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize();
function put(obj, dir) {
  obj.position.copy(dir).multiplyScalar(R);
  obj.quaternion.setFromUnitVectors(UP, dir);
  obj.traverse((m) => {
    m.castShadow = m.receiveShadow = true;
  });
  world.add(obj);
  return obj;
}
let things = [],
  folk = [];
function pond(g) {
  const water = paint("water", (x) => {
    const gr = x.createRadialGradient(128, 128, 10, 128, 128, 120);
    gr.addColorStop(0, "#14567a");
    gr.addColorStop(0.6, "#2f8fb3");
    gr.addColorStop(1, "#a9e4dc");
    x.fillStyle = gr;
    x.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU,
        r = 114 + Math.sin(a * 3) * 8 + Math.sin(a * 5) * 5;
      x.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    }
    x.fill();
    x.strokeStyle = "#ffffff55";
    x.lineWidth = 3;
    x.lineCap = "round";
    for (let i = 0; i < 22; i++) {
      const a = i * 2.4,
        r = 20 + ((i * 37) % 80);
      x.beginPath();
      x.arc(128, 128, r, a, a + 0.35);
      x.stroke();
    }
  });
  const flat = (geo, o, y) => {
    const m = new T.Mesh(geo, new T.MeshBasicMaterial(o));
    m.rotation.x = -Math.PI / 2;
    m.position.y = y;
    g.add(m);
    return m;
  };
  flat(new T.CircleGeometry(3.6, 32), { color: 0xd9c08c }, 0.1);
  flat(new T.PlaneGeometry(6.8, 6.8), { map: water, transparent: true }, 0.16);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    ball(
      0.2 + (i % 3) * 0.1,
      i % 2 ? 0x9d9aa6 : 0xbab5ad,
      Math.cos(a) * 3.35,
      0.15,
      Math.sin(a) * 3.35,
      g,
    );
  }
  for (let i = 0; i < 14; i++) {
    const a = 3.6 + (i % 7) * 0.13,
      r = 3 + (i > 6) * 0.3;
    cone(
      0.07,
      1 + (i % 3) * 0.4,
      0x4f8f3f,
      Math.cos(a) * r,
      0.7,
      Math.sin(a) * r,
      g,
      4,
    );
  }
  [
    [1.4, 0.8],
    [-1, 1.5],
    [0.6, -1.7],
  ].forEach(([a, b]) => {
    flat(
      new T.CircleGeometry(0.45, 14, 0.4, 5.6),
      { color: 0x4fae5a },
      0.2,
    ).position.set(a, 0.2, b);
  });
  ball(0.15, 0xff9fc0, 1.4, 0.35, 0.8, g);
  g.userData.fish = [0, 1, 2].map((i) => {
    const f = flat(
      new T.CircleGeometry(0.3, 10),
      { color: 0x0b2f45, transparent: true, opacity: 0.5 },
      0.18,
    );
    f.scale.set(1.9, 0.7, 1);
    return f;
  });
  g.userData.rings = [0, 1].map(() =>
    flat(
      new T.RingGeometry(0.9, 1, 24),
      { color: 0xffffff, transparent: true },
      0.2,
    ),
  );
}
const SPECIES = {
  tree: [
    ["Oak"],
    ["Cherry blossom", "#f5a9c6", "#fff0f5"],
    ["Apple tree", "#3f9a4a", "#e23b3b"],
    ["Maple", "#dd6b2f"],
    ["Lemon tree", "#58a84e", "#ffe14a"],
  ],
  flower: [
    ["Tulip", "#ff5d73"],
    ["Daisy", "#ffffff", "#ffc93c"],
    ["Sunflower", "#ffc81f", "#6b4226"],
    ["Rose", "#d92f55", "#a81f42"],
    ["Lavender", "#a98cf0", "#6d4fc0"],
  ],
  moth: [
    ["Butterfly"],
    ["Bee", "#ffc93c"],
    ["Ladybug", "#e23b3b"],
    ["Dragonfly", "#3fb5a3"],
  ],
};
const FISH = [
  "Moonfish",
  "Koi",
  "Clownfish",
  "Pufferfish",
  "Golden carp",
  "Blue tang",
];
const found = (k) => {
  S.found = S.found || {};
  S.found[k] = (S.found[k] || 0) + 1;
};
const DISHES = {
  "Fruit jam": [{ fruit: 4 }, 45, "🍯"],
  "Grilled fish": [{ fish: 1, wood: 1 }, 40, "🍢"],
  "Flower tea": [{ flower: 3 }, 30, "🍵"],
  "Seafood soup": [{ fish: 2, shell: 2 }, 90, "🍲"],
};
for (const n in DISHES) value[n] = DISHES[n][1];
function cookMenu() {
  const m = $("#menu");
  m.style.display = "block";
  m.innerHTML = "<b>Cooking pot.</b> Sell dishes at the shop.<br>";
  for (const [n, [cost, price, icon]] of Object.entries(DISHES)) {
    const b = document.createElement("button");
    b.textContent = `${icon} ${n}: ${Object.entries(cost)
      .map(([k, v]) => `${k} ${has(k)}/${v}`)
      .join(", ")} (sells ${price})`;
    b.onclick = () => {
      if (act) return;
      if (Object.entries(cost).some(([k, v]) => has(k) < v))
        return say(`Not enough ingredients for ${n}.`);
      for (const k in cost) S.bag[k] -= cost[k];
      give(n);
      save();
      m.style.display = "none";
      say(`Cooking ${n}...`);
      act = {
        tool: "",
        t: 0,
        p: 0,
        d: 2.5,
        hit: () => burst(V(0, R + 1, -2), 0xffffff),
        end: () => {
          say(`+1 ${n}`);
          done();
        },
      };
    };
    m.append(b);
  }
  const c = document.createElement("button");
  c.textContent = "Close";
  c.onclick = () => (m.style.display = "none");
  m.append(c);
}
function make(kind) {
  const g = new T.Group(),
    p = PLANETS[S.planet];
  if (kind === "pond") {
    pond(g);
    return g;
  }
  if (kind === "table") {
    box(2.8, 0.3, 1.5, 0xc58a57, 0, 1.2, 0, g);
    [-1.2, 1.2].forEach((x) =>
      [-0.55, 0.55].forEach((z) =>
        box(0.22, 1.1, 0.22, 0x7a5236, x, 0.55, z, g),
      ),
    );
    box(0.9, 0.12, 0.12, 0x7a5236, -0.5, 1.42, 0, g);
    box(0.25, 0.25, 0.5, 0x777f90, -0.05, 1.48, 0, g);
    box(0.8, 0.08, 0.35, 0xc8ccd8, 0.8, 1.4, 0.2, g);
    return g;
  }
  if (kind === "stove") {
    for (let i = 0; i < 8; i++)
      ball(
        0.3,
        0x9d9aa6,
        Math.cos(i * 0.785) * 1.1,
        0.2,
        Math.sin(i * 0.785) * 1.1,
        g,
      );
    cone(0.6, 1, 0xff8a2e, 0, 0.5, 0, g);
    mesh(new T.CylinderGeometry(0.85, 0.65, 0.9, 12), 0x3d3a4d, 0, 1.4, 0, g);
    mesh(new T.CylinderGeometry(0.75, 0.75, 0.1, 12), 0xe8a04c, 0, 1.86, 0, g);
    return g;
  }
  if (ART[kind]) {
    const c = "#" + new T.Color(p[2]).getHexString(),
      size = {
        tree: 5.5,
        pine: 5,
        flower: 1.8,
        stone: 2.4,
        ore: 2.4,
        moth: 1.5,
      }[kind];
    const list = SPECIES[kind],
      sp = list ? list[(rnd() * list.length) | 0] : null;
    g.userData.sp = sp && sp[0];
    g.add(
      sprite(
        (sp ? sp[0] : kind) + c,
        (x) => {
          if (!sp) return ART[kind](x, c);
          if (kind === "tree") {
            ART.tree(x, sp[1] || c);
            if (sp[2])
              [
                [60, 110],
                [100, 60],
                [170, 70],
                [196, 128],
                [120, 130],
                [150, 100],
              ].forEach(([a, b]) => blob(x, a, b, 11, 11, sp[2], 0));
          } else if (kind === "flower") {
            [
              [75, 115],
              [132, 65],
              [188, 125],
            ].forEach(([a, b]) => {
              x.strokeStyle = "#2f8a55";
              x.lineWidth = 9;
              x.beginPath();
              x.moveTo(128, 250);
              x.quadraticCurveTo(a, 200, a, b);
              x.stroke();
              if (sp[0] === "Tulip") {
                blob(x, a, b, 23, 29, sp[1], 0);
                [-13, 13].forEach((d) =>
                  blob(x, a + d, b - 18, 10, 18, sp[1], 0),
                );
              } else {
                const k = sp[0] === "Rose" ? 6 : 10;
                for (let i = 0; i < k; i++)
                  blob(
                    x,
                    a + Math.cos((i * TAU) / k) * 24,
                    b + Math.sin((i * TAU) / k) * 24,
                    k > 6 ? 13 : 21,
                    k > 6 ? 13 : 21,
                    sp[1],
                    0,
                  );
                blob(x, a, b, 18, 18, sp[2], 0);
              }
            });
          } else {
            const bug = sp[0];
            if (bug === "Butterfly") ART.moth(x);
            else if (bug === "Dragonfly") {
              [
                [62, 95],
                [194, 95],
                [72, 140],
                [184, 140],
              ].forEach(([a, b]) => blob(x, a, b, 58, 15, "#cdeeff", 0));
              blob(x, 128, 145, 12, 85, sp[1], 0);
              blob(x, 128, 62, 22, 20, sp[1], 0);
            } else {
              if (bug === "Bee")
                [72, 184].forEach((a) => blob(x, a, 90, 44, 32, "#e8f7ff", 0));
              blob(x, 128, 140, 62, 56, sp[1]);
              if (bug === "Bee")
                [125, 160].forEach((b) => {
                  x.fillStyle = "#2a1620";
                  x.fillRect(74, b, 108, 15);
                });
              else
                [
                  [100, 125],
                  [158, 130],
                  [112, 170],
                  [150, 172],
                ].forEach(([a, b]) => blob(x, a, b, 12, 12, "#2a1620", 0));
              blob(x, 128, 84, 32, 26, "#2a1620", 0);
            }
          }
        },
        size,
      ),
    );
    return g;
  }
  if (kind === "tree") {
    mesh(new T.CylinderGeometry(0.3, 0.45, 2, 6), 0x8a5a44, 0, 1, 0, g);
    ball(1.4, p[2], 0, 2.8, 0, g);
    [-1, 1].forEach((s) => ball(0.3, 0xffa22e, s, 2.6, 0.9, g));
  }
  if (kind === "pine") {
    cone(1.3, 2.6, p[2], 0, 2, 0, g);
    cone(1, 2, p[4], 0, 3.2, 0, g);
  }
  if (kind === "stone" || kind === "ore") {
    ball(1, 0x9a98ab, 0, 0.5, 0, g);
    if (kind === "ore") ball(0.4, 0xffc93c, 0.5, 1.1, 0.5, g);
  }
  if (kind === "flower") {
    box(0.1, 0.8, 0.1, 0x2f8a55, 0, 0.4, 0, g);
    ball(0.35, [0xff6f91, 0xffd23f, 0xb28dff][(rnd() * 3) | 0], 0, 0.9, 0, g);
  }
  if (kind === "shell") cone(0.45, 0.35, 0xffd9e3, 0, 0.2, 0, g, 8);
  if (kind === "crystal") cone(0.6, 2, 0x7fe7ff, 0, 1, 0, g, 5);
  if (kind === "moth") {
    ball(0.2, 0xfff38a, 0, 1.8, 0, g);
    [-0.35, 0.35].forEach((x) => box(0.5, 0.05, 0.35, 0xffffff, x, 1.8, 0, g));
  }
  if (kind === "pond") {
    mesh(new T.CylinderGeometry(3, 3, 0.3, 20), 0x4cb4e0, 0, 0.08, 0, g);
  }
  if (kind === "shop") {
    box(3, 2, 2.4, 0xf4e3c1, 0, 1, 0, g);
    cone(2.6, 1.4, 0xf27d9d, 0, 2.7, 0, g, 4).rotation.y = 0.785;
  }
  if (kind === "pad") {
    mesh(new T.CylinderGeometry(2, 2.2, 0.4, 12), 0x9a98ab, 0, 0.2, 0, g);
    if (S.rocket) {
      mesh(new T.CylinderGeometry(0.8, 0.8, 3, 10), 0xffffff, 0, 2, 0, g);
      cone(0.8, 1.5, 0xff5d6c, 0, 4.2, 0, g, 10);
    }
  }
  return g;
}
const RECIPES = {
  House: [
    { wood: 20, stone: 10 },
    () => {
      const g = new T.Group();
      box(4, 3, 3.5, 0xfff0d0, 0, 1.5, 0, g);
      cone(3.6, 2.2, 0xe8637a, 0, 4, 0, g, 4).rotation.y = 0.785;
      box(1, 1.8, 0.1, 0x8a5a44, 0, 0.9, 1.8, g);
      return g;
    },
  ],
  Lamp: [
    { wood: 3, ore: 1 },
    () => {
      const g = new T.Group();
      box(0.2, 2.4, 0.2, 0x4a4668, 0, 1.2, 0, g);
      ball(0.5, 0xfff0a0, 0, 2.7, 0, g).material.emissive.set(0xaa8800);
      return g;
    },
  ],
  Bench: [
    { wood: 8 },
    () => {
      const g = new T.Group();
      box(2.4, 0.3, 0.9, 0xb9784f, 0, 0.7, 0, g);
      box(2.4, 0.9, 0.2, 0xb9784f, 0, 1.3, -0.4, g);
      [-1, 1].forEach((x) => box(0.2, 0.7, 0.8, 0x6b4332, x, 0.35, 0, g));
      return g;
    },
  ],
  Garden: [
    { flower: 5, wood: 2 },
    () => {
      const g = new T.Group();
      box(3, 0.2, 3, 0x8a5a44, 0, 0.1, 0, g);
      for (let i = 0; i < 9; i++)
        ball(
          0.3,
          i % 2 ? 0xff6f91 : 0xffd23f,
          (i % 3) - 1,
          0.5,
          ((i / 3) | 0) - 1,
          g,
        );
      return g;
    },
  ],
  Rocket: [{ wood: 15, ore: 5, crystal: 3 }, null],
};
function load() {
  world.clear();
  world.quaternion.identity();
  things = [];
  folk = [];
  seed = 99 + S.planet * 777;
  const p = PLANETS[S.planet],
    geo = new T.IcosahedronGeometry(R, 5),
    a = geo.attributes.position,
    col = [];
  const zones = [
    [V(1, 0.2, 0), p[2]],
    [V(-1, 0, 0.3).normalize(), p[3]],
    [V(0, -1, 0), p[4]],
  ];
  for (let i = 0; i < a.count; i += 3) {
    const c = V(0, 0, 0);
    for (let j = 0; j < 3; j++) c.add(V().fromBufferAttribute(a, i + j));
    c.normalize();
    let k = p[1];
    zones.forEach(([d, z]) => {
      if (c.dot(d) > 0.62) k = z;
    });
    const q = new T.Color(k).offsetHSL(0, 0, (rnd() - 0.5) * 0.04);
    for (let j = 0; j < 3; j++) col.push(q.r, q.g, q.b);
  }
  geo.setAttribute("color", new T.Float32BufferAttribute(col, 3));
  const ground = new T.Mesh(
    geo,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  );
  ground.receiveShadow = true;
  world.add(ground);
  const add = (kind, dir) =>
    things.push({ kind, dir, o: put(make(kind), dir), off: 0 });
  const spread = (kind, n, zone, min = 0.62) => {
    for (let i = 0; i < n; ) {
      const d = rdir();
      if (d.y > 0.97 || (zone && d.dot(zones[zone - 1][0]) < min)) continue;
      add(kind, d);
      i++;
    }
  };
  spread("tree", 45);
  spread("tree", 40, 1);
  spread("pine", 20, 3);
  spread("stone", 22);
  spread("ore", 10);
  spread("flower", 45);
  spread("shell", 20, 2);
  spread("crystal", 12, 3, 0.75);
  spread("moth", 14);
  spread("pond", 6);
  add("shop", V(0.25, 1, -0.25).normalize());
  add("table", V(-0.12, 1, -0.3).normalize());
  add("stove", V(0.07, 1, -0.34).normalize());
  add("pad", V(-0.3, 1, -0.15).normalize());
  [
    ["Bibi", 0x55b86a, "fruit"],
    ["Oto", 0xb9784f, "fish"],
    ["Mimo", 0xf2f0ff, "moth"],
    ["Pip", 0xff8a5c, "flower"],
    ["Nori", 0x4a8fd9, "shell"],
    ["Yuki", 0x9fd8e8, "crystal"],
    ["Bao", 0, "wood"],
    ["Waddle", 0, "fish"],
    ["Koko", 0, "fruit"],
    ["Hazel", 0, "flower"],
  ].forEach(([n, c, want], i) => {
    const dir = i < 2 ? V(i ? 0.35 : -0.35, 1, 0.15).normalize() : rdir();
    folk.push({ n, want, dir, goal: dir.clone(), o: put(person(c, n), dir) });
  });
  S.built
    .filter((b) => b.p === S.planet)
    .forEach((b) => put(RECIPES[b.n][1](), V(...b.d)));
}
const say = (t) => ($("#msg").textContent = t),
  has = (k) => S.bag[k] || 0,
  give = (k, n = 1) => (S.bag[k] = has(k) + n);
const local = () =>
    UP.clone().applyQuaternion(world.quaternion.clone().invert()),
  dist = (d) => local().angleTo(d) * R;
let fishing = 0;
function use() {
  if (act) return;
  const f = folk.find((f) => dist(f.dir) < 3);
  if (f) {
    if (has(f.want)) {
      S.bag[f.want]--;
      S.coins += value[f.want] * 3;
      S.friend[f.n] = (S.friend[f.n] || 0) + 1;
      say(
        `${f.n}: Just what I wanted! +${value[f.want] * 3} coins. Friendship ${S.friend[f.n]}.`,
      );
    } else say(`${f.n}: Could you find me a ${f.want}?`);
    return done();
  }
  const t = things
    .filter(
      (t) =>
        t.off <= 0 &&
        dist(t.dir) < (t.kind === "pond" ? 4.5 : t.kind === "shop" ? 4 : 2.8),
    )
    .sort((a, b) => dist(a.dir) - dist(b.dir))[0];
  if (!t) return say("Nothing in reach. Walk closer to something.");
  const k = t.kind;
  if (k === "table") {
    $("#menu").style.display = "block";
    menu();
    return say("Craft table: choose what to build.");
  }
  if (k === "stove") {
    cookMenu();
    return say("What shall we cook?");
  }
  if (k === "shop") {
    let n = 0;
    for (const i in value) {
      if (i !== "wood" && i !== "stone" && i !== "ore" && i !== "crystal") {
        n += has(i) * value[i];
        S.bag[i] = 0;
      }
    }
    S.coins += n;
    say(
      n
        ? `Sold your finds for ${n} coins. Building materials stay in your bag.`
        : "Shop: bring fruit, fish, shells, flowers or moths.",
    );
  } else if (k === "pad") {
    if (!S.rocket)
      return say("Launch pad. Craft a Rocket to visit other planets.");
    S.planet = (S.planet + 1) % 3;
    load();
    say(`Welcome to ${PLANETS[S.planet][0]}.`);
  } else if (k === "pond") {
    if (!fishing) {
      fishing = performance.now() + 1500 + Math.random() * 2500;
      return say("Line cast. Wait for the bite.");
    }
    const d = performance.now() - fishing;
    fishing = 0;
    if (d > 0 && d < 1200) {
      const f = FISH[(Math.random() * FISH.length) | 0];
      give("fish");
      found(f);
      say(`You caught a fish: ${f}!`);
    } else say(d < 0 ? "Too early." : "It got away.");
  } else {
    const item = k === "tree" || k === "pine" ? "wood" : k,
      w = t.dir.clone().applyQuaternion(world.quaternion);
    me.rotation.y = Math.atan2(w.x, w.z);
    const tl =
      item === "wood"
        ? "axe"
        : k === "stone" || k === "ore" || k === "crystal"
          ? "pick"
          : k === "moth"
            ? "net"
            : "";
    say(
      tl === "axe"
        ? "Chopping..."
        : tl === "pick"
          ? "Mining..."
          : tl === "net"
            ? "Catching..."
            : "Picking up...",
    );
    act = {
      tool: tl,
      t: 0,
      p: 0,
      d: tl === "net" ? 0.8 : tl ? 1.6 : 0.6,
      hit:
        tl && tl !== "net"
          ? () => {
              burst(
                w.clone().multiplyScalar(R),
                item === "wood" ? 0xb9784f : 0xb8b6c8,
              );
              t.o.scale.set(1.12, 0.9, 1.12);
              setTimeout(() => t.o.scale.set(1, 1, 1), 90);
            }
          : null,
      end: () => {
        if (t.o.userData.sp) found(t.o.userData.sp);
        give(item, item === "wood" ? 3 : 1);
        if (k === "tree") give("fruit", 2);
        say(
          k === "tree"
            ? "+3 wood, +2 fruit"
            : `+${item === "wood" ? 3 : 1} ${item}`,
        );
        t.off = 45;
        t.o.visible = false;
        done();
      },
    };
    return;
  }
  done();
}
function menu() {
  const m = $("#menu");
  m.innerHTML = `<b>Bag:</b> ${
    Object.entries(S.bag)
      .filter((e) => e[1])
      .map(([k, n]) => n + " " + k)
      .join(", ") || "empty"
  }<br>`;
  for (const [n, [cost, fn]] of Object.entries(RECIPES)) {
    const b = document.createElement("button");
    b.textContent = `${n}: ${Object.entries(cost)
      .map(([k, v]) => v + " " + k)
      .join(", ")}`;
    b.onclick = () => {
      if (act) return;
      if (!fn && S.rocket)
        return say("Your rocket is ready on the launch pad.");
      if (Object.entries(cost).some(([k, v]) => has(k) < v))
        return say(`Not enough materials for ${n}.`);
      for (const k in cost) S.bag[k] -= cost[k];
      if (fn) {
        const d = local()
          .add(
            V(0, 0, -4 / R).applyQuaternion(world.quaternion.clone().invert()),
          )
          .normalize();
        const o = put(fn(), d);
        o.scale.setScalar(0.05);
        S.built.push({ n, p: S.planet, d: d.toArray() });
        me.rotation.y = Math.PI;
        say(`Crafting ${n}...`);
        act = {
          tool: "hammer",
          t: 0,
          p: 0,
          d: 2.5,
          grow: o,
          hit: () => burst(V(0, R, -3), 0xffd23f),
          end: () => say(`${n} built.`),
        };
      } else {
        S.rocket = true;
        me.rotation.y = Math.PI;
        say("Crafting Rocket...");
        act = {
          tool: "hammer",
          t: 0,
          p: 0,
          d: 2.5,
          hit: () => burst(V(0, R, -2), 0xffd23f),
          end: () => {
            load();
            say("Rocket ready. Go to the launch pad.");
          },
        };
      }
      m.style.display = "none";
      done();
    };
    m.append(b);
  }
  const r = document.createElement("button");
  r.textContent = "Start over";
  let armed = false;
  r.onclick = () => {
    if (!armed) {
      armed = true;
      r.textContent = "Press again to erase everything";
      return;
    }
    S = fresh();
    load();
    done();
  };
  m.append(r);
}
function hud() {
  const s = local(),
    n = folk.reduce((a, b) => (s.angleTo(a.dir) < s.angleTo(b.dir) ? a : b));
  $("#top").textContent =
    `${PLANETS[S.planet][0]}, day ${S.day}. ${S.coins} coins. ${n.n} is ${Math.round(dist(n.dir))} steps away, wants ${n.want}.`;
}
function done() {
  save();
  hud();
  if ($("#menu").style.display === "block") menu();
}
const keys = {};
let drag = null,
  joy = [0, 0];
addEventListener("keydown", (e) => {
  if (e.code === "Space") {
    e.preventDefault();
    if (!e.repeat) use();
  } else keys[e.code] = 1;
});
addEventListener("keyup", (e) => (keys[e.code] = 0));
const cv = ren.domElement;
cv.onpointerdown = (e) => {
  drag = [e.clientX, e.clientY];
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (drag) joy = [(e.clientX - drag[0]) / 50, (e.clientY - drag[1]) / 50];
};
cv.onpointerup = cv.onpointercancel = () => {
  drag = null;
  joy = [0, 0];
};
$("#use").onclick = (e) => {
  use();
  e.target.blur();
};
$("#open").onclick = (e) => {
  const m = $("#menu");
  m.style.display = m.style.display === "block" ? "none" : "block";
  menu();
  e.target.blur();
};
let last = 0,
  tick = 0;
function loop(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  let x =
      (keys.KeyD || keys.ArrowRight || 0) -
      (keys.KeyA || keys.ArrowLeft || 0) +
      joy[0],
    z =
      (keys.KeyS || keys.ArrowDown || 0) -
      (keys.KeyW || keys.ArrowUp || 0) +
      joy[1];
  const l = act ? 0 : Math.hypot(x, z);
  if (l > 0.15) {
    if (l > 1) {
      x /= l;
      z /= l;
    }
    world.quaternion.premultiply(
      new T.Quaternion().setFromAxisAngle(
        V(-z, 0, x).normalize(),
        (Math.min(l, 1) * 11 * dt) / R,
      ),
    );
    me.rotation.y = Math.atan2(x, z);
    me.position.y = R;
    fishing = 0;
  }
  swing(me, l > 0.15 ? Math.sin(now / 90) * 0.8 : 0);
  animate(dt);
  things.forEach((t) => {
    if (t.off > 0 && (t.off -= dt) <= 0) t.o.visible = true;
    if (t.kind === "moth")
      t.o.children.forEach(
        (c) => (c.position.y = 1.8 + Math.sin(now / 200) * 0.3),
      );
  });
  folk.forEach((f) => {
    if (f.dir.angleTo(f.goal) < 0.01)
      f.goal = f.dir.clone().add(rdir().multiplyScalar(0.15)).normalize();
    swing(f.o, dist(f.dir) > 4 ? Math.sin(now / 200) * 0.4 : 0);
    if (dist(f.dir) > 4) {
      f.dir
        .lerp(f.goal, (dt * 0.4) / (R * f.dir.angleTo(f.goal) + 0.1))
        .normalize();
      put(f.o, f.dir);
    }
  });
  S.t += dt;
  if (S.t > 180) {
    S.t = 0;
    S.day++;
    save();
  }
  const night = Math.max(0, Math.sin((S.t / 180) * 6.283 - 3.5));
  sun.intensity = 0.75 - night * 0.6;
  amb.intensity = 0.7 - night * 0.35;
  ren.setClearColor(new T.Color(0x9fd4ff).lerp(new T.Color(0x171333), night));
  if (fishing && now > fishing && now < fishing + 1200)
    say("Bite! Press Use now!");
  if ((tick += dt) > 0.3) {
    tick = 0;
    hud();
  }
  ren.render(scene, cam);
  requestAnimationFrame(loop);
}
if (window.THREE) {
  load();
  hud();
  requestAnimationFrame(loop);
}
