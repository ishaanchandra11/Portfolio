(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  boot();
  clock();
  windows();
  terminal();
  assistant();
  projectTiles();

  function boot() {
    const el = $("#boot");
    if (!el) return;
    el.classList.add("is-done");
  }

  function clock() {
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

  function windows() {
    let z = 20;
    const open = (id) => {
      const win = $(`#win-${id}`);
      if (!win) return;
      win.hidden = false;
      win.style.zIndex = String(++z);
      $$(".window").forEach((w) => w.classList.remove("focused"));
      win.classList.add("focused");
      if (id === "terminal") setTimeout(() => $("#term-in")?.focus(), 50);
      if (id === "assistant") setTimeout(() => $("#chat-in")?.focus(), 50);
    };

    const close = (win) => {
      win.hidden = true;
      win.classList.remove("focused");
    };

    const touch = matchMedia("(hover: none)").matches;

    $$(".icons [data-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".icons button").forEach((b) => b.classList.remove("is-selected"));
        btn.classList.add("is-selected");
        if (touch) open(btn.dataset.open);
      });
      btn.addEventListener("dblclick", (e) => {
        e.preventDefault();
        open(btn.dataset.open);
      });
    });

    $$(".dock [data-open], .app-grid [data-open]").forEach((btn) => {
      btn.addEventListener("click", () => open(btn.dataset.open));
    });

    const desk = $("#desktop");
    desk?.addEventListener("click", (e) => {
      if (e.target.closest("button, a")) return;
      $$(".icons button").forEach((b) => b.classList.remove("is-selected"));
    });
    const os = $("#os");
    const exitBtn = $("#os-exit");
    const inOs = () => document.body.classList.contains("view-os");

    const enterOs = () => {
      if (!os || inOs()) return;
      document.body.classList.remove("view-web");
      document.body.classList.add("view-os", "is-os-full");
      os.classList.add("is-full");
      if (exitBtn) exitBtn.hidden = false;
      if (location.hash !== "#os") {
        history.replaceState(null, "", "#os");
      }
    };

    const exitOs = () => {
      if (!os || !inOs()) return;
      document.body.classList.add("view-web");
      document.body.classList.remove("view-os", "is-os-full");
      os.classList.remove("is-full");
      if (exitBtn) exitBtn.hidden = true;
      if (location.hash === "#os") {
        history.replaceState(null, "", location.pathname + location.search);
      }
    };

    $$(".js-launch-os").forEach((btn) => {
      btn.addEventListener("click", enterOs);
    });

    exitBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      exitOs();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") exitOs();
    });

    $(".btn-projects")?.addEventListener("click", (e) => {
      if (!inOs()) return;
      e.preventDefault();
      exitOs();
      requestAnimationFrame(() => {
        $("#work")?.scrollIntoView({ behavior: "smooth" });
      });
    });

    if (location.hash === "#os") enterOs();

    $$(".window").forEach((win) => {
      win.addEventListener("pointerdown", () => {
        win.style.zIndex = String(++z);
        $$(".window").forEach((w) => w.classList.remove("focused"));
        win.classList.add("focused");
      });
      win.querySelector(".win-close")?.addEventListener("click", (e) => {
        e.stopPropagation();
        close(win);
      });
      drag(win);
    });
  }

  function drag(win) {
    const bar = win.querySelector(".titlebar");
    if (!bar) return;
    let dragging = false;
    let dx = 0;
    let dy = 0;

    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest("button")) return;
      dragging = true;
      const r = win.getBoundingClientRect();
      dx = e.clientX - r.left;
      dy = e.clientY - r.top;
      bar.setPointerCapture(e.pointerId);
      bar.style.cursor = "grabbing";
    });

    bar.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const os = $(".os").getBoundingClientRect();
      const x = Math.min(os.width - 80, Math.max(0, e.clientX - os.left - dx));
      const y = Math.min(os.height - 48, Math.max(36, e.clientY - os.top - dy));
      win.style.left = `${x}px`;
      win.style.top = `${y}px`;
    });

    const stop = () => {
      dragging = false;
      bar.style.cursor = "grab";
    };
    bar.addEventListener("pointerup", stop);
    bar.addEventListener("pointercancel", stop);
  }

  function terminal() {
    const out = $("#term-out");
    const input = $("#term-in");
    if (!out || !input) return;

    const print = (text) => {
      out.textContent += text + "\n";
      out.parentElement.scrollTop = out.parentElement.scrollHeight;
    };

    print("IC/OS terminal. Type help.");

    const commands = {
      help: "whoami, ls, open [projects|experience|skills|about|resume|assistant], cat resume, neofetch, hire, clear",
      whoami: "Ishaan Chandra — Software Developer Intern @ Ericsson (AI Agentic Prime). Carleton CS, AI & ML.",
      ls: "Projects/  Experience.app  Skills.app  About  Resume.pdf  Terminal  AI Assistant",
      neofetch: "IC/OS 2027.0\nHost: Ishaan Chandra\nCPU: Ericsson intern x2 + Transport Canada\nGPU: YOLOv5 / PyTorch / DQN / PPO\nRAM: 5G scheduler, MIMO, Stacie AI, Power Platform\nShell: ambitious",
      hire: "Open to internships and 2027 new-grad. linkedin.com/in/ishaan-chandra-b9a3ba225",
      "cat resume": "Ishaan Chandra · Ottawa\nSWE Intern, Ericsson (May 2025–Aug 2026) — AI Agentic Prime, 5G, MIMO\nSWE Intern, Transport Canada (May–Aug 2024) — Power Platform, C#, 35+ APIs\nSWE Intern, Ericsson (May–Aug 2023) — Stacie AI, Python, MongoDB\nProjects: Echo, SmartFridge, TFSA Agent, Dual Wordle, Club Finder",
    };

    input.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const raw = input.value.trim();
      const cmd = raw.toLowerCase();
      print("ic-os ~ % " + raw);
      input.value = "";
      if (!cmd) return;
      if (cmd === "clear") {
        out.textContent = "";
        return;
      }
      if (cmd.startsWith("open ")) {
        const id = cmd.slice(5).trim();
        const map = {
          projects: "projects",
          experience: "experience",
          about: "about",
          skills: "skills",
          resume: "resume",
          assistant: "assistant",
          echo: "echo",
          tfsa: "tfsa",
          smartfridge: "smartfridge",
          wordle: "wordle",
          clubs: "clubs",
        };
        if (map[id]) {
          $(`#win-${map[id]}`).hidden = false;
          print("opened " + id);
        } else print("nothing named " + id);
        return;
      }
      print(commands[cmd] || "command not found. try help.");
    });
  }

  function projectTiles() {
    const tiles = $$(".project");
    if (!tiles.length) return;
    const coarse = matchMedia("(hover: none)").matches;
    tiles.forEach((tile) => {
      tile.tabIndex = 0;
      if (!coarse) return;
      tile.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const open = tile.classList.contains("is-open");
        tiles.forEach((t) => t.classList.remove("is-open"));
        if (!open) tile.classList.add("is-open");
      });
    });
  }

  function assistant() {
    const log = $("#chat-log");
    const form = $("#chat-form");
    const input = $("#chat-in");
    if (!log || !form) return;

    const say = (text, who) => {
      const b = document.createElement("div");
      b.className = "bubble " + who;
      b.textContent = text;
      log.appendChild(b);
      log.scrollTop = log.scrollHeight;
    };

    say("Hey — I'm Ishaan's on-device assistant. Ask about Ericsson, projects, or hiring.", "bot");

    const reply = (q) => {
      const s = q.toLowerCase();
      if (/eric|telecom|ai engineer|agentic|5g|mimo/.test(s)) {
        return "Two Ericsson internships. Most recently (May 2025–Aug 2026) he was the team's AI Agentic Prime: 5+ spec-driven agents, 5G scheduler tuning (~324 cycles saved per run), and an agentic MIMO/C pipeline that cut analysis time ~30%. In 2023 he built Stacie AI's Python/MongoDB backend for 150+ Cloud RAN configs, used by 1,000+ engineers.";
      }
      if (/transport|canada|government|power/.test(s)) {
        return "Summer 2024 at Transport Canada: shipped a production work-order platform for 100+ employees on Microsoft Power Platform, Power Fx, and C#, including 35+ REST API integrations and C# plugins.";
      }
      if (/stack|skill|python|react|csharp|c#|c\+\+|cpp/.test(s)) {
        return "Python, C, C++, C#, Perl, TypeScript, React, FastAPI, Flask. ML: PyTorch, PPO, YOLOv5, OpenCV, DQN, RAG. Data and systems: MongoDB, PostgreSQL, REST APIs, Power Platform. He uses this stack at Ericsson, Transport Canada, and in the projects.";
      }
      if (/wordle|dual wordle|ppo|guess.?rank/.test(s)) {
        return "Dual Wordle, not a clone. Two solvers compete on the same two-secret boards: Bayesian MAP vs a PyTorch ranking network trained on information-gain labels, then PPO-tuned on 2,000 self-play games. The net runs in-browser against MAP — 4.4 vs 5.2 mean guesses.";
      }
      if (/club|campus|message|dm|friend/.test(s)) {
        return "Carleton Club Finder is a mobile-first campus app. Students find clubs and events with schedule-conflict filtering, search and friend other Carleton students, and DM them to make plans. React + Flask.";
      }
      if (/tfsa|goal collector/.test(s)) {
        return "TFSA Agent is multi-agent TFSA coaching for Canadian students. A goal collector interviews and classifies goals, then writes session JSON against shared contracts so Safety, Optimizer, and Orchestrator consume the same handoff.";
      }
      if (/project|echo|fridge|work|hackathon|rag/.test(s)) {
        return "Lead with Echo (1st place RAG). Then SmartFridge (YOLOv5 + nutrition-ranked recipes), TFSA Agent (multi-agent TFSA coaching, contract-backed session JSON), Dual Wordle (MAP vs a PPO-tuned neural net, 4.4 vs 5.2 guesses), and Carleton Club Finder (clubs, events, friend search, and DMs).";
      }
      if (/hire|intern|job|grad|contact|available/.test(s)) {
        return "He's available for internships and 2027 new-grad roles. Ottawa-based, happy to relocate. LinkedIn is the fastest ping.";
      }
      if (/school|carleton|educ/.test(s)) {
        return "Carleton University, Bachelor of Computer Science, AI & ML stream. GPA 3.9 / 4.0. 2022–2027.";
      }
      return "I can talk about Ericsson, Transport Canada, Echo, SmartFridge, TFSA Agent, Dual Wordle, Club Finder, or hiring. Try one of those.";
    };

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const q = input.value.trim();
      if (!q) return;
      say(q, "me");
      input.value = "";
      setTimeout(() => say(reply(q), "bot"), 220);
    });
  }
})();
