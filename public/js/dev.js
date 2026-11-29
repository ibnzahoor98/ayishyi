/* Ayishyi dev mode: only the artifact's owner and editors see it.
 * Notes go to the artifact database (collection "devnotes"); Claude reads them, sets status, builds, replies.
 * "Send to Claude now" also opens the artifact's comment box on the picked element, which reaches the
 * Claude session directly. On the normal website (no claude.ai runtime) nothing here runs. */
(function () {
  if (!window.claude || typeof window.claude.use !== "function") return;
  const T = (en, ar) => (window.t ? window.t(en, ar) : en);
  const PAGES = [
    ["home", "Home", "الرئيسية"], ["explore", "Explore (swipe)", "استكشف"], ["details", "Dish details", "تفاصيل الطبق"],
    ["restaurants", "For restaurants", "للمطاعم"], ["blog", "Blog", "المدونة"], ["legal", "Terms / Privacy", "الشروط والخصوصية"], ["all", "Whole site", "الموقع كله"]
  ];
  const PALETTES = [
    ["sheet", "Sticker (now)", "ستيكر (الحالي)", ["oklch(95.7% 0.013 82)", "oklch(56% 0.225 2)", "oklch(87.6% 0.179 119)"]],
    ["saffron", "Saffron & date", "زعفران وتمر", ["oklch(95.5% 0.028 85)", "oklch(64% 0.17 52)", "oklch(82% 0.1 135)"]],
    ["market", "Fresh market", "سوق طازج", ["oklch(98.4% 0.004 110)", "oklch(59% 0.2 29)", "oklch(87% 0.1 165)"]],
    ["rose", "Desert rose", "ورد الصحراء", ["oklch(95.8% 0.016 40)", "oklch(50% 0.14 12)", "oklch(84% 0.1 78)"]],
    ["night", "Najdi night", "ليل نجدي", ["oklch(20% 0.02 220)", "oklch(63% 0.2 27)", "oklch(78% 0.12 185)"]]
  ];
  const FONTS = [
    ["poppins", "Poppins (new)", "Poppins (الجديد)", "Poppins"],
    ["unbounded", "Unbounded", "Unbounded", "Unbounded"],
    ["fraunces", "Fraunces", "Fraunces", "Fraunces"],
    ["baloo", "Baloo (before)", "Baloo (السابق)", "Baloo 2"]
  ];
  const currentFont = () => document.documentElement.dataset.font || "poppins";
  const currentPalette = () => document.documentElement.dataset.palette || "sheet";
  function setPalette(id) {
    if (id === "sheet") delete document.documentElement.dataset.palette; else document.documentElement.dataset.palette = id;
    try { localStorage.setItem("nafsi-palette", id); } catch (e) { /* storage blocked */ }
  }
  const KINDS = [["change", "Change", "تعديل"], ["bug", "Bug", "خلل"], ["feature", "New feature", "ميزة جديدة"], ["text", "Text / copy", "نصوص"]];
  const STATUS = { new: ["Sent", "انرسل"], doing: ["Claude is on it", "قيد التنفيذ"], done: ["Done", "تم"], wont: ["Not doing", "مرفوض"], question: ["Question for you", "سؤال لك"] };

  function guessPage() {
    const p = location.pathname.replace(/\/ar(?=\/|$)/, "").replace(/\.html$/, "");
    if (/app$/.test(p)) return document.querySelector("dialog[open]") ? "details" : "explore";
    if (/restaurants$/.test(p)) return "restaurants";
    if (/blog/.test(p)) return "blog";
    if (/terms$|privacy$/.test(p)) return "legal";
    return "home";
  }
  function describe(el) {
    const parts = [];
    for (let n = el, i = 0; n && n.nodeType === 1 && n !== document.body && i < 5; n = n.parentElement, i++) {
      let s = n.tagName.toLowerCase();
      if (n.id) { s += "#" + n.id; parts.unshift(s); break; }
      const cls = [...n.classList].filter((c) => !/^(is-|reveal|pop|en$|ar$)/.test(c)).slice(0, 2);
      if (cls.length) s += "." + cls.join(".");
      parts.unshift(s);
    }
    return { path: parts.join(" > "), text: (el.innerText || el.getAttribute("aria-label") || el.alt || "").replace(/\s+/g, " ").trim().slice(0, 120) };
  }

  (async () => {
    const user = await window.claude.use("user");
    if (!user || !(await user.canEdit())) return;
    const [db, comments] = await Promise.all([window.claude.use("db"), window.claude.use("comments")]);
    const uid = await user.id();
    build(db, comments, uid);
  })();

  function build(db, comments, uid) {
    const fab = document.createElement("button");
    fab.type = "button"; fab.className = "dev-fab"; fab.setAttribute("aria-expanded", "false");
    fab.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/></svg><span>Dev</span>`;
    const panel = document.createElement("aside");
    panel.className = "dev-panel"; panel.hidden = true; panel.setAttribute("aria-label", "Dev mode");
    document.body.append(fab, panel);

    let picked = null, kind = "change", picking = false, hoverEl = null, notes = [];

    function draw() {
      panel.innerHTML = `
        <header class="dev-head">
          <div><b>${T("Dev mode", "وضع المطوّر")}</b><small>${T("Only you and editors see this", "يشوفه أنت والمحررين فقط")}</small></div>
          <button type="button" class="icon-btn" data-dev-close aria-label="${T("Close", "إغلاق")}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        </header>
        <div class="dev-palettes">
          <b>${T("Try a colour palette", "جرّب ألوان ثانية")}</b>
          <div class="dev-palettes__row" role="group" aria-label="${T("Colour palette", "الألوان")}">${PALETTES.map((p) => `<button type="button" class="dev-swatch" data-palette="${p[0]}" aria-pressed="${p[0] === currentPalette()}"><span class="dev-swatch__chips" aria-hidden="true">${p[3].map((c) => `<i style="background:${c}"></i>`).join("")}</span>${T(p[1], p[2])}</button>`).join("")}</div>
          <b>${T("Try an English font", "جرّب خط إنجليزي")}</b>
          <div class="dev-palettes__row" role="group" aria-label="${T("English font", "الخط الإنجليزي")}">${FONTS.map((f) => `<button type="button" class="dev-swatch dev-swatch--font" data-font="${f[0]}" aria-pressed="${f[0] === currentFont()}"><span style="font-family:'${f[3]}', sans-serif">Aa</span>${T(f[1], f[2])}</button>`).join("")}</div>
          <small class="dev-palettes__note">${T("Only changes your view. Tell Claude which one to keep.", "يتغير عندك أنت بس. قول لـ Claude أي واحد يثبّته.")}</small>
        </div>
        <form class="dev-form" novalidate>
          <div class="dev-kinds" role="group" aria-label="${T("Type", "النوع")}">${KINDS.map((k) => `<button type="button" class="chip" data-kind="${k[0]}" aria-pressed="${k[0] === kind}">${T(k[1], k[2])}</button>`).join("")}</div>
          <label for="dev-page">${T("Which page", "أي صفحة")}</label>
          <select id="dev-page" name="page">${PAGES.map((p) => `<option value="${p[0]}"${p[0] === guessPage() ? " selected" : ""}>${T(p[1], p[2])}</option>`).join("")}</select>
          <div class="dev-pick">
            <button type="button" class="btn btn--sm" data-dev-pick>${T("Point at something", "حدّد عنصر")}</button>
            <span class="dev-picked"></span>
          </div>
          <label for="dev-text">${T("What to change", "وش أغيّر")}</label>
          <textarea id="dev-text" name="text" required rows="4" placeholder="${T("e.g. Make the swipe buttons bigger on phones", "مثال: كبّر أزرار السحب في الجوال")}"></textarea>
          <label for="dev-keep">${T("Don’t change (keep as is)", "لا تغيّر (خلّه مثل ما هو)")}</label>
          <textarea id="dev-keep" name="keep" rows="2" placeholder="${T("e.g. Keep the pink colour and the fonts", "مثال: خلّ اللون الوردي والخطوط")}"></textarea>
          <p class="dev-help" aria-live="polite"></p>
          <div class="dev-actions">
            <button type="submit" class="btn btn--sm" data-mode="queue">${T("Add to queue", "أضف للقائمة")}</button>
            <button type="submit" class="btn btn--primary btn--sm" data-mode="now"${comments ? "" : " hidden"}>${T("Send to Claude now", "أرسل لـ Claude الحين")}</button>
          </div>
        </form>
        <section class="dev-list" aria-label="${T("Your notes", "ملاحظاتك")}">
          <h3>${T("Notes", "الملاحظات")}</h3>
          <ol></ol>
        </section>`;
      paintPicked(); paintList();
    }
    function paintPicked() {
      const s = panel.querySelector(".dev-picked"); if (!s) return;
      s.textContent = picked ? "“" + (picked.text || picked.path).slice(0, 60) + "”" : T("Nothing picked", "ما حددت شي");
      s.classList.toggle("is-set", !!picked);
    }
    function paintList() {
      const ol = panel.querySelector(".dev-list ol"); if (!ol) return;
      ol.innerHTML = "";
      if (!db) { ol.innerHTML = `<li class="dev-empty">${T("Notes need the claude.ai viewer.", "الملاحظات تحتاج عارض claude.ai.")}</li>`; return; }
      if (!notes.length) { ol.innerHTML = `<li class="dev-empty">${T("No notes yet.", "ما فيه ملاحظات.")}</li>`; return; }
      notes.forEach((n) => {
        const li = document.createElement("li"); li.className = "dev-note";
        const st = document.createElement("span"); st.className = "dev-status dev-status--" + (STATUS[n.status] ? n.status : "new");
        st.textContent = T(...(STATUS[n.status] || STATUS.new));
        const p = document.createElement("p"); p.textContent = n.text || "";
        const meta = document.createElement("small"); meta.textContent = (n.page || "") + (n.keep ? ", " + T("keep: ", "خلّ: ") + n.keep : "");
        li.append(st, p, meta);
        if (n.reply) { const r = document.createElement("blockquote"); r.textContent = "Claude: " + n.reply; li.append(r); }
        if (n.status === "new" && n._id) {
          const del = document.createElement("button"); del.type = "button"; del.className = "dev-del"; del.textContent = T("Delete", "حذف");
          del.addEventListener("click", () => db.doc("devnotes/" + n._id).delete().catch(() => {}));
          li.append(del);
        }
        ol.append(li);
      });
    }

    if (db) {
      let timer = setTimeout(() => { const h = panel.querySelector(".dev-help"); if (h && !notes.length) h.textContent = T("Can’t reach the notes yet.", "ما قدرت أوصل للملاحظات للحين."); }, 10000);
      db.collection("devnotes").orderBy("createdAt", "desc").limit(40).onSnapshot((snap) => {
        if (!snap.metadata.fromCache) clearTimeout(timer);
        notes = snap.docs.map((d) => Object.assign({ _id: d.id }, d.data()));
        paintList();
        const open = notes.filter((n) => n.status === "new" || n.status === "doing").length;
        fab.querySelector("span").textContent = open ? "Dev (" + open + ")" : "Dev";
      }, () => { clearTimeout(timer); });
    }

    /* picker: hover outlines, click picks, Esc cancels */
    function stopPick() {
      picking = false; document.documentElement.classList.remove("dev-picking");
      if (hoverEl) hoverEl.classList.remove("dev-hover"); hoverEl = null;
      panel.hidden = false;
    }
    document.addEventListener("pointerover", (e) => {
      if (!picking || e.target.closest(".dev-panel, .dev-fab")) return;
      if (hoverEl) hoverEl.classList.remove("dev-hover");
      hoverEl = e.target; hoverEl.classList.add("dev-hover");
    }, true);
    document.addEventListener("click", (e) => {
      if (!picking || e.target.closest(".dev-panel, .dev-fab")) return;
      e.preventDefault(); e.stopPropagation();
      hoverEl && hoverEl.classList.remove("dev-hover");
      picked = describe(e.target); picked.el = e.target;
      stopPick(); paintPicked();
    }, true);
    document.addEventListener("keydown", (e) => { if (picking && e.key === "Escape") stopPick(); }, true);

    fab.addEventListener("click", () => {
      panel.hidden = !panel.hidden; fab.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden && !panel.firstChild) draw();
    });
    panel.addEventListener("click", (e) => {
      if (e.target.closest("[data-dev-close]")) { panel.hidden = true; fab.setAttribute("aria-expanded", "false"); return; }
      if (e.target.closest("[data-dev-pick]")) { picking = true; panel.hidden = true; document.documentElement.classList.add("dev-picking"); return; }
      const fb = e.target.closest("[data-font]");
      if (fb) { window.nafsiSetFont && window.nafsiSetFont(fb.dataset.font); panel.querySelectorAll("[data-font]").forEach((b) => b.setAttribute("aria-pressed", String(b === fb))); return; }
      const sw = e.target.closest("[data-palette]");
      if (sw) { setPalette(sw.dataset.palette); panel.querySelectorAll("[data-palette]").forEach((b) => b.setAttribute("aria-pressed", String(b === sw))); return; }
      const k = e.target.closest("[data-kind]");
      if (k) { kind = k.dataset.kind; panel.querySelectorAll("[data-kind]").forEach((b) => b.setAttribute("aria-pressed", String(b === k))); }
    });
    panel.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, fe = f.elements, help = panel.querySelector(".dev-help");
      const mode = (e.submitter && e.submitter.dataset.mode) || "queue";
      const text = fe.text.value.trim(), keep = fe.keep.value.trim();
      if (!text) { fe.text.setAttribute("aria-invalid", "true"); help.textContent = T("Write what to change first.", "اكتب وش تبي تغيّر أول."); fe.text.focus(); return; }
      fe.text.removeAttribute("aria-invalid");
      const note = {
        text, keep, kind, page: fe.page.value, lang: document.documentElement.lang, url: location.pathname,
        viewport: innerWidth + "x" + innerHeight, target: picked ? { path: picked.path, text: picked.text } : null,
        status: "new", reply: "", createdAt: Date.now(), by: uid || null
      };
      // "Send now": open the comment box first, while the click still counts as the viewer's gesture
      if (mode === "now" && comments) {
        const brief = "[" + kind + " / " + note.page + "] " + text + (keep ? "\nDon't change: " + keep : "") + (picked ? "\nElement: " + picked.path : "");
        try { if (navigator.clipboard) navigator.clipboard.writeText(brief).catch(() => {}); } catch (err) { /* ignore */ }
        const target = (picked && picked.el && picked.el.isConnected) ? picked.el : (document.querySelector("main h1, h1, main") || document.body);
        comments.openComposer({ element: target }).then((r) => {
          help.textContent = r && r.opened
            ? T("Comment box opened and your note is copied: paste it, then press Send to Claude.", "انفتح مربع التعليق ونسخت ملاحظتك: الصقها واضغط Send to Claude.")
            : T("Couldn’t open the comment box. The note is still saved in the queue.", "ما قدرت أفتح مربع التعليق. الملاحظة محفوظة في القائمة.");
        }).catch(() => { help.textContent = T("Comment box unavailable here. The note is saved in the queue.", "مربع التعليق مو متاح هنا. الملاحظة محفوظة."); });
      }
      if (!db) { help.textContent = T("Saving notes needs the claude.ai viewer.", "حفظ الملاحظات يحتاج عارض claude.ai."); return; }
      try {
        await db.collection("devnotes").add(note);
        fe.text.value = ""; fe.keep.value = ""; picked = null; paintPicked();
        if (mode === "queue") help.textContent = T("Saved. Claude checks the queue every few minutes.", "انحفظت. Claude يشيك القائمة كل كم دقيقة.");
      } catch (err) {
        help.textContent = err && err.code === "quota_exceeded" ? T("The notes store is full. Delete some done notes.", "المساحة امتلت. احذف ملاحظات منتهية.") : T("Didn’t save. Try again in a moment.", "ما انحفظت. جرّب بعد شوي.");
      }
    });
    document.addEventListener("langchange", () => { if (!panel.hidden) draw(); else panel.innerHTML = ""; });
  }
})();
