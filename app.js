(() => {
  document.documentElement.classList.add("js");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Full-page interactive constellation and architectural grid canvas
  const bgCanvas = document.getElementById("bg-network");
  if (bgCanvas) {
    const ctx = bgCanvas.getContext("2d");
    if (ctx) {
      const rootStyles = getComputedStyle(document.documentElement);
      const colEmerald = rootStyles.getPropertyValue("--color-node-emerald").trim() || "rgba(52, 211, 153, 0.5)";
      const colSky = rootStyles.getPropertyValue("--color-node-sky").trim() || "rgba(56, 189, 248, 0.5)";
      const colGrid = rootStyles.getPropertyValue("--color-grid-line").trim() || "rgba(255, 255, 255, 0.03)";

      let w = 0;
      let h = 0;
      let pointer = { x: -999, y: -999 };
      const nodeCount = 38;
      const nodes = [];

      const seedNodes = () => {
        nodes.length = 0;
        for (let i = 0; i < nodeCount; i++) {
          nodes.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            r: i % 3 === 0 ? 2.2 : 1.5,
            accent: i % 2 === 0 ? colEmerald : colSky,
          });
        }
      };

      const resizeBg = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = window.innerWidth;
        h = window.innerHeight;
        bgCanvas.width = Math.floor(w * dpr);
        bgCanvas.height = Math.floor(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (nodes.length === 0) seedNodes();
      };

      const renderBg = () => {
        ctx.clearRect(0, 0, w, h);

        // Subtle fixed grid lines
        ctx.strokeStyle = colGrid;
        ctx.lineWidth = 1;
        const step = 96;
        ctx.beginPath();
        for (let x = 0; x < w; x += step) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
        }
        for (let y = 0; y < h; y += step) {
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
        }
        ctx.stroke();

        // Update and draw nodes
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          if (!reducedMotion) {
            n.x += n.vx;
            n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 155) {
              ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dist / 155) * 0.16})`;
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          const pDist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (pDist < 180) {
            ctx.strokeStyle = `rgba(52, 211, 153, ${(1 - pDist / 180) * 0.34})`;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }

          ctx.fillStyle = n.accent;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (!reducedMotion) requestAnimationFrame(renderBg);
      };

      window.addEventListener("pointermove", (e) => {
        pointer = { x: e.clientX, y: e.clientY };
      }, { passive: true });
      window.addEventListener("pointerleave", () => {
        pointer = { x: -999, y: -999 };
      });
      window.addEventListener("resize", () => {
        resizeBg();
        if (reducedMotion) renderBg();
      });

      resizeBg();
      requestAnimationFrame(renderBg);
    }
  }

  // 2. Scroll progress bar
  const scrollBar = document.getElementById("scroll-bar");
  const updateScroll = () => {
    if (!scrollBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // 3. Scroll reveal choreography
  const reveals = document.querySelectorAll(".reveal");
  if (reducedMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  // 4. Hero specialty rotator
  const rotatorEl = document.getElementById("role-rotator");
  const specialties = [
    "developer utilities",
    "web interfaces",
    "automation pipelines",
    "AI agent guardrails",
  ];
  let roleIdx = 0;
  if (rotatorEl && !reducedMotion) {
    setInterval(() => {
      rotatorEl.classList.add("is-swapping");
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % specialties.length;
        rotatorEl.textContent = specialties[roleIdx];
        rotatorEl.classList.remove("is-swapping");
      }, 220);
    }, 3200);
  }

  // 5. Interactive Hero Console tabs
  const consoleData = {
    scope: [
      { cmd: "$ focus --scope", out: "> tools, web interfaces, automation, systems" },
      { cmd: "$ stack --primary", out: "> Python, TypeScript, PowerShell, vector SVG" },
      { cmd: "$ ship --check", out: "> verified, clean, zero temporary cache", cursor: true },
    ],
    standards: [
      { cmd: "$ check --design", out: "> built from zero, zero recycled templates" },
      { cmd: "$ check --prose", out: "> audit_text.py -> PASS, natural voice" },
      { cmd: "$ check --hygiene", out: "> clean_cache.py -> 0 artifacts left", cursor: true },
    ],
    runtime: [
      { cmd: "$ env --verify", out: "> desktop and mobile viewports checked" },
      { cmd: "$ env --repos", out: "> YozDarkSide, antislopskill, github.io" },
      { cmd: "$ env --status", out: "> ready for collaboration and tooling", cursor: true },
    ],
  };

  const consoleBtns = document.querySelectorAll("[data-console]");
  const consoleBody = document.getElementById("console-body");
  consoleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-console");
      const lines = consoleData[key];
      if (!lines || !consoleBody) return;

      consoleBtns.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      consoleBody.classList.add("is-swapping");
      setTimeout(() => {
        consoleBody.innerHTML = lines
          .map((item) => {
            const cursorHtml = item.cursor ? '<span class="cursor" aria-hidden="true"></span>' : "";
            return `<div class="console__line console__cmd">${item.cmd}</div><div class="console__line console__out"><span>${item.out}</span>${cursorHtml}</div>`;
          })
          .join("");
        consoleBody.classList.remove("is-swapping");
      }, reducedMotion ? 0 : 120);
    });
  });

  // 6. Architecture pipeline switcher
  const flowData = {
    ui: {
      inName: "interface.scope",
      inCode: "goal:      enterprise developer portfolio\npalette:   obsidian slate, emerald, sky\nmotion:    gpu transform and opacity only\nrestraint: zero unrequested clutter",
      outName: "interface.build",
      outCode: "sloplint: 0 fail, 0 reflex, 0 warn\ndesktop:  checked at 1280 x 800\nmobile:   checked without overflow\nmotion:   reduced-motion supported",
    },
    prose: {
      inName: "draft.text",
      inCode: "voice:   direct human conversation\norigin:  written from zero, no boilerplate\nrhythm:  mix short and longer sentences\ntells:   ban contrast crutches and em-dashes",
      outName: "audit_text.py",
      outCode: "phrases:    0 AI templates detected\nburstiness: natural sentence variation\nsimilarity: minimal overlap (<10% target)\nstatus:     PASS",
    },
    code: {
      inName: "change.scope",
      inCode: "logic:   simplified early returns\nscope:   edit requested behavior only\nidioms:  modern Python and TypeScript\ncleanup: remove all __pycache__ and logs",
      outName: "verification.gate",
      outCode: "syntax:  checks and compilers passed\nruntime: normal and edge inputs verified\ncaches:  clean_cache.py -> 0 items\nrepo:    ready for public release",
    },
  };

  const flowBtns = document.querySelectorAll("[data-flow]");
  const mappingView = document.getElementById("mapping-view");
  const flowInName = document.getElementById("flow-in-name");
  const flowInCode = document.getElementById("flow-in-code");
  const flowOutName = document.getElementById("flow-out-name");
  const flowOutCode = document.getElementById("flow-out-code");

  flowBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-flow");
      const entry = flowData[key];
      if (!entry || !mappingView) return;

      flowBtns.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      mappingView.classList.add("is-swapping");
      setTimeout(() => {
        flowInName.textContent = entry.inName;
        flowInCode.textContent = entry.inCode;
        flowOutName.textContent = entry.outName;
        flowOutCode.textContent = entry.outCode;
        mappingView.classList.remove("is-swapping");
      }, reducedMotion ? 0 : 120);
    });
  });

  // 7. Portfolio filter
  const filterBtns = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll(".project-card");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-filter") || "all";
      filterBtns.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      projectCards.forEach((card) => {
        const cats = (card.getAttribute("data-category") || "").split(/\s+/);
        const show = target === "all" || cats.includes(target);
        card.classList.toggle("is-hidden", !show);
      });
    });
  });

  // 8. Copy command action
  const copyBtn = document.getElementById("copy-cmd");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const value = copyBtn.getAttribute("data-copy") || "";
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = "Copied";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1600);
      } catch {
        copyBtn.textContent = "Copy";
      }
    });
  }
})();
