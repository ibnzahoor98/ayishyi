/* Ayishyi dish details: one shared bottom sheet (phones) / card (desktop) that any page can open.
 * window.NafsiDish.open(dish) shows it with the slide-up motion; it builds its own <dialog> if the page has none. */
(function () {
  const I = window.NafsiIcons, C = window.NafsiCravings, store = window.nafsiStore;
  const L = (o) => (document.documentElement.lang === "ar" ? o.ar : o.en);
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const mapsUrl = (d) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(d.rest.en + " " + (d.area.en === "Several branches" ? "" : d.area.en) + " Riyadh");
  const changed = () => document.dispatchEvent(new CustomEvent("nafsi:cravings"));

  /* sheets open and close with motion; Escape and outside taps close them the same way */
  const reduceM = matchMedia("(prefers-reduced-motion: reduce)");
  // the tap that opens a sheet is followed by a "click" on whatever is now under the finger (the backdrop);
  // ignore backdrop taps for a moment after opening so the sheet doesn't close itself straight away
  let openedAt = 0;
  function showSheet(dlg) { if (dlg.open) return; dlg.classList.remove("is-closing"); openedAt = performance.now(); dlg.showModal(); }
  const justOpened = () => performance.now() - openedAt < 450;
  function hideSheet(dlg, then) {
    if (!dlg.open) { if (then) then(); return; }
    if (reduceM.matches) { dlg.close(); if (then) then(); return; }
    dlg.classList.add("is-closing");
    setTimeout(() => { dlg.classList.remove("is-closing"); dlg.close(); if (then) then(); }, 250);
  }

  /* ---------- dish sheet ---------- */
  let sheet = document.getElementById("dish-sheet");
  if (!sheet) {
    sheet = document.createElement("dialog");
    sheet.className = "sheet"; sheet.id = "dish-sheet"; sheet.setAttribute("aria-labelledby", "sheet-title");
    document.body.appendChild(sheet);
  }
  sheet.addEventListener("cancel", (e) => { e.preventDefault(); hideSheet(sheet); });
  let open = null;
  const reviewsKey = (id) => "nafsi-reviews-" + id;
  const getReviews = (id) => { try { return JSON.parse(store.get(reviewsKey(id)) || "[]"); } catch (e) { return []; } };

  // SAMPLE reviews so the preview shows what dish reviews look like. Each is labelled "Sample review" on screen.
  // Delete this block (and its use in openDish) once real reviews are stored on a server.
  const SAMPLE_REVIEWS = {
    any: [[5, "Exactly what I was craving. Hot, fresh and fast.", "بالضبط اللي كنت أبيه. حار وطازج وسريع."], [4, "Good portion for the price. Would order again.", "الكمية حلوة مقابل السعر. أطلبه مرة ثانية."], [5, "Better than I expected, the sauce is the star.", "أحسن من توقعي، الصوص هو البطل."], [3, "Tasty, but it took a while on a Thursday night.", "لذيذ، بس تأخر شوي ليلة الخميس."], [4, "Solid choice when you don't know what to eat.", "خيار ممتاز لما ما تدري وش تاكل."], [5, "My go-to after work. Never disappoints.", "طلبي الدايم بعد الدوام. ما يخيّب."]],
    shawarma: [[5, "Crispy bread and proper toum. Top shawarma.", "خبز مقرمش وثوم مضبوط. شاورما توب."], [4, "Juicy chicken, just add more pickles.", "الدجاج طري، بس زودوا المخلل."]],
    burger: [[5, "Smashed patty with real crust. So good.", "اللحم مقرمش من برا. لذيذ مرة."], [4, "Great bun, fries could be crispier.", "الخبز ممتاز، البطاطس تبي قرمشة أكثر."]],
    broast: [[5, "Crunchy outside, juicy inside. Classic.", "مقرمش من برا وطري من داخل. كلاسيك."]],
    mandi: [[5, "Rice full of flavour and the meat falls apart.", "الرز مليان نكهة واللحم يذوب."], [4, "Big plate, easily feeds two.", "صحن كبير يكفي شخصين."]],
    grills: [[5, "Smoky and well seasoned. Get the garlic sauce.", "ريحة الفحم والتتبيلة ممتازة. خذوا الثومية."]],
    falafel: [[5, "Fresh falafel, green inside. Perfect breakfast.", "فلافل طازجة وخضراء من داخل. فطور مثالي."]],
    pizza: [[4, "Thin crust, good cheese pull.", "عجينة رقيقة والجبن يمط."]],
    sushi: [[5, "Fresh fish and neat rolls.", "السمك طازج والرولز مرتبة."]],
    biryani: [[5, "Fragrant rice and real spice.", "رز ريحته حلوة وبهارات حقيقية."]],
    kunafa: [[5, "Warm, stretchy cheese and not too sweet.", "حارة والجبن يمط ومو حالية مرة."], [4, "Lovely with Arabic coffee.", "تجنن مع القهوة العربية."]]
  };
  const WHEN = [["2 days ago", "قبل يومين"], ["last week", "الأسبوع اللي فات"], ["3 weeks ago", "قبل ٣ أسابيع"], ["yesterday", "أمس"], ["a month ago", "قبل شهر"]];
  function sampleReviews(d) {
    let h = 0; for (const ch of d.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const pool = (SAMPLE_REVIEWS[d.cat] || []).concat(SAMPLE_REVIEWS.any);
    const n = 2 + (h % 3), out = [];
    for (let i = 0; i < n; i++) {
      const r = pool[(h + i * 7) % pool.length];
      if (out.some((o) => o.text === r[1])) continue;
      out.push({ stars: r[0], text: r[1], textAr: r[2], sample: true, when: WHEN[(h + i) % WHEN.length] });
    }
    return out;
  }
  function reviewHTML(r) {
    const text = r.sample ? (document.documentElement.lang === "ar" ? r.textAr : r.text) : r.text;
    const when = r.sample ? window.t(r.when[0], r.when[1]) : window.t("You, on this device", "أنت، على هذا الجهاز");
    return `<div class="review${r.sample ? " review--sample" : " review--mine"}">
      <div class="review__top"><span class="stars" aria-label="${r.stars}/5">${"★".repeat(r.stars)}<span class="stars__off">${"★".repeat(5 - r.stars)}</span></span>
      ${r.sample ? `<span class="tag">${window.t("Sample review", "تقييم تجريبي")}</span>` : ""}</div>
      <p>${esc(text)}</p><small>${esc(when)}</small></div>`;
  }
  function openDish(d, refresh) {
    const keep = refresh ? sheet.scrollTop : 0;
    sheet.classList.toggle("is-refresh", !!refresh);
    open = d;
    const revs = getReviews(d.id).slice().reverse().concat(sampleReviews(d));
    const avg = revs.length ? (revs.reduce((a, r) => a + r.stars, 0) / revs.length).toFixed(1) : null;
    const saved = C.has(d.id);
    const tagP = ({ chicken: ["Chicken", "دجاج"], beef: ["Beef", "لحم"], lamb: ["Lamb", "لحم غنم"], veg: ["Veggie", "نباتي"], sweet: ["Sweet", "حلا"], fish: ["Seafood", "بحري"] })[d.protein] || ["Food", "أكل"];
    sheet.innerHTML = `
      <div class="sheet__bar"><span class="sheet__grab" aria-hidden="true"></span><button class="icon-btn icon-btn--solid" type="button" data-close aria-label="${window.t("Close", "إغلاق")}">${I.close}</button></div>
      <div class="sheet__grid">
        <div class="sheet__photo"><img src="${d.img}" alt="${esc(L(d.dish))}"></div>
        <div class="sheet__body">
          <header class="sheet__head">
            <div class="sheet__tags">
              <span class="tag tag--lime">${window.t(tagP[0], tagP[1])}</span>
              <span class="tag">${esc(L(d.area))}</span>
              ${d.sample ? `<span class="tag tag--ink">${window.t("Sample listing", "مطعم تجريبي")}</span>` : ""}
            </div>
            <h2 id="sheet-title">${esc(L(d.dish))}</h2>
            <p class="sheet__rest">${esc(L(d.rest))}</p>
          </header>
          <div class="facts">
            <div class="fact fact--pink"><b>${d.price[0]}–${d.price[1]}</b><span>${window.t("SAR, est.", "ريال تقريبًا")}</span></div>
            <div class="fact fact--lime"><b>~${d.kcal}</b><span>${window.t("kcal, est.", "سعرة تقريبًا")}</span></div>
            <div class="fact"><b>${avg ? avg + "★" : "–"}</b><span>${avg ? window.t(revs.length + " review(s)", revs.length + " تقييم") : window.t("No reviews", "بدون تقييم")}</span></div>
          </div>
          <div class="sheet__inside">
            <h3>${window.t("What’s inside", "وش فيها")}</h3>
            <p>${esc(L(d.inside))}</p>
          </div>
          <div class="reviews">
            <h3>${window.t("Reviews of this dish", "تقييمات هالطبق")}</h3>
            ${revs.map(reviewHTML).join("")}
            <form id="review-form" class="review-form" novalidate>
              <fieldset class="rate"><legend>${window.t("Your rating", "تقييمك")}</legend>
                <div class="rate__row">${[1, 2, 3, 4, 5].map((n) => `<input type="radio" name="stars" id="s${n}" value="${n}"${n === 5 ? " checked" : ""}><label for="s${n}">${n}★</label>`).join("")}</div>
              </fieldset>
              <label for="rv-text">${window.t("A line about it", "كلمة عنه")}</label>
              <textarea id="rv-text" name="text" maxlength="280" required placeholder="${window.t("Crispy bread, lots of toum…", "خبز مقرمش، ثوم كثير…")}"></textarea>
              <div class="review-form__foot">
                <small>${window.t("In this preview, reviews stay on your device.", "في النسخة التجريبية، التقييمات تبقى على جهازك.")}</small>
                <button class="btn btn--sm" type="submit">${window.t("Post review", "انشر التقييم")}</button>
              </div>
            </form>
          </div>
      <div class="sheet__cta">
        <p class="form-help" id="order-help" aria-live="polite"></p>
        <div class="sheet__cta-row">
          <a class="btn btn--primary" href="${mapsUrl(d)}" target="_blank" rel="noopener">${I.pin}<span>${window.t("Directions", "الموقع")}</span></a>
          <button class="btn" type="button" data-order>${I.bag}<span>${window.t("Order direct", "اطلب مباشرة")}</span></button>
          <button class="icon-btn icon-btn--lg" type="button" data-save aria-pressed="${saved}" aria-label="${saved ? window.t("Saved to cravings", "محفوظ في مفضلتي") : window.t("Save to cravings", "احفظ في مفضلتي")}">${I.heart}</button>
          <button class="icon-btn icon-btn--lg" type="button" data-share aria-label="${window.t("Share", "مشاركة")}">${I.share}</button>
        </div>
      </div>
        </div>
      </div>`;
    showSheet(sheet);
    sheet.scrollTop = keep;
  }

  sheet.addEventListener("click", async (e) => {
    if (e.target.closest("[data-close]")) { hideSheet(sheet); return; }
    if (e.target === sheet) { if (!justOpened()) hideSheet(sheet); return; }
    const sv = e.target.closest("[data-save]");
    if (sv) {
      const now = !C.has(open.id);
      if (now) C.add(open.id); else C.remove(open.id);
      sv.setAttribute("aria-pressed", String(now));
      sv.setAttribute("aria-label", now ? window.t("Saved to cravings", "محفوظ في مفضلتي") : window.t("Save to cravings", "احفظ في مفضلتي"));
      sv.classList.remove("pop"); void sv.offsetWidth; sv.classList.add("pop");
      window.toast(now ? "Saved to Cravings" : "Removed from Cravings", now ? "انحفظ في مفضلتي" : "انشال من مفضلتي");
      changed(); return;
    }
    if (e.target.closest("[data-order]")) {
      $("#order-help").textContent = window.t(
        open.rest.en + " hasn't joined Ayishyi yet, so direct ordering isn't on. Use Directions to find them for now.",
        open.rest.ar + " ما انضم لـ أي شي للحين، فالطلب المباشر مو متاح. استخدم الموقع عشان توصلهم.");
      return;
    }
    if (e.target.closest("[data-share]")) {
      const url = location.origin + window.nafsiPath("/app") + "?dish=" + open.id;
      const text = window.t(L(open.dish) + " at " + L(open.rest), L(open.dish) + " من " + L(open.rest));
      try {
        if (navigator.share) await navigator.share({ title: "Ayishyi", text, url });
        else { await navigator.clipboard.writeText(url); window.toast("Link copied", "انسخ الرابط"); }
      } catch (err) { /* user cancelled */ }
    }
  });
  sheet.addEventListener("submit", (e) => {
    if (e.target.id !== "review-form") return;
    e.preventDefault();
    const f = e.target, el = f.elements, txt = el.text.value.trim();
    if (!txt) { el.text.setAttribute("aria-invalid", "true"); el.text.focus(); return; }
    const list = getReviews(open.id); list.push({ stars: +el.stars.value, text: txt, at: Date.now() });
    store.set(reviewsKey(open.id), JSON.stringify(list));
    openDish(open, true);
    window.toast("Thanks for the review", "شكرًا على التقييم");
  });


  document.addEventListener("langchange", () => { if (sheet.open && open) openDish(open, true); });

  /* phones: drag the handle or the photo down to close, like a native bottom sheet */
  let dragY = null, startY = 0;
  sheet.addEventListener("pointerdown", (e) => {
    if (innerWidth >= 960 || !e.target.closest(".sheet__grab, .sheet__photo") || sheet.scrollTop > 4) return;
    dragY = 0; startY = e.clientY; sheet.setPointerCapture(e.pointerId); sheet.style.transition = "none";
  });
  sheet.addEventListener("pointermove", (e) => {
    if (dragY === null) return;
    dragY = Math.max(0, e.clientY - startY);
    sheet.style.transform = "translate3d(0," + dragY + "px,0)";
  });
  const endDrag = () => {
    if (dragY === null) return;
    const y = dragY; dragY = null;
    sheet.style.transition = "transform 300ms cubic-bezier(0.22, 1, 0.36, 1)";
    if (y > 110) {
      sheet.style.transform = "translate3d(0,100%,0)";
      setTimeout(() => { sheet.style.transition = ""; sheet.style.transform = ""; sheet.close(); }, 290);
    } else {
      sheet.style.transform = "";
      setTimeout(() => (sheet.style.transition = ""), 310);
    }
  };
  sheet.addEventListener("pointerup", endDrag);
  sheet.addEventListener("pointercancel", endDrag);

  window.NafsiDish = {
    open: (d) => { if (d) openDish(d); },
    refresh: () => { if (sheet.open && open) openDish(open, true); },
    isOpen: () => sheet.open,
    showSheet, hideSheet, justOpened
  };
})();
