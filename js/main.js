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

  function boot() {
    const el = $("#boot");
    if (!el) return;
    const done = () => el.classList.add("is-done");
    $("#boot-skip")?.addEventListener("click", (e) => {
      e.stopPropagation();
      done();
    });
    el.addEventListener("click", done);
    const wait = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 950;
    setTimeout(done, wait);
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

    $$("[data-open]").forEach((btn) => {
      btn.addEventListener("click", () => open(btn.dataset.open));
    });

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
      help: "whoami, ls, open [projects|experience|about|resume|assistant], cat resume, neofetch, hire, clear",
      whoami: "Ishaan Chandra — AI Engineer @ Ericsson. Carleton CS, AI & ML.",
      ls: "Projects/  Experience.app  About  Resume.pdf  Terminal  AI Assistant",
      neofetch: "IC/OS 2027.0\nHost: Ishaan Chandra\nCPU: Ericsson AI + SWE\nGPU: YOLOv5 / PyTorch\nRAM: Transport Canada intern, 2024\nShell: ambitious",
      hire: "Open to internships and 2027 new-grad. linkedin.com/in/ishaan-chandra-b9a3ba225",
      "cat resume": "Ishaan Chandra · Ottawa\nAI Engineer, Ericsson (present)\nSWE, Ericsson\nSoftware Developer, Transport Canada (May–Aug 2024)\nProjects: TFSA Agent, SmartFridge, Kinetic",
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
          resume: "resume",
          assistant: "assistant",
          tfsa: "tfsa",
          smartfridge: "smartfridge",
          kinetic: "kinetic",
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
      if (/eric|telecom|ai engineer/.test(s)) {
        return "Ishaan is an AI Engineer at Ericsson. He turns research-grade intelligence into production tools inside a global telecom org. He also interned there as a Software Engineer.";
      }
      if (/transport|canada|government/.test(s)) {
        return "Summer 2024: Software Developer at Transport Canada. Federal systems — correctness and public trust are the product.";
      }
      if (/project|tfsa|fridge|kinetic|work/.test(s)) {
        return "Three apps worth opening: TFSA Agent (multi-agent finance), SmartFridge (YOLOv5 + recipes), Kinetic (17-table gym platform). Click Projects on the desktop, or hit View Projects ↓.";
      }
      if (/hire|intern|job|grad|contact|available/.test(s)) {
        return "He's available for internships and 2027 new-grad roles. Ottawa-based, happy to relocate. LinkedIn is the fastest ping.";
      }
      if (/stack|skill|python|react/.test(s)) {
        return "Python, PyTorch, YOLOv5, TypeScript, React, Node, PostgreSQL, Prisma. He likes contracts, schemas, and systems that survive contact with other people.";
      }
      if (/school|carleton|educ/.test(s)) {
        return "Carleton University, Bachelor of Computer Science, AI & ML stream. 2022–2027.";
      }
      return "I can talk about Ericsson, Transport Canada, TFSA Agent, SmartFridge, Kinetic, or hiring. Try one of those.";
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
