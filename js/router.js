function route() {
  view.abort();
  view = new AbortController();
  const [target, anchor] = location.hash.slice(1).split("#"),
    [path, query] = target.split("?");
  activePath = target || "home";
  params = new URLSearchParams(query);
  syncContent();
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
    if (f.hiddenSections.includes(key)) node.remove();
  });
  const skip = h("a", { className: "jump", href: "#main" }, "Skip to content");
  skip.onclick = (e) => {
    e.preventDefault();
    main.focus();
  };
  root.append(skip, Header(), main, Footer(), Extras());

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
              { opacity: 0.7, transform: "translateY(10px)" },
              { opacity: 1, transform: "none" },
            ],
            { duration: 340, easing: "ease-out" },
          );
          io.unobserve(target);
        }
      }),
    );
    main.querySelectorAll(".chapter").forEach((el) => io.observe(el));
    view.signal.addEventListener("abort", () => io.disconnect());
  }
  if (anchor)
    requestAnimationFrame(() =>
      document.getElementById(anchor)?.scrollIntoView({ behavior: "instant" }),
    );
}
addEventListener("hashchange", route);
route();
