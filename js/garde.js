/* Refuse l'affichage dans un cadre tiers (clickjacking) */
if (window.top !== window.self) document.documentElement.style.display = "none";
