const p = (s) => s && h("p", null, s),
  frag = (...children) => h(Fragment, null, ...children);
const cta = (title, href, outline = false) =>
  h(
    "a",
    { className: "btn" + (outline ? " outline" : ""), href },
    title,
    h(ArrowUpRight, { size: 18 }),
  );
const grid = (cards) => h("div", { className: "collection" }, cards);
const section = (label, title, body, id) =>
  h(
    "section",
    { className: "chapter", id },
    h("small", null, label),
    h("h2", null, title),
    body,
  );
const paragraphs = (list) => list.map((s) => h("p", { key: s }, s));
const faqItem = (q, a) => h("details", { key: q }, h("summary", null, q), p(a));
function cards(list) {
  return grid(
    list.map(({ fields: f, ...item }, i) =>
      h(
        "a",
        { href: url(item), key: item.slug },
        h([Fingerprint, ShieldCheck, Workflow, Server, Users, Code][i % 6], {
          size: 30,
        }),
        h("small", null, f.category || f.short || ""),
        h("h3", null, f.title),
        p(f.body),
        h("strong", null, "Learn more →"),
      ),
    ),
  );
}
const life = () =>
  section(
    "Our culture",
    "Life at Securespunk",
    paragraphs(practice.life),
    "culture",
  );
const delivery = () =>
  h(
    "ol",
    { className: "steps" },
    practice.delivery.map(([n, s, d]) =>
      h("li", { key: s }, h("strong", null, n), h("h3", null, s), p(d)),
    ),
  );
function Industries() {
  if (!practice.industries.length) return frag();
  const index = Math.max(
    0,
    practice.industries.findIndex(([s]) => s === params.get("sector")),
  );
  const set = (i) => {
    params.set("sector", practice.industries[i][0]);
    const next = Industries();
    box.replaceWith(next);
    next.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
  };
  const [title, body] = practice.industries[index];
  const box = h(
    "div",
    { className: "pair" },
    h(
      "div",
      null,
      practice.industries.map(([s], i) =>
        h(
          "button",
          {
            className: "row",
            key: s,
            "aria-pressed": index === i,
            onClick: () => set(i),
          },
          s,
          h(ArrowRight, { size: 18 }),
        ),
      ),
    ),
    h(
      "div",
      { className: "panel dark", "aria-live": "polite" },
      h(Building2, { size: 42 }),
      h("h3", null, title),
      p(body),
      cta(
        "Discuss this use case",
        enquiryLink(title),
      ),
    ),
  );
  return box;
}
function Insights() {
  const category = categories.includes(params.get("category"))
    ? params.get("category")
    : "All";
  function set(s) {
    params.set("category", s);
    const after = Insights();
    box.replaceWith(after);
    after.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
  }
  const box = h(
    "div",
    null,
    h(
      "div",
      { className: "choices" },
      ["All", ...categories].map((s) =>
        h(
          "button",
          { key: s, "aria-pressed": category === s, onClick: () => set(s) },
          s,
        ),
      ),
    ),
    cards(
      articles.filter(
        (a) => category === "All" || a.fields.category === category,
      ),
    ),
  );
  return box;
}
function Body({ item }) {
  const { slug, kind, fields: f } = item;
  const intro = section(
    "Who we are",
    "Identity Security Expertise Built Around Your Business",
    h(
      "div",
      { className: "pair" },
      h(
        "div",
        null,
        paragraphs(practice.intro),
        slug === "home" && cta("About us", "/about"),
      ),
      h(Sphere),
    ),
  );
  const process = section(
      "Our delivery model",
      "Developing Talent. Delivering Expertise.",
      delivery(),
    ),
    iam = !stages.length ? frag() : section(
      "Interactive walkthrough",
      stages.length === 11
        ? "Follow an identity through 11 stages"
        : "Follow an identity through " + stages.length + " stages",
      h(IAM),
      "lifecycle",
    );
  const discuss = cta(
    "Talk to our experts",
    enquiryLink(f.title),
  );
  if (kind === "Service")
    return frag(
      slug === "workforce-solutions" &&
        section(
          "IAM workforce solutions",
          "Extend Your Team with Specialized IAM Professionals",
          frag(
            p(
              "Our professionals develop platform-specific knowledge through structured training and practical experience. Tell us which skills your project needs so we can discuss availability.",
            ),
            cta("Request IAM Professionals", "#request"),
          ),
        ),
      section(
        "Our approach",
        "What a project can involve",
        h(
          "ol",
          { className: "steps" },
          f.steps.map((s, i) =>
            h("li", { key: s }, h("strong", null, "0" + (i + 1)), p(s)),
          ),
        ),
      ),
      section("Example", "In practice", frag(p(f.example), discuss)),
      slug === "identity-access-management" &&
        frag(
          section(
            "Identity and access management services",
            "From planning to daily operations",
            frag(
              p(
                "Every organization needs to decide who can use its applications, what permissions people hold and when that access should change or be removed.",
              ),
              cards(services.slice(1, 5)),
            ),
          ),
          iam,
        ),
      slug === "workforce-solutions" &&
        section(
          "Business enquiry",
          "Request IAM Professionals",
          h(Enquiry, { type: "workforce" }),
          "request",
        ),
      services.indexOf(item) < 6 &&
        section(
          "Our technology teams",
          "Identity platforms",
          platformExplorer(),
        ),
      cta("All services", "/services", true),
    );
  if (kind === "Technology")
    return frag(
      section("The challenge", "Business problem", p(f.problem)),
      section(
        "Platform capabilities",
        f.short,
        frag(
          p(f.domain),
          h(
            "div",
            { className: "choices" },
            f.capabilities.map((s) => h("span", { key: s }, s)),
          ),
        ),
      ),
      grid(
        [
          ["Implementation", f.implementation],
          ["Integration", f.integration],
          ["Lifecycle example", f.example],
        ].map(([t, d]) => h("article", { key: t }, h("h3", null, t), p(d))),
      ),
      section(
        "FAQ",
        "Common questions",
        frag(
          faqItem(f.question, f.answer),
          faqItem("How can we get started?", f.implementation),
          h("a", { href: f.source }, "Platform documentation ↗"),
        ),
      ),
      discuss,
    );
  if (kind === "Article")
    return frag(
      h(
        "div",
        { className: "cover" },
        h(
          "div",
          null,
          h(
            "strong",
            null,
            f.category +
              " · " +
              Math.ceil(
                [f.body, f.example, f.action].join(" ").split(/\s+/).length /
                  200,
              ) +
              " min read",
          ),
          f.author && p(f.author),
          f.date && h("time", null, f.date),
        ),
        h(
          [Fingerprint, ShieldCheck, Workflow, Server][
            articles.indexOf(item) % 4
          ],
          { size: 94, role: "img", "aria-label": f.title },
        ),
      ),
      section(f.category, "A practical example", p(f.example)),
      section("Apply the idea", "What to try", p(f.action)),
      section(
        "Continue reading",
        "Related insights",
        cards(
          articles
            .filter((a) => a !== item)
            .sort(
              (a, b) =>
                Number(b.fields.category === f.category) -
                Number(a.fields.category === f.category),
            )
            .slice(0, 3),
        ),
      ),
    );
  switch (slug) {
    case "home":
      return frag(
        h(
          "div",
          { className: "facts" },
          (
            practice.statistics || [
              ["2022", "Established"],
              ["03", "Core identity platforms"],
              ["Hyderabad", "Telangana, India"],
              ["IAM", "Primary practice"],
            ]
          ).map(([s, d]) => h("div", { key: s }, h("b", null, s), d)),
        ),
        intro,
        section(
          "Our services",
          "Identity security and technology services",
          frag(
            offerCards(serviceOffers()),
            cta("All services", "/services", true),
          ),
        ),
        section(
          "Core technologies",
          "Specialized Expertise in Enterprise Identity Platforms",
          frag(
            cards(platforms.slice(0, 3)),
            cta("Explore all technologies", "/technologies", true),
          ),
        ),
        process,
        section(
          "Why Securespunk",
          "How we work with you",
          grid(
            practice.reasons.map(([s, d]) =>
              h("article", { key: s }, h("h3", null, s), p(d)),
            ),
          ),
        ),
        section("Industries", "How access needs vary by industry", h(Industries)),
        life(),
        section(
          "Careers",
          "Build Your Career in Identity Security",
          cta("Explore careers", "/careers"),
        ),
        section(
          "Insights",
          "Identity security essentials",
          cards(articles.slice(0, 3)),
        ),
        section("Business enquiry", "Let’s Start a Conversation", h(Enquiry)),
      );
    case "core-team":
      return h(Team);
    case "about":
      return frag(
        intro,
        section(
          "Our journey",
          "From Hyderabad to enterprise IAM",
          frag(
            h("h3", null, "22 March 2022"),
            p(brand.legal + " was incorporated in Telangana. CIN " + brand.cin),
            h("h3", null, "Today"),
            p(
              "Our teams specialize in SailPoint IdentityIQ, SailPoint Identity Security Cloud and Saviynt.",
            ),
          ),
          "journey",
        ),
        life(),
        process,
      );
    case "services":
      return frag(
        h(Finder),
        section("Our services", "Explore our practice", cards(services)),
        iam,
      );
    case "technologies":
      return platformExplorer();
    case "industries":
      return h(Industries);

    case "insights":
      return h(Insights);
    case "faq":
      return frag(group("FAQ").map((i) => faqItem(i.fields.title, i.fields.body)),
        h("div",{className:"actions supportActions"},cta("Apply now","/careers#apply"),
          cta("Send a business enquiry",enquiryLink(),true)));
    case "recruitment-privacy":
      return section("Recruitment","Questions about your application",
        frag(p("Include your application ID so our team can find your submission. Please leave out passwords, bank details and identity documents."),
          h("div",{className:"actions"},cta(brand.careersEmail,"mailto:"+brand.careersEmail),cta("Careers","/careers",true))));
    case "privacy":
    case "accessibility":
    case "terms":
    case "cookies":
      return h("div",{className:"actions supportActions"},cta(brand.email,"mailto:"+brand.email),
        brand.phone && cta(brand.phone,phoneHref(brand.phone),true));
    case "sitemap":
      return ["Page", "Service", "Technology", "Article"].map((k) =>
        h(
          "div",
          { key: k },
          h("h2", null, k === "Technology" ? "Technologies" : k + "s"),
          group(k).map((i) =>
            h(
              "a",
              { key: i.slug, href: url(i), className: "row" },
              i.fields.title,
            ),
          ),
        ),
      );
    default:
      return cta("Contact us", "/contact-us");
  }
}
function PublicPage({ item }) {
  const page=renderContent({item});
  const heading=page.querySelector?.("h1");
  const intro=page.querySelector?.(".refreshHero p,.bizInfo>p,.clientBanner p,.hero p");
  if(heading&&item.fields.heroHeading&&heading.textContent!==item.fields.heroHeading)heading.textContent=item.fields.heroHeading;
  if(intro&&item.fields.heroIntroduction)intro.textContent=item.fields.heroIntroduction;
  if(["services","technologies","corporate-training","workforce-solutions"].includes(item.slug)){
    const extra=additional(item);
    if(extra.childNodes.length)return frag(page,h("div",{className:"wrap contentArea"},extra));
  }
  return page;
}
function renderContent({ item }) {
  if (item.slug === "clients") return clientsView(item.fields);
  if (item.slug === "contact-us") return refreshedContact(item);
  if (item.slug === "sales") return refreshedSales(item);
  if (item.slug === "services") return serviceLanding(item);
  if (item.slug === "workforce-solutions") return staffingPage(item);
  if (item.slug === "corporate-training") return trainingPage(item);
  if (item.slug === "technologies") return technologyLanding(item);
  if (item.kind === "Technology" || item.kind === "Service") return refreshedDetail(item);
  if (item.slug === "careers") return Careers({ item });
  const directory = item.slug === "core-team";
  const home = item.slug === "home",
    f = item.fields;
  return frag(
    h(
      "section",
      {
        className:
          "hero " + (home ? "front" : directory ? "teamHero" : "inside"),
      },
      h(
        "div",
        { className: "wrap " + (home ? "split" : "") },
        h(
          "div",
          null,
          home
            ? h("small", null, "Identity security · Technology · Consulting")
            : directory
              ? frag(
                  h(
                    "div",
                    { className: "crumb" },
                    h("a", { href: "/" }, "Home"),
                    " / ",
                    h("a", { href: "/about" }, "Company"),
                    " / Core Team",
                  ),
                  h("small", null, "Our people"),
                )
              : h(
                  "a",
                  { href: "/" },
                  "Home / " +
                    (item.kind === "Page"
                      ? ({"insights":"Insights","about":"About us","industries":"Industries","faq":"FAQs","privacy":"Privacy","recruitment-privacy":"Recruitment privacy","accessibility":"Accessibility","cookies":"Cookies","terms":"Terms","sitemap":"Sitemap"}[item.slug] || f.title)
                      : f.category || item.kind),
                ),
          h("h1", null, f.title),
          directory ? paragraphs(f.body.split(/\n\s*\n/)) : p(f.body),
          home &&
            h(
              "div",
              { className: "actions" },
              cta("Explore Our Services", brand.primaryButtonLink),
              cta("Talk to Our Experts", brand.secondaryButtonLink, true),
            ),
        ),
        directory ? h(Sphere) : home && h(Network),
      ),
    ),
    h(
      "div",
      { className: "wrap contentArea" },
      item.fields.image &&
        h("img", {
          className: "featureImage",
          src: item.fields.image,
          alt: item.fields.title,
        }),
      h(Body, { item }),
      additional(item),
    ),
  );
}

function additional(item) {
  const parts = [];
  const { slug } = item;
  if (slug === "about") {
    if (brand.mission)
      parts.push(section("Our mission", "Mission", p(brand.mission)));
    if (brand.vision)
      parts.push(section("Our vision", "Vision", p(brand.vision)));
  }
  for (const [kind, label, title, page, id] of [
    ["Testimonial", "Perspectives", "Testimonials", "home", "testimonials"],
    ["Gallery", "Life at work", "Gallery", "about", "gallery"],
    ["Office", "Locations", "Other offices", "contact-us", "locations"],
    ["CaseStudy", "Our work", "Case studies", "about", "cases"],
  ]) {
    const list = group(kind);
    if (slug === page && list.length)
      parts.push(
        section(
          label,
          title,
          grid(
            list.map(({ fields: f }) =>
              h(
                "article",
                null,
                f.image && h("img", { src: f.image, alt: f.title }),
                h("h3", null, f.title),
                p(f.relationship),
                p(f.body),
                p(f.outcome),
                p(f.attribution),
                f.phone && h("a", { href: phoneHref(f.phone) }, f.phone),
                f.map && h("a", { href: f.map }, "Directions"),
              ),
            ),
          ),
          id,
        ),
      );
  }
  for (const { fields: f } of group("Block"))
    if (f.page === slug)
      parts.push(
        section(
          brand.title,
          f.title,
          frag(
            f.image &&
              h("img", {
                className: "featureImage",
                src: f.image,
                alt: f.title,
              }),
            p(f.body),
          ),
        ),
      );
  return frag(...parts);
}
function sectionList(main) {
  return [...main.querySelectorAll(".hero,.contentArea > *,.refreshContent>.refreshSection,.clientWall,.clientTalk,.clientBanner,.bizStage")].map((node, i) => {
    const name = node.matches(".hero")
      ? "Hero"
      : node.matches(".facts")
        ? "Statistics"
        : node.matches(".peopleGrid")
          ? "Team cards"
          : node.querySelector("h2,summary")?.textContent ||
            node.querySelector("small")?.textContent ||
            node.textContent.trim().slice(0, 55) ||
            "Image";
    return { node, name, key: node.id || node.classList[0] + "-" + i };
  });
}
