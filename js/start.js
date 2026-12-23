"use strict";
const siteContent = [];
const root = document.querySelector("#root"),
  $ = (sel, within = document) => within.querySelector(sel);
const Fragment = Symbol("fragment"),
  svgTags = new Set(
    "svg defs linearGradient stop filter feDropShadow path ellipse g circle animateMotion use text".split(
      " ",
    ),
  );
let view = new AbortController(),
  params = new URLSearchParams(),
  brand = {},
  labels = {},
  records = [],
  services,
  platforms,
  articles,
  categories,
  nav,
  stages,
  currentPage,
  activePath;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const group = (kind) => records.filter((r) => r.kind === kind && r.visible);
const routes = {
  Page: "/",
  Service: "/services/",
  Technology: "/technologies/",
  Article: "/insights/",
};
function url(item) {
  return item.kind === "Page" && item.slug === "home"
    ? "/"
    : routes[item.kind] + item.slug;
}
function labelFor(text) {
  if (typeof text !== "string") return text;
  if (Object.hasOwn(labels, text) && labels[text] !== text) return labels[text];
  if (!brand.title || brand.title === "Securespunk Technologies") return text;
  return text
    .replaceAll("Securespunk Technologies Private Limited", () => brand.legal)
    .replaceAll("Securespunk Technologies", () => brand.title);
}
const siteRoot = new URL(document.body.dataset.root || "./", location.href);
function linkFor(path) {
  if (!path) return "";
  if (path.startsWith("/")) {
    const match = path.match(/^\/([^?#]*)(.*)$/);
    const page = match[1].replace(/\/+$/, "");
    const folder = page ? page + "/" : "";
    return new URL(folder + (location.protocol === "file:" ? "index.html" : "") + match[2], siteRoot).href;
  }
  if (path.startsWith("#")) return location.href.split("#")[0] + path;
  return /^(https?:\/\/|mailto:|tel:)/i.test(path) ? path : "";
}
function asset(s) {
  if (!s) return "";
  if (s.startsWith("photo:")) {
    const photo = pictures[s];
    return photo ? new URL(photo, siteRoot).href : "";
  }
  if (/^data:image\/(png|jpeg|webp);base64,/.test(s)) return s;
  return /^\/(?:team\/member-\d+\.(?:png|jpg)|logo\.jpg|favicon\.svg)$/.test(s)
    ? new URL("assets/images" + s, siteRoot).href
    : "";
}
// Each helper returns real DOM nodes. Text is always appended as plain text.
function h(tag, props, ...children) {
  props = props || {};
  if (typeof tag === "function") return tag(props);
  const svg = svgTags.has(tag);
  const el =
    tag === Fragment
      ? document.createDocumentFragment()
      : svg
        ? document.createElementNS("http://www.w3.org/2000/svg", tag)
        : document.createElement(tag);
  for (let [key, v] of Object.entries(props)) {
    if (key === "key" || v == null) continue;
    if (key === "style") {
      Object.assign(el.style, v);
      continue;
    }
    if (key.startsWith("on")) {
      el.addEventListener(key.slice(2).toLowerCase(), v);
      continue;
    }
    if (key === "className") key = "class";
    if (key === "tabIndex") key = "tabindex";
    if (key === "src") {
      v = asset(v);
      if (!v) continue;
    }
    if (key === "href" && !svg) {
      if (
        v.startsWith("/") &&
        !records.some(
          (r) => r.visible && routes[r.kind] && url(r) === v.split(/[?#]/)[0],
        )
      )
        return document.createDocumentFragment();
      v = linkFor(v);
      if (!v) continue;
    }
    if (
      svg &&
      /^(stroke[A-Z]|fill[A-Z]|textAnchor|font[A-Z]|stopColor|flood[A-Z])/.test(
        key,
      )
    )
      key = key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
    if (!key.startsWith("aria-") && v === false) continue;
    el.setAttribute(key, v);
  }
  for (const c of children.flat(Infinity))
    if (c != null && typeof c !== "boolean") el.append(labelFor(c));
  return el;
}
const {
  Fingerprint,
  Cloud,
  Database,
  UserRound,
  Monitor,
  KeyRound,
  Layers3,
  ArrowRight,
  Sun,
  Moon,
  MessageCircle,
  X,
  ArrowUpRight,
  Search,
  Menu,
  ChevronDown,
  Server,
  ShieldCheck,
  Code,
  Workflow,
  Users,
  Building2,
  Layers,
  Phone,
} = Object.fromEntries(
  Object.entries(paths).map(([key, markup]) => [
    key,
    ({ size = 24, ...props }) => {
      const icon = h("svg", {
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 2,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
        ...props,
      });
      icon.innerHTML = markup;
      return icon;
    },
  ]),
);
