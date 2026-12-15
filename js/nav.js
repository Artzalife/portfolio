/**
 * Site nav: phone-only Menu toggle.
 * The toggle ships with [hidden] so the menu stays open without JS.
 * Here we reveal it, flip aria-expanded, and close on Escape or link click.
 */
(function () {
  function init() {
    document.querySelectorAll(".site-nav").forEach((nav) => {
      const toggle = nav.querySelector(".site-nav__toggle");
      const label = nav.querySelector(".site-nav__toggle-label");
      if (!toggle) return;

      const setOpen = (open) => {
        toggle.setAttribute("aria-expanded", String(open));
        if (label) label.textContent = open ? "Close" : "Menu";
      };

      toggle.hidden = false;
      setOpen(false);

      toggle.addEventListener("click", () => {
        setOpen(toggle.getAttribute("aria-expanded") !== "true");
      });

      nav.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          toggle.focus();
        }
      });

      nav.querySelectorAll(".site-nav__link").forEach((link) => {
        link.addEventListener("click", () => setOpen(false));
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
