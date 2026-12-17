(function () {
  "use strict";

  // ----- Mobile navigation -----
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("is-open")) toggle.click();
    });
  }

  var PUBS = window.ICSW_PUBLICATIONS || [];
  var KIND = {
    ic: "국제 학회",
    ij: "국제 저널",
    dc: "국내 학회",
    dj: "국내 저널",
    pi: "국제 특허",
    pd: "국내 특허"
  };
  var STATUS = { reg: "등록", pend: "출원" };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function ym(p) {
    return p.m ? p.y + "." + (p.m < 10 ? "0" : "") + p.m : String(p.y);
  }

  // ----- Home: recent selected international publications -----
  var latest = document.getElementById("latest-list");
  if (latest) {
    PUBS.filter(function (p) { return p.c === "ic" || p.c === "ij"; })
      .slice(0, 5)
      .forEach(function (p) {
        var li = el("li");
        li.appendChild(el("div", "venue", p.v + " · " + ym(p)));
        var titleBox = el("div", "title");
        if (p.l) {
          var link = el("a", null, p.t);
          link.href = p.l;
          link.target = "_blank";
          link.rel = "noopener";
          titleBox.appendChild(link);
        } else {
          titleBox.textContent = p.t;
        }
        li.appendChild(titleBox);
        latest.appendChild(li);
      });
  }

  // ----- Publications page -----
  var list = document.getElementById("pub-list");
  if (!list) return;
  var chips = document.getElementById("pub-chips");
  var search = document.getElementById("pub-search");
  var status = document.getElementById("pub-status");
  var state = { kind: "all", q: "" };

  var counts = { all: PUBS.length };
  PUBS.forEach(function (p) { counts[p.c] = (counts[p.c] || 0) + 1; });

  [
    ["all", "전체"],
    ["ic", KIND.ic],
    ["ij", KIND.ij],
    ["dc", KIND.dc],
    ["dj", KIND.dj],
    ["pi", KIND.pi],
    ["pd", KIND.pd]
  ].forEach(function (k) {
    var b = el("button", "chip");
    b.type = "button";
    b.dataset.kind = k[0];
    b.setAttribute("aria-pressed", String(k[0] === state.kind));
    b.appendChild(document.createTextNode(k[1]));
    b.appendChild(el("b", null, String(counts[k[0]] || 0)));
    chips.appendChild(b);
  });

  chips.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    state.kind = b.dataset.kind;
    chips.querySelectorAll(".chip").forEach(function (c) {
      c.setAttribute("aria-pressed", String(c === b));
    });
    render();
  });

  search.addEventListener("input", function () {
    state.q = search.value.trim().toLowerCase();
    render();
  });

  function render() {
    var rows = PUBS.filter(function (p) {
      if (state.kind !== "all" && p.c !== state.kind) return false;
      if (!state.q) return true;
      var statusText = p.s ? (STATUS[p.s] + " " + (p.s === "pend" ? "심사 중" : "")) : "";
      var hay = (p.t + " " + (p.a || "") + " " + (p.v || "") + " " + (p.x || "") + " " + statusText).toLowerCase();
      return hay.indexOf(state.q) !== -1;
    });

    list.textContent = "";
    var isFiltered = state.kind !== "all" || state.q !== "";
    status.innerHTML = (isFiltered ? "조건 일치 " : "전체 실적 ") + "<strong>" + rows.length + "건</strong>";

    if (!rows.length) {
      var empty = el("div", "empty-box");
      empty.appendChild(el("strong", null, "일치하는 실적이 없습니다."));
      empty.appendChild(document.createTextNode("다른 검색어를 입력하거나 분류 필터를 변경해 주세요."));
      list.appendChild(empty);
      return;
    }

    var byYear = {};
    var years = [];
    rows.forEach(function (p) {
      if (!byYear[p.y]) { byYear[p.y] = []; years.push(p.y); }
      byYear[p.y].push(p);
    });

    years.forEach(function (y) {
      var block = el("section", "year-block");
      block.id = "y" + y;
      var h = el("h2", null, String(y));
      h.appendChild(el("span", null, byYear[y].length + "편"));
      block.appendChild(h);

      var col = el("div");
      byYear[y].forEach(function (p) {
        var art = el("article", "pub");
        var meta = el("div", "meta");
        meta.appendChild(el("span", "kind", KIND[p.c]));
        if (p.s) meta.appendChild(el("span", "badge " + p.s, STATUS[p.s]));
        meta.appendChild(el("span", null, ym(p)));
        art.appendChild(meta);

        var h3 = el("h3");
        if (p.l) {
          var a = el("a", null, p.t);
          a.href = p.l;
          a.target = "_blank";
          a.rel = "noopener";
          h3.appendChild(a);
        } else {
          h3.textContent = p.t;
        }
        art.appendChild(h3);

        if (p.a) art.appendChild(el("div", "authors", p.a));
        var line = [p.v, p.x].filter(Boolean).join(", ");
        if (line) art.appendChild(el("div", "venue", line));
        col.appendChild(art);
      });
      block.appendChild(col);
      list.appendChild(block);
    });
  }
  render();
})();
