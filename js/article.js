/**
 * Article pages (case studies):
 * 1. Section nav: marks the link of the section being read with
 *    aria-current="location", so it gets the accent colour.
 * 2. Animations: <video data-autoplay> plays muted on a loop while it is on
 *    screen and pauses when it scrolls away. With reduced motion turned on,
 *    it never plays and the poster (the still) stays.
 */
(function () {
  // ---------- 1. Section nav ----------
  const links = Array.from(document.querySelectorAll(".section-nav a[href^='#']"));
  const sections = links
    .map((link) => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  function setCurrent(id) {
    links.forEach((link) => {
      if (link.getAttribute("href") === "#" + id) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if (sections.length && "IntersectionObserver" in window) {
    const visible = new Set();
    const last = sections[sections.length - 1];

    function update() {
      // A short last section never reaches the reading band: at the bottom
      // of the page, it's the one being read.
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      // Otherwise, the first section (in page order) in the reading band
      const current = atBottom ? last : sections.find((section) => visible.has(section));
      if (current) setCurrent(current.id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        });
        update();
      },
      // Reading band: the top 40% of the viewport
      { rootMargin: "0px 0px -60% 0px" }
    );
    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", update, { passive: true });
  }

  // ---------- 2. Animations ----------
  const videos = Array.from(document.querySelectorAll("video[data-autoplay]"));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  videos.forEach((video) => {
    video.muted = true; // required for autoplay
  });

  if (videos.length && "IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting && !reduceMotion.matches) {
            video.play().catch(() => {
              /* autoplay blocked: the still stays */
            });
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.4 }
    );
    videos.forEach((video) => videoObserver.observe(video));

    // Turning reduced motion on mid-visit stops everything
    reduceMotion.addEventListener("change", () => {
      if (reduceMotion.matches) videos.forEach((video) => video.pause());
    });
  }
})();
