(function () {
  "use strict";

  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
  }
  toggle.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest(".site-header")) setMenu(false);
  });

  const pubs = window.ICSW_PUBLICATIONS || [];
  const kinds = {
    all: "전체", ic: "국제 학회", ij: "국제 저널", dc: "국내 학회",
    dj: "국내 저널", pi: "국제 특허", pd: "국내 특허"
  };
  const stages = { reg: "등록", pend: "출원" };

  function el(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  function date(p) {
    return p.m ? p.y + "." + String(p.m).padStart(2, "0") : String(p.y);
  }
  function title(p) {
    if (!p.l) return document.createTextNode(p.t);
    const a = el("a", null, p.t);
    a.href = p.l;
    a.target = "_blank";
    a.rel = "noopener";
    return a;
  }

  const latest = document.getElementById("latest-list");
  if (latest) {
    pubs.filter(p => p.c === "ic" || p.c === "ij").slice(0, 5).forEach(p => {
      const li = el("li");
      const heading = el("h3");
      heading.append(title(p));
      const details = el("div");
      details.append(heading, el("p", "venue", p.v));
      li.append(el("span", "date", date(p)), details);
      latest.append(li);
    });
  }

  const list = document.getElementById("pub-list");
  if (!list) return;
  const filters = document.getElementById("pub-filters");
  const search = document.getElementById("pub-search");
  const year = document.getElementById("pub-year");
  const status = document.getElementById("pub-status");
  let kind = "all";

  for (const y of new Set(pubs.map(p => p.y))) year.add(new Option(y + "년", y));
  for (const [key, label] of Object.entries(kinds)) {
    const button = el("button", null, label);
    button.type = "button";
    button.dataset.kind = key;
    button.addEventListener("click", () => {
      if (document.querySelector(".page-head").getBoundingClientRect().bottom < 0) window.scrollTo(0, 0);
      kind = key;
      render();
    });
    filters.append(button);
  }
  year.addEventListener("change", render);
  search.addEventListener("input", render);

  function render() {
    for (const b of filters.children) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
    const fragment = document.createDocumentFragment();
    const term = search.value.trim().toLowerCase();
    let currentYear, column;
    for (const p of pubs) {
      if (year.value && String(p.y) !== year.value) continue;
      if (kind !== "all" && kind !== p.c && kind !== p.also) continue;
      const stage = stages[p.s] || "";
      const detail = [p.v, p.x, p.filed && "출원 " + p.filed].filter(Boolean).join(" · ");
      const type = p.also ? kinds[p.c] + " · " + kinds[p.also] : [kinds[p.c], stage].join(" ").trim();
      if (term && ![p.t, p.a, detail, type, p.l, date(p)].join(" ").toLowerCase().includes(term)) continue;
      if (currentYear !== p.y) {
        currentYear = p.y;
        const section = el("section", "year-block");
        section.id = "y" + p.y;
        column = el("div", "entries");
        section.append(el("h2", null, String(p.y)), column);
        fragment.append(section);
      }
      const article = el("article", "pub");
      const heading = el("h3");
      heading.append(title(p));
      const body = el("div");
      body.append(heading);
      if (p.a) body.append(el("p", "authors", p.a));
      if (detail) body.append(el("p", "venue", detail));
      const meta = el("div", "meta");
      meta.append(el("span", null, type), el("span", "date", date(p)));
      article.append(meta, body);
      column.append(article);
    }
    if (!column) {
      const empty = el("div", "empty-box");
      const reset = el("button", "btn", "검색 조건 초기화");
      reset.addEventListener("click", () => {
        kind = "all";
        search.value = year.value = "";
        render();
        search.focus();
      });
      empty.append(el("p", null, "조건에 맞는 논문이나 특허가 없습니다."), reset);
      fragment.append(empty);
    }
    list.replaceChildren(fragment);
    status.textContent = column ? "목록을 갱신했습니다." : "검색 결과가 없습니다.";
  }
  render();
})();
