(() => {
  "use strict";

  const masthead = document.querySelector(".masthead");
  const button = document.querySelector(".menu");
  const desktop = window.matchMedia("(min-width: 48rem)");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const updateHeader = () => masthead.classList.toggle("scrolled", window.scrollY > 40);
  window.addEventListener("scroll", updateHeader, { passive: true });
  window.addEventListener("pageshow", updateHeader);
  updateHeader();

  const isOpen = () => button.getAttribute("aria-expanded") === "true";
  function setMenu(open) {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  button.hidden = false;
  button.addEventListener("click", () => setMenu(!isOpen()));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      button.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!button.contains(event.target) && isOpen()) setMenu(false);
  });
  masthead.addEventListener("focusout", event => {
    if (event.relatedTarget && !masthead.contains(event.relatedTarget)) setMenu(false);
  });
  window.addEventListener("hashchange", () => setMenu(false));
  desktop.addEventListener("change", () => setMenu(false));

  // The Drive player from the Google Site is only linked if native playback fails.
  const video = document.querySelector("video");
  if (video) {
    const fallback = document.querySelector(".fallback");
    const showBackup = () => { fallback.hidden = false; };
    video.addEventListener("error", showBackup);
    if (video.error) showBackup();
  }

  // Native fragment links work on their own. Only animate content below the fold.
  if (!("IntersectionObserver" in window) || reducedMotion.matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting || entry.boundingClientRect.bottom <= 0) {
        entry.target.classList.remove("waiting");
        observer.unobserve(entry.target);
      }
    }
  }, { rootMargin: "0px 0px 8px" });

  const belowFold = Array.from(document.querySelectorAll(".reveal")).filter(item =>
    item.getBoundingClientRect().top >= innerHeight && !item.closest(":target")
  );
  for (const item of belowFold) {
    item.classList.add("waiting");
    observer.observe(item);
  }
  function showSection() {
    document.querySelectorAll(":target .waiting").forEach(item => {
      item.classList.remove("waiting");
      observer.unobserve(item);
    });
  }
  window.addEventListener("hashchange", showSection);
  window.addEventListener("beforematch", showSection);
  document.addEventListener("focusin", event => {
    const item = event.target.closest(".waiting");
    if (item) item.classList.remove("waiting");
  });
})();
