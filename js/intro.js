/* Affiche l'intro une fois par visite, jamais si l'animation est réduite */
(function () {
  "use strict";
  if (window.top !== window.self) { document.documentElement.style.display = "none"; return; }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  try { if (sessionStorage.getItem("nj-intro")) return; sessionStorage.setItem("nj-intro", "1"); } catch (e) {}
  var root = document.documentElement;
  root.classList.add("intro-on");
  function end() { root.classList.remove("intro-on"); }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".nj-intro")) end(); });
  document.addEventListener("keydown", end, { once: true });
  setTimeout(end, 2700);
})();
