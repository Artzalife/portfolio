/**
 * Swap the shell's nav labels for skeleton bars (shell.js stays as is).
 * Load after shell.js. A tab marked data-keep keeps its real label.
 */
(function () {
  const bar = (w, mod = "") => `<span class="bar${mod}" style="--bw:${w}px"></span>`;
  document.querySelector(".brand__name").outerHTML = bar(120, " bar--dark");
  document.querySelector(".global-search span").outerHTML = bar(260);
  document.querySelector(".global-search kbd").remove();
  const ws = document.querySelector(".workspace");
  ws.replaceChild(document.createRange().createContextualFragment(bar(84, " bar--sm")), ws.childNodes[1]);
  document.querySelector(".subnav__title").innerHTML = bar(150, " bar--dark");
  document.querySelectorAll(".tab:not([data-keep])").forEach((tab, i) => {
    tab.innerHTML = bar([110, 80, 96][i % 3], " bar--sm");
  });
})();
