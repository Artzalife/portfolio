/**
 * SalesSignal app shell: top bar + side nav, shared by every screen.
 * Usage: <header data-shell="topbar"></header> and
 *        <nav data-shell="sidebar" data-active="topics"></nav>
 *        Optional: data-workspace="Name" on the topbar sets the workspace switcher.
 */
(function () {
  // Icons load from next to this script, so screens in other folders can share the shell.
  const SPRITE = new URL("icons.svg", document.currentScript.src).href;
  const icon = (id) => `<svg class="icon" aria-hidden="true"><use href="${SPRITE}#${id}"/></svg>`;

  const NAV = [
    ["home", "dashboard", "Home"],
    ["accounts", "building", "Accounts"],
    ["contacts", "users", "Contacts"],
    ["topics", "target", "Topics"],
    ["campaigns", "megaphone", "Campaigns"],
    ["reports", "bar-chart", "Reports"],
  ];
  const NAV_BOTTOM = [
    ["integrations", "plug", "Integrations"],
    ["settings", "settings", "Settings"],
  ];

  const item = (active) => ([key, ic, label]) =>
    `<span class="nav-item${key === active ? " is-active" : ""}">${icon(ic)}<span>${label}</span></span>`;

  document.querySelectorAll('[data-shell="topbar"]').forEach((el) => {
    const workspace = el.dataset.workspace || "Acme Corp";
    el.classList.add("topbar");
    el.innerHTML = `
      <div class="brand">${icon("logo")}<span class="brand__name">Sales<b>Signal</b></span></div>
      <div class="global-search">${icon("search")}<span>Search accounts, contacts, and topics</span><kbd>⌘K</kbd></div>
      <div class="topbar__actions">
        <span class="workspace"><span class="workspace__dot"></span>${workspace} ${icon("chevron-down")}</span>
        ${icon("help")}
        <span class="bell">${icon("bell")}<span class="bell__dot"></span></span>
        <span class="avatar">KL</span>
      </div>`;
  });

  document.querySelectorAll('[data-shell="sidebar"]').forEach((el) => {
    const active = el.dataset.active;
    el.classList.add("sidebar");
    el.innerHTML = `${NAV.map(item(active)).join("")}<span class="sidebar__spacer"></span>${NAV_BOTTOM.map(item(active)).join("")}`;
  });
})();
