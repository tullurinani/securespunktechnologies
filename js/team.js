function memberCard({
  name,
  designation,
  biography,
  portrait,
  isSample,
  linkedin,
  experience,
  expertise,
  certifications,
}) {
  return h(
    "article",
    { className: "person", tabIndex: 0 },
    h(
      "div",
      { className: "portrait mono" },
      h("div", { className: "backdrop" }),
      h(
        "div",
        { className: "cutout" },
        portrait
          ? h("img", {
              loading: "lazy",
              width: 560,
              height: 560,
              src: portrait,
              alt: name,
            })
          : h(
              "span",
              { className: "initials" },
              name
                .trim()
                .split(/\s+/)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase(),
            ),
      ),
    ),
    h("h3", null, name),
    h("b", null, designation),
    p(biography),
    p(experience),
    p(expertise),
    p(certifications),
    linkedin && h("a", { href: linkedin }, "LinkedIn ↗"),
    isSample && h("span", { className: "sample" }, "Fictional sample"),
  );
}
function Team() {
  const shown = records.filter(
    (member) => member.kind === "Team" && member.visible === true,
  );
  return frag(
    h("small", null, brand.title),
    h("h2", null, "Meet the team"),
    h(
      "div",
      { className: "peopleGrid" },
      shown.map((m) => memberCard(m.fields)),
    ),
  );
}
