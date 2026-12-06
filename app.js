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

  // 2. Smooth eased scroll for anchor links and Back-to-Top button
  let scrollAnimId = 0;
  const easeInOutQuart = (t) =>
    t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;

  const cancelSmoothScroll = () => {
    if (scrollAnimId) {
      cancelAnimationFrame(scrollAnimId);
      scrollAnimId = 0;
    }
  };

  window.addEventListener("wheel", cancelSmoothScroll, { passive: true });
  window.addEventListener("touchstart", cancelSmoothScroll, { passive: true });

  const smoothScrollTo = (targetY, onDone) => {
    cancelSmoothScroll();
    const startY = window.scrollY;
    const distance = targetY - startY;
    if (Math.abs(distance) < 4) {
      if (onDone) onDone();
      return;
    }

    const duration = Math.min(1400, Math.max(850, Math.abs(distance) * 0.78));
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeInOutQuart(progress);
      window.scrollTo({ top: startY + distance * eased, behavior: "instant" });

      if (progress < 1) {
        scrollAnimId = requestAnimationFrame(step);
      } else {
        scrollAnimId = 0;
        if (onDone) onDone();
      }
    };
    scrollAnimId = requestAnimationFrame(step);
  };

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (e) => {
      const id = link.getAttribute("href");
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;

      e.preventDefault();
      if (!reducedMotion && target.classList.contains("section")) {
        target.querySelectorAll(".reveal").forEach((el) => el.classList.remove("is-in"));
      }

      const topOffset = id === "#top" ? 0 : 68;
      const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - topOffset);
      smoothScrollTo(y, () => {
        if (target.classList.contains("section")) {
          target.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-in"));
          target.classList.remove("is-targeted");
          void target.offsetWidth;
          target.classList.add("is-targeted");
        }
      });
    });
  });

  // 3. Scroll progress bar, Back-to-Top visibility, and active nav spy
  const scrollBar = document.getElementById("scroll-bar");
  const backTopBtn = document.getElementById("back-top");
  const heroWaves = document.querySelector(".hero__waves");
  const heroCopy = document.querySelector(".hero__copy");
  const heroConsole = document.querySelector(".console");
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');
  const trackedSections = Array.from(navLinks)
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  const onScroll = () => {
    const y = window.scrollY;
    if (scrollBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollBar.style.transform = `scaleX(${ratio})`;
    }

    if (backTopBtn) {
      backTopBtn.classList.toggle("is-visible", y > 280);
    }

    if (!reducedMotion && y > 4 && y < 720) {
      if (heroWaves) heroWaves.style.transform = `translateY(${(y * 0.16).toFixed(1)}px)`;
      if (heroCopy) heroCopy.style.transform = `translateY(${(y * 0.06).toFixed(1)}px)`;
      if (heroConsole) heroConsole.style.transform = `translateY(${(y * -0.05).toFixed(1)}px)`;
    } else if (y <= 4) {
      if (heroWaves) heroWaves.style.transform = "";
      if (heroCopy) heroCopy.style.transform = "";
      if (heroConsole) heroConsole.style.transform = "";
    }

    document.querySelectorAll(".reveal:not(.is-in)").forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight * 0.94) {
        el.classList.add("is-in");
      }
    });

    let activeId = "";
    trackedSections.forEach((sec) => {
      const top = sec.getBoundingClientRect().top;
      if (top <= 160) activeId = `#${sec.id}`;
    });
    navLinks.forEach((a) => {
      a.classList.toggle("is-current", a.getAttribute("href") === activeId);
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // 4. Scroll reveal choreography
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

  // 5. Hero specialty rotator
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

  // 6. Interactive Hero Console tabs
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

  // 7. Architecture pipeline switcher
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

  // 8. Portfolio filter + automatic GitHub & Pinned repository sync
  const projectGrid = document.getElementById("project-grid");
  const filterBtns = document.querySelectorAll("[data-filter]");
  let activeFilter = "all";

  const applyProjectFilter = (target) => {
    activeFilter = target || "all";
    filterBtns.forEach((item) => {
      const active = (item.getAttribute("data-filter") || "all") === activeFilter;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
    });

    if (!projectGrid) return;
    projectGrid.querySelectorAll(".project-card").forEach((card) => {
      const cats = (card.getAttribute("data-category") || "").split(/\s+/);
      const show = activeFilter === "all" || cats.includes(activeFilter);
      card.classList.toggle("is-hidden", !show);
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyProjectFilter(btn.getAttribute("data-filter") || "all");
    });
  });

  const escapeHtml = (value) =>
    String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  const classifyRepo = (repo, isPinned) => {
    const text = [
      repo.name,
      repo.description,
      repo.language,
      ...(Array.isArray(repo.topics) ? repo.topics : []),
    ]
      .join(" ")
      .toLowerCase();

    const cats = new Set();
    if (isPinned) cats.add("pinned");

    if (/(github\.io|website|web|html|css|portfolio|frontend|react|next|ui)/.test(text)) {
      cats.add("web");
    }
    if (/(cli|tool|skill|scrap|obs|bot|script|python|powershell|workflow|plugin)/.test(text)) {
      cats.add("tooling");
    }
    if (/(system|cdp|websocket|runtime|svg|guardrail|automation|server|rtmp|profile)/.test(text)) {
      cats.add("systems");
    }
    if (!cats.has("web") && !cats.has("tooling") && !cats.has("systems")) {
      cats.add("systems");
    }
    return Array.from(cats);
  };

  const renderSyncedRepos = (repos, pinnedList) => {
    if (!projectGrid || !Array.isArray(repos) || repos.length === 0) return;

    const pinnedOrder = new Map(
      (Array.isArray(pinnedList) ? pinnedList : []).map((name, idx) => [name.toLowerCase(), idx])
    );

    const sorted = [...repos].sort((a, b) => {
      const pa = pinnedOrder.has(a.name.toLowerCase()) ? pinnedOrder.get(a.name.toLowerCase()) : 999;
      const pb = pinnedOrder.has(b.name.toLowerCase()) ? pinnedOrder.get(b.name.toLowerCase()) : 999;
      if (pa !== pb) return pa - pb;
      return String(b.pushedAt || "").localeCompare(String(a.pushedAt || ""));
    });

    projectGrid.innerHTML = sorted
      .map((repo, idx) => {
        const isPinned = pinnedOrder.has(repo.name.toLowerCase());
        const cats = classifyRepo(repo, isPinned);
        const delayClass = `reveal--d${(idx % 4) + 1}`;
        const lang = repo.language || "Repository";
        const badge = isPinned
          ? "Pinned"
          : repo.name.toLowerCase().endsWith(".github.io")
            ? "Live site"
            : "Public repo";
        const subtitle = isPinned
          ? `Pinned repository`
          : repo.name.toLowerCase() === "yozdarkside"
            ? "GitHub profile"
            : "GitHub repository";
        const footMeta = repo.stars > 0 ? `${lang} · ★ ${repo.stars}` : lang;
        const desc = repo.description || "Public repository maintained under @YozDarkSide.";

        return `<article class="panel project-card reveal ${delayClass} is-in" data-category="${escapeHtml(cats.join(" "))}">
            <h3>${escapeHtml(repo.name)}</h3>
            <div class="project-card__meta">
              <span>${escapeHtml(subtitle)}</span>
              <span class="project-card__badge">${escapeHtml(badge)}</span>
            </div>
            <p>${escapeHtml(desc)}</p>
            <div class="project-card__foot">
              <span class="mono">${escapeHtml(footMeta)}</span>
              <a class="btn btn--ghost btn--sm" href="${escapeHtml(repo.url)}" target="_blank" rel="me noopener noreferrer">Open repository</a>
            </div>
          </article>`;
      })
      .join("");

    applyProjectFilter(activeFilter);
  };

  const syncGitHubProjects = async () => {
    if (!projectGrid) return;

    const [snapshotResult, liveResult] = await Promise.allSettled([
      fetch("./data/github-repos.json", { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)),
      fetch("https://api.github.com/users/YozDarkSide/repos?sort=pushed&per_page=100", {
        headers: { Accept: "application/vnd.github+json" },
      }).then((r) => (r.ok ? r.json() : null)),
    ]);

    const snapshot = snapshotResult.status === "fulfilled" ? snapshotResult.value : null;
    const liveRepos = liveResult.status === "fulfilled" && Array.isArray(liveResult.value) ? liveResult.value : null;

    const pinnedList = snapshot && Array.isArray(snapshot.pinned) ? snapshot.pinned : [];
    const repoMap = new Map();

    if (snapshot && Array.isArray(snapshot.repos)) {
      snapshot.repos.forEach((repo) => {
        if (repo && repo.name) repoMap.set(repo.name.toLowerCase(), repo);
      });
    }

    if (liveRepos) {
      liveRepos
        .filter((repo) => repo && !repo.archived && !repo.fork)
        .forEach((repo) => {
          repoMap.set(repo.name.toLowerCase(), {
            name: repo.name,
            description: repo.description || "",
            url: repo.html_url,
            homepageUrl: repo.homepage || "",
            language: repo.language || "",
            stars: repo.stargazers_count || 0,
            forks: repo.forks_count || 0,
            pushedAt: repo.pushed_at || "",
            topics: Array.isArray(repo.topics) ? repo.topics : [],
          });
        });
    }

    if (repoMap.size > 0) {
      renderSyncedRepos(Array.from(repoMap.values()), pinnedList);
    }
  };

  syncGitHubProjects();

  // 9. Copy command button (keeps git clone clean)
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

  // 10. Copy attribution footer when visitors copy text from the page
  document.addEventListener("copy", (e) => {
    const target = e.target;
    if (target instanceof Element && target.closest(".cmd-bar")) return;

    const selection = window.getSelection();
    const selectedText = selection ? selection.toString().trim() : "";
    if (!selectedText || !e.clipboardData) return;

    const siteUrl = "https://yozdarkside.github.io/";
    const attributionText = `\n\nSource: Alwi Mubrom (@YozDarkSide) - ${siteUrl}`;
    const escaped = selectedText
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\n/g, "<br>");

    e.preventDefault();
    e.clipboardData.setData("text/plain", `${selectedText}${attributionText}`);
    e.clipboardData.setData(
      "text/html",
      `<p>${escaped}</p><p>Source: <a href="${siteUrl}">Alwi Mubrom (@YozDarkSide)</a> (${siteUrl})</p>`
    );
  });
})();
