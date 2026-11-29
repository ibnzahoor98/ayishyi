/* Home: the hero swipe deck (the real thing, looping through the preview dishes). */
(function () {
  const root = document.getElementById("hero-deck");
  if (!root) return;
  const I = window.NafsiIcons;
  document.querySelectorAll(".hero [data-act]").forEach((b) => (b.innerHTML = b.dataset.act === "yes" ? I.heart : I.x));

  // a varied hand: one dish from each kind of food in turn
  function mixed(n) {
    const g = {}; window.NAFSI_DISHES.forEach((d) => (g[d.cat] = g[d.cat] || []).push(d));
    const qs = Object.values(g).map((q) => q.slice()), out = [];
    while (out.length < n && qs.some((q) => q.length)) qs.forEach((q) => { if (q.length && out.length < n) out.push(q.shift()); });
    return out;
  }
  const HAND = mixed(12), RAIL = mixed(20).reverse();
  const L = (o) => (document.documentElement.lang === "ar" ? o.ar : o.en);
  const tags = { kcal: document.getElementById("ft-kcal"), price: document.getElementById("ft-price"), area: document.getElementById("ft-area") };
  function setTags(d) {
    if (!tags.kcal) return; // the floating fact tags were removed: the card already shows price, calories and area
    Object.values(tags).forEach((t) => { t.hidden = !d; t.classList.remove("pop"); void t.offsetWidth; t.classList.add("pop"); });
    if (!d) return;
    tags.kcal.textContent = "~" + d.kcal + " " + window.t("kcal", "سعرة");
    tags.price.textContent = d.price[0] + "–" + d.price[1] + " " + window.t("SAR", "ر.س");
    tags.area.textContent = L(d.area);
  }

  /* the menu rail: every preview dish as a small card */
  const rail = document.getElementById("dish-rail");
  function drawRail() {
    if (!rail) return;
    rail.innerHTML = RAIL.map((d) => `<a class="mini" href="${window.nafsiPath("/app")}?dish=${d.id}">
      <span class="mini__img"><img src="${d.img}" alt="" loading="lazy" decoding="async"></span>
      <span class="mini__body"><b>${L(d.dish)}</b><span>${L(d.rest)}</span>
      <span class="mini__meta"><span class="tag tag--pink">${d.price[0]}–${d.price[1]} ${window.t("SAR", "ر.س")}</span><span class="tag tag--lime">~${d.kcal} ${window.t("kcal", "سعرة")}</span>${d.sample ? `<span class="tag tag--ink">${window.t("Sample", "عينة")}</span>` : ""}</span></span>
    </a>`).join("");
  }
  drawRail();
  // rail cards open the same details sheet right here (the link still works without script)
  if (rail) rail.addEventListener("click", (e) => {
    const a = e.target.closest("a.mini"); if (!a || !window.NafsiDish) return;
    const id = new URL(a.href, location.href).searchParams.get("dish");
    const d = window.NAFSI_DISHES.find((x) => x.id === id);
    if (d) { e.preventDefault(); window.NafsiDish.open(d); }
  });
  document.querySelectorAll("[data-rail]").forEach((b) => b.addEventListener("click", () => {
    const step = Math.min(rail.clientWidth * 0.8, 600) * +b.dataset.rail * (document.documentElement.dir === "rtl" ? -1 : 1);
    rail.scrollBy({ left: step, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }));

  const deck = window.NafsiDeck(root, {
    onChange: setTags,
    onOpen: (d) => { if (window.NafsiDish) window.NafsiDish.open(d); else location.href = window.nafsiPath("/app") + "?dish=" + encodeURIComponent(d.id); },
    onSwipe: (d, dir) => {
      if (dir === "yes") window.NafsiCravings.add(d.id);

    },
    empty: () => `<h3>${window.t("That's the preview", "هذي العينة")}</h3>
      <p>${window.t("The full deck lives in Explore.", "البطاقات كاملة في صفحة استكشف.")}</p>
      <button class="btn btn--sm" type="button" data-again>${window.t("Shuffle again", "من جديد")}</button>`
  });
  deck.load(HAND);

  root.addEventListener("click", (e) => { if (e.target.closest("[data-again]")) deck.load(HAND.slice().reverse()); });
  document.querySelector('.hero [data-act="yes"]').addEventListener("click", () => deck.yes());
  document.querySelector('.hero [data-act="no"]').addEventListener("click", () => deck.no());
  document.addEventListener("langchange", () => { deck.rerender(); drawRail(); });
})();
