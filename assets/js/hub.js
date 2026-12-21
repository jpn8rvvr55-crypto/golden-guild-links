(function () {
  var hub = document.getElementById("hub");
  var chips = document.getElementById("chips");
  var q = document.getElementById("q");
  var count = document.getElementById("count");
  var state = { cat: "all", q: "" };
  var data = null;

  var STAR = '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.3 6.7 19.4l1.2-6L3.4 9.3 6-.7z"/>';
  var ICONS = {
    all: STAR,
    holdings: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="8.5"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2"/>',
    exteriors: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
    franchise: '<path d="M5 21V4"/><path d="M5 4h13l-3 4 3 4H5"/>',
    tech: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 2v3M14 2v3M10 19v3M14 19v3M2 10h3M2 14h3M19 10h3M19 14h3"/>',
    media: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M10 9l5 3-5 3z"/>',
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
    if (s === "sso") return "s-sso";
    if (s === "public") return "s-public";
    if (s === "doc") return "s-doc";
    if (s === "preview") return "s-preview";
    return "s-soon";
  }
  function safeUrl(u) {
    if (!u) return "";
    if (/^(https:\/\/|http:\/\/)/i.test(u)) return u;
    if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return ""; // block javascript:, data:, etc.
    return u; // relative path inside this site
  }
  function sortedCats() {
    return data.categories.slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }

  function render() {
    var cats = sortedCats();
    var term = state.q.trim().toLowerCase();
    var shown = 0, html = "";
    cats.forEach(function (c, idx) {
      if (state.cat !== "all" && state.cat !== c.id) return;
      var items = data.links.filter(function (l) {
        if (l.category !== c.id) return false;
        if (!term) return true;
        return [l.title, l.note, l.status, c.title, l.url].join(" ").toLowerCase().indexOf(term) >= 0;
      });
      if (!items.length) return;
      shown += items.length;
      html += '<section class="cat" aria-labelledby="h-' + esc(c.id) + '"><h2 id="h-' + esc(c.id) + '"><span class="tier" aria-label="Tier ' + (idx + 1) + '">' + (idx + 1) + '</span><span class="hi">' +
        icon(c.id) + "</span><span>" + esc(c.title) + '</span><span class="cnt">' + items.length + "</span></h2><div class=\"grid\">";
      items.forEach(function (l) {
        var url = safeUrl(l.url);
        var chip = l.status ? '<span class="status ' + statusClass(l.status) + '">' + esc(l.status) + "</span>" : "";
        var inner = '<span class="ico">' + icon(l.icon || c.id) + "</span>" +
          '<span class="txt"><span class="t">' + esc(l.title) + "</span>" +
          (l.note ? '<span class="note">' + esc(l.note) + "</span>" : "") + chip + "</span>";
        if (url) {
          var ext = /^https?:/i.test(url) && url.indexOf(location.origin) !== 0;
          html += '<a class="tile" href="' + esc(url) + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ' aria-label="' + esc(l.title + (l.status ? " (" + l.status + ")" : "")) + '">' + inner + '<span class="go" aria-hidden="true">›</span></a>';
        } else {
          html += '<div class="tile soon" role="link" aria-disabled="true">' + inner + "</div>";
        }
      });
      html += "</div></section>";
    });
    hub.innerHTML = shown ? html : '<p class="empty">No links match.</p>';
    count.textContent = shown + " of " + data.links.length + " links · Backup mirror";
  }

  function renderChips() {
    var cats = sortedCats();
    var all = [{ id: "all", title: "All" }].concat(cats.map(function (c) { return { id: c.id, title: c.short || c.title }; }));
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
