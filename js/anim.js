/* Animations et bloc « Et le vôtre ? » */
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || document).querySelectorAll(s)); };
  var calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var en = function () { return document.documentElement.lang === "en"; };
  $$("[data-en]").forEach(function (e) { e.dataset.fr = e.textContent; });
  function langue() { $$("[data-en]").forEach(function (e) { e.textContent = en() ? e.dataset.en : e.dataset.fr; }); }
  $$("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setTimeout(langue, 30); }); });
  setTimeout(langue, 60);

  var giant = $(".logo-geant");
  if (giant) {
    var d = document.createElement("div"); d.className = "giant"; d.setAttribute("aria-label", "ngoran.jr");
    "ngoran.jr".split("").forEach(function (c, i) {
      var s = document.createElement("span"); s.textContent = c; s.style.setProperty("--i", i); if (i > 5) s.className = "bl"; d.appendChild(s);
    });
    giant.replaceWith(d);
  }

  var form = $("#ask");
  if (form) {
    var choix = "", delai = "Flexible", vu = 0, dernier = 0;
    var wa = function () { $("#wa").href = "https://wa.me/2250161506296?text=" + encodeURIComponent("Bonjour Junior, j'ai un projet : " + choix + " (délai : " + delai + ")"); };
    $$(".when button").forEach(function (c) { c.addEventListener("click", function () { $$(".when button").forEach(function (o) { o.setAttribute("aria-pressed", o === c); }); delai = c.dataset.v; form.elements.delai.value = delai; wa(); }); });
    $("#go").addEventListener("click", function () { form.hidden = false; vu = Date.now(); form.elements.name.focus(); });
    $$(".tile").forEach(function (t) {
      t.addEventListener("click", function () {
        $$(".tile").forEach(function (o) { o.setAttribute("aria-pressed", o === t); });
        choix = t.dataset.type; form.elements.type.value = choix; $("#suite").hidden = false; wa();
        $("#suite").scrollIntoView({ behavior: calme ? "auto" : "smooth", block: "nearest" });
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault(); var out = $("output", form);
      // anti-robot et anti-envois répétés (complète le filtrage de Formspree)
      if (form.elements._gotcha.value || Date.now() - vu < 2500 || Date.now() - dernier < 30000) { out.textContent = en() ? "Please wait a few seconds." : "Patientez quelques secondes."; return; }
      dernier = Date.now(); out.textContent = "…";
      fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } })
        .then(function (r) { if (!r.ok) throw 0; form.reset(); out.textContent = en() ? "Message sent. Thank you!" : "Message envoyé. Merci !"; })
        .catch(function () { out.textContent = en() ? "Sending failed. Use WhatsApp." : "Échec de l'envoi. Utilisez WhatsApp."; });
    });
  }
})();


/* Téléphone et tablette : projets à balayer */
(function () {
  "use strict";
  var first = document.querySelector(".proj, .card");
  if (!first) return;
  var rail = first.parentElement;
  rail.classList.add("rail");
  var bar = document.createElement("div");
  bar.className = "rail-bar";
  bar.innerHTML = '<button type="button" aria-label="Projet précédent">←</button><span aria-live="polite"></span><button type="button" aria-label="Projet suivant">→</button>';
  rail.after(bar);
  var out = bar.querySelector("span");
  function visibles() { return [].filter.call(rail.children, function (c) { return c.offsetWidth > 0; }); }
  function position() {
    var v = visibles(), i = 0, min = 1e9;
    v.forEach(function (c, n) { var d = Math.abs(c.getBoundingClientRect().left - rail.getBoundingClientRect().left); if (d < min) { min = d; i = n; } });
    if (rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4) i = v.length - 1;
    out.textContent = v.length ? (i + 1) + " / " + v.length : "";
  }
  bar.querySelectorAll("button").forEach(function (b, n) {
    b.addEventListener("click", function () {
      var v = visibles()[0];
      if (v) rail.scrollBy({ left: (n ? 1 : -1) * (v.offsetWidth + 14), behavior: "smooth" });
    });
  });
  rail.addEventListener("scroll", position, { passive: true });
  document.addEventListener("click", function (e) { if (e.target.closest(".fbtn")) setTimeout(function () { rail.scrollLeft = 0; position(); }, 350); });
  window.addEventListener("resize", position);
  setTimeout(position, 200);
})();
