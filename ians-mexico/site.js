(function () {
  var allowed = { en: 1, es: 1, pt: 1, fr: 1, it: 1 };
  var metaEl = document.getElementById("i18n-meta");
  var pack = { titles: {}, summaries: {}, nav: {} };
  try { pack = JSON.parse(metaEl.textContent); } catch (e) {}

  function apply(lang, fromGate) {
    if (!allowed[lang]) return;
    document.documentElement.setAttribute("data-lang", lang);
    document.documentElement.lang = lang;
    try { localStorage.setItem("ians-mexico-lang", lang); } catch (e) {}
    try {
      var url = new URL(location.href);
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {}
    document.querySelectorAll("img").forEach(function (img) {
      var fig = img.closest("figure");
      var cap = fig ? fig.querySelector('.lt[data-l="' + lang + '"]') : null;
      if (!cap && img.closest(".hero-media")) cap = document.querySelector('#contenido .vh .lt[data-l="' + lang + '"]');
      if (cap) img.alt = cap.textContent;
    });
    if (pack.titles[lang]) document.title = pack.titles[lang];
    var desc = document.querySelector('meta[name="description"]');
    if (desc && pack.summaries[lang]) desc.setAttribute("content", pack.summaries[lang]);
    var nav = document.querySelector(".nav");
    if (nav && pack.nav[lang]) nav.setAttribute("aria-label", pack.nav[lang]);
    document.querySelectorAll("[data-set]").forEach(function (a) {
      if (a.getAttribute("data-set") === lang) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
    var main = document.getElementById("contenido");
    if (main) {
      main.removeAttribute("inert");
      main.removeAttribute("aria-hidden");
    }
    if (fromGate) {
      window.scrollTo(0, 0);
      var h1 = document.querySelector("#contenido h1");
      if (h1) {
        if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
        h1.focus({ preventScroll: true });
      }
    }
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-set]");
    if (!a) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var lang = a.getAttribute("data-set");
    if (!allowed[lang]) return;
    e.preventDefault();
    apply(lang, !!a.closest("#gate"));
  });

  var current = document.documentElement.getAttribute("data-lang");
  if (current === "gate") {
    var main = document.getElementById("contenido");
    if (main) {
      main.setAttribute("inert", "");
      main.setAttribute("aria-hidden", "true");
    }
  } else if (allowed[current]) {
    apply(current, false);
  }
})();
