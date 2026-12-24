function route() {
  view.abort();
  view = new AbortController();
  const path = document.body.dataset.route || "home";
  const anchor = location.hash.slice(1);
  activePath = path + location.search;
  params = new URLSearchParams(location.search);
  syncContent();
  if (path === "contact-us" && params.has("topic")) {
    location.replace(linkFor("/sales" + location.search + "#enquiry"));
    return;
  }
  // Accept bookmarks created by the earlier hash router, then navigate to the real page.
  if (path === "home" && anchor) {
    const [legacy, legacyAnchor] = anchor.split("#");
    const [legacyPage, legacyQuery] = legacy.split("?");
    const targetPath = legacyPage === "home" ? "/" : "/" + legacyPage;
    if (records.some(r => r.visible && routes[r.kind] && url(r) === targetPath)) {
      location.replace(linkFor(targetPath + (legacyQuery ? "?" + legacyQuery : "") + (legacyAnchor ? "#" + legacyAnchor : "")));
      return;
    }
  }
  document.documentElement.classList.toggle("night", state.theme === "dark");
  document.body.className = "site";
  root.replaceChildren();
  scrollTo({ top: 0, behavior: "instant" });

  currentPage = records.find(
    (r) =>
      routes[r.kind] &&
      r.visible &&
      url(r) === (path && path !== "home" ? "/" + path : "/"),
  );
  if (!currentPage) {
    root.append(
      Header(),
      h(
        "main",
        { className: "wrap chapter" },
        h("h1", null, "Page unavailable"),
        cta("Home", "/"),
      ),
      Footer(),
    );
    return;
  }
  const { fields: f, slug, kind } = currentPage;
  Object.assign(document.body.dataset, { slug, kind });
  document.title =
    f.seoTitle || labelFor(f.title).replace(/\s+/g, " ") + " | " + brand.title;
  $('meta[name="description"]').content = f.seoDescription || labelFor(f.body);
  const main = h(
    "main",
    { id: "main", tabIndex: -1 },
    PublicPage({ item: currentPage }),
  );
  sectionList(main).forEach(({ node, key }) => {
    if ((f.hiddenSections||[]).includes(key)) node.remove();
  });
  if(['industries','insights'].includes(slug)){
    for(const old of main.querySelectorAll('h3')){
      const n=document.createElement('h2');n.className='listSubtitle '+old.className;n.append(...old.childNodes);old.replaceWith(n);
    }
  }
  const skip = h("a", { className: "jump", href: "#main" }, "Skip to content");
  skip.onclick = (e) => {
    e.preventDefault();
    main.focus();
  };
  root.append(skip, Header(), main, Footer());
  for(const a of root.querySelectorAll('a[href]')){
    if(!a.href.startsWith(siteRoot.href))continue;
    const route='/'+a.href.slice(siteRoot.href.length).split(/[?#]/)[0].replace(/index\.html$/,'').replace(/\/$/,'');
    if(hiddenRoute(route)) (a.closest('.offerCard')||a).remove();
  }
  if(!f.seoTitle)document.title=document.querySelector('meta[property="og:title"]')?.content||document.title;
  const desc=document.querySelector('meta[property="og:description"]');
  if(desc&&!f.seoDescription)document.querySelector('meta[name=description]').content=desc.content;

  if (!reduced.matches) {
    main.animate([{ opacity: 0.83 }, { opacity: 1 }], {
      duration: 180,
      easing: "ease-out",
    });
    const io = new IntersectionObserver((entries) =>
      entries.forEach(({ target, isIntersecting }) => {
        if (isIntersecting) {
          target.animate(
            [
              { opacity: 0.6, transform: "translateY(12px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 340, easing: "ease-out" },
          );
          io.unobserve(target);
        }
      }),
    );
    main.querySelectorAll(".chapter, .salesList article, .techExplorer, .salesLinks, .businessCard, .offerCard, .refreshProcess li, .refreshCTA, .staffExplorer").forEach((el) => io.observe(el));
    view.signal.addEventListener("abort", () => io.disconnect());
  }
  if (anchor)
    requestAnimationFrame(() =>
      document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" }),
    );
}
route();
