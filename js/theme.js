/**
 * Theme switcher: sets data-theme, persists to localStorage,
 * updates the sliding thumb, and uses View Transitions when available.
 *
 * THEMES is in switcher order; the first one is the default.
 * Keep it in step with the inline <head> script on every page.
 */
(function () {
  const STORAGE_KEY = "portfolio-theme";
  const THEMES = ["playful", "classy"];
  const DEFAULT_THEME = THEMES[0];
  const TITLES = { playful: "Playful", classy: "Classy" };

  function getStoredTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null;
    }
  }

  function storeTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* ignore quota / private mode */
    }
  }

  function normalize(theme) {
    return THEMES.includes(theme) ? theme : DEFAULT_THEME;
  }

  function applyTheme(theme, { animate } = { animate: true }) {
    const next = normalize(theme);
    const root = document.documentElement;

    const run = () => {
      root.dataset.theme = next;
      root.style.setProperty(
        "--switcher-thumb-index",
        String(THEMES.indexOf(next))
      );
      storeTheme(next);
      document.title = TITLES[next] + " — Alissa";

      const icon = document.querySelector('link[rel="icon"]');
      if (icon) icon.setAttribute("href", `assets/images/brand/favicon-${next}.png`);

      document
        .querySelectorAll('.theme-switcher input[name="theme"]')
        .forEach((input) => {
          input.checked = input.value === next;
        });
    };

    if (
      animate &&
      typeof document.startViewTransition === "function" &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      document.startViewTransition(run);
    } else {
      run();
    }
  }

  function init() {
    applyTheme(getStoredTheme(), { animate: false });

    document.querySelectorAll(".theme-switcher").forEach((fieldset) => {
      fieldset.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) return;
        if (target.name !== "theme" || target.disabled) return;
        applyTheme(target.value, { animate: true });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
