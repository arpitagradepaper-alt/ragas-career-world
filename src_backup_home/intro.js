import logo from "./assets/ragas-logo-new.png";

const allowed = window.location.pathname === "/" && true &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (allowed) {
  const cover = document.createElement("div");
  cover.style.cssText = "position:fixed;inset:0;background:#fff;z-index:100000";
  const img = document.createElement("img");
  img.src = logo;
  img.style.cssText = "position:fixed;z-index:100001;width:min(460px,80vw);left:calc(50% - min(230px,40vw));top:calc(50% - min(68px,12vw));transform-origin:top left";
  document.body.append(cover, img);
  const done = () => { cover.remove(); img.remove(); };

  img.animate([{ opacity: 0, scale: "0.8" }, { opacity: 1, scale: "1" }], { duration: 600 });

  setTimeout(() => {
    const target = document.querySelector(".navbar-logo-image");
    if (!target) return done();
    const to = target.getBoundingClientRect();
    const from = img.getBoundingClientRect();
    cover.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, fill: "forwards" });
    img.animate(
      [{ transform: "none" },
       { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` }],
      { duration: 900, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" }
    ).onfinish = done;
  }, 1200);
}
