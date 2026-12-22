function Sphere() {
  const canvas = h("canvas", {
    className: "sphere",
    width: 720,
    height: 620,
    "aria-label": "Connected identities across a rotating network sphere",
  });
  queueMicrotask(() => {
    if (!canvas.isConnected) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia(
      "(prefers-reduced-motion: reduce), (max-width: 650px)",
    );
    const count = 156;
    const pts = Array.from({ length: count }, (_, i) => {
      const y = 1 - (2 * (i + 0.5)) / count,
        r = Math.sqrt(1 - y * y),
        phi = i * 2.399963;
      return [r * Math.cos(phi), y, r * Math.sin(phi)];
    });
    const edges = pts.flatMap(([x, y, z], i) =>
      pts
        .map(([a, b, c], j) =>
          j > i && Math.hypot(a - x, b - y, c - z) < 0.348 ? [i, j] : null,
        )
        .filter((v) => v !== null),
    );
    let frame = 0,
      angle = 0.5,
      dx = 0,
      dy = 0,
      tilt = 0.25,
      visible = false,
      last = 0;
    function draw(t) {
      const c = ctx;
      if (t - last < 32 && last && !motion.matches) {
        frame = requestAnimationFrame(draw);
        return;
      }
      const dt = Math.min(50, t - last);
      last = t;
      angle += dt * 105e-6;
      tilt += 0.055 * (dy + 0.25 - tilt);
      c.clearRect(0, 0, 720, 620);
      const r = angle + dx;
      const projected = pts.map(([x, y, z]) => {
        let a = x * Math.cos(r) - z * Math.sin(r),
          b = x * Math.sin(r) + z * Math.cos(r),
          v = y * Math.cos(tilt) - b * Math.sin(tilt),
          d = y * Math.sin(tilt) + b * Math.cos(tilt),
          k = 259 / (1 - d * 0.17);
        return [360 + k * a, 302 + k * v, d];
      });
      c.save();
      c.translate(360, 302);
      c.rotate(-0.43);
      c.strokeStyle = "#299e9366";
      c.lineWidth = 1.3;
      c.setLineDash([5, 8]);
      c.beginPath();
      c.ellipse(0, 0, 350, 129, 0, 0, 7);
      c.stroke();
      c.setLineDash([]);
      c.fillStyle = "#fc7701";
      c.beginPath();
      c.arc(350 * Math.cos(r * 2), 129 * Math.sin(r * 2), 7, 0, 7);
      c.fill();
      c.restore();
      for (let [i, j] of edges) {
        let [a, b, d] = projected[i],
          [u, v, h2] = projected[j];
        c.beginPath();
        c.moveTo(a, b);
        c.lineTo(u, v);
        c.lineWidth = 1.4 + (d + h2) * 0.38;
        c.strokeStyle =
          (i % 4 === 0 ? "rgba(2,129,161," : "rgba(0,151,95,") +
          (0.34 + (d + h2) * 0.128) +
          ")";
        c.stroke();
      }
      for (let [i, [x, y, z]] of projected.entries()) {
        const special = i % 11 === 0;
        c.globalAlpha = 0.63 + 0.36 * z;
        c.fillStyle = special ? "#fc7701" : i % 3 ? "#00975f" : "#087ca2";
        const size = (special ? 7 : 4.3) * (1 + z * 0.47);
        c.beginPath();
        c.arc(x, y, size, 0, 7);
        c.fill();
        if (special || i % 7 === 0) {
          c.globalAlpha = 0.13;
          c.beginPath();
          c.arc(x, y, size * 2.5, 0, 7);
          c.fill();
        }
      }
      c.globalAlpha = 1;
      if (!motion.matches && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function sync() {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden) draw(performance.now());
    }
    function move(e) {
      if (!motion.matches) {
        let b = canvas.getBoundingClientRect();
        dx = ((e.clientX - b.left) / b.width - 0.5) * 0.4;
        dy = ((e.clientY - b.top) / b.height - 0.5) * 0.65;
      }
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      sync();
    });
    observer.observe(canvas);
    canvas.addEventListener("pointermove", move);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    view.signal.addEventListener(
      "abort",
      () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        canvas.removeEventListener("pointermove", move);
        motion.removeEventListener("change", sync);
        document.removeEventListener("visibilitychange", sync);
      },
      { once: true },
    );
  });
  return canvas;
}
function Orbit() {
  const disk = h(
    "svg",
    { viewBox: "0 0 610 510", width: "100%", height: "100%" },
    h(
      "g",
      { transform: "translate(305 255) scale(1 .54)" },
      h(
        "g",
        { className: "spin" },
        [0, 120, 240].map((a, i) =>
          h("circle", {
            r: 242,
            stroke: i ? "#67c9aa" : "#ff9832",
            strokeWidth: 1.6,
            fill: "none",
            strokeDasharray: "266 1600",
            transform: "rotate(" + a + ")",
          }),
        ),
      ),
    ),
  );
  return h("div", { className: "orbit" }, disk);
}
function IdentityScene(step, previous) {
  const n = stages.length,
    span = 600 / n;
  const names = [
    "Join",
    "HR",
    "Import",
    "Match",
    "Base",
    "Request",
    "Grant",
    "Move",
    "Review",
    "Exit",
    "Revoke",
  ];
  const el = h(
    "div",
    { className: "identity-scene", "aria-hidden": true },
    h(
      "div",
      { className: "diagram" },
      h("div", { className: "trace" }),
      stages.map(([label], i) =>
        h(
          "div",
          {
            style: {
              color: i === step ? "#ffb968" : "#cbe9de",
              width: 100 / n + "%",
            },
          },
          h("b", null, i + 1),
          n === 11 ? names[i] : label.split(" ")[0],
        ),
      ),
    ),
  );
  if (reduced.matches || n > 15) return el;
  const canvas = h("canvas", {
      width: 1200,
      height: 240,
      style: { width: "100%" },
    }),
    c = canvas.getContext("2d");
  el.append(h("div", { className: "model" }, canvas));
  c.scale(2, 2);
  const start = performance.now();
  function draw(t) {
    if (!el.isConnected) return;
    c.clearRect(0, 0, 600, 120);
    const x = (i) => (i + 0.5) * span,
      r = Math.min(23, span * 0.44);
    for (let i = 0; i < n; i++) {
      c.fillStyle = i < step ? "#7efacd" : "#5393a5";
      if (i < n - 1) c.fillRect(x(i), 64, span, 2);
      for (let j = 10; j >= 0; j--) {
        c.fillStyle = j
          ? "#14394c"
          : i === step
            ? "#ff902d"
            : i < step
              ? "#0aa472"
              : "#31647b";
        c.beginPath();
        c.ellipse(x(i), 62 + j, r, r * 0.4, 0, 0, 7);
        c.fill();
      }
      c.strokeStyle = i === step ? "#ffe09e" : "#88ddc6";
      c.lineWidth = 2;
      c.stroke();
    }
    c.save();
    c.translate(
      x(step) + (previous - step) * span * Math.exp(-(t - start) / 200),
      37 + 3 * Math.sin(t / 500),
    );
    c.strokeStyle = "#ffb364";
    c.beginPath();
    c.ellipse(0, 0, 28, 16, -0.35, t / 2500, t / 2500 + 4.7);
    c.stroke();
    const dx = 8 * Math.sin(t / 900);
    for (const [side, color] of [
      [-1, "#85ffdd"],
      [1, "#26ae9c"],
    ]) {
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, -21);
      c.lineTo(18 * side, 0);
      c.lineTo(0, 21);
      c.lineTo(dx, 2);
      c.fill();
    }
    c.restore();
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
  return el;
}
const nodes = [
  [117, 143, UserRound, "Identity"],
  [475, 100, Cloud, "Cloud"],
  [566, 268, Database, "Data"],
  [443, 433, Monitor, "Devices"],
  [126, 414, KeyRound, "Access"],
  [40, 264, Layers3, "Apps"],
];
function Network() {
  const move = !reduced.matches,
    active = -1;
  function set(i) {
    const [x, y, , name] = nodes[i];
    const groups = [...box.querySelectorAll(":scope > svg > g")];
    const buttons = groups.filter((g) => g.getAttribute("role") === "button");
    buttons.forEach((g, j) => {
      g.firstChild.setAttribute("stroke", i === j ? "#fc7701" : "#cae9e2");
      groups[j].firstChild.setAttribute(
        "stroke",
        i === j ? "#fc7701" : "#64bba6",
      );
      g.querySelector("text")?.remove();
    });
    buttons[i].append(
      h(
        "text",
        {
          x,
          y: y + 56,
          textAnchor: "middle",
          fontSize: 16,
          fontWeight: 800,
          fill: "#03455d",
        },
        name,
      ),
    );
  }
  const box = h(
    "div",
    {
      className: "network",
      onPointerMove: (e) => {
        if (!move || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty(
          "--tilt",
          ((e.clientX - r.left) / r.width - 0.5) * 12 + "deg",
        );
      },
      onPointerLeave: (e) =>
        e.currentTarget.style.setProperty("--tilt", "0deg"),
      style: { animationPlayState: move ? "running" : "paused" },
    },
    move && h(Orbit, null),
    h(
      "svg",
      {
        viewBox: "0 0 610 510",
        role: "group",
        "aria-label":
          "Identity controls connecting users, devices, applications and data",
      },
      h(
        "defs",
        null,
        [
          ["mint", "#f5fffd", "#7bd6c1"],
          ["edge", "#038e69", "#063850"],
          ["face", "#17bf83", "#006454"],
          ["steel", "#fff", "#8ab6c0"],
          ["deep", "#125576", "#082e47"],
        ].map(([id, a, b]) =>
          h(
            "linearGradient",
            { key: id, id, x2: "0.9", y2: "0.65" },
            h("stop", { stopColor: a }),
            h("stop", { offset: "1", stopColor: b }),
          ),
        ),
        h(
          "filter",
          { id: "shade", x: "-50%", y: "-50%", width: "200%", height: "220%" },
          h("feDropShadow", {
            dx: "0",
            dy: "12",
            stdDeviation: "10",
            floodColor: "#03455d",
            floodOpacity: ".19",
          }),
        ),
        h("path", {
          id: "plate",
          d: "M142 303Q130 296 142 289L292 211Q305 204 319 211L469 289Q482 296 469 303L319 383Q305 390 292 383Z",
        }),
        h("path", {
          id: "shield",
          d: "M298 70Q355 104 409 112V193Q409 275 298 333Q187 276 187 193V112Q240 103 298 70Z",
        }),
      ),
      [1, 0.82, 0.64].map((n) =>
        h("ellipse", {
          key: n,
          cx: "305",
          cy: "268",
          rx: 275 * n,
          ry: 181 * n,
          fill: "none",
          stroke: "#68b7a6",
          opacity: ".55",
          strokeDasharray: n === 1 ? "4 6" : "1 5",
        }),
      ),
      nodes.map(([x, y], i) =>
        h(
          "g",
          { key: i },
          h("path", {
            d: `M${x} ${y} L305 301`,
            stroke: active === i ? "#fc7701" : "#64bba6",
            strokeWidth: "2",
            fill: "none",
          }),
          move &&
            h(
              "circle",
              { r: "4", fill: i % 3 ? "#009746" : "#fc7701" },
              h("animateMotion", {
                path: `M${x} ${y} L305 301`,
                dur: 3 + i * 0.23 + "s",
                repeatCount: "indefinite",
              }),
            ),
        ),
      ),
      h(
        "g",
        { filter: "url(#shade)" },
        [62, 33, 4].map((y, i) =>
          h(
            "g",
            { key: y, transform: "translate(0 " + y + ")" },
            h("use", {
              href: "#plate",
              y: "12",
              fill: i === 1 ? "url(#edge)" : "url(#deep)",
            }),
            h("use", {
              href: "#plate",
              fill: i === 2 ? "url(#mint)" : "url(#steel)",
              stroke: "white",
              strokeWidth: "2",
            }),
            [0, 1, 2].map((j) =>
              h("circle", {
                key: j,
                cx: 416 + j * 10,
                cy: 337 - j * 5,
                r: "2.5",
                fill: j ? "#77ffcc" : "#ff9030",
              }),
            ),
          ),
        ),
      ),
      h(
        "g",
        { filter: "url(#shade)", transform: "translate(10 -10) skewY(-2)" },
        [16, 12, 8, 4, 0].map((x) =>
          h("use", {
            key: x,
            href: "#shield",
            x,
            y: x / 3,
            fill: x ? "url(#edge)" : "url(#steel)",
            stroke: x ? "none" : "white",
            strokeWidth: "3",
          }),
        ),
        h("use", {
          href: "#shield",
          transform: "translate(33 22) scale(.89)",
          fill: "url(#face)",
          stroke: "#fff",
          strokeWidth: "2",
        }),
        h("use", {
          href: "#shield",
          transform: "translate(47.7 32) scale(.84)",
          fill: "none",
          stroke: "#8cefc3",
          strokeWidth: "1.4",
        }),
        h(Fingerprint, {
          x: "240",
          y: "137",
          width: "116",
          height: "116",
          stroke: "white",
          strokeWidth: "1.25",
        }),
      ),
      nodes.map(([x, y, Icon, name], i) =>
        h(
          "g",
          {
            key: name,
            role: "button",
            tabIndex: 0,
            "aria-label": name,
            onKeyDown: (e) => {
              if (e.key === "Enter" || e.key === " ") set(i);
            },
            onClick: () => set(i),
            onMouseEnter: () => set(i),
            style: { cursor: "pointer" },
          },
          h("circle", {
            cx: x,
            cy: y,
            r: "34",
            fill: "white",
            stroke: active === i ? "#fc7701" : "#cae9e2",
            strokeWidth: "2",
            filter: "url(#shade)",
          }),
          h(Icon, {
            x: x - 15,
            y: y - 15,
            width: 30,
            height: 30,
            stroke: i === 4 ? "#e66c00" : i % 2 ? "#03455d" : "#008954",
          }),
          active === i &&
            h(
              "text",
              {
                x,
                y: y + 56,
                textAnchor: "middle",
                fontSize: "16",
                fontWeight: "800",
                fill: "#03455d",
              },
              name,
            ),
        ),
      ),
    ),
  );
  return box;
}
