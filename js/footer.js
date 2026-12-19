/**
 * Site footer: "Let's talk!" with contact icons and the résumé button.
 *
 * One source of truth for every page. The site has no build step, so this
 * script holds the footer markup and adds it after <main>. To change the
 * footer, edit FOOTER_HTML below. New pages need two lines:
 *   <link rel="stylesheet" href="css/components/site-footer.css" />
 *   <script src="js/footer.js"></script>
 *
 * The email icon copies the address instead of opening a mail app.
 */
(function () {
  const EMAIL = "alissa.marr@gmail.com";
  const COPIED_MS = 2000;

  const icon = (body, extra = "") =>
    `<svg class="icon-button__icon ${extra}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;

  // Outline icons (envelope, check) and Simple Icons logo shapes
  const ICONS = {
    email: icon(
      '<rect x="3" y="5" width="18" height="14" rx="2" class="icon-button__stroke" /><path d="m3.5 6.5 8.5 6.5 8.5-6.5" class="icon-button__stroke" />',
      "icon-button__icon--default"
    ),
    check: icon('<path d="m5 12.5 4.5 4.5L19 7.5" class="icon-button__stroke" />', "icon-button__icon--done"),
    linkedin: icon(
      '<path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />'
    ),
    github: icon(
      '<path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />'
    ),
    medium: icon(
      '<path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zm7.42 0c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z" />'
    ),
  };

  const social = (href, name) => `
        <li class="icon-button__item">
          <a class="icon-button" href="${href}" target="_blank" rel="noopener noreferrer"
            aria-label="Alissa on ${name} (opens in a new tab)">${ICONS[name.toLowerCase()]}</a>
          <span class="icon-button__tip" aria-hidden="true">${name}</span>
        </li>`;

  const FOOTER_HTML = `
    <div class="site-footer__inner stack stack--loose">
      <h2 id="contact-heading" class="text-h2">Let’s talk!</h2>
      <ul class="site-footer__icons" role="list">
        <li class="icon-button__item">
          <button class="icon-button icon-button--copy" type="button"
            aria-label="Copy Alissa’s email address">
            <span class="icon-button__swap">${ICONS.email}${ICONS.check}</span>
          </button>
          <span class="icon-button__tip" aria-hidden="true">Copy email</span>
        </li>${social("https://www.linkedin.com/in/alissahmarr/", "LinkedIn")}${social(
          "https://github.com/Artzalife",
          "GitHub"
        )}${social("https://medium.com/@alissamarr", "Medium")}
      </ul>
      <div class="cluster">
        <!-- TODO(Alissa): add the PDF at assets/resume.pdf -->
        <a class="button button--primary" href="assets/resume.pdf" download
          aria-label="Download Alissa’s résumé (PDF)">Download my résumé</a>
      </div>
      <p class="site-footer__status" aria-live="polite"></p>
    </div>`;

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(() => legacyCopy(text));
    }
    return legacyCopy(text);
  }

  // Older Safari and non-HTTPS pages: copy through a hidden text field
  function legacyCopy(text) {
    return new Promise((resolve, reject) => {
      const returnFocus = document.activeElement;
      const field = document.createElement("textarea");
      field.value = text;
      field.setAttribute("readonly", "");
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.append(field);
      field.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (error) {
        ok = false;
      }
      field.remove();
      // Selecting the hidden field moved focus; give it back to the button
      if (returnFocus instanceof HTMLElement) returnFocus.focus({ preventScroll: true });
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  function initCopy(footer) {
    const button = footer.querySelector(".icon-button--copy");
    const item = button.closest(".icon-button__item");
    const tip = item.querySelector(".icon-button__tip");
    const status = footer.querySelector(".site-footer__status");
    const defaultTip = tip.textContent;
    let timer = 0;

    const announce = (message) => {
      status.textContent = "";
      // A fresh text node each time so repeat copies are announced again
      window.setTimeout(() => {
        status.textContent = message;
      }, 50);
    };

    const reset = () => {
      window.clearTimeout(timer);
      item.removeAttribute("data-state");
      tip.textContent = defaultTip;
    };

    const showCopied = () => {
      window.clearTimeout(timer); // a second click restarts the 2 seconds
      if (item.dataset.state !== "copied") {
        item.dataset.state = "copied";
        tip.textContent = "Email copied to clipboard!";
      }
      announce("Email copied to clipboard");
      timer = window.setTimeout(reset, COPIED_MS);
    };

    const showFailed = () => {
      window.clearTimeout(timer);
      item.dataset.state = "failed";
      tip.innerHTML = `Couldn’t copy. Here’s my email: <span class="icon-button__email">${EMAIL}</span>`;
      announce(`Couldn’t copy. Here’s my email: ${EMAIL}`);
    };

    // A <button> fires click for Enter and Space too
    button.addEventListener("click", () => {
      copyText(EMAIL).then(showCopied, showFailed);
    });

    // The failure note stays until focus or a click moves elsewhere
    item.addEventListener("focusout", (event) => {
      if (item.dataset.state === "failed" && !item.contains(event.relatedTarget)) reset();
    });
    document.addEventListener("pointerdown", (event) => {
      if (item.dataset.state === "failed" && !item.contains(event.target)) reset();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && item.dataset.state === "failed") reset();
    });
  }

  function init() {
    if (document.querySelector(".site-footer")) return;
    const footer = document.createElement("footer");
    footer.className = "site-footer container";
    footer.id = "contact";
    footer.setAttribute("aria-labelledby", "contact-heading");
    footer.innerHTML = FOOTER_HTML;

    const main = document.querySelector("main");
    if (main) main.after(footer);
    else document.body.append(footer);

    initCopy(footer);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
