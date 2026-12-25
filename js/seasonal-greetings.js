/* Date-aware cinematic holiday sequence. No dependencies. */
document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("seasonal-celebration");
  if (!overlay) return;

  const now = new Date();
  const month = now.getMonth();
  const day = now.getDate();
  const inHolidayWindow = (month === 11 && day >= 24) || (month === 0 && day <= 2);
  if (!inHolidayWindow) return;

  const storageKey = "portfolio-seasonal-2026-2027-seen";
  try {
    if (sessionStorage.getItem(storageKey)) return;
    sessionStorage.setItem(storageKey, "1");
  } catch (_) {}

  const christmas = overlay.querySelector(".christmas-scene");
  const newyear = overlay.querySelector(".newyear-scene");
  const skip = overlay.querySelector(".seasonal-skip");
  const snow = overlay.querySelector(".snow-field");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let transitionTimer;
  let closeTimer;

  if (snow && !reducedMotion) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 54; i++) {
      const flake = document.createElement("i");
      flake.className = "snowflake";
      flake.style.left = (Math.random() * 100) + "%";
      flake.style.setProperty("--fall-time", (6 + Math.random() * 9) + "s");
      flake.style.setProperty("--fall-delay", (-Math.random() * 14) + "s");
      flake.style.width = flake.style.height = (1 + Math.random() * 3) + "px";
      fragment.appendChild(flake);
    }
    snow.appendChild(fragment);
  }

  const close = () => {
    clearTimeout(transitionTimer);
    clearTimeout(closeTimer);
    overlay.classList.remove("is-active");
    window.setTimeout(() => overlay.remove(), 1000);
  };

  const start = () => {
    overlay.classList.add("is-active");
    window.setTimeout(() => christmas.classList.add("is-current"), 80);
    transitionTimer = window.setTimeout(() => {
      christmas.classList.remove("is-current");
      newyear.classList.add("is-current", "is-impact");
    }, reducedMotion ? 1800 : 4300);
    closeTimer = window.setTimeout(close, reducedMotion ? 5200 : 9600);
  };

  skip?.addEventListener("click", close);
  overlay.addEventListener("click", (event) => {
    if (event.target === overlay) close();
  });

  // Let the portfolio's own cinematic boot sequence finish first.
  window.setTimeout(start, reducedMotion ? 900 : 3500);
});
