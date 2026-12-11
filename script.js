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
  const nodes = document.querySelectorAll(".reveal");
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

/* ---------- v11 animaciones ---------- */
(function () {
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const fineMQ = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* 5. Barra de progreso */
  const bar = document.querySelector(".scroll-progress");
  if (bar) {
    let ticking = false;
    const update = () => {
      ticking = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.setProperty("--p", p.toFixed(4));
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", onScroll);
    update();
  }

  /* 1a. Conteo de cifras */
  const counters = document.querySelectorAll(".stat b[data-count]");
  const showFinal = () => counters.forEach((el) => { el.textContent = el.dataset.count; });
  if (counters.length) {
    if (reduceMQ.matches) {
      showFinal();
    } else {
      const duration = 900;
      const easeOut = (t) => 1 - Math.pow(1 - t, 3);
      const run = () => {
        const start = performance.now() + 250;
        const tick = (now) => {
          if (reduceMQ.matches) { showFinal(); return; }
          const t = Math.min(1, Math.max(0, (now - start) / duration));
          const e = easeOut(t);
          counters.forEach((el) => {
            el.textContent = String(Math.round(Number(el.dataset.count) * e));
          });
          if (t < 1) requestAnimationFrame(tick);
          else showFinal();
        };
        requestAnimationFrame(tick);
      };
      let started = false;
      const startOnce = () => { if (started) return; started = true; run(); };
      /* Empieza cuando las fuentes están listas (evita saltos) o, como respaldo, en load / 1.2 s */
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(startOnce);
      if (document.readyState === "complete") startOnce();
      else window.addEventListener("load", startOnce, { once: true });
      setTimeout(startOnce, 1200);
    }
    reduceMQ.addEventListener && reduceMQ.addEventListener("change", () => { if (reduceMQ.matches) showFinal(); });
  }

  /* 3. Escalonado de chips y viñetas */
  const groups = document.querySelectorAll(".stagger");
  groups.forEach((g) => {
    Array.from(g.children).forEach((li, i) => li.style.setProperty("--i", String(i)));
  });
  if (groups.length) {
    if (reduceMQ.matches || !("IntersectionObserver" in window)) {
      groups.forEach((g) => g.classList.add("is-in"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
      );
      groups.forEach((g) => io.observe(g));
    }
  }

  /* 2. Parallax / inclinación suave del póster (solo escritorio con mouse) */
  const hero = document.querySelector(".hero");
  const tilt = document.querySelector(".portrait .tilt");
  if (hero && tilt) {
    let raf = 0;
    let tx = 0, ty = 0;
    const apply = () => {
      raf = 0;
      tilt.style.transform =
        "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0)" +
        " rotateX(" + (-ty * 0.32).toFixed(2) + "deg)" +
        " rotateY(" + (tx * 0.32).toFixed(2) + "deg)";
    };
    const reset = () => {
      tx = 0; ty = 0;
      tilt.style.transition = "";
      tilt.style.transform = "";
    };
    hero.addEventListener("mousemove", (e) => {
      if (reduceMQ.matches || !fineMQ.matches) return;
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;  // -1..1
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      tx = nx * 8;
      ty = ny * 6;
      tilt.style.transition = "transform 0.18s ease-out";
      if (!raf) raf = requestAnimationFrame(apply);
    });
    hero.addEventListener("mouseleave", reset);
    reduceMQ.addEventListener && reduceMQ.addEventListener("change", () => { if (reduceMQ.matches) reset(); });
  }
})();
