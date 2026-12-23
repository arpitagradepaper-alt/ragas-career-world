const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const targets = ".ab h1, .ab h2, .ab-lead, .ab-actions, .ab-stats div, .ab-two > *, .ab-steps article, .ab-reach li, .ab-line li, .ab-cta, .hub h2, .hub-grid article, .hub-empty, .ag-left, .ag li, .road li, .deal-steps article";
const tiltable = ".ab-steps article, .ab-purpose article, .hub-grid article";

function countUp(el) {
  const found = el.textContent.match(/^(\d+)(\+?)$/);
  if (!found) return;
  const start = performance.now();
  const tick = (now) => {
    const p = Math.min((now - start) / 1400, 1);
    el.textContent = Math.round(found[1] * (1 - Math.pow(1 - p, 3))) + found[2];
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

if (!calm) {
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      const el = e.target;
      seen.unobserve(el);
      el.style.opacity = "";
      const side = el.matches(".ab-line li:nth-child(odd), .ag-left") ? "-60px, 0" : el.matches(".ab-line li, .ag li") ? "60px, 0" : "0, 50px";
      el.animate(
        [{ opacity: 0, translate: side.replace(",", ""), scale: "0.94", filter: "blur(6px)" }, { opacity: 1, translate: "0px 0px", scale: "1", filter: "blur(0)" }],
        { duration: 800, delay: i * 110, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }
      );
      el.querySelectorAll("strong").forEach(countUp);
    });
  }, { threshold: 0.15 });

  const scan = () => document.querySelectorAll(targets).forEach((el) => {
    if (el.dataset.rv) return;
    el.dataset.rv = "1";
    el.style.opacity = "0";
    seen.observe(el);
  });
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
  scan();

  document.addEventListener("pointermove", (e) => {
    const card = e.target.closest?.(tiltable);
    if (!card || e.pointerType !== "mouse") return;
    const r = card.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.transform = `perspective(800px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) translateY(-6px)`;
    card.onpointerleave = () => (card.style.transform = "");
  });

  const bar = document.createElement("div");
  bar.className = "scroll-bar";
  document.body.append(bar);
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  }, { passive: true });
}
