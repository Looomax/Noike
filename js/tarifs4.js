/* Noike V4 — section Tarifs : onglets (Formules / Profil à l'unité) et bascule Mensuel / Annuel.
   Sans JavaScript : tout s'affiche à la suite, en mensuel. */
(() => {
  const root = document.querySelector(".tarifs4");
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
  const periodGroup = root.querySelector(".tx-period");
  let current = 0;
  let token = 0;

  /* Changement d'onglet : l'ancien panneau s'efface vite, le nouveau apparaît en fondu */
  const select = async (index, focus) => {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === index));
      tab.tabIndex = i === index ? 0 : -1;
    });
    /* La bascule Mensuel / Annuel n'a pas de sens sur « Profil à l'unité » : on la masque */
    if (periodGroup) periodGroup.hidden = panels[index].hasAttribute("data-no-period");
    if (focus) tabs[index].focus();

    const mine = ++token;
    const from = panels[current];
    const to = panels[index];
    current = index;
    if (from === to) {
      to.hidden = false;
      return;
    }
    if (!reduceMotion && from && !from.hidden) {
      await from.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: "ease-in" }).finished.catch(() => {});
      if (mine !== token) return;
    }
    panels.forEach((panel) => (panel.hidden = panel !== to));
    if (!reduceMotion) {
      to.animate(
        [{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { duration: 340, easing: EASE }
      );
    }
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(i));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight") next = (i + 1) % tabs.length;
      if (event.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        select(next, true);
      }
    });
  });

  const periodButtons = [...root.querySelectorAll("[data-period]")].filter((el) => el.tagName === "BUTTON");
  periodButtons.forEach((button) => {
    button.addEventListener("click", () => {
      root.dataset.period = button.dataset.period;
      periodButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === button)));
    });
  });

  /* Bouton « Comparer les formules » : déplie / replie le comparatif (affiché sans JavaScript) */
  const cmp = document.getElementById("tx-cmp");
  const cmpBtn = document.getElementById("tx-cmp-btn");
  if (cmp && cmpBtn) {
    const setCmp = (open, animated) => {
      cmpBtn.setAttribute("aria-expanded", String(open));
      cmp.getAnimations().forEach((animation) => animation.cancel());
      if (!animated || reduceMotion) {
        cmp.hidden = !open;
        return;
      }
      if (open) {
        cmp.hidden = false;
        const height = cmp.scrollHeight;
        const pad = getComputedStyle(cmp).paddingTop;
        cmp.style.overflow = "hidden";
        cmp.animate(
          [
            { height: "0px", paddingTop: "0px", opacity: 0, transform: "translateY(-8px)" },
            { height: height + "px", paddingTop: pad, opacity: 1, transform: "none" },
          ],
          { duration: 520, easing: EASE }
        ).finished.then(() => (cmp.style.overflow = ""), () => {});
      } else {
        const height = cmp.offsetHeight;
        const pad = getComputedStyle(cmp).paddingTop;
        cmp.style.overflow = "hidden";
        cmp.animate(
          [{ height: height + "px", paddingTop: pad, opacity: 1 }, { height: "0px", paddingTop: "0px", opacity: 0 }],
          { duration: 380, easing: "cubic-bezier(0.65, 0, 0.35, 1)" }
        ).finished.then(
          () => {
            cmp.hidden = true;
            cmp.style.overflow = "";
          },
          () => {}
        );
      }
    };
    cmpBtn.addEventListener("click", () => setCmp(cmpBtn.getAttribute("aria-expanded") !== "true", true));
    setCmp(false, false);
  }

  root.classList.add("is-ready");
  panels.forEach((panel, i) => (panel.hidden = i !== 0));
  select(0);
})();
