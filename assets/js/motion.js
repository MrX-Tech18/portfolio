(() => {
  const root = document.documentElement;
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  const scrollTargets = [
    ...document.querySelectorAll(
      ".reveal, .service-row, .quality-item, .process-list li, .project-card, .faq-list details, .site-footer",
    ),
  ];
  const serviceRows = [...document.querySelectorAll(".service-row")];
  const processSteps = [...document.querySelectorAll(".process-list li")];
  const processList = document.querySelector(".process-list");
  const hero = document.querySelector(".hero");
  const heroPortrait = document.querySelector(".hero-portrait");
  const toolsLayout = document.querySelector(".tools-layout");
  const techNetwork = document.querySelector(".tech-network");
  const footer = document.querySelector(".site-footer");
  let frame = null;
  let activeSurface = null;

  scrollTargets.forEach((element) => element.classList.add("scroll-scrub"));
  if (!motionPreference.matches) root.classList.add("motion-ready");

  function clamp(value, minimum = 0, maximum = 1) {
    return Math.min(maximum, Math.max(minimum, value));
  }

  function elementProgress(element, viewportHeight) {
    let documentTop = 0;
    let current = element;
    while (current) {
      documentTop += current.offsetTop;
      current = current.offsetParent;
    }

    const top = documentTop - window.scrollY;
    const start = viewportHeight * 0.86;
    const end = viewportHeight * 0.25;
    return clamp((start - top) / (start - end));
  }

  function updateScrollMotion() {
    frame = null;
    if (document.hidden || motionPreference.matches) return;

    const viewportHeight = window.innerHeight;
    const targetProgress = scrollTargets.map((element) => [
      element,
      elementProgress(element, viewportHeight),
    ]);
    const toolsProgress = toolsLayout
      ? elementProgress(toolsLayout, viewportHeight)
      : 0;
    const processProgress = processList
      ? elementProgress(processList, viewportHeight)
      : 0;
    const heroProgress = hero
      ? clamp(window.scrollY / Math.max(hero.offsetHeight * 0.7, 1))
      : 0;

    targetProgress.forEach(([element, progress]) => {
      element.style.setProperty("--scroll-progress", progress.toFixed(3));
      element.style.setProperty(
        "--scroll-opacity",
        (0.08 + progress * 0.92).toFixed(3),
      );
      element.style.setProperty(
        "--scroll-y",
        `${((1 - progress) * 17.6).toFixed(1)}px`,
      );
      element.style.setProperty(
        "--scroll-mask",
        `${((1 - progress) * 100).toFixed(1)}%`,
      );
      element.style.setProperty(
        "--scroll-image-mask",
        `${((1 - progress) * 100).toFixed(1)}%`,
      );
      if (
        element.matches(".service-row, .process-list li") &&
        (progress > 0.64) !== element.classList.contains("is-active")
      ) {
        element.classList.toggle("is-active", progress > 0.64);
      }
    });

    if (hero && heroPortrait) {
      hero.style.setProperty("--hero-scroll", heroProgress.toFixed(3));
      hero.style.setProperty(
        "--hero-title-opacity",
        (1 - heroProgress * 0.34).toFixed(3),
      );
      hero.style.setProperty(
        "--hero-title-y",
        `${(heroProgress * -20).toFixed(1)}px`,
      );
      hero.style.setProperty(
        "--hero-copy-opacity",
        (1 - heroProgress * 0.5).toFixed(3),
      );
      hero.style.setProperty(
        "--hero-copy-y",
        `${(heroProgress * -12).toFixed(1)}px`,
      );
      hero.style.setProperty(
        "--hero-scale",
        (1 - heroProgress * 0.055).toFixed(3),
      );
      heroPortrait.style.setProperty("--scroll-progress", "1");
    }

    if (toolsLayout && techNetwork) {
      toolsLayout.style.setProperty("--scroll-progress", toolsProgress.toFixed(3));
      techNetwork.style.setProperty("--scroll-progress", toolsProgress.toFixed(3));
    }

    if (processList) {
      processList.style.setProperty(
        "--timeline-progress",
        `${(processProgress * 100).toFixed(1)}%`,
      );
    }
  }

  function scheduleScrollMotion() {
    if (frame !== null || document.hidden || motionPreference.matches) return;
    frame = window.requestAnimationFrame(updateScrollMotion);
  }

  function handleVisibilityChange() {
    if (document.hidden && frame !== null) {
      window.cancelAnimationFrame(frame);
      frame = null;
    } else {
      scheduleScrollMotion();
    }
  }

  window.addEventListener("scroll", scheduleScrollMotion, { passive: true });
  window.addEventListener("resize", scheduleScrollMotion, { passive: true });
  document.addEventListener("visibilitychange", handleVisibilityChange);
  document
    .querySelector(".faq-list")
    ?.addEventListener("click", (event) => {
      if (event.target.closest("summary")) scheduleScrollMotion();
    });

  const visibilityObserver =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach(({ isIntersecting, target }) => {
              target.classList.toggle("is-in-view", isIntersecting);
            });
          },
          { rootMargin: "80px" },
        )
      : null;

  [hero, footer].filter(Boolean).forEach((element) => {
    if (visibilityObserver) visibilityObserver.observe(element);
    else element.classList.add("is-in-view");
  });

  function resetPointerSurface() {
    activeSurface?.style.removeProperty("--pointer-x");
    activeSurface?.style.removeProperty("--pointer-y");
    activeSurface = null;
  }

  const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)");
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

    if (hero && heroPortrait) {
      hero.addEventListener(
        "pointermove",
        (event) => {
          if (motionPreference.matches) return;
          const bounds = hero.getBoundingClientRect();
          const x = (event.clientX - bounds.left) / bounds.width - 0.5;
          const y = (event.clientY - bounds.top) / bounds.height - 0.5;
          heroPortrait.style.setProperty(
            "--pointer-x",
            `${(x * 9).toFixed(1)}px`,
          );
          heroPortrait.style.setProperty(
            "--pointer-y",
            `${(y * 9).toFixed(1)}px`,
          );
        },
        { passive: true },
      );
      hero.addEventListener("pointerleave", resetHeroParallax);
    }
  }

  function resetHeroParallax() {
    heroPortrait?.style.removeProperty("--pointer-x");
    heroPortrait?.style.removeProperty("--pointer-y");
  }

  motionPreference.addEventListener?.("change", (event) => {
    if (event.matches) {
      if (frame !== null) window.cancelAnimationFrame(frame);
      frame = null;
      root.classList.remove("motion-ready");
      resetPointerSurface();
      resetHeroParallax();
      return;
    }

    root.classList.add("motion-ready");
    scheduleScrollMotion();
  });

  scheduleScrollMotion();
})();
