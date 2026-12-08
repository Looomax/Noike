/* Noike V4 — « Vous démarrez seul » : la progression du scroll (variable CSS --p, de 0 à 1) fait apparaître les 3 étapes une à une. */
(() => {
  const section = document.querySelector("[data-seul]");
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sticky = section.querySelector(".seul__sticky");
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let ticking = false;
  let locked = false;
  const set = (p) => section.style.setProperty("--p", p.toFixed(4));

  const update = () => {
    ticking = false;
    if (locked) return;
    /* Le fond de tout le site passe au noir quand la section entre à l'écran, et revient au clair quand elle sort */
    const rect = section.getBoundingClientRect();
    const enter = clamp((innerHeight * 0.9 - rect.top) / (innerHeight * 0.6));
    const leave = clamp((rect.bottom - innerHeight * 0.1) / (innerHeight * 0.6));
    document.body.style.setProperty("--t", Math.min(enter, leave).toFixed(4));
    const travel = section.offsetHeight - sticky.offsetHeight;
    /* Petit écran : pas d'épinglage, tout est visible */
    if (travel <= 8) return set(1);
    set(clamp(-section.getBoundingClientRect().top / travel));
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  /* Au clavier, on n'attend pas le scroll : le focus affiche tout */
  section.addEventListener("focusin", () => { locked = true; set(1); document.body.style.setProperty("--t", "1"); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
