(() => {
  if (!window.THREE) return;
  const el = document.createElement("div");
  el.id = "tut";
  el.innerHTML = '<div class="tut-card p"></div>';
  document.getElementById("w").append(el);
  const card = el.querySelector(".tut-card");

  const STEPS = [
    {
      icon: "🌍",
      title: "Welcome to Pocket Comet!",
      body: "Use <b>WASD</b>, <b>Arrow keys</b>, or <b>drag anywhere</b> on the screen to walk around your tiny round planet. You can also press <b>Space</b> or tap the big pink <b>Use</b> button to interact with anything in front of you.",
      tip: "Try moving around for a second to see the world turn beneath your feet!",
    },
    {
      icon: "🐾",
      title: "Neighbors & Mission Indicators",
      body: "Every animal neighbor wears their <b>name above their head</b>. Look for the glowing golden <b>★ STORY MISSION</b> badge and golden ring to know which neighbor advances the story, and a <b>🎁 gift badge</b> when you carry what they want!",
      tip: "Turn on Spoken or Cozy Voice in the dock to hear your neighbors talk!",
    },
    {
      icon: "🪓",
      title: "Gather, Fish & Catch Insects",
      body: "Walk close to <b>trees</b> to chop wood and fruit, <b>grey/gold rocks</b> to mine stone & ore, and <b>blue snow shards</b> for crystals. Walk near flying <b>insects</b> to see their species name (Monarch Butterfly, Honey Bee, Firefly, and more!) and catch them with your net. Cast at ponds and press <b>Use</b> when you see <b>Bite!</b>",
      tip: "Listen and feel the vibration/screen shake on every chop and mine!",
    },
    {
      icon: "🎒",
      title: "Bag, Crafting & Decorating",
      body: "Tap <b>Build and bag</b> anytime to view your items right at the top and craft buildings or <b>World Decorations</b> (lamps, benches, paths, fountains, campfires, gardens & more!). Aim with the live ghost preview, press <b>R</b> to rotate, and <b>Space/Place</b> to build. You can even pick up placed decor to refund materials!",
      tip: "Visit the Craft Table, Cooking Pot, or Shop near spawn to trade and cook dishes.",
    },
    {
      icon: "🏠",
      title: "Your Cozy Home",
      body: "Once you build a <b>House</b> (20 wood, 10 stone), walk up to its door and press <b>Enter</b> to step inside! Inside you can <b>Sleep in your Bed</b> to advance to a bright new day (and regrow everything outside), and use <b>Build and bag</b> to decorate your home with rugs, lamps, plants, plushies, a fireplace & more!",
      tip: "Your house window even mirrors the live day/night sky outside.",
    },
    {
      icon: "📋",
      title: "Task List, Map & Pause",
      body: "Keep track of your <b>Task List</b> on the left, open the <b>Map (M)</b> to set a yellow guide arrow straight to any neighbor, resource, or your Home, and press <b>P</b> (or <b>Esc</b>) to <b>Pause</b> anytime. Replay this tutorial from Pause or the <b>?</b> Help button!",
      tip: "Have fun restoring the six comet shards! ✨",
    },
  ];

  let idx = 0;
  let moved = false;

  addEventListener("keydown", (e) => {
    if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
      moved = true;
    }
  });

  function render() {
    const s = STEPS[idx];
    const last = idx === STEPS.length - 1;
    card.innerHTML = `
      <div class="tut-head">
        <span class="tut-step">Tutorial ${idx + 1} of ${STEPS.length}</span>
        <button class="tut-skip" data-act="close">Skip</button>
      </div>
      <div class="tut-icon">${s.icon}</div>
      <h3>${s.title}</h3>
      <p>${s.body}</p>
      <div class="tut-tip">${s.tip}</div>
      <div class="tut-dots">${STEPS.map((_, i) => `<span class="${i === idx ? "on" : ""}"></span>`).join("")}</div>
      <div class="tut-nav">
        <button data-act="prev" ${idx === 0 ? "disabled" : ""}>← Back</button>
        <button class="tut-next" data-act="next">${last ? "Let's Play! ✨" : "Next →"}</button>
      </div>
    `;
    card.querySelector('[data-act="close"]').onclick = close;
    card.querySelector('[data-act="prev"]').onclick = () => {
      if (idx > 0) {
        idx--;
        window.PC_AUDIO?.sfx.ui();
        render();
      }
    };
    card.querySelector('[data-act="next"]').onclick = () => {
      window.PC_AUDIO?.sfx.ui();
      if (last) {
        window.PC_AUDIO?.sfx.chime();
        close();
      } else {
        idx++;
        render();
      }
    };
  }

  function open(startIdx = 0) {
    idx = startIdx;
    el.style.display = "flex";
    window.PC_AUDIO?.sfx.ui();
    render();
  }

  function close() {
    el.style.display = "none";
    S.tutDone = true;
    save();
    window.PC_AUDIO?.sfx.ui();
  }

  // Automatically launch tutorial once for brand-new players right after intro story finishes
  setInterval(() => {
    if (
      !S.tutDone &&
      S.intro &&
      S.avatar &&
      !document.getElementById("title") &&
      document.getElementById("av")?.style.display !== "block" &&
      document.getElementById("story")?.style.display !== "flex" &&
      el.style.display !== "flex"
    ) {
      open(0);
    }
  }, 550);

  window.PC_TUTORIAL = { open, close, isOpen: () => el.style.display === "flex", hasMoved: () => moved };
})();
