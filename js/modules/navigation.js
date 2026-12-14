export function initNavigation() {
  const nav = document.querySelector(".site-nav");
  if (!nav || nav.hasAttribute("data-nav-ready")) return;

  const toggle = nav.querySelector("[data-nav-toggle]");
  const menu = nav.querySelector("[data-nav-menu]");
  const firstLink = menu?.querySelector("a[href]");
  if (!toggle || !firstLink || !menu.id || toggle.getAttribute("aria-controls") !== menu.id) return;

  const mobile = window.matchMedia("(max-width: 46rem)");

  function setExpanded(expanded) {
    toggle.setAttribute("aria-expanded", String(expanded));
    menu.hidden = mobile.matches && !expanded;
  }

  function resetLayout() {
    // 先讓下一個焦點目標可見，再隱藏原控制項。
    if (mobile.matches) {
      toggle.hidden = false;
      if (menu.contains(document.activeElement)) toggle.focus();
      setExpanded(false);
    } else {
      setExpanded(false);
      if (document.activeElement === toggle) firstLink.focus();
      toggle.hidden = true;
    }
  }

  toggle.addEventListener("click", () => {
    toggle.focus();
    setExpanded(menu.hidden);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !mobile.matches || menu.hidden) return;
    toggle.focus();
    setExpanded(false);
  });

  nav.addEventListener("click", (event) => {
    if (!mobile.matches || menu.hidden || !event.target.closest("a[href]")) return;
    if (menu.contains(document.activeElement)) toggle.focus();
    setExpanded(false);
  });

  mobile.addEventListener("change", resetLayout);
  nav.setAttribute("data-nav-ready", "");
  resetLayout();
}
