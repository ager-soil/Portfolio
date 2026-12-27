document.addEventListener("DOMContentLoaded", () => {
  // Keep the New Year experience independent from seasonal decorations.
  const overlay = document.getElementById("seasonal-celebration");
  const card = document.querySelector('[data-seasonal-open="newyear"]');
  const close = overlay?.querySelector(".seasonal-close");
  if (!overlay || !card || !close) return;

  const copy = overlay.querySelector(".newyear-flow-copy");
  let previousFocus = null;

  function openGreeting() {
    previousFocus = document.activeElement;
    overlay.classList.add("is-active");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("seasonal-open");
    overlay.classList.remove("year-start");
    void overlay.offsetWidth;
    overlay.classList.add("year-start");
    if (copy) {
      copy.classList.remove("is-flowing");
      void copy.offsetWidth;
      copy.classList.add("is-flowing");
    }
    close.focus({ preventScroll: true });
  }

  function closeGreeting() {
    overlay.classList.remove("is-active", "year-start");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("seasonal-open");
    if (previousFocus?.focus) previousFocus.focus({ preventScroll: true });
  }

  card.addEventListener("click", openGreeting);
  close.addEventListener("click", closeGreeting);
  overlay.addEventListener("click", event => {
    if (event.target === overlay) closeGreeting();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && overlay.classList.contains("is-active")) {
      closeGreeting();
    }
  });
});
