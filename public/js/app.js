/* Explore: search -> swipe -> details -> order. */
(function () {
  const I = window.NafsiIcons, C = window.NafsiCravings, store = window.nafsiStore;
  const DISHES = window.NAFSI_DISHES, CATS = window.NAFSI_CATEGORIES;
  const L = (o) => (document.documentElement.lang === "ar" ? o.ar : o.en);
  const $ = (s) => document.querySelector(s);
  const byId = (id) => DISHES.find((d) => d.id === id);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mapsUrl = (d) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.rest.en + " " + (d.area.en === "Several branches" ? "" : d.area.en) + " Riyadh");

  $("#btn-undo").innerHTML = I.undo; $("#btn-no").innerHTML = I.x; $("#btn-yes").innerHTML = I.heart; $("#btn-info").innerHTML = I.info;

  let cat = "anything", filter = "all";
  const status = $("#deck-status");

  /* ---------- deck ---------- */
  const deck = window.NafsiDeck($("#deck"), {
    onOpen: openDish,
    onSwipe: (d, dir) => {
      if (dir === "yes") { C.add(d.id); bump(); }
      status.textContent = window.t(dir === "yes" ? "Saved " + d.dish.en : "Skipped " + d.dish.en, dir === "yes" ? "انحفظ " + d.dish.ar : "تخطيت " + d.dish.ar);
      dismissCoach();
    },
    onChange: (d) => {
      $("#btn-undo").disabled = !deck || !deck.canUndo();
      ["#btn-no", "#btn-yes", "#btn-info"].forEach((s) => ($(s).disabled = !d));
      sideInfo(d);
    },
    onUndo: (d) => { C.remove(d.id); count(); },
    empty: () => {
      if (query) return `<h3>${window.t("Nothing matches", "ما فيه نتائج")}</h3>
        <p>${window.t("Try another word, like burger, chicken or كبسة.", "جرّب كلمة ثانية، مثل برجر أو دجاج أو kabsa.")}</p>
        <button class="btn btn--sm" type="button" data-clear-search>${window.t("Clear search", "امسح البحث")}</button>`;
      const live = CATS.find((c) => c.id === cat);
      if (live && !live.live) return `<h3>${window.t(live.en + " is coming", live.ar + " قريب")}</h3>
        <p>${window.t("" + live.en + " is on the way. Want it sooner? Tell us below.", "" + live.ar + " في الطريق. تبيه أسرع؟ قولنا تحت.")}</p>
        <a class="btn btn--sm" href="${window.nafsiPath("/")}#waitlist">${window.t("Tell me when it's live", "بلّغني إذا نزل")}</a>`;
      return `<h3>${window.t("You've seen them all", "شفتها كلها")}</h3>
        <p>${window.t("More Riyadh dishes join as restaurants sign up.", "تنضاف أطباق أكثر كل ما سجّلت مطاعم جديدة.")}</p>
        <div class="hero__actions" style="justify-content:center">
          <button class="btn btn--sm" type="button" data-restart>${window.t("Start over", "من البداية")}</button>
          <button class="btn btn--primary btn--sm" type="button" data-open-cravings>${window.t("See my cravings", "شوف مفضلتي")}</button>
        </div>`;
    }
  });

  /* ---------- search: live, as you type, English or Arabic ---------- */
  let query = "";
  // fold Arabic letter variants and diacritics so "شاورمه" finds "شاورما" and "كنافه" finds "كنافة"
  const norm = (s) => String(s || "").toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/\s+/g, " ").trim();
  const catOf = (id) => CATS.find((c) => c.id === id) || {};
  const PROT = { chicken: "chicken دجاج", beef: "beef meat لحم", lamb: "lamb meat لحم غنم", veg: "veggie vegetarian نباتي", sweet: "sweet dessert حلا حلى", fish: "fish seafood سمك بحري" };
  const HAY = new Map(DISHES.map((d) => {
    const c = catOf(d.cat);
    return [d.id, norm([d.dish.en, d.dish.ar, d.rest.en, d.rest.ar, d.inside.en, d.inside.ar, d.area.en, d.area.ar, c.en, c.ar, (c.words || []).join(" "), PROT[d.protein] || ""].join(" "))];
  }));
  const matches = (d) => { const h = HAY.get(d.id); return norm(query).split(" ").every((tok) => h.includes(tok)); };

  function list() {
    const c = CATS.find((x) => x.id === cat);
    if (!query && (!c || !c.live)) return [];
    const picked = DISHES.filter((d) => (query ? matches(d) : (cat === "anything" || d.cat === cat)) && (
      filter === "all" ? true :
      filter === "chicken" ? d.protein === "chicken" :
      filter === "meat" ? d.protein === "beef" || d.protein === "lamb" || d.protein === "fish" :
      filter === "veg" ? d.protein === "veg" || d.protein === "sweet" :
      filter === "cheap" ? d.price[0] < 15 :
      filter === "light" ? d.kcal < 600 : true));
    return cat === "anything" && !query ? mix(picked) : picked;
  }
  // "Anything": deal one dish from each kind of food in turn, so the deck never shows five burgers in a row
  function mix(list) {
    const groups = {};
    list.forEach((d) => (groups[d.cat] = groups[d.cat] || []).push(d));
    const queues = Object.values(groups), out = [];
    while (queues.some((q) => q.length)) queues.forEach((q) => { if (q.length) out.push(q.shift()); });
    return out;
  }
  function reload() {
    const l = list();
    deck.load(l);
    status.textContent = window.t(l.length + " dishes", l.length + " طبق");
  }

  /* ---------- one chip row: Filters toggle + food types ---------- */
  const catsEl = $("#cats"), filtersEl = $("#filters");
  const FILTER_NAMES = { chicken: ["Chicken", "دجاج"], meat: ["Meat", "لحم"], veg: ["Veggie & sweet", "نباتي وحلا"], cheap: ["Under 15 SAR", "أقل من ١٥ ر.س"], light: ["Under 600 kcal", "أقل من ٦٠٠ سعرة"] };
  filtersEl.hidden = true;
  function drawCats() {
    const fName = FILTER_NAMES[filter];
    const toggle = `<button class="chip chip--filter" type="button" data-filters-toggle aria-expanded="${!filtersEl.hidden}" aria-controls="filters">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M7 12h10M10 18h4"/></svg>${fName ? esc(window.t(fName[0], fName[1])) : window.t("Filters", "فلتر")}</button>`;
    catsEl.innerHTML = toggle + CATS.map((c) => `<button class="chip" type="button" data-cat="${c.id}" aria-pressed="${!query && c.id === cat}">${esc(L(c))}${c.live ? "" : ` <span class="soon">${window.t("soon", "قريب")}</span>`}</button>`).join("");
  }
  catsEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-filters-toggle]")) {
      filtersEl.hidden = !filtersEl.hidden;
      drawCats();
      return;
    }
    const b = e.target.closest("[data-cat]"); if (!b) return;
    $("#q").value = ""; query = "";
    setCat(b.dataset.cat);
    b.scrollIntoView && catsEl.querySelector(`[data-cat="${b.dataset.cat}"]`).scrollIntoView({ inline: "nearest", block: "nearest", behavior: "smooth" });
  });
  function setCat(id) { cat = id; drawCats(); reload(); }

  let typing;
  function runSearch() {
    const raw = $("#q").value, q = norm(raw);
    if (!q) { if (query) { query = ""; drawCats(); reload(); } return; }
    // the whole query is a kind of food: switch to that chip
    const hit = CATS.find((c) => c.live && (norm(c.en) === q || norm(c.ar) === q || c.words.some((w) => norm(w) === q)));
    if (hit) { query = ""; setCat(hit.id); return; }
    query = q; cat = "anything"; drawCats(); reload();
  }
  $("#q").addEventListener("input", () => { clearTimeout(typing); typing = setTimeout(runSearch, 180); });
  $("#search-form").addEventListener("submit", (e) => { e.preventDefault(); clearTimeout(typing); runSearch(); $("#q").blur(); });

  filtersEl.addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]"); if (!b) return;
    filter = b.dataset.filter;
    filtersEl.querySelectorAll("[data-filter]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
    drawCats();
    reload();
  });

  $("#deck").addEventListener("click", (e) => {
    if (e.target.closest("[data-restart]")) reload();
    if (e.target.closest("[data-clear-search]")) { $("#q").value = ""; query = ""; drawCats(); reload(); }
    if (e.target.closest("[data-open-cravings]")) openCravings();
  });
  $("#btn-yes").addEventListener("click", () => { $("#btn-yes").classList.remove("pop"); void $("#btn-yes").offsetWidth; $("#btn-yes").classList.add("pop"); deck.yes(); });
  $("#btn-no").addEventListener("click", () => deck.no());
  $("#btn-undo").addEventListener("click", () => deck.undo());
  $("#btn-info").addEventListener("click", () => { const d = deck.current(); if (d) openDish(d); });
  document.addEventListener("keydown", (e) => {
    if (document.querySelector("dialog[open]") || /input|textarea|select/i.test(document.activeElement.tagName)) return;
    if (document.activeElement && document.activeElement.classList.contains("card")) return; // card handles its own keys
    if (e.key === "ArrowRight") deck.yes();
    if (e.key === "ArrowLeft") deck.no();
  });

  /* ---------- first-run coach ---------- */
  let coach;
  if (!store.get("nafsi-coached")) {
    coach = document.createElement("div");
    coach.className = "coach";
    coach.innerHTML = `<p>${window.t("Swipe right on what you crave", "اسحب يمين على اللي تشتهيه")}</p>
      <div class="hand"><span>${window.t("Left: skip", "يسار: تخطي")}</span><span>${window.t("Right: save", "يمين: حفظ")}</span></div>
      <button class="btn btn--primary btn--sm" type="button">${window.t("Got it", "تمام")}</button>`;
    coach.querySelector("button").addEventListener("click", dismissCoach);
    $("#deck").appendChild(coach);
  }
  function dismissCoach() { if (coach) { coach.remove(); coach = null; store.set("nafsi-coached", "1"); } }

  /* ---------- cravings ---------- */
  function count() { $("#crave-count").textContent = C.all().filter(byId).length; sideCraves(); }

  /* ---------- desktop side panels ---------- */
  function sideCraves() {
    const el = $("#side-craves"); if (!el) return;
    const ids = C.all().filter(byId);
    el.innerHTML = ids.length ? `<ul class="crave-list">${ids.map((id) => { const d = byId(id); return `<li>
      <img src="${d.img}" alt="" loading="lazy">
      <button type="button" class="crave-open" data-dish="${d.id}"><b>${esc(L(d.dish))}</b><small>${esc(L(d.rest))}</small></button>
      <button class="icon-btn" type="button" data-remove="${d.id}" aria-label="${window.t("Remove", "حذف")}">${I.trash}</button>
    </li>`; }).join("")}</ul>` : `<p class="side__empty">${window.t("Swipe right on a dish and it lands here.", "اسحب يمين على طبق ويجي هنا.")}</p>`;
  }
  function sideInfo(d) {
    const el = $("#side-info"); if (!el) return;
    if (!d) { el.innerHTML = `<p class="side__empty">${window.t("No card on the table.", "ما فيه بطاقة.")}</p>`; return; }
    el.innerHTML = `<p class="side__kicker">${window.t("On this card", "في هالبطاقة")}</p>
      <h2>${esc(L(d.dish))}</h2>
      <p class="side__rest">${esc(L(d.rest))} <span class="muted">(${esc(L(d.area))})</span></p>
      <div class="facts facts--2">
        <div class="fact fact--pink"><b>${d.price[0]}–${d.price[1]}</b><span>${window.t("SAR, estimated", "ريال، تقديري")}</span></div>
        <div class="fact fact--lime"><b>~${d.kcal}</b><span>${window.t("kcal, estimated", "سعرة، تقديري")}</span></div>
      </div>
      <p><b>${window.t("What's inside", "وش فيها")}:</b> ${esc(L(d.inside))}</p>
      <div class="side__actions">
        <a class="btn btn--sm" href="${mapsUrl(d)}" target="_blank" rel="noopener">${I.pin}<span>${window.t("Directions", "الموقع")}</span></a>
        <button class="btn btn--sm" type="button" data-side-open>${I.info}<span>${window.t("Reviews and more", "التقييمات والمزيد")}</span></button>
      </div>`;
  }
  document.querySelector(".stage-grid").addEventListener("click", (e) => {
    const r = e.target.closest(".side [data-remove]");
    if (r) { C.remove(r.dataset.remove); count(); return; }
    const o = e.target.closest(".side [data-dish]");
    if (o) { openDish(byId(o.dataset.dish)); return; }
    if (e.target.closest("[data-side-open]")) { const d = deck.current(); if (d) openDish(d); }
  });
  function bump() { count(); const c = $("#crave-count"); c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
  const craveSheet = $("#crave-sheet");
  const { showSheet, hideSheet } = window.NafsiDish;
  function openDish(d) { window.NafsiDish.open(d); }
  craveSheet.addEventListener("cancel", (e) => { e.preventDefault(); hideSheet(craveSheet); });
  document.addEventListener("nafsi:cravings", () => count());
  function openCravings() {
    const ids = C.all().filter(byId);
    craveSheet.innerHTML = `<div class="sheet__body">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px">
        <h2 id="crave-title">${window.t("Your cravings", "مفضلتي")}</h2>
        <button class="icon-btn" type="button" data-close aria-label="${window.t("Close", "إغلاق")}">${I.close}</button>
      </div>
      ${ids.length ? `<ul class="crave-list">${ids.map((id) => { const d = byId(id); return `<li>
        <img src="${d.img}" alt="" loading="lazy">
        <button type="button" data-dish="${d.id}" style="all:unset;cursor:pointer;min-width:0"><b>${esc(L(d.dish))}</b><small>${esc(L(d.rest))}, ${d.price[0]}–${d.price[1]} ${window.t("SAR est.", "ر.س")}</small></button>
        <span style="display:flex;gap:6px"><a class="icon-btn" href="${mapsUrl(d)}" target="_blank" rel="noopener" aria-label="${window.t("Directions", "الموقع")}">${I.pin}</a>
        <button class="icon-btn" type="button" data-remove="${d.id}" aria-label="${window.t("Remove", "حذف")}">${I.trash}</button></span>
      </li>`; }).join("")}</ul>` : `<p class="muted">${window.t("Nothing saved yet. Swipe right on a dish and it lands here.", "ما حفظت شي للحين. اسحب يمين على طبق ويجي هنا.")}</p>`}
    </div>`;
    showSheet(craveSheet);
  }
  $("#open-cravings").addEventListener("click", openCravings);
  craveSheet.addEventListener("click", (e) => {
    const r = e.target.closest("[data-remove]");
    if (r) { C.remove(r.dataset.remove); count(); openCravings(); return; }
    const d = e.target.closest("[data-dish]");
    if (d) { const id = d.dataset.dish; hideSheet(craveSheet, () => openDish(byId(id))); return; }
    if (e.target.closest("[data-close]") || (e.target === craveSheet && !window.NafsiDish.justOpened())) hideSheet(craveSheet);
  });

  document.addEventListener("langchange", () => { drawCats(); count(); deck.rerender(); window.NafsiDish.refresh(); if (craveSheet.open) openCravings(); if (coach) { const c = coach; coach = null; c.remove(); store.set("nafsi-coached", ""); } });

  /* ---------- start ---------- */
  drawCats(); count(); reload();
  const want = new URLSearchParams(location.search).get("dish");
  if (want && byId(want)) openDish(byId(want));
})();
