function IAM(step = 0, previous = 0) {
  if (typeof step !== "number") step = 0;
  if (!stages.length) return frag();
  const set = (n) => {
    const next = IAM(n, step);
    box.replaceWith(next);
    next
      .querySelector(".choices button[aria-pressed=true]")
      .focus({ preventScroll: true });
  };
  const box = h(
    "div",
    { className: "panel dark" },
    h("small", null, "Fictional example · Mira / E104"),
    IdentityScene(step, previous),
    h(
      "div",
      { className: "choices" },
      stages.map(([s], i) =>
        h(
          "button",
          { key: s, "aria-pressed": step === i, onClick: () => set(i) },
          i + 1,
        ),
      ),
    ),
    h(
      "div",
      { "aria-live": "polite" },
      h("h3", null, stages[step][0]),
      p(stages[step][1]),
    ),
    h(
      "div",
      { className: "actions" },
      h(
        "button",
        { disabled: !step, onClick: () => set(step - 1) },
        "Previous",
      ),
      h(
        "button",
        { className: "btn", onClick: () => set((step + 1) % stages.length) },
        step === stages.length - 1 ? "Restart" : "Next stage",
      ),
    ),
  );
  return box;
}
function Finder() {
  if (!services.length) return null;
  const i = 0;
  const set = (n) =>
    box.lastElementChild.replaceWith(
      cta(services[n].fields.title, url(services[n])),
    );
  const box = h(
    "div",
    { className: "panel" },
    h(
      "label",
      null,
      "What are you looking to do?",
      h(
        "select",
        { onChange: (e) => set(+e.target.value) },
        services
          .map((item) => item.fields.title)
          .map((s, i) => h("option", { value: i, key: s }, s)),
      ),
    ),
    cta(services[i].fields.title, url(services[i])),
  );
  return box;
}
