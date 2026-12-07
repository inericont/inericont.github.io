document.documentElement.classList.add("js");

(function () {
  const nav = document.getElementById("nav");
  const toggle = nav && nav.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");
  if (!nav || !toggle || !menu) return;

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  };

  toggle.addEventListener("click", () => {
    setOpen(!nav.classList.contains("is-open"));
  });

  menu.addEventListener("click", (event) => {
    if (event.target.closest("a")) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
})();

(function () {
  const bindPlayer = (video, btn) => {
    if (!video || !btn) return;

    const setSound = (on) => {
      video.muted = !on;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.setAttribute("aria-label", on ? "Silenciar" : "Activar sonido");
    };

    btn.addEventListener("click", () => {
      const on = video.muted;
      setSound(on);
      if (video.paused) video.play().catch(() => {});
    });

    const tryPlay = () => video.play().catch(() => {});
    if (video.readyState >= 2) tryPlay();
    else video.addEventListener("canplay", tryPlay, { once: true });
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tryPlay();
    });
  };

  bindPlayer(document.getElementById("kraken-video"), document.getElementById("unmute-btn"));
  bindPlayer(document.getElementById("kraken-procesos-video"), document.getElementById("unmute-btn-procesos"));
})();


(function () {
  const nodes = document.querySelectorAll(".reveal, .collage");
  if (!nodes.length) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("is-in"));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        io.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
  );
  nodes.forEach((el) => io.observe(el));
})();
