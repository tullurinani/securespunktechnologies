function domains() {
  const map = new Map();
  for (const item of platforms) {
    const name = item.fields.domain || "Other platforms";
    if (!map.has(name)) map.set(name, []);
    map.get(name).push(item);
  }
  return [...map];
}
function platformIcon(name) {
  return (
    {
      "Identity governance": ShieldCheck,
      "Workforce access": Users,
      "Privileged & cloud access": KeyRound,
      "Customer identity": Fingerprint,
    }[name] || Layers
  );
}
function platformTitle(r) {
  return r.slug === "sailpoint-isc" &&
    r.fields.title === "SailPoint Identity Security Cloud"
    ? "SailPoint ISC"
    : r.fields.title;
}
function technologyMenu() {
  return h(
    "div",
    { className: "techMenu" },
    h(
      "div",
      { className: "menuHeading" },
      h("strong", null, "Identity technologies"),
      h(
        "a",
        { href: "/technologies" },
        "Explore all technologies",
        h(ArrowUpRight),
      ),
    ),
    h(
      "div",
      { className: "menuGroups" },
      domains().map(([name, items]) =>
        h(
          "section",
          null,
          h("div", { className: "domainName" }, h(platformIcon(name)), name),
          items.map((r) =>
            h("a", { href: url(r) }, platformTitle(r), h(ArrowUpRight)),
          ),
        ),
      ),
    ),
    h(
      "div",
      { className: "menuBottom" },
      h("span", null, "Need help choosing a platform?"),
      h("a", { href: "/sales" }, "Contact sales", h(ArrowRight)),
    ),
  );
}
function platformExplorer() {
  const options = ["All platforms", ...domains().map(([name]) => name)];
  const choices = h("div", {
    className: "techFilters",
    role: "group",
    "aria-label": "Filter by IAM domain",
  });
  const results = h("div", { className: "techResults", "aria-live": "polite" });
  function filter(which) {
    [...choices.children].forEach((el, i) =>
      el.setAttribute("aria-pressed", i === which),
    );
    const list = platforms.filter(
      (t) =>
        !which || (t.fields.domain || "Other platforms") === options[which],
    );
    results.replaceChildren(
      ...list.map((r) =>
        h(
          "a",
          { href: url(r), className: "techCard" },
          h(
            "div",
            { className: "techMeta" },
            h(platformIcon(r.fields.domain)),
            r.fields.domain || "Other platforms",
            h(ArrowUpRight),
          ),
          h("h3", null, platformTitle(r)),
          p(r.fields.body),
        ),
      ),
    );
  }
  options.forEach((name, i) =>
    choices.append(
      h("button", { type: "button", onClick: () => filter(i) }, name),
    ),
  );
  filter(0);
  return h("section", { className: "techExplorer" }, choices, results);
}
function businessCard() {
  const email = brand.salesEmail || brand.businessEmail || brand.email,
    phone = brand.salesPhone || brand.phone;
  return h(
    "aside",
    { className: "businessCard" },
    h("small", null, "Sales enquiries"),
    h("h2", null, brand.salesContactName || "Contact sales"),
    p(
      "Email your requirements or call us to discuss your project, team size and timeline.",
    ),
    h(
      "a",
      { href: "mailto:" + email + "?subject=Sales%20enquiry" },
      email,
      h(ArrowUpRight),
    ),
    phone && h("a", { href: phoneHref(phone) }, h(Phone), phone),
    h("a", { href: "/sales#enquiry" }, "Send a business enquiry", h(ArrowRight)),
    p(brand.location),
    h("a", { href: "/contact-us#office" }, "Office details", h(ArrowRight)),
  );
}
function salesView(item) {
  const f = item.fields,
    email = brand.salesEmail || brand.businessEmail || brand.email;
  return frag(
    h(
      "section",
      { className: "hero businessHero" },
      h(
        "div",
        { className: "wrap" },
        h(
          "div",
          null,
          h("small", null, "Sales enquiries"),
          h("h1", null, f.title),
          p(f.body),
          f.image &&
            h("img", { className: "featureImage", src: f.image, alt: f.title }),
        ),
        businessCard(),
      ),
    ),
    h(
      "div",
      { className: "wrap contentArea salesArea" },
      h(
        "section",
        null,
        h("h2", null, "How can we help?"),
        h(
          "div",
          { className: "salesList" },
          group("Block")
            .filter((r) => r.fields.page === "sales")
            .map(({ fields: g }, i) =>
              h(
                "article",
                null,
                h([Users, Layers, Code, ShieldCheck][i % 4]),
                g.image &&
                  h("img", {
                    className: "featureImage",
                    src: g.image,
                    alt: g.title,
                  }),
                h("h3", null, g.title),
                p(g.body),
                h(
                  "a",
                  {
                    href:
                      "mailto:" +
                      email +
                      "?subject=" +
                      encodeURIComponent(g.title) +
                      "&body=" +
                      encodeURIComponent(
                        "Hello Securespunk,\n\nWe are interested in " +
                          g.title +
                          ".\n\nCompany: \nPlatform or technology: \nRequirements: \nTimeline: \nContact details: ",
                      ),
                  },
                  "Email requirements",
                  h(ArrowUpRight),
                ),
              ),
            ),
        ),
      ),
      h(
        "section",
        { className: "salesLinks" },
        cta("Explore all technologies", "/technologies"),
        cta("Careers", "/careers", true),
      ),
    ),
  );
}
