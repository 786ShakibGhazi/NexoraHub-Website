const $ = (s) => document.querySelector(s),
  main = $("main"),
  dialog = $("dialog"),
  search = $("dialog input");
const catalog = await (await fetch("/static/catalog.json")).json(),
  groups = Object.keys(catalog);
const nav = ["Home", ...groups, "Favourites", "Recent Activity", "Settings"],
  icons =
    "house gamepad-2 file-type image files video headphones download code-xml shapes star history settings".split(
      " ",
    );
const slug = (s) => "/" + s.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  icon = (s) => '<i data-lucide="' + s + '"></i>',
  paint = () => lucide.createIcons();
const unavailable = await (await fetch('/static/unavailable.json')).json();
const tools = {},
  all = [];
groups.forEach((g, k) =>
  catalog[g].forEach((t, i) => {
    if (!unavailable[k].includes(i) && !tools[t]) {
      tools[t] = { k, i, g };
      all.push(t);
    }
  }),
);
const read = (k, d = []) => JSON.parse(localStorage[k] || JSON.stringify(d)),
  fav = read("fav"),
  recent = read("recent"),
  counts = read("counts", {});
const path = location.pathname,
  page =
    [...nav, ...all, "Privacy", "Terms", "About", "Contact"].find(
      (t) => slug(t) == path,
    ) || "Home";
const active = tools[page]?.g || page;
$("aside").innerHTML =
  '<a class="logo" href="/"><img src="/static/n.svg" alt="">Nexora<em>Hub</em></a>' +
  nav
    .map(
      (s, i) =>
        (["<small>Workspace</small>", "<small>Explore</small>"][i] ||
          (i === 10 ? "<small>Personal</small>" : "")) +
        '<a class="' +
        (s === active ? "active" : "") +
        '" href="' +
        (i ? slug(s) : "/") +
        '">' +
        icon(icons[i]) +
        s +
        "</a>",
    )
    .join("");
$("#crumb").textContent = active;
document.title = page + " • Nexora Hub";
$("meta[name=description]").content =
  page + " | Free digital tools and games on Nexora Hub";
$("#menu").onclick = () => document.body.classList.toggle("closed");
function theme() {
  document.body.classList.toggle("light", localStorage.theme === "light");
  $("#theme").innerHTML = icon(localStorage.theme === "light" ? "moon" : "sun");
  paint();
}
$("#theme").onclick = () => {
  localStorage.theme = localStorage.theme === "light" ? "dark" : "light";
  theme();
};
theme();
const openSearch = () => {
  dialog.showModal();
  search.value = "";
  search.oninput();
  search.focus();
};
$("#lookup").onclick = openSearch;
search.oninput = () => {
  $("dialog div").innerHTML =
    all
      .filter((t) => t.toLowerCase().includes(search.value.toLowerCase()))
      .map(
        (t) =>
          '<a href="' +
          slug(t) +
          '">' +
          icon(icons[tools[t].k + 1]) +
          t +
          "</a>",
      )
      .join("") || "No matching tools";
  paint();
};
search.onkeydown = (e) => {
  if (e.key === "Enter") $("dialog a")?.click();
};
dialog.onclick = (e) => {
  if (e.target === dialog) dialog.close();
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openSearch();
  }
});
let timeout;
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(timeout);
  timeout = setTimeout(() => ($("#toast").textContent = ""), 2400);
}
const quick = [
  "Merge PDFs",
  "Image Compressor",
  "Video Trimmer",
  "QR Code Generator",
  "PDF to Word",
  "Image Resizer",
  "JSON Formatter",
  "MP3 Converter",
];
const info = [
  ["files", "#ff657f", "Combine multiple PDFs into one"],
  ["image-down", "#41dcb5", "Reduce image file size"],
  ["scissors", "#b68aff", "Cut clips from your video"],
  ["qr-code", "#57b2ff", "Turn text or links into QR codes"],
  ["file-text", "#629bff", "Convert PDF text to DOCX"],
  ["scaling", "#ffaf56", "Change image dimensions"],
  ["braces", "#39dbec", "Format and validate JSON"],
  ["music-2", "#f873bc", "Convert audio files to MP3"],
];
function gameArt(t) {
  const art = {
    Snake: ["#36ecaf", "▰▰▰<br>　　 ▰<br>　▰▰  ●"],
    "Number Merge": ["#ffb760", "2  4  8<br>4  8 16"],
    "Tic-Tac-Toe": ["#57c7ff", "× ○ ×<br>○ × ○<br>○ × ×"],
    "Memory Card Game": ["#cf93ff", "♣  ♥<br>♥  ♣"],
  };
  const [c, pattern] = art[t] || ["#b59aff", ""];
  return (
    '<div class="art" style="color:' +
    c +
    '"><div>' +
    (pattern || icon("gamepad-2")) +
    "</div></div>"
  );
}
function cards(ts) {
  return (
    '<div class="grid">' +
    ts
      .map((t) => {
        const { k, g } = tools[t],
          [ic, c, d] = info[quick.indexOf(t)] || [
            icons[k + 1],
            [
              "#ac88ff",
              "#ff7586",
              "#45d4ba",
              "#609eff",
              "#bd86ff",
              "#f677be",
              "#55aeff",
              "#38ceed",
              "#ffb659",
            ][k],
            g,
          ];
        return (
          '<div class="card"><a href="' +
          slug(t) +
          '">' +
          (k === 0
            ? gameArt(t)
            : '<div class="badge" style="color:' +
              c +
              '">' +
              icon(ic) +
              "</div>") +
          t +
          "</a><p>" +
          d +
          '</p><button aria-label="Favourite ' +
          t +
          '" data-star="' +
          t +
          '" class="star ' +
          (fav.includes(t) ? "saved" : "") +
          '">' +
          icon("star") +
          "</button></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
document.onclick = (e) => {
  let b = e.target.closest("[data-star]");
  if (!b) return;
  let t = b.dataset.star,
    n = fav.indexOf(t);
  if (n < 0) fav.push(t);
  else fav.splice(n, 1);
  localStorage.fav = JSON.stringify(fav);
  b.classList.toggle("saved");
  toast(n < 0 ? "Added to favourites" : "Removed from favourites");
  if (page === "Favourites") location.reload();
  if ($("#favs")) {
    $("#favs").innerHTML = section("Favourites", "star", fav);
    paint();
  }
};
function section(s, ic, ts, link = "") {
  return ts.length
    ? "<h2>" +
        icon(ic) +
        s +
        (link
          ? '<a href="' +
            slug(link) +
            '">View all ' +
            icon("arrow-right") +
            "</a>"
          : "") +
        "</h2>" +
        cards(ts)
    : "";
}
const wave =
  '<svg viewBox="0 0 1100 300" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="w"><stop stop-color="#633aff" stop-opacity="0"/><stop offset=".35" stop-color="#a456ff"/><stop offset=".66" stop-color="#576cff"/><stop offset="1" stop-color="#27eaff"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="13"/></filter></defs><g id="waves" fill="none" stroke="url(#w)">' +
  Array.from(
    { length: 70 },
    (_, i) =>
      '<path opacity=".63" d="M300 ' +
      (220 + i * 2) +
      " C570 " +
      (410 - i * 3) +
      " 620 " +
      (-210 + i * 5) +
      " 820 " +
      (125 + i * 1.5) +
      " S1060 " +
      (-85 + i * 5) +
      " 1200 " +
      (20 + i * 2) +
      '"/>',
  ).join("") +
  '</g><use href="#waves" filter="url(#glow)"/>' +
  Array.from(
    { length: 90 },
    (_, i) =>
      '<circle fill="#89afff" opacity=".65" r="' +
      (i % 4) * 0.38 +
      '" cx="' +
      (500 + ((i * 137) % 600)) +
      '" cy="' +
      ((i * i * 17) % 300) +
      '"/>',
  ).join("") +
  "</svg>";

const mapping = {
  PDF: "PDF Tools",
  Image: "Image Tools",
  Video: "Video Tools",
  Audio: "Audio Tools",
  Documents: "Document Tools",
  Developer: "Developer Tools",
  Everyday: "Everyday Utilities",
};
if (page === "Home") {
  main.innerHTML =
    '<div class="hero">' +
    wave +
    '<h1>Your Entire Digital<br>Toolkit, <strong>One Place.</strong></h1><button class="search">' +
    icon("search") +
    "<span>Search tools, games and more...</span><kbd>Ctrl K</kbd></button></div><h2>" +
    icon("zap") +
    'Quick Access</h2><div class="filters">' +
    ["All Tools", ...Object.keys(mapping)]
      .map(
        (s, i) =>
          '<button class="' +
          (!i ? "on" : "") +
          '">' +
          icon(i ? icons[nav.indexOf(mapping[s])] : "layout-grid") +
          s +
          "</button>",
      )
      .join("") +
    '</div><div id="quick">' +
    cards(quick) +
    '</div><div id="favs">' +
    section("Favourites", "star", fav) +
    "</div>" +
    section(
      "Popular Games",
      "gamepad-2",
      ["Snake", "Number Merge", "Tic-Tac-Toe", "Memory Card Game"],
      "Games",
    ) +
    section("Recently Used", "history", recent.slice(0, 4)) +
    section(
      "Frequently Used",
      "chart-no-axes-column",
      Object.keys(counts)
        .filter((t) => counts[t] > 1)
        .sort((a, b) => counts[b] - counts[a])
        .slice(0, 4),
    );
  $(".search").onclick = openSearch;
  $(".filters").onclick = (e) => {
    let b = e.target.closest("button");
    if (!b) return;
    $(".on").classList.remove("on");
    b.classList.add("on");
    $("#quick").innerHTML = cards(
      mapping[b.textContent]
        ? catalog[mapping[b.textContent]].filter((t) => tools[t])
        : quick,
    );
    paint();
  };
} else if (tools[page]) {
  localStorage.recent = JSON.stringify(
    [page, ...recent.filter((t) => t !== page)].slice(0, 50),
  );
  counts[page] = (counts[page] || 0) + 1;
  localStorage.counts = JSON.stringify(counts);
  main.innerHTML =
    '<section class="box"><a href="' +
    (page === active ? "/" : slug(active)) +
    '">' +
    icon("arrow-left") +
    "Back</a><h1>" +
    page +
    '</h1><div id="work"></div></section>';
  const { k, i } = tools[page];
  await (
    await import(k ? "/static/tools.js" : "/static/game.js")
  ).default($("#work"), k, i, page, toast);
} else if (catalog[page] || ["Favourites", "Recent Activity"].includes(page)) {
  let ts = catalog[page] || (page === "Favourites" ? fav : recent),
    off = ts.filter((t) => !tools[t]);
  main.innerHTML =
    "<h1>" +
    page +
    '</h1><input type="search" placeholder="Search ' +
    page.toLowerCase() +
    '…" aria-label="Filter"><div id="list"></div>' +
    (off.length
      ? "<details><summary>Unavailable (" +
        off.length +
        ")</summary>" +
        off.join(" · ") +
        "</details>"
      : "");
  $("main input").oninput = (e) => {
    let items = ts.filter(
      (t) =>
        tools[t] &&
        t.toLowerCase().includes(e?.target.value.toLowerCase() || ""),
    );
    $("#list").innerHTML = items.length
      ? cards(items)
      : "<p>No tools here yet.</p>";
    paint();
  };
  $("main input").oninput();
} else {
  main.innerHTML =
    "<h1>" +
    page +
    '</h1><div class="box">' +
    {
      Privacy:
        "Preferences, notes, games and usage stay in this browser. File conversions and selected utilities send input to this server for processing. Avoid sensitive data on shared installations.",
      Terms:
        "Use only files and links you are authorised to process. Review outputs before use and keep your originals.",
      About:
        "Nexora Hub brings free utilities and games together in a self-hosted workspace.",
      Contact:
        "Contact the operator of this installation. No public support address has been configured.",
      Settings:
        '<div class="line"><button class="btn" id="mode">Switch theme</button><button class="btn" id="clear">Clear activity</button></div>',
    }[page] +
    "</div>";
  if ($("#mode")) {
    $("#mode").onclick = $("#theme").onclick;
    $("#clear").onclick = () => {
      delete localStorage.recent;
      delete localStorage.counts;
      toast("Activity cleared");
    };
  }
}
paint();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js");
