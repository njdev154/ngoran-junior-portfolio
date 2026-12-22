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

  var m = $(".marquee-logos");
  if (m) { var back = m.cloneNode(true); back.classList.add("marquee-back"); m.after(back); }

  var rot = $(".rot b"), k = 0;
  if (rot && !calme) setInterval(function () {
    var list = rot.parentNode.dataset[en() ? "wen" : "wfr"].split("|"); rot.classList.add("out");
    setTimeout(function () { rot.textContent = list[++k % list.length]; rot.classList.remove("out"); }, 350);
  }, 2400);

  var ph = $(".hero .portrait .ph");
  if (ph) {
    var deck = document.createElement("div"); deck.className = "deck";
    var moi = $("img", ph).cloneNode(); moi.className = "moi"; moi.removeAttribute("style");
    var photos = $$("#projets .sc-slide img").slice(0, 5);
    var cards = photos.filter(Boolean).map(function (i) { var c = document.createElement("img"); c.src = i.getAttribute("src"); c.alt = i.alt; c.draggable = false; deck.appendChild(c); return c; });
    var pose = function () { cards.forEach(function (c, i) { c.style.zIndex = 20 - i; c.style.opacity = i < 3 ? 1 : 0; c.style.transform = "translate(" + i * 13 + "px," + i * -6 + "px) rotate(" + i * 3.5 + "deg)"; }); };
    var next = function () { var c = cards[0]; c.style.transform = "translateX(-75%) rotate(-14deg)"; setTimeout(function () { cards.push(cards.shift()); pose(); }, 260); };
    ph.replaceWith(deck); pose();
    var box = document.createElement("div"); box.className = "deck-box"; deck.before(box); box.appendChild(deck); box.appendChild(moi);
    var tip = document.createElement("p"); tip.className = "deck-tip"; tip.textContent = "↔"; box.after(tip);
    var x = 0, pause = false;
    deck.addEventListener("pointerdown", function (e) { x = e.clientX; });
    deck.addEventListener("pointerup", function () { next(); });
    deck.addEventListener("pointerenter", function () { pause = true; });
    deck.addEventListener("pointerleave", function () { pause = false; });
    if (!calme) setInterval(function () { if (!pause && !document.hidden) next(); }, 3500);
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

/* Point qui suit la souris (ordinateur seulement) */
(function () {
  "use strict";
  if (!matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var p = document.createElement("div"); p.className = "suit"; document.body.appendChild(p);
  document.addEventListener("pointermove", function (e) {
    p.style.opacity = 1; p.style.translate = e.clientX + "px " + e.clientY + "px";
    p.classList.toggle("gros", !!e.target.closest("a,button,.deck"));
  });
})();
