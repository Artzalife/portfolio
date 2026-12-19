/**
 * Tap to zoom: case study images open full screen.
 *
 * Every image in a .media frame inside <main> gets wrapped in a button that
 * opens it in a modal <dialog>. Scrolling screens (.screen-tabs) are skipped:
 * the reader already scrolls them in place.
 *
 * The dialog is modal, so focus stays inside it while it's open. It closes
 * with the X button, Escape, or a click or tap outside the image, and focus
 * goes back to the image's button. Styles: css/components/media.css.
 */
(function () {
  const CLOSE_ICON =
    '<svg class="icon-button__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" /></svg>';

  let dialog;
  let image;
  let opener = null;

  function buildDialog() {
    dialog = document.createElement("dialog");
    dialog.className = "lightbox";
    dialog.setAttribute("aria-label", "Enlarged image");
    dialog.innerHTML = `
      <button class="icon-button lightbox__close" type="button" aria-label="Close enlarged image">${CLOSE_ICON}</button>
      <figure class="lightbox__figure"><img class="lightbox__image" alt="" /></figure>`;
    image = dialog.querySelector(".lightbox__image");

    dialog.querySelector(".lightbox__close").addEventListener("click", close);
    // A click or tap anywhere else closes it: outside the image, or on the
    // image itself (its cursor shows zoom-out)
    dialog.addEventListener("click", (event) => {
      if (!event.target.closest(".lightbox__close")) close();
    });
    // Escape closes a modal dialog natively; this puts focus back afterwards
    dialog.addEventListener("close", () => {
      // The close event comes a moment later: skip if it was opened again
      if (dialog.open) return;
      image.removeAttribute("src");
      document.documentElement.style.removeProperty("overflow");
      if (opener) opener.focus({ preventScroll: true });
    });
    document.body.append(dialog);
  }

  function open(source, button) {
    if (!dialog) buildDialog();
    opener = button;
    // Always the full screen: the <img> src, not a phone crop from <picture>
    image.src = source.getAttribute("src");
    image.alt = source.alt;
    document.documentElement.style.overflow = "hidden";
    dialog.showModal();
    dialog.scrollTop = 0;
  }

  function close() {
    if (dialog && dialog.open) dialog.close();
  }

  function init() {
    document.querySelectorAll("main .media img.media__image").forEach((img) => {
      if (img.closest(".screen-tabs, a, button")) return;
      const target = img.closest("picture") || img;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "media__zoom";
      button.setAttribute("aria-label", `Enlarge image: ${img.alt}`);
      target.replaceWith(button);
      button.append(target);
      button.addEventListener("click", () => open(img, button));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
