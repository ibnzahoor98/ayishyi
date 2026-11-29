/* Ayishyi: shared site behaviour (language, nav, forms, reveal, toast). */
(function () {
  const html = document.documentElement;
  html.classList.add("js");
  // try-on English font chosen in the Dev panel (loads that font only when picked)
  const FONT_URLS = {
    unbounded: "https://fonts.googleapis.com/css2?family=Unbounded:wght@500;600;700&display=swap",
    baloo: "https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap",
    fraunces: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&display=swap"
  };
  window.nafsiSetFont = function (id) {
    if (FONT_URLS[id] && !document.querySelector('link[data-font="' + id + '"]')) {
      const l = document.createElement("link"); l.rel = "stylesheet"; l.href = FONT_URLS[id]; l.dataset.font = id; document.head.appendChild(l);
    }
    if (id && id !== "poppins") html.dataset.font = id; else delete html.dataset.font;
    try { localStorage.setItem("nafsi-font", id || "poppins"); } catch (e) { /* storage blocked */ }
  };
  try { const fnt = localStorage.getItem("nafsi-font"); if (fnt && fnt !== "poppins") window.nafsiSetFont(fnt); } catch (e) { /* storage blocked */ }
  // try-on palette chosen in the Dev panel (per viewer, this browser only)
  try { const pal = localStorage.getItem("nafsi-palette"); if (pal && pal !== "sheet") html.dataset.palette = pal; } catch (e) { /* storage blocked */ }

  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };
  window.nafsiStore = store;

  /* ---------- language ---------- */
  // The URL decides the language: /ar/... is Arabic, everything else English (set by build.mjs on <html>).
  const isAsset = (p) => /^\/(css|js|img)\/|^\/favicon|^\/manifest/.test(p);
  const toLangPath = (p, lang) => {
    const bare = p.replace(/^\/ar(?=\/|$)/, "") || "/";
    return lang === "ar" ? (bare === "/" ? "/ar" : "/ar" + bare) : bare;
  };
  window.nafsiPath = (p) => toLangPath(p, html.lang === "ar" ? "ar" : "en");

  function setLang(lang, push) {
    html.lang = lang;
    html.dir = lang === "ar" ? "rtl" : "ltr";
    store.set("nafsi-lang", lang);
    // swap attributes that cannot hold two spans
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((a) => {
        const v = el.getAttribute("data-" + lang + "-" + a.trim());
        if (v != null) el.setAttribute(a.trim(), v);
      });
    });
    const t = document.querySelector("title");
    if (t) { if (!t.dataset.en) t.dataset.en = t.textContent; t.textContent = t.dataset[lang] || t.dataset.en; }
    const md = document.querySelector('meta[name="description"]');
    if (md) { if (!md.dataset.en) md.dataset.en = md.content; md.content = md.dataset[lang] || md.dataset.en; }
    if (push) {
      // swap in place (no reload), then move to the matching URL so links, refresh and sharing stay right
      history.replaceState(null, "", toLangPath(location.pathname, lang) + location.search + location.hash);
      document.querySelectorAll('a[href^="/"]').forEach((a) => {
        const [path, hash] = a.getAttribute("href").split("#");
        if (isAsset(path)) return;
        a.setAttribute("href", toLangPath(path, lang) + (hash ? "#" + hash : ""));
      });
      const canon = document.querySelector('link[rel="canonical"]');
      if (canon) canon.href = new URL(toLangPath(new URL(canon.href).pathname, lang), canon.href).href;
    }
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }
  window.nafsiLang = () => html.lang === "ar" ? "ar" : "en";
  window.t = (en, ar) => (html.lang === "ar" ? ar : en);

  setLang(html.lang === "ar" ? "ar" : "en", false);

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang-toggle]");
    if (!b) return;
    setLang(html.lang === "ar" ? "en" : "ar", true);
  });

  /* ---------- nav ---------- */
  const nav = document.querySelector(".nav");
  const menuBtn = document.querySelector(".menu-btn");
  if (nav && menuBtn) {
    menuBtn.addEventListener("click", () => {
      const open = !nav.hasAttribute("data-open");
      nav.toggleAttribute("data-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.hasAttribute("data-open")) { nav.removeAttribute("data-open"); menuBtn.setAttribute("aria-expanded", "false"); menuBtn.focus(); }
    });
    nav.querySelectorAll(".nav__links a").forEach((a) => a.addEventListener("click", () => { nav.removeAttribute("data-open"); menuBtn.setAttribute("aria-expanded", "false"); }));
  }

  /* ---------- toast ---------- */
  let toastEl, toastTimer;
  window.toast = function (en, ar) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast"; toastEl.setAttribute("role", "status"); toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = window.t(en, ar || en);
    toastEl.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
  };

  /* ---------- forms ---------- */
  const cfg = window.NAFSI_CONFIG || {};
  document.querySelectorAll("form[data-endpoint]").forEach((form) => {
    const help = form.querySelector("[aria-live]");
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const bad = [...form.querySelectorAll("input, select, textarea")].filter((i) => !i.checkValidity());
      form.querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
      if (bad.length) {
        bad.forEach((i) => { i.setAttribute("aria-invalid", "true"); i.setAttribute("aria-describedby", help.id); });
        help.textContent = window.t("Please check the highlighted field.", "تأكد من الحقل المحدد.");
        bad[0].focus();
        return;
      }
      const endpoint = form.dataset.endpoint || cfg.formEndpoint;
      const data = new FormData(form);
      data.append("form", form.dataset.form || "signup");
      data.append("lang", window.nafsiLang());
      if (!endpoint) {
        // Not connected yet: keep a local copy so nothing typed is lost, and say so honestly.
        const list = JSON.parse(store.get("nafsi-pending") || "[]");
        list.push(Object.fromEntries(data)); store.set("nafsi-pending", JSON.stringify(list));
        help.textContent = window.t("Saved on this device. Our sign-up line opens at launch, so nothing was sent yet.", "انحفظ على جهازك. التسجيل يفتح مع الإطلاق، فما انرسل شي للحين.");
        return;
      }
      const btn = form.querySelector('[type="submit"]'); if (btn) btn.disabled = true;
      help.textContent = window.t("Sending…", "جاري الإرسال…");
      fetch(endpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
        .then((r) => {
          help.textContent = r.ok ? window.t("Done. We'll be in touch soon.", "تم. بنتواصل معك قريب.") : window.t("That did not go through. Try again in a minute.", "ما تم الإرسال. جرّب بعد دقيقة.");
          if (r.ok) form.reset();
        })
        .catch(() => { help.textContent = window.t("That did not go through. Try again in a minute.", "ما تم الإرسال. جرّب بعد دقيقة."); })
        .finally(() => { if (btn) btn.disabled = false; });
    });
  });

  /* ---------- scroll reveals: sections and their cards ease in, staggered ---------- */
  document.querySelectorAll("main section:not(.hero) .sec-head, main section:not(.hero) .rail-head, .steps > li, .bento > *, .rail > *, .area-list, .pricing__grid > *, .faq > *, .band__in > *, .posts > *, .join > *, .prose > figure, .page-head > *").forEach((el) => {
    el.classList.add("rv");
    const sib = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    el.style.setProperty("--i", String(Math.min(sib, 6)));
  });
  const rs = document.querySelectorAll(".reveal, .rv");
  if ("IntersectionObserver" in window && rs.length) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -10% 0px" });
    rs.forEach((r) => io.observe(r));
  } else rs.forEach((r) => r.classList.add("is-in"));

  /* ---------- tap sparks: a small particle burst where you tap (transform/opacity only) ---------- */
  (function () {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    let layer = null;
    const tokenColors = () => { const cs = getComputedStyle(html); return ["--color-accent", "--color-accent-2", "--color-accent-deep"].map((v) => cs.getPropertyValue(v).trim()).filter(Boolean); };
    window.nafsiBurst = function (x, y, o) {
      o = o || {};
      if (reduce.matches || !Element.prototype.animate) return;
      if (!layer) { layer = document.createElement("div"); layer.className = "spark-layer"; layer.setAttribute("aria-hidden", "true"); document.body.appendChild(layer); }
      const cols = tokenColors(), count = o.count || 9, spread = o.spread || 40, size = o.size || 6;
      for (let i = 0; i < count; i++) {
        const p = document.createElement("i");
        p.className = "spark" + (i % 2 ? " spark--star" : "");
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.6, dist = spread * (0.55 + Math.random() * 0.7), sz = size * (0.6 + Math.random() * 0.8);
        p.style.left = x + "px"; p.style.top = y + "px"; p.style.width = sz + "px"; p.style.height = sz + "px"; p.style.background = cols[i % cols.length];
        layer.appendChild(p);
        p.animate([
          { transform: "translate(-50%, -50%) scale(1) rotate(0deg)", opacity: 1 },
          { transform: "translate(calc(-50% + " + (Math.cos(ang) * dist).toFixed(1) + "px), calc(-50% + " + (Math.sin(ang) * dist).toFixed(1) + "px)) scale(0.15) rotate(" + (Math.random() * 180 - 90).toFixed(0) + "deg)", opacity: 0 }
        ], { duration: 520 + Math.random() * 260, easing: "cubic-bezier(0.16, 1, 0.3, 1)" }).onfinish = () => p.remove();
      }
    };
    document.addEventListener("pointerdown", (e) => {
      const t = e.target.closest("button, a, .chip, .mini, summary, [role='button']");
      if (!t || t.closest(".card, .dev-panel") || t.disabled) return;
      const big = t.matches(".round--yes, .btn--primary");
      window.nafsiBurst(e.clientX, e.clientY, big ? { count: 16, spread: 72, size: 9 } : { count: 9, spread: 40, size: 6 });
    }, { passive: true });
  })();

  document.querySelectorAll("[data-year]").forEach((y) => (y.textContent = new Date().getFullYear()));
})();
