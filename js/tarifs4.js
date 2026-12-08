/* Noike V4 — section Tarifs : onglets (Formules / Profil à l'unité / Comparatif) et bascule Mensuel / Annuel.
   Sans JavaScript : tout s'affiche à la suite, en mensuel. */
(() => {
  const root = document.querySelector(".tarifs4");
  if (!root) return;

  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));

  const periodGroup = root.querySelector(".tx-period");

  const select = (index, focus) => {
    tabs.forEach((tab, i) => {
      const on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
    });
    /* La bascule Mensuel / Annuel n'a pas de sens sur « Profil à l'unité » : on la masque */
    if (periodGroup) periodGroup.hidden = panels[index].hasAttribute("data-no-period");
    if (focus) tabs[index].focus();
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

  /* Bouton « Comparer les formules » : affiche ou masque le comparatif (affiché sans JavaScript) */
  const cmp = document.getElementById("tx-cmp");
  const cmpBtn = document.getElementById("tx-cmp-btn");
  if (cmp && cmpBtn) {
    const label = cmpBtn.querySelector(".tx-cmpbtn__label");
    const setCmp = (open) => {
      cmp.hidden = !open;
      cmpBtn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? "Masquer le comparatif" : "Comparer les formules en détail";
    };
    cmpBtn.addEventListener("click", () => setCmp(cmp.hidden));
    setCmp(false);
  }

  root.classList.add("is-ready");
  select(0);
})();
