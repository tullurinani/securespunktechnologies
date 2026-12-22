// The site always reads the deployed content. Only the theme is local.
const state = {entries: published.data.entries, theme: "light"};
const pictures = published.files;
const practice = {};
const areas = {intro:1, statistics:1, delivery:1, reasons:1, industries:1, life:1, lifecycle:1};
try {state.theme = localStorage.getItem("sst-public-theme") || "light"} catch {}
function save() {
  try {localStorage.setItem("sst-public-theme", state.theme)} catch {}
}
