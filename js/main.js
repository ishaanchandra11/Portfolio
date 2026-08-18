(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  bootLoader();
  bootClock();
  bootCursor();
  bootMagnetic();
  bootNav();
  bootField();
  bootReveals();
  bootCounters();
  bootCommandPalette();

  function bootLoader() {
    const loader = $("#loader");
    const fill = $(".loader-bar-fill");
    const pct = $("#loader-pct");
    if (!loader) return;

    document.body.classList.add("loading");
    let n = 0;
    const timer = setInterval(() => {
      n += Math.random() * 14 + 6;
      if (n >= 100) n = 100;
      fill.style.width = `${n}%`;
      pct.textContent = String(Math.floor(n)).padStart(2, "0");
      if (n === 100) {
        clearInterval(timer);
        setTimeout(() => {
          loader.classList.add("is-done");
          document.body.classList.remove("loading");
        }, 280);
      }
    }, 90);
  }

  function bootClock() {
    const el = $("#clock");
    if (!el) return;
    const tick = () => {
      el.textContent = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date());
    };
    tick();
    setInterval(tick, 15000);
  }

  function bootCursor() {
    const dot = $(".cursor-dot");
    const ring = $(".cursor-ring");
    if (!dot || !ring || !matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let x = innerWidth / 2;
    let y = innerHeight / 2;
    let rx = x;
    let ry = y;

    window.addEventListener("mousemove", (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
    });

    const loop = () => {
      rx += (x - rx) * 0.18;
      ry += (y - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();

    $$("a, button").forEach((el) => {
      el.addEventListener("mouseenter", () => document.body.classList.add("cursor-grow"));
      el.addEventListener("mouseleave", () => document.body.classList.remove("cursor-grow"));
    });
  }

  function bootMagnetic() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.18}px, ${dy * 0.18}px)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });
  }

  function bootNav() {
    const nav = $("#nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 12);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }

  function bootField() {
    const canvas = $("#field");
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    let nodes = [];
    let w = 0;
    let h = 0;
    let mouse = { x: -9999, y: -9999 };

    const resize = () => {
      w = canvas.width = canvas.offsetWidth * devicePixelRatio;
      h = canvas.height = canvas.offsetHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      const count = Math.min(90, Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 14000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
    };

    const hero = canvas.closest(".hero") || canvas;
    hero.addEventListener("mousemove", (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", () => {
      mouse.x = -9999;
      mouse.y = -9999;
    });

    const draw = () => {
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      for (const n of nodes) {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > canvas.offsetWidth) n.vx *= -1;
        if (n.y < 0 || n.y > canvas.offsetHeight) n.vy *= -1;
        const dx = n.x - mouse.x;
        const dy = n.y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 16000) {
          n.x += dx * 0.01;
          n.y += dy * 0.01;
        }
      }

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.strokeStyle = `rgba(228, 255, 60, ${0.16 * (1 - dist / 130)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const n of nodes) {
        ctx.fillStyle = "rgba(243, 239, 230, 0.7)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(draw);
    };

    resize();
    addEventListener("resize", resize);
    draw();
  }

  function bootReveals() {
    const targets = $$(".section-head, .about-copy, .stat, .role, .project, .stack-card, .contact h2, .contact-copy");
    if (!targets.length) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("reveal");
          io.unobserve(entry.target);
        }
      },
      { threshold: 0.16 }
    );
    targets.forEach((el, i) => {
      el.classList.add("will-reveal");
      el.style.animationDelay = `${(i % 4) * 0.08}s`;
      io.observe(el);
    });
  }

  function bootCounters() {
    const nums = $$("[data-count]");
    if (!nums.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target;
          const end = Number(el.dataset.count);
          const start = performance.now();
          const dur = 1100;
          const tick = (now) => {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = String(Math.round(end * eased)).padStart(2, "0");
            if (t < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          io.unobserve(el);
        }
      },
      { threshold: 0.6 }
    );
    nums.forEach((el) => io.observe(el));
  }

  function bootCommandPalette() {
    const cmd = $("#cmd");
    const input = $("#cmd-input");
    const list = $("#cmd-list");
    if (!cmd || !input || !list) return;

    const items = [
      { label: "About", hint: "Profile", href: "#about" },
      { label: "Experience", hint: "Ericsson · Transport Canada", href: "#experience" },
      { label: "Selected work", hint: "Projects", href: "#work" },
      { label: "TFSA Agent", hint: "Multi-agent AI", href: "#tfsa" },
      { label: "SmartFridge", hint: "Computer vision", href: "#smartfridge" },
      { label: "Kinetic", hint: "Full-stack platform", href: "#kinetic" },
      { label: "Stack", hint: "Tools", href: "#stack" },
      { label: "Contact", hint: "Open channel", href: "#contact" },
      {
        label: "LinkedIn",
        hint: "External",
        href: "https://www.linkedin.com/in/ishaan-chandra-b9a3ba225",
      },
      { label: "GitHub", hint: "External", href: "https://github.com/ishaanchandra11" },
    ];

    let filtered = items;
    let active = 0;

    const render = () => {
      list.innerHTML = filtered
        .map(
          (item, i) => `
          <li class="${i === active ? "is-active" : ""}">
            <button type="button" data-href="${item.href}">
              <span>${item.label}</span>
              <small>${item.hint}</small>
            </button>
          </li>`
        )
        .join("");
    };

    const open = () => {
      cmd.hidden = false;
      input.value = "";
      filtered = items;
      active = 0;
      render();
      input.focus();
    };

    const close = () => {
      cmd.hidden = true;
    };

    const go = (href) => {
      close();
      if (href.startsWith("http")) {
        window.open(href, "_blank", "noopener");
        return;
      }
      const target = $(href);
      if (target) target.scrollIntoView({ behavior: "smooth" });
    };

    render();

    $$("[data-open-cmd]").forEach((btn) => btn.addEventListener("click", open));
    $$("[data-close-cmd]").forEach((btn) => btn.addEventListener("click", close));
    cmd.addEventListener("click", (e) => {
      if (!e.target.closest(".cmd-panel")) close();
    });
    list.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (btn) go(btn.dataset.href);
    });

    input.addEventListener("input", () => {
      const q = input.value.toLowerCase().trim();
      filtered = items.filter(
        (item) => item.label.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q)
      );
      active = 0;
      render();
    });

    addEventListener("keydown", (e) => {
      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && key === "k") {
        e.preventDefault();
        cmd.hidden ? open() : close();
        return;
      }
      if (cmd.hidden) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        active = Math.min(filtered.length - 1, active + 1);
        render();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        active = Math.max(0, active - 1);
        render();
      }
      if (e.key === "Enter" && filtered[active]) go(filtered[active].href);
    });
  }
})();
