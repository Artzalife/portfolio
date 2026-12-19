/**
 * Screen tabs (css/components/screen-tabs.css):
 * 1. Tabs: click, or arrow keys / Home / End, shows that tab's screen.
 * 2. Scroll hint: once the reader scrolls a frame, its hint hides; at the
 *    end of the page the bottom fade goes, so the last row shows in full.
 *    When the whole page fits (small screens), neither shows.
 * 3. Screens stack in one cell and crossfade, so the viewer keeps one
 *    height and nothing below it jumps.
 * 4. Arrows: previous / next buttons in a bar with the tabs, above the
 *    screen, step through the tabs (wrapping round). Each is named for
 *    the screen it opens.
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
      labelArrows();
    }

    // Stack the screens in one cell, so switching never changes the height
    const panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
    if (panels.length > 1 && panels.every(Boolean)) {
      const stack = document.createElement("div");
      stack.className = "screen-tabs__panels";
      panels[0].before(stack);
      stack.append(...panels);
    }

    // Previous / next arrows, in a bar with the tabs
    const list = root.querySelector("[role='tablist']");
    const arrows = [];
    if (list && tabs.length > 1) {
      const bar = document.createElement("div");
      bar.className = "screen-tabs__bar";
      list.replaceWith(bar);
      const group = document.createElement("div");
      group.className = "screen-tabs__arrows";
      bar.append(list, group);
      [
        [-1, "Previous", "M15 5l-7 7 7 7"],
        [1, "Next", "M9 5l7 7-7 7"],
      ].forEach(([step, word, d]) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button button--secondary screen-tabs__arrow";
        button.innerHTML = `<svg class="screen-tabs__arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
        button.addEventListener("click", () => select(neighbour(step)));
        group.append(button);
        arrows.push({ button, step, word });
      });
    }

    // The tab one step from the open one, wrapping round
    function neighbour(step) {
      const i = tabs.findIndex((t) => t.getAttribute("aria-selected") === "true");
      return tabs[(i + step + tabs.length) % tabs.length];
    }

    // Name each arrow for the screen it opens
    function labelArrows() {
      arrows.forEach(({ button, step, word }) =>
        button.setAttribute("aria-label", `${word}: ${neighbour(step).textContent.trim()}`)
      );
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

    labelArrows();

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
