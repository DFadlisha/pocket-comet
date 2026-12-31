(() => {
  const b = document.createElement("button");
  b.id = "back";
  b.textContent = "✕ Back";
  document.getElementById("w").append(b);
  const panels = ["menu", "j", "map", "q"]
      .map((id) => document.getElementById(id))
      .filter(Boolean),
    shown = (p) => p.style.display === "block";
  const close = () => {
    panels.forEach((p) => (p.style.display = "none"));
    b.style.display = "none";
    document.activeElement?.blur?.();
  };
  b.onclick = close;
  addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") {
        if (window.decorating) {
          window.cancelDecor?.();
          return;
        }
        if (window.PC_TUTORIAL?.isOpen?.()) {
          window.PC_TUTORIAL.close();
          return;
        }
        if (panels.some(shown)) {
          close();
          return;
        }
        window.togglePause?.();
      }
    },
    true,
  );
  const watch = new MutationObserver((list) => {
    const latest = list
      .map((m) => m.target)
      .reverse()
      .find(shown);
    if (latest)
      panels.forEach((p) => {
        if (p !== latest && shown(p)) p.style.display = "none";
      });
    b.style.display = panels.some(shown) ? "block" : "none";
  });
  panels.forEach((p) =>
    watch.observe(p, { attributes: true, attributeFilter: ["style"] }),
  );
})();
