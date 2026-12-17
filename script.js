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

/* ---------- v15: tema claro/oscuro ---------- */
(function () {
  const root = document.documentElement;
  const btn = document.getElementById("theme-toggle");
  const ico = btn && btn.querySelector(".theme-ico");
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const metaColor = document.querySelector('meta[name="theme-color"]');
  const current = () => (root.getAttribute("data-theme") === "light" ? "light" : "dark");
  let turns = 0;

  const sync = () => {
    const t = current();
    const next = t === "dark" ? "claro" : "oscuro";
    if (btn) {
      btn.setAttribute("aria-label", "Cambiar a modo " + next);
      btn.setAttribute("aria-pressed", t === "light" ? "true" : "false");
    }
    if (metaColor) metaColor.setAttribute("content", t === "light" ? "#fafafa" : "#0c0a0c");
  };
  const apply = (t) => {
    root.setAttribute("data-theme", t);
    sync();
  };
  const spin = () => {
    if (!ico || reduceMQ.matches) return;
    turns += 1;
    ico.style.rotate = turns * 180 + "deg";
  };
  sync();

  /* Si no hay preferencia guardada, sigue al sistema en vivo */
  const sysMQ = window.matchMedia("(prefers-color-scheme: light)");
  const onSys = () => {
    let saved = null;
    try { saved = localStorage.getItem("theme"); } catch (e) {}
    if (saved !== "light" && saved !== "dark") apply(sysMQ.matches ? "light" : "dark");
  };
  sysMQ.addEventListener && sysMQ.addEventListener("change", onSys);

  if (!btn) return;
  if (window.matchMedia("(hover: hover)").matches) btn.addEventListener("pointerenter", spin);

  btn.addEventListener("click", (e) => {
    const next = current() === "dark" ? "light" : "dark";
    try { localStorage.setItem("theme", next); } catch (err) {}
    spin();
    if (reduceMQ.matches) { apply(next); return; }
    if (document.startViewTransition) {
      const r = btn.getBoundingClientRect();
      const x = r.left + r.width / 2;
      const y = r.top + r.height / 2;
      const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => apply(next));
      vt.ready.then(() => {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
          { duration: 800, easing: "cubic-bezier(0.7, 0, 0.13, 1)", pseudoElement: "::view-transition-new(root)" }
        );
      }).catch(() => {});
    } else {
      root.classList.add("theme-fade");
      apply(next);
      setTimeout(() => root.classList.remove("theme-fade"), 500);
    }
  });
})();

/* ---------- v15: texto por líneas, divisores e imán ---------- */
(function () {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const hasIO = "IntersectionObserver" in window;

  /* Hero: entra en cuanto las fuentes están listas (máx. 1.2 s) */
  const heroMasks = document.querySelectorAll(".mask-hero");
  const showHero = () => heroMasks.forEach((el) => el.classList.add("is-in"));
  if (reduce) showHero();
  else {
    const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
    Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => requestAnimationFrame(showHero));
  }

  /* Encabezados y divisores al hacer scroll */
  const masks = document.querySelectorAll(".mask:not(.mask-hero)");
  const rules = document.querySelectorAll("main section:not(#inicio), .footer");
  rules.forEach((el) => el.classList.add("rule"));
  if (reduce || !hasIO) {
    masks.forEach((el) => el.classList.add("is-in"));
    rules.forEach((el) => el.classList.add("is-drawn"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add(entry.target.classList.contains("rule") ? "is-drawn" : "is-in");
        io.unobserve(entry.target);
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -4% 0px" });
    masks.forEach((el) => io.observe(el));
    rules.forEach((el) => io.observe(el));
  }

  /* Botones de solo ícono: el relleno entra desde el lado por donde llega el cursor; imán sutil */
  const btns = document.querySelectorAll(".btn-icon");
  const side = (btn, e) => {
    const r = btn.getBoundingClientRect();
    return e.clientY < r.top + r.height / 2 ? "-100%" : "100%";
  };
  btns.forEach((btn) => {
    btn.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      btn.classList.add("is-prep");
      btn.classList.remove("is-hovering");
      btn.style.setProperty("--from", side(btn, e));
      btn.offsetWidth; /* fija la posición de inicio sin animar */
      btn.classList.remove("is-prep");
      btn.classList.add("is-hovering");
    });
    let raf = 0;
    let mx = 0, my = 0;
    const paint = () => {
      raf = 0;
      btn.style.setProperty("--mx", mx.toFixed(2) + "px");
      btn.style.setProperty("--my", my.toFixed(2) + "px");
      btn.style.setProperty("--ix", (mx * 0.6).toFixed(2) + "px");
      btn.style.setProperty("--iy", (my * 0.6).toFixed(2) + "px");
    };
    btn.addEventListener("pointermove", (e) => {
      if (reduce || !fine.matches || e.pointerType !== "mouse") return;
      const r = btn.getBoundingClientRect();
      mx = (e.clientX - (r.left + r.width / 2)) * 0.32;
      my = (e.clientY - (r.top + r.height / 2)) * 0.32;
      if (!raf) raf = requestAnimationFrame(paint);
    });
    btn.addEventListener("pointerleave", (e) => {
      btn.style.setProperty("--from", side(btn, e));
      btn.classList.remove("is-hovering");
      mx = 0; my = 0;
      if (!raf) raf = requestAnimationFrame(paint);
    });
  });
})();

/* ---------- v16: barra inferior + sección activa al hacer scroll ---------- */
(function () {
  const tabs = Array.from(document.querySelectorAll(".tabbar .tab"));
  if (!tabs.length) return;
  const reduceMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
  const items = tabs
    .map((tab) => ({ tab, sec: document.getElementById(tab.dataset.section) }))
    .filter((x) => x.sec);
  let active = null;

  const setActive = (id) => {
    if (active === id) return;
    active = id;
    items.forEach(({ tab, sec }) => {
      const on = sec.id === id;
      tab.classList.toggle("is-active", on);
      if (on) tab.setAttribute("aria-current", "true");
      else tab.removeAttribute("aria-current");
    });
  };

  const update = () => {
    const doc = document.documentElement;
    const y = window.scrollY;
    const vh = window.innerHeight;
    /* Al final de la página siempre gana la última sección */
    if (y + vh >= doc.scrollHeight - 2) { setActive(items[items.length - 1].sec.id); return; }
    const line = y + vh * 0.4;
    let current = null;
    for (const { sec } of items) {
      if (sec.getBoundingClientRect().top + y <= line) current = sec.id;
    }
    setActive(current);
  };

  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  window.addEventListener("load", onScroll);
  update();

  tabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      const sec = document.getElementById(tab.dataset.section);
      if (!sec || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      sec.scrollIntoView({ behavior: reduceMQ.matches ? "auto" : "smooth", block: "start" });
      try { history.replaceState(null, "", "#" + sec.id); } catch (err) {}
      setActive(sec.id);
    });
  });
})();
