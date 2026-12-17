/* Revora AS — main.js (v2): language toggle, mobile menu, optional photos */
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");

  /* ── Language ─────────────────────────────────────────── */
  var META = {
    no: {
      title: "Revora AS — Investor i nordisk hotelleiendom",
      desc: "Revora AS investerer i hotelleiendom i Norge, Sverige og Finland. 30+ år med hotelldrift kombinert med kapitalmarked og transaksjoner. Diskret, direkte og forutsigbar prosess."
    },
    en: {
      title: "Revora AS — Nordic hotel real estate investor",
      desc: "Revora AS invests in hotel real estate across Norway, Sweden and Finland. 30+ years of hotel operations combined with capital markets and transaction experience. Discreet, direct and predictable."
    }
  };

  function store(key, val) {
    try { if (val === undefined) return window.localStorage.getItem(key); window.localStorage.setItem(key, val); }
    catch (e) { return null; }
  }

  function initialLang() {
    var m = /[?&]lang=(no|nb|en)\b/i.exec(window.location.search);
    if (m) return m[1].toLowerCase() === "en" ? "en" : "no";
    var saved = store("revora-lang");
    if (saved === "en" || saved === "no") return saved;
    /* Norsk er standard. Språket velges ikke ut fra nettleseren, slik at
       søkemotorer (som leser med engelsk nettleser) indekserer den norske teksten. */
    return "no";
  }

  function setLang(lang, persist) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang === "en" ? "en" : "nb");
    var own = root.getAttribute("data-title-" + lang);
    document.title = own || META[lang].title;
    var d = document.querySelector('meta[name="description"]');
    if (d) d.setAttribute("content", root.getAttribute("data-desc-" + lang) || META[lang].desc);
    var btns = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].setAttribute("aria-pressed", btns[i].getAttribute("data-set-lang") === lang ? "true" : "false");
    }
    var burger = document.querySelector(".nav-burger");
    if (burger) burger.setAttribute("aria-label", lang === "en" ? "Open menu" : "Åpne meny");
    var alts = document.querySelectorAll("img[data-alt-en]");
    for (var k = 0; k < alts.length; k++) {
      var im = alts[k];
      if (!im.hasAttribute("data-alt-no")) im.setAttribute("data-alt-no", im.getAttribute("alt") || "");
      im.setAttribute("alt", lang === "en" ? im.getAttribute("data-alt-en") : im.getAttribute("data-alt-no"));
    }
    if (persist) store("revora-lang", lang);
  }

  /* Set language attribute immediately (script runs in <head>) to avoid a flash */
  var current = initialLang();
  root.setAttribute("data-lang", current);
  root.setAttribute("lang", current === "en" ? "en" : "nb");

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-set-lang]") : null;
    if (b) setLang(b.getAttribute("data-set-lang"), true);
  });

  document.addEventListener("DOMContentLoaded", function () {
  setLang(current, false);

  /* ── Mobile menu ──────────────────────────────────────── */
  var burger = document.querySelector(".nav-burger");
  var links = document.getElementById("nav-links");
  var mq = window.matchMedia("(max-width: 960px)");

  function setMenu(open) {
    if (!burger || !links) return;
    burger.setAttribute("aria-expanded", open ? "true" : "false");
    links.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
  }

  if (burger && links) {
    burger.addEventListener("click", function () {
      setMenu(burger.getAttribute("aria-expanded") !== "true");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && burger.getAttribute("aria-expanded") === "true") { setMenu(false); burger.focus(); }
    });
    var onChange = function () { if (!mq.matches) setMenu(false); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }

  /* ── Optional photos: shown only if the file exists ───── */
  function wirePhoto(img) {
    var parent = img.parentElement;
    function ok() { img.hidden = false; parent.classList.add("has-photo"); }
    if (img.complete && img.naturalWidth > 0) { ok(); return; }
    img.addEventListener("load", ok);
    img.addEventListener("error", function () { img.remove(); });
  }
  var opt = document.querySelectorAll("img[data-optional]");
  for (var j = 0; j < opt.length; j++) wirePhoto(opt[j]);

  /* ── Galleri: store bilder med forrige/neste ──────────── */
  var shots = document.querySelectorAll(".gallery a");
  if (shots.length && window.HTMLDialogElement) {
    var dlg = document.createElement("dialog"), at = 0;
    dlg.className = "viewer";
    dlg.innerHTML = '<img alt="" /><p aria-live="polite"></p><button type="button" data-v="-1">\u2190</button><button type="button" data-v="1">\u2192</button><button type="button" data-v="0">\u00d7</button>';
    document.body.appendChild(dlg);
    var big = dlg.querySelector("img"), count = dlg.querySelector("p");
    var show = function (i) {
      at = (i + shots.length) % shots.length;
      big.src = shots[at].href; big.alt = shots[at].querySelector("img").alt;
      count.textContent = (at + 1) + " / " + shots.length;
    };
    for (var g = 0; g < shots.length; g++) (function (i) {
      shots[i].addEventListener("click", function (e) {
        if (e.ctrlKey || e.metaKey || e.shiftKey) return;
        e.preventDefault();
        var en = root.getAttribute("data-lang") === "en", b = dlg.querySelectorAll("button");
        b[0].setAttribute("aria-label", en ? "Previous photo" : "Forrige bilde");
        b[1].setAttribute("aria-label", en ? "Next photo" : "Neste bilde");
        b[2].setAttribute("aria-label", en ? "Close" : "Lukk");
        show(i); dlg.showModal();
      });
    })(g);
    dlg.addEventListener("click", function (e) {
      var v = e.target.getAttribute("data-v");
      if (v === "0" || e.target === dlg) dlg.close(); else if (v) show(at + Number(v));
    });
    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(at - 1); else if (e.key === "ArrowRight") show(at + 1);
    });
  }

  /* ── Footer year ──────────────────────────────────────── */
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
  });
})();
