/**
 * Screen tabs (css/components/screen-tabs.css):
 * 1. Tabs: click, or arrow keys / Home / End, shows that tab's screen.
 * 2. Scroll hint: once the reader scrolls a frame, its hint hides; at the
 *    end of the page the bottom fade goes, so the last row shows in full.
 *    When the whole page fits (small screens), neither shows.
 */
(function () {
  document.querySelectorAll(".screen-tabs").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll("[role='tab']"));

    function select(tab) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
    }

    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (event) => {
        const last = tabs.length - 1;
        const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: last }[event.key];
        if (next === undefined) return;
        event.preventDefault();
        const target = tabs[(next + tabs.length) % tabs.length];
        select(target);
        target.focus();
      });
    });

    root.querySelectorAll(".screen-tabs__frame").forEach((frame) => {
      const panel = frame.closest(".screen-tabs__panel");
      function update() {
        const atEnd = frame.scrollTop + frame.clientHeight >= frame.scrollHeight - 2;
        frame.classList.toggle("is-end", atEnd);
        // Hint goes once they scroll, or when the whole page already fits
        // (frames with no size yet, in hidden tabs, are left alone)
        if (frame.scrollTop > 0 || (frame.clientHeight > 0 && atEnd)) panel.classList.add("is-scrolled");
        else if (frame.scrollTop === 0) panel.classList.remove("is-scrolled");
      }
      frame.addEventListener("scroll", update, { passive: true });
      // Re-check when the image loads, the tab opens or the window resizes
      if ("ResizeObserver" in window) new ResizeObserver(update).observe(frame);
      frame.querySelector("img")?.addEventListener("load", update);
      update();
    });
  });
})();
