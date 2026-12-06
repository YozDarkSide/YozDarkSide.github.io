(() => {
  document.documentElement.classList.add("js");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Scroll progress bar
  const scrollBar = document.getElementById("scroll-bar");
  const updateScroll = () => {
    if (!scrollBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    scrollBar.style.transform = `scaleX(${ratio})`;
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // 2. Scroll reveal choreography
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
      { threshold: 0.12 }
    );
    reveals.forEach((el) => observer.observe(el));
  }

  // 3. Hero specialty rotator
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

  // 4. Interactive Hero Console tabs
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

  // 5. Architecture pipeline switcher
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

  // 6. Portfolio filter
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

  // 7. Copy command action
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
