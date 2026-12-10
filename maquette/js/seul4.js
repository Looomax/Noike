/* Noike V4 — « Vous démarrez seul » : la progression du scroll (variable CSS --p, de 0 à 1) fait apparaître les 3 étapes une à une. */
(() => {
  const section = document.querySelector("[data-seul]");
  if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const sticky = section.querySelector(".seul__sticky");
  const clamp = (v) => Math.min(1, Math.max(0, v));
  let ticking = false;
  let locked = false;
  const set = (p) => section.style.setProperty("--p", p.toFixed(4));

  /* --t (0 = fond clair, 1 = fond noir) glisse de l'un à l'autre en 0,6 s, sans suivre le scroll */
  const DUREE = 600;
  let tNow = 0;
  let tCible = 0;
  let anim = 0;
  const setT = (v) => document.body.style.setProperty("--t", v.toFixed(4));
  const goT = (cible) => {
    if (cible === tCible) return;
    tCible = cible;
    const depart = tNow;
    const debut = performance.now();
    cancelAnimationFrame(anim);
    const pas = (now) => {
      const k = Math.min(1, (now - debut) / DUREE);
      tNow = depart + (cible - depart) * (k * k * (3 - 2 * k));   /* courbe douce : démarre et finit en douceur */
      setT(tNow);
      if (k < 1) anim = requestAnimationFrame(pas);
    };
    anim = requestAnimationFrame(pas);
  };

  const update = () => {
    ticking = false;
    if (locked) return;
    /* Le fond de tout le site passe au noir (et revient au clair) dans un temps défini, une fois un certain point du scroll franchi */
    const rect = section.getBoundingClientRect();
    goT(rect.top <= innerHeight * 0.6 && rect.bottom >= innerHeight * 0.4 ? 1 : 0);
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
  section.addEventListener("focusin", () => { locked = true; set(1); goT(1); });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();
})();
