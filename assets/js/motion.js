(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  const root = document.documentElement;
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  if (!gsap || !ScrollTrigger) {
    console.error(
      "Scroll-linked motion is unavailable; keeping all page content static and visible.",
    );
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const revealSelector = [
    ".section-heading-row.reveal",
    ".about-aside.reveal",
    ".about-copy.reveal",
    ".tools-intro.reveal",
    ".tools-list.reveal",
    ".capability-area.reveal",
    ".quality-item",
    ".service-row",
    ".process-list li",
    ".project-card",
    ".faq-list details",
    ".contact-copy.reveal",
    ".contact-form-wrap.reveal",
    ".site-footer",
  ].join(", ");
  const hero = document.querySelector(".hero");
  const heroTitle = document.querySelector(".hero-title");
  const heroPortrait = document.querySelector(".hero-portrait");
  const aboutAside = document.querySelector(".about-aside");
  const services = [...document.querySelectorAll(".service-row")];
  const processList = document.querySelector(".process-list");
  const processSteps = [...document.querySelectorAll(".process-list li")];
  const toolsLayout = document.querySelector(".tools-layout");
  const techNetwork = document.querySelector(".tech-network");
  const animations = [];
  const triggers = [];
  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  let refreshFrame = null;
  let activeSurface = null;

  function clearMotionStyles() {
    const animatedElements = [
      ...document.querySelectorAll(revealSelector),
      heroTitle,
      heroPortrait,
    ].filter(Boolean);

    gsap.set(animatedElements, { clearProps: "opacity,transform" });
    [aboutAside, ...services, toolsLayout, processList].filter(Boolean).forEach(
      (element) => {
        element.style.removeProperty("--scroll-progress");
        element.style.removeProperty("--timeline-progress");
        element.classList.remove("is-active");
      },
    );
    processSteps.forEach((step) => step.classList.remove("is-active"));
    resetPointerSurface();
    resetHeroParallax();
  }

  function stopScrollMotion() {
    animations.forEach((animation) => {
      animation.scrollTrigger?.kill();
      animation.kill();
    });
    animations.length = 0;
    triggers.forEach((trigger) => trigger.kill());
    triggers.length = 0;
    clearMotionStyles();
  }

  function addScrub(target, start = "top 90%", end = "top 62%") {
    if (target.hidden || target.closest("[hidden]")) return;

    animations.push(
      gsap.fromTo(
        target,
        { y: 16 },
        {
          y: 0,
          ease: "none",
          scrollTrigger: {
            trigger: target,
            start,
            end,
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        },
      ),
    );
  }

  function updateProcessProgress(trigger) {
    if (!processList) return;

    processList.style.setProperty(
      "--timeline-progress",
      `${(trigger.progress * 100).toFixed(1)}%`,
    );
    processSteps.forEach((step, index) => {
      const activationPoint = (index + 0.55) / processSteps.length;
      step.classList.toggle("is-active", trigger.progress >= activationPoint);
    });
  }

  function buildScrollMotion() {
    stopScrollMotion();
    if (motionPreference.matches) return;

    try {
      document.querySelectorAll(revealSelector).forEach((target) => {
        addScrub(target);
      });

      services.forEach((service) => {
        animations.push(
          gsap.fromTo(
            service,
            { "--scroll-progress": 0 },
            {
              "--scroll-progress": 1,
              ease: "none",
              scrollTrigger: {
                trigger: service,
                start: "top 88%",
                end: "top 56%",
                scrub: true,
                onUpdate: (trigger) => {
                  service.classList.toggle(
                    "is-active",
                    trigger.progress >= 0.62,
                  );
                },
              },
            },
          ),
        );
      });

      if (aboutAside) {
        animations.push(
          gsap.fromTo(
            aboutAside,
            { "--scroll-progress": 0 },
            {
              "--scroll-progress": 1,
              ease: "none",
              scrollTrigger: {
                trigger: aboutAside,
                start: "top 88%",
                end: "top 50%",
                scrub: true,
              },
            },
          ),
        );
      }

      if (toolsLayout && techNetwork) {
        animations.push(
          gsap.fromTo(
            techNetwork,
            { "--scroll-progress": 0 },
            {
              "--scroll-progress": 1,
              ease: "none",
              scrollTrigger: {
                trigger: toolsLayout,
                start: "top 82%",
                end: "bottom 35%",
                scrub: true,
              },
            },
          ),
        );
      }

      if (processList) {
        triggers.push(
          ScrollTrigger.create({
            trigger: processList,
            start: "top 82%",
            end: "bottom 42%",
            scrub: true,
            onUpdate: updateProcessProgress,
            onRefresh: updateProcessProgress,
          }),
        );
      }

      if (
        hero &&
        heroTitle &&
        heroPortrait &&
        !root.classList.contains("intro-pending")
      ) {
        animations.push(
          gsap.to(heroTitle, {
            y: -14,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          }),
          gsap.to(heroPortrait, {
            y: -10,
            scale: 0.96,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          }),
        );
      }

      document
        .querySelectorAll(
          ".desktop-nav a[href^='#'], .mobile-drawer-nav a[href^='#']",
        )
        .forEach((link) => {
          const section = document.querySelector(link.hash);
          if (!section) return;

          triggers.push(
            ScrollTrigger.create({
              trigger: section,
              start: "top 35%",
              end: "bottom 35%",
              onToggle: ({ isActive }) => {
                if (isActive) {
                  link.setAttribute("aria-current", "location");
                } else {
                  link.removeAttribute("aria-current");
                }
              },
            }),
          );
        });

      ScrollTrigger.refresh();
    } catch (error) {
      console.error("Scroll-linked motion could not be initialized.", error);
      stopScrollMotion();
    }
  }

  function scheduleRefresh() {
    if (refreshFrame !== null) {
      window.cancelAnimationFrame(refreshFrame);
    }
    refreshFrame = window.requestAnimationFrame(() => {
      refreshFrame = null;
      buildScrollMotion();
    });
  }

  function resetPointerSurface() {
    activeSurface?.style.removeProperty("--pointer-x");
    activeSurface?.style.removeProperty("--pointer-y");
    activeSurface = null;
  }

  function resetHeroParallax() {
    heroPortrait?.style.removeProperty("--pointer-x");
    heroPortrait?.style.removeProperty("--pointer-y");
  }

  if (supportsHover.matches) {
    document.addEventListener(
      "pointermove",
      (event) => {
        if (motionPreference.matches || event.pointerType === "touch") return;

        const surface =
          event.target instanceof Element
            ? event.target.closest(".service-row, .project-preview")
            : null;
        if (surface !== activeSurface) {
          resetPointerSurface();
          activeSurface = surface;
        }
        if (!surface) return;

        const bounds = surface.getBoundingClientRect();
        surface.style.setProperty(
          "--pointer-x",
          `${(event.clientX - bounds.left).toFixed(1)}px`,
        );
        surface.style.setProperty(
          "--pointer-y",
          `${(event.clientY - bounds.top).toFixed(1)}px`,
        );
      },
      { passive: true },
    );
    document.addEventListener("pointerleave", resetPointerSurface, true);

    hero?.addEventListener(
      "pointermove",
      (event) => {
        if (motionPreference.matches || !heroPortrait) return;
        const bounds = hero.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        heroPortrait.style.setProperty(
          "--pointer-x",
          `${(x * 7).toFixed(1)}px`,
        );
        heroPortrait.style.setProperty(
          "--pointer-y",
          `${(y * 7).toFixed(1)}px`,
        );
      },
      { passive: true },
    );
    hero?.addEventListener("pointerleave", resetHeroParallax);
  }

  document.addEventListener("portfolio:filters-changed", scheduleRefresh);
  document.addEventListener("portfolio:intro-complete", scheduleRefresh, {
    once: true,
  });
  window.addEventListener("hashchange", () => ScrollTrigger.update());
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
  window.addEventListener("pageshow", () => {
    window.requestAnimationFrame(() => ScrollTrigger.refresh());
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) ScrollTrigger.refresh();
  });
  motionPreference.addEventListener?.("change", scheduleRefresh);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  buildScrollMotion();
})();
