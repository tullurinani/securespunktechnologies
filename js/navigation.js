function syncContent() {
  records = state.entries;
  brand = group("Settings")[0].fields;
  labels = group("Labels")[0].fields;
  const rows = group("Sections").map((r) => r.fields);
  for (const area of Object.keys(areas))
    practice[area] = rows
      .filter((f) => f.area === area)
      .map((f) =>
        ["intro", "life"].includes(area)
          ? f.body
          : area === "delivery"
            ? [f.number, f.title, f.body]
            : [f.title, f.body],
      );
  stages = practice.lifecycle;
  services = group("Service");
  platforms = group("Technology");
  articles = group("Article");
  categories = [...new Set(articles.map((a) => a.fields.category))].filter(
    Boolean,
  );
  $('link[rel="icon"]').href = asset(brand.favicon || "/favicon.svg");
  const destinations = (list) => list.map((i) => [i.fields.title, url(i)]);
  nav = {
    Company: [
      ["About us", "/about", "Our story, values and offices"],
      ["Core Team", "/core-team", "Meet the people behind our work"],
      ["Technologies", "/technologies", "Identity and engineering tools"],
      [
        "Case studies",
        group("CaseStudy").length
          ? "/about#cases"
          : "https://tullurinani.github.io/securespunk-site/case-studies",
        "Explore our project work",
      ],
      ["Careers", "/careers", "Introduce yourself to our team"],
      ["Contact sales", "/sales", "Staffing, training and development"],
      ["Contact", "/contact-us", "Email, phone and office locations"],
      ["Our journey", "/about#journey"],
      ["Culture", "/about#culture"],
    ],
    Services: [["All services", "/services"], ...destinations(services)],
    Technologies: [["Platforms", "/technologies"], ...destinations(platforms)],
    Industries: practice.industries.map(([s]) => [
      s,
      "/industries?sector=" + encodeURIComponent(s),
    ]),
    Insights: [
      ["All insights", "/insights"],
      ...categories.map((c) => [
        c,
        "/insights?category=" + encodeURIComponent(c),
      ]),
    ],
  };
}
function Header() {
  let mobile = false;
  let leaveTimer;
  function set(name) {
    clearTimeout(leaveTimer);
    header.querySelectorAll(".dropdown").forEach((el, i) => {
      const open = el.dataset.menu === name;
      el.firstChild.setAttribute("aria-expanded", open);
      el.lastChild.hidden = !open;
    });
  }
  function toggle(value) {
    mobile = value;
    const b = $(".hamb", header);
    b.setAttribute("aria-expanded", value);
    b.replaceChildren(h(value ? X : Menu));
    $("nav", header).classList.toggle("shown", value);
    set("");
  }
  function close() {
    toggle(false);
  }
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape") close();
    },
    { signal: view.signal },
  );
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (!header.contains(e.target)) close();
    },
    { signal: view.signal },
  );
  const header = h(
    "header",
    {
      className: "mast",
      onFocusOut: (e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))
          close();
      },
    },
    h(
      "div",
      { className: "wrap barline" },
      h(
        "a",
        { href: "/" },
        h("img", {
          className: "logo",
          src: brand.logo || "/logo.jpg",
          alt: brand.title,
        }),
      ),
      h(
        "button",
        {
          className: "hamb",
          "aria-label": "Navigation",
          "aria-expanded": mobile,
          onClick: () => toggle(!mobile),
        },
        h(mobile ? X : Menu),
      ),
      h(
        "nav",
        { className: mobile ? "shown" : "" },
        h("a", { href: "/" }, "Home"),
        Object.entries(nav).map(([name, list], n) =>
          h(
            "div",
            {
              className: "dropdown",
              key: name,
              "data-menu": name,
              onPointerEnter: (e) => {
                if (
                  e.pointerType === "mouse" &&
                  !mobile
                )
                  set(name);
              },
              onPointerLeave: (e) => {
                if (
                  e.pointerType === "mouse" &&
                  !mobile
                )
                  leaveTimer = setTimeout(() => set(""), 180);
              },
            },
            h(
              "button",
              {
                "aria-expanded": false,
                onClick: (e) =>
                  set(
                    e.currentTarget.getAttribute("aria-expanded") === "true" &&
                      (!e.detail || mobile || e.pointerType === "touch")
                      ? ""
                      : name,
                  ),
              },
              name,
              h(ChevronDown, { size: 13 }),
            ),

            h(
              "div",
              {
                className: name === "Company" ? "tiles company-tiles" : "tiles",
                onClick: close,
                hidden: true,
              },
              h(
                "div",
                { className: "tiles-head" },
                h("span", null, name),
                h(
                  "button",
                  {
                    type: "button",
                    onClick: close,
                    "aria-label": "Close " + name + " menu",
                  },
                  "Close ×",
                ),
              ),
              list.map(([title, path, description], i) =>
                h(
                  "a",
                  { href: path, key: path },
                  h([Fingerprint, Layers, Workflow, ShieldCheck][i % 4], {
                    size: 19,
                  }),
                  h(
                    "span",
                    { className: "tile-copy" },
                    h("strong", null, title),
                    h("small", null, description || "Explore " + title),
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
      cta("Talk to Sales", "/sales"),
    ),
  );
  const utility = h(
    "div",
    { className: "utility" },
    h(
      "div",
      { className: "wrap" },
      [
        ["Careers", "careers"],
        ["Contact Us", "contact-us"],
      ].map(([label, slug]) =>
        h(
          "a",
          {
            href: "/" + slug,
            "aria-current": document.body.dataset.slug === slug ? "page" : null,
            onClick: close,
          },

          label,
        ),
      ),
    ),
  );
  header.querySelector("nav").append(utility);
  const tech = header.querySelector("[data-menu=Technologies]");
  if (brand.technologyLayout === "tabs") {
    tech.replaceWith(
      h(
        "a",
        {
          href: "/technologies",
          "aria-current":
            document.body.dataset.kind === "Technology" ||
            document.body.dataset.slug === "technologies"
              ? "page"
              : null,
          onClick: close,
        },
        "Technologies",
      ),
    );
  } else {
    const panel = technologyMenu();
    panel.hidden = true;
    tech.lastChild.replaceWith(panel);

    panel.onclick = (e) => {
      if (e.target.closest("a")) close();
    };
    tech.firstChild.setAttribute("aria-controls", "platformMenu");
    panel.id = "platformMenu";
  }
  return header;
}
function Footer() {
  const columns = {
    Company: [
      ["About Us", "/about"],
      ["Core Team", "/core-team"],
      ["Our journey", "/about#journey"],
      ["Life at Securespunk", "/about#culture"],
    ],
    Services: nav.Services.slice(1),
    Technologies: nav.Technologies.slice(1),
    Resources: [
      ["Insights", "/insights"],
      ["Industries", "/industries"],
      ["FAQs", "/faq"],
      ["Sitemap", "/sitemap"],
    ],
    Connect: [
      ["Contact Us", "/contact-us"],
      ["Contact sales", "/sales"],
      ["LinkedIn ↗", brand.social],
      ["Careers", "/careers"],
      ["Office location", "/contact-us#office"],
    ],
  };
  return h(
    "footer",
    null,
    h(
      "div",
      { className: "wrap" },
      h("img", {
        className: "logo",
        src: brand.logo || "/logo.jpg",
        alt: brand.title,
      }),
      p(brand.body),
      h(
        "div",
        { className: "footgrid" },
        Object.entries(columns).map(([title, links]) =>
          h(
            "div",
            { key: title },
            h("strong", null, title),
            links.map(([s, path]) => h("a", { key: path, href: path }, s)),
          ),
        ),
      ),
      h(
        "p",
        null,
        brand.copyright
          .replaceAll("{year}", new Date().getFullYear())
          .replaceAll("{legal}", brand.legal)
          .replaceAll("{cin}", brand.cin),
      ),
      h(
        "div",
        { className: "actions" },
        group("Page")
          .filter((i) =>
            [
              "privacy",
              "recruitment-privacy",
              "cookies",
              "terms",
              "accessibility",
            ].includes(i.slug),
          )
          .map((i) => h("a", { key: i.slug, href: url(i) }, i.fields.title)),
      ),
    ),
  );
}

