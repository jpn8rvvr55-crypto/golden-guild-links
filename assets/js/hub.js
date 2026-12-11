(function () {
  var hub = document.getElementById("hub");
  var chips = document.getElementById("chips");
  var q = document.getElementById("q");
  var count = document.getElementById("count");
  var state = { cat: "all", q: "" };
  var data = null;


  var ICONS = {
    all: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.3 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    sites: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
    scoreboards: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 9h4M7 12h3M15 9h2M15 12h2"/>',
    apps: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    approvals: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16.5 9"/>',
    previews: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/>',
    references: '<circle cx="11" cy="11" r="6.5"/><path d="M20.5 20.5L16 16"/>',
    docs: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>',
    repos: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'
  };
  function icon(key) {
    var d = ICONS[key] || ICONS.link;
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function statusClass(s) {
    s = (s || "").toLowerCase();
    if (s === "live") return "s-live";
    if (s === "preview") return "s-preview";
    if (s.indexOf("awaiting") >= 0) return "s-await";
    if (s.indexOf("internal") >= 0) return "s-dd";
    if (s.indexOf("due diligence") >= 0) return "s-dd";
    return "s-soon";
  }
  function safeUrl(u) {
    if (!u) return "";
    if (/^(https:\/\/|http:\/\/)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // block javascript:, data:, etc.
    return u; // relative path inside this site
  }

  function render() {
    var cats = data.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var term = state.q.trim().toLowerCase();
    var shown = 0, html = "";
    cats.forEach(function (c) {
      if (state.cat !== "all" && state.cat !== c.id) return;
      var items = data.links.filter(function (l) {
        if (l.category !== c.id) return false;
        if (!term) return true;
        return [l.title, l.note, l.status, c.title, l.url].join(" ").toLowerCase().indexOf(term) >= 0;
      });
      if (!items.length) return;
      shown += items.length;
      html += '<section class="cat" aria-labelledby="h-' + esc(c.id) + '"><h2 id="h-' + esc(c.id) + '"><span class="hi">' +
        icon(c.id) + "</span>" + esc(c.title) + '<span class="cnt">' + items.length + "</span></h2><div class=\"grid\">";
      items.forEach(function (l) {
        var url = safeUrl(l.url);
        var chip = l.status ? '<span class="status ' + statusClass(l.status) + '">' + esc(l.status) + "</span>" : "";
        var inner = '<span class="ico">' + icon(l.icon || c.id) + "</span>" +
          '<span class="txt"><span class="t">' + esc(l.title) + "</span>" +
          (l.note ? '<span class="note">' + esc(l.note) + "</span>" : "") + chip + "</span>";
        if (url) {
          var ext = /^https?:/i.test(url) && url.indexOf(location.origin) !== 0;
          html += '<a class="tile" href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener"' : "") + ">" + inner + '<span class="go" aria-hidden="true">›</span></a>';
        } else {
          html += '<div class="tile soon" role="link" aria-disabled="true">' + inner + "</div>";
        }
      });
      html += "</div></section>";
    });
    hub.innerHTML = shown ? html : '<p class="empty">No links match.</p>';
    count.textContent = shown + " of " + data.links.length + " links";
  }

  function renderChips() {
    var cats = data.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var all = [{ id: "all", title: "All", icon: "✦" }].concat(cats);
    chips.innerHTML = all.map(function (c) {
      var n = c.id === "all" ? data.links.length : data.links.filter(function (l) { return l.category === c.id; }).length;
      if (c.id !== "all" && n === 0) return "";
      return '<button type="button" class="chip" data-cat="' + esc(c.id) + '" aria-pressed="' + (state.cat === c.id) + '"><span class="ci">' +
        icon(c.id) + "</span>" + esc(c.title) + '<span class="n">' + n + "</span></button>";
    }).join("");
  }

  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.cat = b.getAttribute("data-cat");
    Array.prototype.forEach.call(chips.querySelectorAll(".chip"), function (x) {
      x.setAttribute("aria-pressed", String(x === b));
    });
    render();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  q.addEventListener("input", function () { state.q = q.value; render(); });

  fetch("data/links.json?nc=" + Date.now(), { cache: "no-store" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { data = d; renderChips(); render(); })
    .catch(function (e) { hub.innerHTML = '<p class="empty">Could not load links (' + esc(e.message) + ").</p>"; });
})();
