(function () {
  const IG_USER = "compartimoshu";
  const IG_WEB = "https://www.instagram.com/compartimoshu/";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const variant = document.body.dataset.variant;
  const storeKey = "moshu_nueva_" + variant;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  function load() {
    try { return JSON.parse(localStorage.getItem(storeKey) || "{}"); } catch (e) { return {}; }
  }
  function save( partial ) {
    const next = Object.assign(load(), partial);
    localStorage.setItem(storeKey, JSON.stringify(next));
    return next;
  }

  function openInstagram(ev) {
    if (ev) ev.preventDefault();
    const ua = navigator.userAgent || "";
    const mobile = /iPhone|iPad|iPod|Android/i.test(ua);
    if (!mobile) {
      window.open(IG_WEB, "_blank", "noopener");
      return;
    }
    const start = Date.now();
    if (/Android/i.test(ua)) {
      window.location.href = "intent://instagram.com/_u/" + IG_USER + "/#Intent;package=com.instagram.android;scheme=https;S.browser_fallback_url=" + encodeURIComponent(IG_WEB) + ";end";
    } else {
      window.location.href = "instagram://user?username=" + IG_USER;
    }
    setTimeout(function () {
      if (Date.now() - start < 1600) window.location.href = IG_WEB;
    }, 900);
  }

  $$("[data-ig]").forEach(function (el) {
    el.setAttribute("href", IG_WEB);
    el.addEventListener("click", function (ev) {
      if (variant === "ig") {
        save({ followed: true });
        unlockIg();
      }
      openInstagram(ev);
    });
  });

  /* intro */
  const intro = $("#intro");
  function hideIntro() {
    if (!intro) return;
    intro.hidden = true;
    document.body.classList.add("ready");
    sessionStorage.setItem("moshu_intro_" + variant, "1");
  }
  if (intro) {
    if (reduce || sessionStorage.getItem("moshu_intro_" + variant)) hideIntro();
    else {
      const t = setTimeout(hideIntro, 1400);
      $("#introSkip")?.addEventListener("click", function () { clearTimeout(t); hideIntro(); });
    }
  }

  /* wait radio */
  const waitCopy = $("#waitCopy");
  const waitFill = $("#waitFill");
  const needle = $("#needle");
  const lines = [
    "El horno todavía está tibio.",
    "Faltan unos meses. El antojo, no.",
    "Casi. Casi. Todavía no.",
    "La sede nueva se está horneando."
  ];
  let li = 0;
  if (waitFill) {
    requestAnimationFrame(function () { waitFill.style.width = "68%"; });
  }
  if (needle && !reduce) needle.classList.add("live");
  if (waitCopy && !reduce) {
    setInterval(function () {
      li = (li + 1) % lines.length;
      waitCopy.textContent = lines[li];
    }, 2800);
  }

  /* scroll reveal */
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.16 });
    $$(".reveal").forEach(function (el) { io.observe(el); });
    const revealAll = function () { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); };
    if ("requestIdleCallback" in window) requestIdleCallback(revealAll, { timeout: 1600 });
    else setTimeout(revealAll, 1600);
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
  }

  function burst() {
    if (reduce) return;
    const layer = document.createElement("div");
    layer.className = "burst";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("i");
      s.style.left = (20 + Math.random() * 60) + "%";
      s.style.top = "42%";
      s.style.setProperty("--dx", ((Math.random() - 0.5) * 240) + "px");
      s.style.setProperty("--dy", ((Math.random() - 0.85) * 280) + "px");
      s.style.background = i % 3 === 0 ? "#EFECE3" : (i % 2 ? "#B53A3A" : "#3A3331");
      layer.appendChild(s);
    }
    document.body.appendChild(layer);
    setTimeout(function () { layer.remove(); }, 1200);
  }

  function showPrize() {
    const card = $("#scratch");
    const prize = $("#prizeBlock");
    if (card) card.hidden = true;
    const fallback = $("#revealBtn");
    if (fallback) fallback.hidden = true;
    if (prize) prize.hidden = false;
    $("#prizeBlock")?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    burst();
    save({ revealed: true });
    if (variant === "ig") {
      $("#step2")?.classList.add("done");
      $("#step3")?.classList.add("done");
    }
    const live = $("#live");
    if (live) live.textContent = "Sorpresa revelada: latte y alfajorcito sablé de almendra.";
    if (variant === "gift") {
      const title = $("#juegoTitulo");
      const hint = document.querySelector(".play .hint");
      if (title) title.textContent = "Ya está";
      if (hint) hint.textContent = "Mostrá esta pantalla en Moshu Saavedra.";
    }
  }

  function setupScratch() {
    const card = $("#scratch");
    const canvas = $("#scratchCanvas");
    if (!card || !canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    let drawing = false;
    let revealed = false;

    function size() {
      const r = card.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintFoil(r.width, r.height);
    }
    function paintFoil(w, h) {
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#B53A3A";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#EFECE3";
      ctx.font = "700 28px 'Acumin XC', 'Barlow Condensed', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RASPÁ ACÁ", w / 2, h / 2 - 8);
      ctx.font = "500 18px 'Barlow Condensed', sans-serif";
      ctx.fillText("con el dedo", w / 2, h / 2 + 20);
      ctx.strokeStyle = "rgba(239,236,227,.35)";
      ctx.lineWidth = 2;
      ctx.strokeRect(10, 10, w - 20, h - 20);
    }
    function pos(e) {
      const r = canvas.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      return { x: p.clientX - r.left, y: p.clientY - r.top };
    }
    function scratch(e) {
      if (!drawing || revealed) return;
      e.preventDefault();
      const p = pos(e);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
      ctx.fill();
      check();
    }
    function check() {
      const sample = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let clear = 0;
      for (let i = 3; i < sample.length; i += 16) if (sample[i] < 40) clear++;
      if (clear / (sample.length / 16) > 0.42) finish();
    }
    function finish() {
      if (revealed) return;
      revealed = true;
      canvas.style.transition = reduce ? "none" : "opacity .35s ease";
      canvas.style.opacity = "0";
      setTimeout(showPrize, reduce ? 0 : 280);
    }

    size();
    window.addEventListener("resize", function () { if (!revealed) size(); });
    canvas.addEventListener("pointerdown", function (e) { drawing = true; canvas.setPointerCapture(e.pointerId); scratch(e); });
    canvas.addEventListener("pointermove", scratch);
    canvas.addEventListener("pointerup", function () { drawing = false; });
    canvas.addEventListener("pointercancel", function () { drawing = false; });
    $("#revealBtn")?.addEventListener("click", finish);

    if (load().revealed) {
      revealed = true;
      showPrize();
    }
  }

  /* option 1: cake box then scratch */
  const box = $("#cakeBox");
  if (box) {
    const startScratch = function () {
      box.classList.add("open");
      box.disabled = true;
      const title = $("#juegoTitulo");
      const hint = document.querySelector(".play .hint");
      if (title) title.textContent = "Raspá la sorpresa";
      if (hint) hint.textContent = "Pasá el dedo por la tarjeta roja.";
      setTimeout(function () {
        $("#boxScene").hidden = true;
        $("#scratch").hidden = false;
        $("#revealBtn").hidden = false;
        setupScratch();
      }, reduce ? 0 : 650);
    };
    box.addEventListener("click", startScratch);
    if (load().revealed) startScratch();
  }

  /* option 2: follow then scratch */
  function unlockIg() {
    $("#step1")?.classList.add("done");
    const locked = $("#locked");
    if (locked) locked.hidden = true;
    const card = $("#scratch");
    if (card && card.hidden && !load().revealed) {
      card.hidden = false;
      $("#revealBtn").hidden = false;
      setupScratch();
    } else if (load().revealed) {
      setupScratch();
    }
  }
  if (variant === "ig") {
    if (load().followed || load().revealed) unlockIg();
  } else if (!box) {
    setupScratch();
  }
})();
