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

