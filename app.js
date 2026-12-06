(() => {
  const focusData = {
    tools: {
      title: "Developer tools and command-line utilities",
      desc: "Small, single-purpose scripts and local utilities written with standard libraries so they run fast, stay readable, and avoid heavy dependency trees.",
      approach: "Flat control flow and early returns",
      check: "Executed against real inputs before shipping",
    },
    interfaces: {
      title: "Calm web and product interfaces",
      desc: "Layouts built from first principles around real user tasks rather than cloned templates, using clear type hierarchy, restraint, and measured spacing.",
      approach: "Tokenized styles with zero decorative clutter",
      check: "Rendered across desktop and mobile viewports",
    },
    systems: {
      title: "Automation and runtime exploration",
      desc: "Connecting workflows, scripting background processes, and studying how desktop and mobile runtimes behave underneath so systems remain predictable.",
      approach: "Deterministic pipelines with clear failure paths",
      check: "Clean runtime exit and zero leftover logs",
    },
    guardrails: {
      title: "AI agent standards and audit tools",
      desc: "Structured specifications and local Python checkers that keep AI assistants honest, original, scope-locked, and free of temporary build artifacts.",
      approach: "Progressive rules backed by CLI verification",
      check: "audit_text.py and clean_cache.py pass on exit",
    },
  };

  const tabs = document.querySelectorAll("[data-tab]");
  const titleEl = document.getElementById("focus-title");
  const descEl = document.getElementById("focus-desc");
  const approachEl = document.getElementById("focus-approach");
  const checkEl = document.getElementById("focus-check");

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-tab");
      const entry = focusData[key];
      if (!entry) return;

      tabs.forEach((item) => {
        const active = item === btn;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
      });

      titleEl.textContent = entry.title;
      descEl.textContent = entry.desc;
      approachEl.textContent = entry.approach;
      checkEl.textContent = entry.check;
    });
  });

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

  const canvas = document.getElementById("ascii-field");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const styles = getComputedStyle(document.documentElement);
  const rampColors = [
    styles.getPropertyValue("--color-glyph-1").trim() || "#dbe3f0",
    styles.getPropertyValue("--color-glyph-2").trim() || "#c3d1ea",
    styles.getPropertyValue("--color-glyph-3").trim() || "#9db6e2",
    styles.getPropertyValue("--color-glyph-4").trim() || "#6e93db",
  ];
  const fontMono = styles.getPropertyValue("--font-outlier").trim() || "monospace";
  const glyphs = " .:-=+*#%@";
  const cellW = 10;
  const cellH = 18;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let pointer = { x: -999, y: -999 };
  let frame = 0;
  let visible = true;
  let lastDraw = 0;

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(rect.width * dpr);
    canvas.height = Math.floor(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const draw = (time) => {
    if (!visible) return;
    if (!reducedMotion && time - lastDraw < 33) {
      requestAnimationFrame(draw);
      return;
    }
    lastDraw = time;

    const width = canvas.parentElement.clientWidth;
    const height = canvas.parentElement.clientHeight;
    ctx.clearRect(0, 0, width, height);
    ctx.font = `11px ${fontMono}`;
    ctx.textBaseline = "top";

    const cols = Math.ceil(width / cellW);
    const rows = Math.ceil(height / cellH);
    const t = frame * 0.035;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cellW;
        const y = r * cellH;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const dist = Math.hypot(dx, dy);
        const lens = dist < 140 ? (1 - dist / 140) * 0.65 : 0;

        const wave =
          Math.sin(c * 0.14 + t) * 0.5 +
          Math.cos(r * 0.22 - t * 0.7) * 0.5;
        const norm = Math.max(0, Math.min(1, (wave + 1) * 0.35 + lens));
        if (norm < 0.22) continue;

        const glyphIdx = Math.min(glyphs.length - 1, Math.floor(norm * glyphs.length));
        const colorIdx = Math.min(rampColors.length - 1, Math.floor(norm * rampColors.length));
        ctx.fillStyle = rampColors[colorIdx];
        ctx.fillText(glyphs[glyphIdx], x, y);
      }
    }

    if (!reducedMotion) {
      frame += 1;
      requestAnimationFrame(draw);
    }
  };

  const observer = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !reducedMotion) requestAnimationFrame(draw);
  });
  observer.observe(canvas);

  canvas.parentElement.addEventListener("pointermove", (e) => {
    const rect = canvas.parentElement.getBoundingClientRect();
    pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
  });

  canvas.parentElement.addEventListener("pointerleave", () => {
    pointer = { x: -999, y: -999 };
  });

  window.addEventListener("resize", () => {
    resize();
    if (reducedMotion) draw(0);
  });

  resize();
  requestAnimationFrame(draw);
})();
