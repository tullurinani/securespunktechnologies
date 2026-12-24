function syncContent() {
  records = state.entries;
  brand = {...group("Settings")[0].fields};
  if(!brand.showPhone){delete brand.phone; delete brand.salesPhone}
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
      ["Our clients","/clients","Explore client relationships"],
      ["Core Team", "/core-team", "Meet the people behind our work"],
      ["Technologies", "/technologies", "Identity and engineering tools"],
      ...(group("CaseStudy").length ? [["Case studies","/about#cases","Explore our project work"]] : []),
      ["Careers", "/careers", "Introduce yourself to our team"],
      ["Let’s Connect", "/sales", "Staffing, training and development"],
      ["Contact", "/contact-us", "Email and office location"],
      ["Our journey", "/about#journey"],
      ["Culture", "/about#culture"],
    ],
    Services: [["All services", "/services"], ...serviceOffers().map(([,title,body,href])=>[title,href,body])],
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
  if(Array.isArray(brand.companyMenu)){
    const options=new Map(nav.Company.map(entry=>[entry[1].split(/[/#]/).pop(),entry]));
    for(const r of group("Page"))if(!options.has(r.slug))options.set(r.slug,[r.fields.title,url(r)]);
    nav.Company=[...new Set(brand.companyMenu)].map(key=>options.get(key)).filter(Boolean);
  }
  for (const k of Object.keys(nav)) {
    nav[k]=nav[k].filter(([,u])=>!hiddenRoute(u));
    if (!nav[k].length || (k!=="Company" && hiddenRoute("/"+k.toLowerCase()))) delete nav[k];
  }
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
          width:190,height:66,src: brand.logo || "/logo.jpg",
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
      cta("Let's Connect", "/sales"),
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
  if (!tech) return header;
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
// Keep public contact routes and dial links consistent across pages.
function phoneHref(value) {
  const compact = String(value).replace(/[^+0-9]/g, "");
  return "tel:" + (/^\d{10}$/.test(compact) ? "+91" + compact : compact);
}
function letterIcon({size = 18} = {}) {
  return h("svg", {width:size, height:size, viewBox:"0 0 24 24", fill:"none",
    stroke:"currentColor", strokeWidth:1.8, strokeLinejoin:"round","aria-hidden":true},
    h("path",{d:"M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2 6l10 7 10-7"}));
}
function Footer() {
  const links = [
    ["Our clients", "/clients"], ["FAQs", "/faq"], ["Privacy", "/privacy"], ["Recruitment privacy", "/recruitment-privacy"],
    ["Terms", "/terms"], ["Cookies", "/cookies"], ["Accessibility", "/accessibility"], ["Sitemap", "/sitemap"],
  ];
  const copyright = brand.copyright.replaceAll("{year}",new Date().getFullYear())
    .replaceAll("{legal}",brand.legal).replaceAll("{cin}",brand.cin);
  return h("footer",{className:"siteFoot"},
    h("div",{className:"wrap"},
      h("div",{className:"footMain"},
        h("a",{className:"footBrand",href:"/"},
          h("img",{src:brand.favicon || "/favicon.svg",alt:"",width:36,height:36}),
          brand.title),
        h("div",{className:"footWays"},
          h("a",{href:"mailto:"+brand.email},h(letterIcon),brand.email),
          brand.phone && h("a",{href:phoneHref(brand.phone)},h(Phone,{size:17}),brand.phone),
          brand.social && h("a",{href:brand.social},"LinkedIn", h(ArrowUpRight,{size:15}))),
        Extras()),
      h("div",{className:"footBase"},
        h("span",null,copyright),
        h("div",{className:"footLinks"}, links.map(([text,href])=>h("a",{href},text))))));
}
