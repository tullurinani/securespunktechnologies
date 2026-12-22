function Extras() {
  const box = h("div", { className: "tools" }),
    theme = h("button", { className: "plain" }),
    help = h(
      "button",
      { className: "plain", "aria-expanded": false },
      h(MessageCircle),
      "Ask Securespunk",
    );
  const input = h("input", {
      "aria-label": "Ask Securespunk",
      placeholder: "How can I apply?",
    }),
    results = h("div", { "aria-live": "polite" });
  const panel = h(
    "section",
    { className: "wrap panel" },
    h("h2", null, "How can we help?"),
    p("Search published information locally. Avoid personal details."),
    input,
    h(
      "div",
      { className: "actions" },
      ["IAM", "Training", "Careers", "Contact"].map((s) =>
        h(
          "button",
          {
            onClick: () => {
              input.value = s;
              search();
              input.focus();
            },
          },
          s,
        ),
      ),
    ),
    results,
  );
  function paint() {
    const dark = state.theme === "dark";
    document.documentElement.classList.toggle("night", dark);
    theme.replaceChildren(
      h(dark ? Sun : Moon),
      dark ? "Light mode" : "Dark mode",
    );
  }
  paint();
  theme.onclick = () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    paint();
    save();
  };
  box.append(
    h(
      "div",
      { className: "wrap actions" },
      theme,
      help,
      h("a", { href: "/cookies" }, "Privacy settings"),
    ),
  );
  help.onclick = () => {
    const on = !panel.isConnected;
    help.setAttribute("aria-expanded", on);
    help.replaceChildren(h(on ? X : MessageCircle), "Ask Securespunk");
    if (on) {
      box.append(panel);
      input.focus();
    } else panel.remove();
  };
  panel.onkeydown = (e) => {
    if (e.key === "Escape") {
      help.click();
      help.focus();
    }
  };
  input.oninput = search;
  function search() {
    const q = input.value,
      items = records
        .filter(
          (r) =>
            r.visible &&
            (routes[r.kind] || ["FAQ", "Job", "Team"].includes(r.kind)),
        )
        .map((r) => ({
          ...r,
          fields: {
            ...r.fields,
            title: r.fields.title || r.fields.name || "",
            body:
              r.fields.body || r.fields.description || r.fields.biography || "",
          },
        }));
    const words = q
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter(
        (s) =>
          s.length > 1 &&
          ![
            "and",
            "what",
            "how",
            "your",
            "the",
            "can",
            "are",
            "does",
            "for",
            "you",
            "where",
          ].includes(s),
      )
      .map(
        (s) =>
          ({
            jobs: "careers",
            job: "careers",
            apply: "careers",
            resume: "careers",
            iam: "identity",
            email: "contact",
            offices: "contact",
            india: "contact",
          })[s] || s,
      );
    const answers = items
      .map((i) => ({
        i,
        score: words.reduce(
          (n, w) =>
            n +
            (i.fields.title.toLowerCase().includes(w)
              ? 4
              : (i.fields.body || "").toLowerCase().includes(w)
                ? 1
                : 0),
          0,
        ),
      }))
      .filter((x) => x.score)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);

    results.replaceChildren(
      ...answers.map(({ i }) =>
        h(
          "article",
          null,
          h(
            "a",
            {
              className: "row",
              href:
                { FAQ: "/faq", Job: "/careers", Team: "/core-team" }[i.kind] ||
                url(i),
            },
            i.fields.title,
            " →",
          ),
          p(i.fields.body),
        ),
      ),
    );
    if (q && !answers.length)
      results.append(
        h(
          "p",
          null,
          "No matching information. ",
          h("a", { href: "/faq" }, "Browse FAQs"),
          " or ",
          h("a", { href: "/contact-us" }, "ask our team"),
          ".",
        ),
      );
  }
  return box;
}
