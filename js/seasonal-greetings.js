document.addEventListener("DOMContentLoaded", () => {
  const card = document.querySelector(".year-greeting-card");
  if (!card) return;

  // Start the year handoff only when the greeting card is actually on screen.
  const start = () => {
    if (card.classList.contains("is-live")) return;
    card.classList.add("is-live");
  };

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    card.classList.add("is-live");
    return;
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        start();
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(card);
  } else {
    start();
  }
});
