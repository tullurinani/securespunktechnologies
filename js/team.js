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
  let profile = "";
  if (linkedin?.trim()) {
    try {
      const value = linkedin.trim();
      const u = new URL(/^https?:/i.test(value) ? value : "https://" + value);
      if (/^https?:$/.test(u.protocol) && /(^|\.)linkedin\.com$/i.test(u.hostname) && /^\/in\/[^/]+/i.test(u.pathname) && !u.username && !u.password && !u.port) {
        u.protocol = "https:";
        profile = u.href;
      }
    } catch {}
  }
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
              (name||designation||"SST")
                .trim()
                .split(/\s+/)
                .map((w) => w[0])
                .slice(0, 2)
                .join("")
                .toUpperCase(),
            ),
      ),
    ),
    name && h("h3", null, profile
      ? h("a", {className:"memberName",href:profile,target:"_blank",rel:"noopener noreferrer","aria-label":name+" on LinkedIn (opens in a new tab)"},name)
      : h("span",{className:"memberName"},name)),
    designation && h("b", null, designation),
    biography && p(biography),
    experience && p(experience),
    expertise && p(expertise),
    certifications && p(certifications),
    isSample && h("span", { className: "sample" }, "Fictional sample"),
  );
}
function Team() {
  const shown = records.filter(
    (member) => member.kind === "Team" && member.visible === true && Object.entries(member.fields).some(([key,val])=>key!=="isSample" && val),
  );
  if(!shown.length)return frag();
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
