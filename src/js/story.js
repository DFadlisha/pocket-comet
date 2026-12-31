(() => {
  if (!window.THREE) return;
  const mk = (id) => {
      const e = document.createElement("div");
      e.id = id;
      document.getElementById("w").append(e);
      return e;
    },
    ch = mk("ch"),
    st = mk("story");
  ch.className = "p";
  const INTRO = [
    [
      "Mimo",
      "sad",
      "Did you see it last night? The great comet cracked apart, and the stars went dim.",
    ],
    [
      "Bibi",
      "sad",
      "Its six shards fell around our little world. Without them the sky will stay dark.",
    ],
    ["you", "happy", "Then I will find all six."],
  ];
  const C = [
    [
      "The lantern",
      "Bibi",
      { wood: 6 },
      "We need light to search. 6 wood will do.",
      [
        [
          "Bibi",
          "happy",
          "A fine lantern! Look, something glows in my pie tin. The first shard!",
        ],
        ["Bibi", "sad", "Oto saw another one splash into the water."],
      ],
    ],
    [
      "Something in the pond",
      "Oto",
      { fish: 2 },
      "A fish swallowed a shard. Catch 2 fish.",
      [
        [
          "Oto",
          "happy",
          "This one is hiccuping light! Ha, there is shard number two.",
        ],
        ["Oto", "sad", "Mimo has not slept since the sky went dark."],
      ],
    ],
    [
      "A sleepless night",
      "Mimo",
      { flower: 5 },
      "Bring 5 flowers so Mimo can rest.",
      [
        [
          "Mimo",
          "happy",
          "So soft... I dreamed of a shard under my pillow. Oh! It was not a dream.",
        ],
        ["Mimo", "sad", "I also saw Pip sneaking around with something shiny."],
      ],
    ],
    [
      "Pip's secret",
      "Pip",
      { ore: 4 },
      "Pip will talk if you bring 4 ore.",
      [
        [
          "Pip",
          "sad",
          "I hid a shard. I am scared of the dark, and it was my only night light.",
        ],
        [
          "Pip",
          "happy",
          "You would make me a new lamp? Then the sky can have this one back.",
        ],
      ],
    ],
    [
      "The frozen shard",
      "Yuki",
      { crystal: 3 },
      "Yuki needs 3 crystals to melt the ice.",
      [
        ["Yuki", "happy", "The ice is singing! Five shards now."],
        [
          "Yuki",
          "sad",
          "The last one did not land here. It flew to another planet.",
        ],
      ],
    ],
    [
      "Beyond the sky",
      "Nori",
      {},
      "Build the rocket, fly to another planet and find Nori.",
      [
        [
          "Nori",
          "happy",
          "I followed the last shard here and kept it warm for you.",
        ],
        [
          "Nori",
          "sad",
          "It was never just a rock. The comet was a young star that lost its way.",
        ],
        ["you", "happy", "Then let us send it home, together."],
        [
          "Mimo",
          "happy",
          "One, two, three... I can count the stars again. Thank you, friend.",
        ],
      ],
    ],
  ];
  let lines = [],
    i = 0,
    after = null;
  function next() {
    if (i >= lines.length) {
      window.PC_AUDIO?.stopVoice?.();
      st.style.display = "none";
      if (after) after();
      after = null;
      return;
    }
    const [n, mood, t] = lines[i++];
    st.innerHTML = `<div class="p"><img alt="${n}" src="${paint(n + mood + "story", critter(n, mood)).image.toDataURL()}"><div><b>${n === "you" ? (S.avatar?.name || "You") : n}</b><br>${t}<br><button>Next</button></div></div>`;
    st.style.display = "flex";
    window.PC_AUDIO?.speak?.(n, t);
    const b = st.querySelector("button");
    b.onclick = next;
    b.focus();
  }
  window.PC_STORY_NPC = () => (C[S.chapter || 0] ? C[S.chapter || 0][1] : null);
  window.PC_STORY_CURRENT = () => C[S.chapter || 0] || null;
  const play = (l, done) => {
    lines = l;
    i = 0;
    after = done;
    next();
  };
  function festival() {
    let k = 0;
    const t = setInterval(() => {
      burst(
        V(
          Math.random() * 16 - 8,
          R + 3 + Math.random() * 5,
          -4 - Math.random() * 6,
        ),
        [0xffd23f, 0xff6f91, 0x7fe7ff, 0xb28dff][k % 4],
      );
      if (++k > 40) clearInterval(t);
    }, 180);
    say("The Starlight Festival begins!");
  }
  const oldUse = use;
  use = function () {
    if (window.paused || window.inHome || window.decorating) return oldUse();
    if (st.style.display === "flex") return;
    const c = C[S.chapter || 0];
    if (c && !act && folk.some((f) => f.n === c[1] && dist(f.dir) < 3)) {
      const last = (S.chapter || 0) === 5,
        ok =
          Object.entries(c[2]).every(([k, v]) => has(k) >= v) &&
          (!last || S.planet > 0);
      if (ok) {
        for (const k in c[2]) S.bag[k] -= c[2][k];
        S.chapter = (S.chapter || 0) + 1;
        S.coins += 50;
        window.PC_AUDIO?.sfx.chime();
        save();
        play(c[4], last ? festival : null);
      } else play([[c[1], "sad", c[3]]]);
      return;
    }
    oldUse();
  };
  setInterval(() => {
    const n = S.chapter || 0,
      c = C[n];
    ch.innerHTML = c
      ? `<b>Chapter ${n + 1}: ${c[0]}</b><br>${c[3]} Then talk to ${c[1]}.<br>Shards: ${n} of 6`
      : "<b>The sky is whole again</b><br>Keep living your planet life.";
    if (!S.intro && S.avatar && !document.getElementById("title")) {
      S.intro = true;
      save();
      play(INTRO);
    }
  }, 300);
})();
