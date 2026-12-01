/* =============================================================================
   Emilie Baleste — portfolio interactions
   No framework, no build step. Everything degrades gracefully.
   ========================================================================== */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ── Intro veil ────────────────────────────────────────────────────────── */
  const intro = $("#intro");
  const introSeen = sessionStorage.getItem("eb-intro-seen") === "1";
  const captureMode = new URLSearchParams(window.location.search).has("capture");
  if (captureMode) document.documentElement.classList.add("capture");

  if (captureMode) {
    const params = new URLSearchParams(window.location.search);
    const targetId = params.get("scroll");
    if (targetId) {
      window.setTimeout(() => {
        const target = document.getElementById(targetId);
        if (target) {
          window.scrollTo({ top: Math.max(0, target.offsetTop - 76), behavior: "auto" });
        }
      }, 120);
    }
  }
  function dismissIntro() {
    if (!intro || intro.classList.contains("is-done")) return;
    intro.classList.add("is-done");
    document.body.classList.remove("intro-active");
    sessionStorage.setItem("eb-intro-seen", "1");
    window.setTimeout(() => { intro.hidden = true; }, 800);
  }

  if (intro) {
    if (captureMode) {
      intro.remove();
      document.body.classList.remove("intro-active");
    } else if (reduceMotion || introSeen) {
      intro.hidden = true;
      intro.classList.add("is-done");
      document.body.classList.remove("intro-active");
    } else {
      window.setTimeout(dismissIntro, 1500);
      intro.addEventListener("click", dismissIntro);
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") dismissIntro();
      }, { once: true });
    }
  }

  /* ── Header state ──────────────────────────────────────────────────────── */
  const header = $("#siteHeader");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Mobile navigation ─────────────────────────────────────────────────── */
  const nav = $("#nav");
  const navToggle = $("#navToggle");

  function closeNav() {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  }

  if (nav && navToggle) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    $$("a", nav).forEach((link) => link.addEventListener("click", closeNav));
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });
  }

  /* ── Scroll reveals ────────────────────────────────────────────────────── */
  const revealEls = $$(".reveal");
  if (captureMode) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  /* ── Active section in navigation ──────────────────────────────────────── */
  const sectionIds = ["reel", "craft", "about", "skills", "contact"];
  const navLinks = $$(".nav a");
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
        });
      });
    }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
    sectionIds.forEach((id) => {
      const section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ── Ember field ───────────────────────────────────────────────────────── */
  const canvas = $("#embers");
  if (canvas && !reduceMotion) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let raf = null;
    let last = 0;

    const COLORS = ["216, 178, 106", "95, 208, 197", "243, 223, 174"];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildParticles();
    }

    function buildParticles() {
      const count = Math.min(52, Math.max(18, Math.round(width / 34)));
      particles = Array.from({ length: count }, () => spawn(true));
    }

    function spawn(initial = false) {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : height + 12,
        r: 0.5 + depth * 1.7,
        speed: 0.12 + depth * 0.34,
        drift: (Math.random() - 0.5) * 0.22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.12 + depth * 0.5,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      };
    }

    function draw(now) {
      const dt = Math.min(48, now - last || 16);
      last = now;
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.phase += 0.0012 * dt;
        p.y -= p.speed * (dt / 16);
        p.x += Math.sin(p.phase) * p.drift;

        if (p.y < -20) Object.assign(p, spawn(false));

        const flicker = 0.72 + Math.sin(p.phase * 2.1) * 0.28;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color}, ${p.alpha * flicker})`;
        ctx.fill();
      });

      raf = window.requestAnimationFrame(draw);
    }

    function start() {
      if (raf !== null) return;
      last = performance.now();
      raf = window.requestAnimationFrame(draw);
    }
    function stop() {
      if (raf === null) return;
      window.cancelAnimationFrame(raf);
      raf = null;
    }

    resize();
    start();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stop();
      else start();
    });
  }

  /* ── Reel player ───────────────────────────────────────────────────────── */
  const reelVideo = $("#reelVideo");
  const reelPlay = $("#reelPlay");
  const reelPlayer = reelVideo ? reelVideo.closest(".reel__player") : null;
  const chapterButtons = $$(".chapter-list button");

  if (reelVideo) {
    const markUnavailable = () => {
      if (reelPlayer) reelPlayer.classList.add("is-unavailable");
      const note = $("#reelUnavailable");
      if (note) note.hidden = false;
      if (reelPlay) reelPlay.style.display = "none";
    };

    const reelSource = reelVideo.querySelector("source");
    if (reelSource) reelSource.addEventListener("error", markUnavailable);
    reelVideo.addEventListener("error", markUnavailable);

    if (reelPlay) {
      reelPlay.addEventListener("click", () => {
        const play = reelVideo.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
      });
    }

    reelVideo.addEventListener("play", () => {
      if (reelPlayer) {
        reelPlayer.classList.add("is-playing");
        reelPlayer.classList.add("has-started");
      }
    });
    reelVideo.addEventListener("pause", () => reelPlayer && reelPlayer.classList.remove("is-playing"));
    reelVideo.addEventListener("ended", () => reelPlayer && reelPlayer.classList.remove("is-playing"));

    chapterButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const time = Number(button.dataset.time || 0);
        if (Number.isFinite(reelVideo.duration)) {
          reelVideo.currentTime = Math.min(time, Math.max(0, reelVideo.duration - 0.15));
        }
        const play = reelVideo.play();
        if (play && typeof play.catch === "function") play.catch(() => {});
      });
    });

    reelVideo.addEventListener("timeupdate", () => {
      const t = reelVideo.currentTime;
      let active = 0;
      chapterButtons.forEach((button, index) => {
        if (Number(button.dataset.time || 0) <= t + 0.2) active = index;
      });
      chapterButtons.forEach((button, index) => {
        button.classList.toggle("is-active", index === active);
      });
    });

    /* If the integration script generated real chapter timings, use them. */
    const formatTime = (seconds) => {
      const total = Math.max(0, Math.floor(seconds));
      return `${String(Math.floor(total / 60)).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
    };

    fetch("assets/video/chapters.json", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!data || !Array.isArray(data.chapters)) return;
        chapterButtons.forEach((button) => {
          const id = button.dataset.chapter;
          const chapter = data.chapters.find((entry) => entry.id === id);
          if (!chapter || typeof chapter.time !== "number") return;
          button.dataset.time = String(chapter.time);
          const timeLabel = $(".chapter-list__time", button);
          if (timeLabel) timeLabel.textContent = formatTime(chapter.time);
        });
      })
      .catch(() => {});
  }

  /* ── Toast ─────────────────────────────────────────────────────────────── */
  const toast = $("#toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  /* ── Contact details ───────────────────────────────────────────────────── */
  const contact = window.EMILIE_CONTACT || {};
  const email = typeof contact.email === "string" ? contact.email.trim() : "";
  const hasEmail = email.length > 0 && !/example\.(com|org|net)$/i.test(email);
  const emailButton = $("#contactEmail");
  const copyButton = $("#copyEmail");
  const phoneLink = $("#phoneLink");
  const fallback = $("#contactFallback");
  const cvLink = $("#cvLink");

  if (hasEmail && emailButton) {
    emailButton.href = `mailto:${email}?subject=Animation%20Intern%20%E2%80%94%20World%20of%20Warcraft%20(R028384)`;
    emailButton.textContent = "Send an email";
    emailButton.hidden = false;
  } else if (emailButton) {
    emailButton.hidden = true;
  }

  if (hasEmail && copyButton) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email);
        showToast("Email address copied");
      } catch {
        const area = document.createElement("textarea");
        area.value = email;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); showToast("Email address copied"); }
        catch { showToast(email); }
        area.remove();
      }
    });
  } else if (copyButton) {
    copyButton.hidden = true;
  }

  if (hasEmail && fallback) fallback.hidden = true;

  if (contact.phone && phoneLink) {
    phoneLink.href = `tel:${String(contact.phone).replace(/[^\d+]/g, "")}`;
    phoneLink.textContent = contact.phone;
    phoneLink.hidden = false;
  }

  [["linkedin", "#linkedinLink"], ["artstation", "#artstationLink"], ["reel", "#reelLink"]].forEach(([key, selector]) => {
    const link = $(selector);
    const value = contact[key];
    if (link && typeof value === "string" && value.trim()) {
      link.href = value.trim();
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.hidden = false;
    }
  });

  /* CV is kept out of the published copy: hide the button when absent. */
  if (cvLink) {
    fetch(cvLink.getAttribute("href"), { method: "HEAD" })
      .then((response) => {
        if (!response.ok) cvLink.hidden = true;
        else cvLink.hidden = false;
      })
      .catch(() => { cvLink.hidden = true; });
  }

  /* ── Portrait quote reveal ─────────────────────────────────────────────── */
  const portrait = $("#portrait");
  if (portrait) {
    const togglePortrait = () => {
      const open = portrait.classList.toggle("is-revealed");
      portrait.setAttribute("aria-pressed", String(open));
    };
    portrait.addEventListener("click", togglePortrait);
    portrait.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      portrait.classList.remove("is-revealed");
      portrait.setAttribute("aria-pressed", "false");
    });
    if (captureMode && new URLSearchParams(window.location.search).get("portrait") === "open") {
      portrait.classList.add("is-revealed");
      portrait.setAttribute("aria-pressed", "true");
    }
  }

  /* ── Small niceties ────────────────────────────────────────────────────── */
  // Keep the page from jumping when the modal is open.
  const style = document.createElement("style");
  style.textContent = "body.modal-open{overflow:hidden}";
  document.head.appendChild(style);

  // External links get safe defaults even when added later.
  $$('a[target="_blank"]').forEach((link) => {
    if (!link.rel) link.rel = "noopener noreferrer";
  });
})();
