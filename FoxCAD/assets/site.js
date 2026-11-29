// FoxCAD website — language switch, contact link, clips that play when seen.
(function () {
  var KEY = "foxcad-lang";
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function setLang(lang) {
    var html = document.documentElement;
    html.setAttribute("data-lang", lang);
    html.setAttribute("lang", lang);
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === lang ? "true" : "false");
    });
    document.querySelectorAll("[data-title-" + lang + "]").forEach(function (el) {
      document.title = el.getAttribute("data-title-" + lang);
    });
    document.querySelectorAll("img[data-src-" + lang + "]").forEach(function (img) {
      img.src = img.getAttribute("data-src-" + lang);
    });
  }

  var first = stored() || ((navigator.language || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en");
  setLang(first);

  document.addEventListener("DOMContentLoaded", function () {
    setLang(document.documentElement.getAttribute("data-lang"));
    document.querySelectorAll(".lang-switch button").forEach(function (b) {
      b.addEventListener("click", function () {
        var lang = b.getAttribute("data-set-lang");
        store(lang);
        setLang(lang);
      });
    });

    // Contact support: the address is put together here, never written in the page, so address harvesters miss it.
    document.querySelectorAll("[data-contact]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var who = ["support", "foxcad"].join(".") + String.fromCharCode(64) + ["gmail", "com"].join(".");
        var fr = document.documentElement.getAttribute("data-lang") === "fr";
        var subject = fr ? "Assistance FoxCAD" : "FoxCAD support";
        var body = fr
          ? "Bonjour,\n\nAppareil (iPad ou Mac, modèle) : \nVersion d'iPadOS / macOS : \nVersion de FoxCAD (Réglages) : \n\nCe que je faisais : \n\nCe qui s'est passé : \n\nCe que j'attendais : \n\n(Une capture d'écran aide beaucoup.)\n"
          : "Hello,\n\nDevice (iPad or Mac, model): \niPadOS / macOS version: \nFoxCAD version (Settings): \n\nWhat I was doing: \n\nWhat happened: \n\nWhat I expected: \n\n(A screenshot helps a lot.)\n";
        window.location.href = "mailto:" + who + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      });
    });

    // Clips play only while on screen (and never for people who asked for less motion).
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var videos = document.querySelectorAll("video[data-autoplay]");
    if (still || !("IntersectionObserver" in window)) {
      videos.forEach(function (v) { v.setAttribute("controls", ""); });
      return;
    }
    var seen = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } else { v.pause(); }
      });
    }, { threshold: 0.35 });
    videos.forEach(function (v) { v.muted = true; seen.observe(v); });

    // The manual's table of contents follows the reading.
    var links = document.querySelectorAll(".toc a[href^='#']");
    if (links.length) {
      var byId = {};
      links.forEach(function (l) { byId[l.getAttribute("href").slice(1)] = l; });
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && byId[en.target.id]) {
            links.forEach(function (l) { l.classList.remove("active"); });
            byId[en.target.id].classList.add("active");
          }
        });
      }, { rootMargin: "-20% 0px -70% 0px" });
      document.querySelectorAll(".manual article > section[id]").forEach(function (s) { spy.observe(s); });
    }
  });
})();
