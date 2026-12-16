/* Shared skeleton helpers for the final design stills (011, 012). */
const bar = (w, mod = "") => `<span class="bar${mod}" style="--bw:${w}px"></span>`;
const assign = `<svg class="icon assign"><use href="icons.svg#check-circle"/></svg>`;
const remove = `<svg class="icon remove"><use href="icons.svg#x"/></svg>`;
const chips = (ws) =>
  `<span class="chips">${ws.map((w) => `<span class="chip-sk" style="--bw:${w}px"><span class="bar"></span><svg class="icon"><use href="icons.svg#x"/></svg></span>`).join("")}</span>`;

/* Three topic group cards: title, sub line, chips, topic count */
const groups = () =>
  [[110, 90, 80, 100], [90, 110, 70], [100, 80, 95, 70]]
    .map(
      (ws, i) =>
        `<div class="group"><div class="group__head">${bar([130, 110, 120][i], " bar--dark")}${assign}${remove}</div>${bar(100, " bar--light")}${chips(ws)}<div class="group__foot">${bar(64, " bar--sm")}</div></div>`
    )
    .join("");

/* About your setup (two link cards) and the collapsed Advanced tools row */
const aboutCard = (icon, t, w1, w2, link) =>
  `<div class="about__card"><div class="about__title"><svg class="icon"><use href="icons.svg#${icon}"/></svg>${bar(t, " bar--dark")}${bar(70, " bar--light")}</div><span class="bar bar--light" style="--bw:${w1}%"></span><span class="bar bar--light" style="--bw:${w2}%"></span>${bar(link, " bar--sm link")}</div>`;
const aboutAndAdvanced = () =>
  `<section class="panel about"><p class="section-title">About your setup</p><div class="about__cards">${aboutCard("tags", 120, 92, 70, 96)}${aboutCard("layers", 130, 88, 74, 104)}</div></section>` +
  `<section class="panel advanced"><b>Advanced tools</b><span class="advanced__btn"><svg class="icon"><use href="icons.svg#settings"/></svg>${bar(150, " bar--sm")}</span><svg class="icon"><use href="icons.svg#chevron-down"/></svg></section>`;
