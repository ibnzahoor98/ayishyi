/* Ayishyi swipe deck: pointer + keyboard + buttons. Right = crave, left = skip, in both languages.
 * Smoothness: transforms only, rAF-throttled drag, the next card grows as you drag, cards are added and
 * removed one at a time (no full re-render, so photos never flash), velocity-aware throws, springy snap-back. */
window.NafsiIcons = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  voice: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H9l-5 4V5z"/><path d="M8 10h.01M12 10h.01M16 10h.01"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>'
};

window.NafsiCravings = {
  key: "nafsi-cravings",
  all() { try { return JSON.parse(localStorage.getItem(this.key) || "[]"); } catch (e) { return []; } },
  save(list) { try { localStorage.setItem(this.key, JSON.stringify(list)); } catch (e) { /* private mode */ } },
  add(id) { const l = this.all().filter((x) => x !== id); l.unshift(id); this.save(l); return l; },
  remove(id) { const l = this.all().filter((x) => x !== id); this.save(l); return l; },
  has(id) { return this.all().includes(id); }
};

/* ---------- sound: synthesised effects (no files), optional spoken dish names ---------- */
window.NafsiSound = (function () {
  const MODES = ["sound", "voice", "off"];
  let mode = "sound", ctx = null, noiseBuf = null;
  try { const m = localStorage.getItem("nafsi-sound"); if (MODES.includes(m)) mode = m; } catch (e) { /* ignore */ }

  function ac() {
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function tone(f0, f1, at, dur, type, vol) {
    const c = ac(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.03);
  }
  function whoosh(dur, from, to, vol) {
    const c = ac(); if (!c) return;
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate);
      const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
    }
    const t = c.currentTime, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf; f.type = "bandpass"; f.Q.value = 1.2;
    f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(c.destination); src.start(t); src.stop(t + dur + 0.02);
  }
  function play(kind) {
    if (mode === "off") return;
    if (kind === "yes") { whoosh(0.22, 700, 2400, 0.14); tone(660, 880, 0.05, 0.11, "triangle", 0.16); tone(990, 1320, 0.13, 0.16, "triangle", 0.14); }
    else if (kind === "no") whoosh(0.26, 1500, 280, 0.22);
    else if (kind === "undo") tone(760, 430, 0, 0.18, "sine", 0.14);
    else if (kind === "snap") tone(420, 520, 0, 0.07, "sine", 0.05);
    try { if (navigator.vibrate) navigator.vibrate(kind === "yes" ? 14 : 8); } catch (e) { /* not allowed */ }
  }
  function speak(text) {
    if (mode !== "voice" || !("speechSynthesis" in window) || !text) return;
    try {
      const ar = document.documentElement.lang === "ar";
      const u = new SpeechSynthesisUtterance(text);
      u.lang = ar ? "ar-SA" : "en-US"; u.rate = 1.05; u.pitch = 1.05;
      const v = speechSynthesis.getVoices().find((x) => x.lang && x.lang.toLowerCase().startsWith(ar ? "ar" : "en"));
      if (v) u.voice = v;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
    } catch (e) { /* no voice available */ }
  }
  const label = () => window.t(
    mode === "sound" ? "Sound effects on. Tap for voice" : mode === "voice" ? "Voice on: reads each dish. Tap to mute" : "Sound off. Tap to turn on",
    mode === "sound" ? "المؤثرات شغالة. اضغط للصوت" : mode === "voice" ? "الصوت شغال: يقرأ كل طبق. اضغط للكتم" : "الصوت مقفل. اضغط للتشغيل");
  function paint() {
    document.querySelectorAll("[data-sound-toggle]").forEach((b) => {
      b.innerHTML = window.NafsiIcons[mode === "off" ? "mute" : mode];
      b.dataset.mode = mode; b.setAttribute("aria-label", label()); b.title = label();
    });
  }
  function cycle() {
    mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
    try { localStorage.setItem("nafsi-sound", mode); } catch (e) { /* ignore */ }
    paint();
    if (mode === "sound") play("yes");
    if (mode !== "voice" && "speechSynthesis" in window) speechSynthesis.cancel();
    window.toast && window.toast(
      mode === "sound" ? "Sound effects on" : mode === "voice" ? "Voice on: I'll read each dish" : "Sound off",
      mode === "sound" ? "المؤثرات شغالة" : mode === "voice" ? "الصوت شغال: بقرأ لك كل طبق" : "الصوت مقفل");
    if (mode === "voice") speak(window.t("Voice on", "الصوت شغال"));
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-sound-toggle]")) cycle(); });
  document.addEventListener("langchange", paint);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", paint); else paint();
  return { play, speak, get mode() { return mode; } };
})();

window.NafsiDeck = function (root, opts) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const L = (o) => (document.documentElement.lang === "ar" ? o.ar : o.en);
  const SFX = window.NafsiSound;
  const THRESH = 110;
  let items = [], index = 0, history = [];
  const bound = new WeakSet();

  function cardHTML(d) {
    const tagP = ({ chicken: ["Chicken", "دجاج"], beef: ["Beef", "لحم"], lamb: ["Lamb", "لحم غنم"], veg: ["Veggie", "نباتي"], sweet: ["Sweet", "حلا"], fish: ["Seafood", "بحري"] })[d.protein] || ["Food", "أكل"];
    return `
      <div class="card__photo">
        <img src="${d.img}" alt="" draggable="false" decoding="async">
        <span class="stamp stamp--yes">${window.t("Yum!", "أبيه!")}</span>
        <span class="stamp stamp--no">${window.t("Nope", "لا")}</span>
        <span class="card__price">${d.price[0]}–${d.price[1]} ${window.t("SAR est.", "ر.س تقريبًا")}</span>
      </div>
      <div class="card__body">
        <div class="card__dish">${L(d.dish)}</div>
        <div class="card__rest">${L(d.rest)}</div>
        <div class="card__meta">
          <span class="tag tag--lime">~${d.kcal} ${window.t("kcal est.", "سعرة تقريبًا")}</span>
          <span class="tag">${window.t(tagP[0], tagP[1])}</span>
          <span class="tag">${L(d.area)}</span>${d.sample ? `<span class="tag tag--ink">${window.t("Sample", "عينة")}</span>` : ""}
        </div>
      </div>`;
  }

  function makeCard(d, depth) {
    const c = document.createElement("article");
    c.className = "card";
    c.dataset.depth = String(depth);
    c.dataset.id = d.id;
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = cardHTML(d);
    return c;
  }

  function preload(d) { if (d) { const i = new Image(); i.decoding = "async"; i.src = d.img; } }

  function activateTop() {
    const c = top(); if (!c) return;
    const d = items[index];
    c.removeAttribute("aria-hidden");
    c.tabIndex = 0;
    c.setAttribute("aria-label", `${L(d.dish)}, ${L(d.rest)}. ${window.t("Right arrow to crave, left arrow to skip, Enter for details.", "السهم اليمين للحفظ، اليسار للتخطي، إنتر للتفاصيل.")}`);
    if (!bound.has(c)) { bind(c, d); bound.add(c); }
  }

  function showEmpty() {
    root.querySelectorAll(".deck__empty").forEach((e) => e.remove());
    if (!opts.empty) return;
    const e = document.createElement("div"); e.className = "deck__empty"; e.innerHTML = opts.empty(); root.appendChild(e);
  }

  function render() {
    root.querySelectorAll(".card, .deck__empty").forEach((c) => c.remove());
    root.style.setProperty("--p", "0");
    const visible = items.slice(index, index + 3);
    if (!visible.length) { showEmpty(); opts.onChange && opts.onChange(null); return; }
    visible.slice().reverse().forEach((d, ri) => root.appendChild(makeCard(d, visible.length - 1 - ri)));
    activateTop();
    preload(items[index + 3]);
    opts.onChange && opts.onChange(items[index]);
  }

  function top() { return root.querySelector('.card[data-depth="0"]'); }

  function setStamps(card, dx) {
    const v = Math.max(-1, Math.min(1, dx / THRESH));
    card.querySelector(".stamp--yes").style.opacity = v > 0 ? v : 0;
    card.querySelector(".stamp--no").style.opacity = v < 0 ? -v : 0;
  }

  function bind(card, d) {
    let sx = 0, sy = 0, dx = 0, dy = 0, lastX = 0, lastT = 0, vx = 0, dragging = false, id = null, raf = 0, tilt = 1;
    const paint = () => {
      raf = 0;
      card.style.transform = `translate3d(${dx}px, ${dy * 0.35}px, 0) rotate(${(dx / 16) * tilt}deg)`;
      setStamps(card, dx);
      root.style.setProperty("--p", Math.min(1, Math.abs(dx) / (THRESH * 1.3)).toFixed(3));
    };
    card.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || card.dataset.depth !== "0") return;
      id = e.pointerId; sx = lastX = e.clientX; sy = e.clientY; dx = dy = vx = 0; lastT = performance.now(); dragging = false;
      const r = card.getBoundingClientRect();
      tilt = e.clientY - r.top > r.height * 0.6 ? -1 : 1; // grab low and it tilts the other way, like a real card
      card.setPointerCapture(id);
    });
    card.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      const now = performance.now();
      vx = 0.8 * ((e.clientX - lastX) / Math.max(1, now - lastT)) + 0.2 * vx; lastX = e.clientX; lastT = now;
      if (!dragging && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
        dragging = true; card.classList.add("is-dragging"); root.classList.add("is-dragging"); card.style.transition = "none";
      }
      if (dragging && !raf) raf = requestAnimationFrame(paint);
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      card.classList.remove("is-dragging"); root.classList.remove("is-dragging");
      if (!dragging) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.type === "pointerup") opts.onOpen && opts.onOpen(d); return; }
      dragging = false;
      const fling = Math.abs(vx) > 0.6 && Math.sign(vx) === Math.sign(dx) && Math.abs(dx) > 30;
      if (Math.abs(dx) > THRESH || fling) fly(dx > 0 ? 1 : -1, { dx, dy: dy * 0.35, vx });
      else snapBack(card);
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
    card.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); fly(1); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); fly(-1); }
      else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); opts.onOpen && opts.onOpen(d); }
    });
  }

  function snapBack(card) {
    root.style.setProperty("--p", "0");
    if (reduce.matches) { card.style.transform = ""; setStamps(card, 0); return; }
    card.style.transition = "transform 560ms cubic-bezier(0.34, 1.56, 0.64, 1)";
    card.style.transform = "";
    card.querySelectorAll(".stamp").forEach((s) => { s.style.transition = "opacity 200ms ease-out"; s.style.opacity = 0; });
    SFX.play("snap");
    setTimeout(() => { card.style.transition = ""; card.querySelectorAll(".stamp").forEach((s) => (s.style.transition = "")); }, 600);
  }

  function fly(dir, from) {
    const card = top();
    if (!card) return;
    const d = items[index];
    const hadFocus = root.contains(document.activeElement);
    setStamps(card, dir * THRESH);
    history.push({ index, dir });
    index++;
    SFX.play(dir > 0 ? "yes" : "no");
    if (dir > 0 && window.nafsiBurst) { const r = card.getBoundingClientRect(); window.nafsiBurst(r.left + r.width / 2, r.top + r.height * 0.4, { count: 20, spread: 110, size: 10 }); }
    opts.onSwipe && opts.onSwipe(d, dir > 0 ? "yes" : "no");

    // 1. throw the top card
    card.classList.add("is-gone");
    card.dataset.depth = "gone";
    card.removeAttribute("tabindex");
    card.setAttribute("aria-hidden", "true");
    if (reduce.matches) card.remove();
    else {
      const w = Math.max(root.offsetWidth, 300);
      const speed = from ? Math.min(3, Math.abs(from.vx || 0)) : 0;
      const dur = Math.round(460 - speed * 70);
      const y0 = from ? from.dy : 0;
      card.style.transition = `transform ${dur}ms cubic-bezier(0.2, 0.7, 0.3, 1), opacity ${dur}ms ease-in`;
      card.style.transform = `translate3d(${dir * w * 1.5}px, ${y0 - 40}px, 0) rotate(${dir * 30}deg)`;
      card.style.opacity = "0";
      setTimeout(() => card.remove(), dur + 40);
    }

    // 2. move the rest of the stack up, add one new card at the back
    root.style.setProperty("--p", "0");
    root.querySelectorAll(".card:not(.is-gone)").forEach((c) => (c.dataset.depth = String(+c.dataset.depth - 1)));
    const incoming = items[index + 2];
    if (incoming) {
      const c = makeCard(incoming, 3);
      root.prepend(c);
      requestAnimationFrame(() => requestAnimationFrame(() => (c.dataset.depth = "2")));
    }
    preload(items[index + 3]);

    // 3. hand control to the new top card
    if (items[index]) {
      activateTop();
      if (hadFocus) { const n = top(); if (n) n.focus({ preventScroll: true }); }
      SFX.speak((dir > 0 ? window.t("Saved. Next, ", "انحفظ. اللي بعده، ") : "") + L(items[index].dish) + window.t(", from ", "، من ") + L(items[index].rest));
    } else {
      setTimeout(showEmpty, reduce.matches ? 0 : 220);
      SFX.speak(window.t("That's every dish for now.", "هذي كل الأطباق للحين."));
    }
    opts.onChange && opts.onChange(items[index] || null);
  }

  function undo() {
    if (!history.length) return false;
    const h = history.pop();
    index = h.index;
    SFX.play("undo");
    opts.onUndo && opts.onUndo(items[index]);
    render();
    const c = top();
    if (c && !reduce.matches) {
      c.style.transition = "none";
      c.style.transform = `translate3d(${h.dir * root.offsetWidth * 1.2}px, -30px, 0) rotate(${h.dir * 24}deg)`;
      void c.offsetWidth;
      c.style.transition = "transform 480ms cubic-bezier(0.22, 1.2, 0.36, 1)";
      c.style.transform = "";
      setTimeout(() => (c.style.transition = ""), 520);
    }
    if (c) c.focus({ preventScroll: true });
    return true;
  }

  return {
    load(list) {
      items = list.slice(); index = 0; history = []; render();
      if (!reduce.matches) { root.classList.add("is-dealing"); clearTimeout(root._deal); root._deal = setTimeout(() => root.classList.remove("is-dealing"), 760); }
    },
    yes() { fly(1); }, no() { fly(-1); }, undo,
    current() { return items[index] || null; },
    canUndo() { return history.length > 0; },
    rerender() { render(); }
  };
};
