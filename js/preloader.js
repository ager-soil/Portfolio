// Portfolio intro loader: progress animation and automatic handoff to the page.
document.addEventListener("DOMContentLoaded", () => {
    const preloader = document.getElementById("preloader");
    if (!preloader) return;

    const progressFill = preloader.querySelector(".preloader-progress-fill");
    const percentElement = preloader.querySelector(".preloader-percent");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // The decorative microcopy was removed from the intro markup. The loader
    // must not depend on a text element to advance or dismiss itself.
    const duration = reduceMotion ? 500 : 1900;
    let startTime = 0;
    let finished = false;

    const finish = () => {
        if (finished) return;
        finished = true;

        if (progressFill) progressFill.style.width = "100%";
        if (percentElement) percentElement.textContent = "100%";

        preloader.classList.add("sequence-complete");
        window.setTimeout(() => {
            preloader.classList.add("fade-out");
        }, reduceMotion ? 80 : 350);

        // Match the CSS fade duration, then remove the overlay from layout.
        window.setTimeout(() => {
            preloader.style.display = "none";
            preloader.setAttribute("aria-hidden", "true");
        }, reduceMotion ? 180 : 1450);
    };

    const animateProgress = (timestamp) => {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;
        const linearProgress = Math.min(1, elapsed / duration);
        // Ease out smoothly while keeping the percentage tied to the bar.
        const easedProgress = 1 - Math.pow(1 - linearProgress, 2);
        const percent = Math.min(100, Math.round(easedProgress * 100));

        if (progressFill) progressFill.style.width = percent + "%";
        if (percentElement) percentElement.textContent = String(percent).padStart(2, "0") + "%";

        if (linearProgress < 1) {
            window.requestAnimationFrame(animateProgress);
        } else {
            finish();
        }
    };

    window.requestAnimationFrame(animateProgress);

    // Safety net: even if animation frames are throttled in the background,
    // the intro cannot remain over the portfolio indefinitely.
    window.setTimeout(finish, duration + 1200);
});
