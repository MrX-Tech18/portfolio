(() => {
  const root = document.documentElement;
  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const animatedSelector =
    ".cinematic-intro-monogram, .cinematic-hud-ring, .cinematic-hud-crosshair, .cinematic-status, .cinematic-intro-rule, .cinematic-intro-name, .cinematic-intro-descriptor, .cinematic-intro-line span, .cinematic-progress-fill, .cinematic-progress-value, .cinematic-ready-status, .header-inner > .brand, .desktop-nav, .header-actions, .hero-copy > .eyebrow, .hero-title, .hero-description, .hero-actions, .hero-proofline, .hero-portrait";

  if (motionPreference.matches) return;

  root.classList.add("intro-pending");

  const introStartedAt = performance.now();
  let timeline = null;
  let fallbackTimer = null;
  let failSafeTimer = null;
  let readyTimer = null;
  let finished = false;

  function resetAnimatedStyles() {
    document
      .querySelectorAll(`#cinematic-intro, ${animatedSelector}`)
      .forEach((element) => {
        element.style.removeProperty("clip-path");
        element.style.removeProperty("opacity");
        element.style.removeProperty("transform");
        element.style.removeProperty("visibility");
      });
  }

  function finish() {
    if (finished) return;
    finished = true;
    window.clearTimeout(fallbackTimer);
    window.clearTimeout(failSafeTimer);
    window.clearTimeout(readyTimer);
    try {
      timeline?.kill();
    } catch (error) {
      console.error("The cinematic timeline could not be stopped cleanly.", error);
    }
    timeline = null;

    const intro = document.getElementById("cinematic-intro");
    resetAnimatedStyles();

    if (intro) {
      intro.hidden = true;
      intro.classList.remove("intro-fallback");
    }
    root.classList.remove("intro-pending");
    motionPreference.removeEventListener?.("change", handleMotionChange);
    document.dispatchEvent(new Event("portfolio:intro-complete"));
  }

  function handleMotionChange(event) {
    if (event.matches) finish();
  }

  function playFallback(intro) {
    try {
      timeline?.kill();
    } catch (error) {
      console.error("The cinematic timeline could not be stopped cleanly.", error);
    }
    timeline = null;
    resetAnimatedStyles();
    intro.classList.add("intro-fallback");
    readyTimer = window.setTimeout(() => {
      const statusCopy = intro.querySelector(".cinematic-status-copy");
      const progressValue = intro.querySelector(".cinematic-progress-value");
      if (statusCopy) statusCopy.textContent = "INTERFACE READY.";
      if (progressValue) progressValue.textContent = "100%";
      intro.classList.add("is-ready");
    }, 1720);
    fallbackTimer = window.setTimeout(finish, 2200);
  }

  function playIntro() {
    if (finished) return;

    const intro = document.getElementById("cinematic-intro");
    if (!intro) {
      finish();
      return;
    }

    const gsap = window.gsap;
    if (!gsap?.timeline) {
      playFallback(intro);
      return;
    }

    const monogram = intro.querySelector(".cinematic-intro-monogram");
    const rings = intro.querySelectorAll(".cinematic-hud-ring");
    const crosshair = intro.querySelector(".cinematic-hud-crosshair");
    const status = intro.querySelector(".cinematic-status");
    const statusCopy = intro.querySelector(".cinematic-status-copy");
    const rule = intro.querySelector(".cinematic-intro-rule");
    const name = intro.querySelector(".cinematic-intro-name");
    const descriptor = intro.querySelector(".cinematic-intro-descriptor");
    const storyLines = intro.querySelectorAll(".cinematic-intro-line span");
    const progressFill = intro.querySelector(".cinematic-progress-fill");
    const progressValue = intro.querySelector(".cinematic-progress-value");
    const readyStatus = intro.querySelector(".cinematic-ready-status");
    const headerItems = document.querySelectorAll(
      ".header-inner > .brand, .desktop-nav, .header-actions",
    );
    const heroItems = document.querySelectorAll(
      ".hero-copy > .eyebrow, .hero-title, .hero-description, .hero-actions, .hero-proofline, .hero-portrait",
    );
    const portrait = document.querySelector(".hero-portrait");

    try {
      gsap.set(
        [
          status,
          monogram,
          ...rings,
          crosshair,
          rule,
          name,
          descriptor,
          ...storyLines,
          readyStatus,
          progressValue,
          ...headerItems,
          ...heroItems,
        ],
        { autoAlpha: 0 },
      );
      gsap.set([monogram, ...rings], { scale: 0.84 });
      gsap.set(crosshair, { rotation: -35 });
      gsap.set(rule, { scaleX: 0 });
      gsap.set(name, { y: 12, clipPath: "inset(0 100% 0 0)" });
      gsap.set(descriptor, { y: 8 });
      gsap.set(storyLines, { yPercent: 110 });
      gsap.set(progressFill, { scaleX: 0 });
      gsap.set([...headerItems, ...heroItems], { y: 14 });
      gsap.set(portrait, { clipPath: "inset(0 0 14% 0)", scale: 1.035 });

      timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: finish,
      });

      timeline
        .to(status, { autoAlpha: 1, y: 0, duration: 0.18 }, 0.02)
        .to(rings[0], { autoAlpha: 0.72, scale: 1, rotation: 110, duration: 0.58 }, 0.38)
        .to(rings[1], { autoAlpha: 0.9, scale: 1, rotation: -85, duration: 0.52 }, 0.42)
        .to(crosshair, { autoAlpha: 0.8, rotation: 0, duration: 0.42 }, 0.44)
        .to(monogram, { autoAlpha: 1, scale: 1, duration: 0.42 }, 0.43)
        .to(rule, { autoAlpha: 1, scaleX: 1, duration: 0.28 }, 0.55)
        .to(name, { autoAlpha: 1, y: 0, clipPath: "inset(0 0% 0 0)", duration: 0.34 }, 0.9)
        .to(descriptor, { autoAlpha: 1, y: 0, duration: 0.3 }, 1.1)
        .to(storyLines, { autoAlpha: 1, yPercent: 0, duration: 0.34, stagger: 0.12 }, 1.17)
        .to(progressFill, { scaleX: 1, duration: 0.45 }, 1.48)
        .to(progressValue, { autoAlpha: 1, duration: 0.2 }, 1.5)
        .to(readyStatus, { autoAlpha: 1, duration: 0.18 }, 1.68)
        .call(() => {
          statusCopy.textContent = "INTERFACE READY.";
          progressValue.textContent = "100%";
          intro.classList.add("is-ready");
        }, [], 1.72)
        .to([...headerItems, ...heroItems], { autoAlpha: 1, y: 0, duration: 0.24, stagger: 0.025 }, 1.95)
        .to(portrait, { clipPath: "inset(0)", scale: 1, duration: 0.24 }, 1.96)
        .to(intro, { clipPath: "inset(0 0 100% 0)", duration: 0.24 }, 1.96);

      timeline.eventCallback("onUpdate", () => {
        if (finished) return;
        progressValue.textContent = `${String(
          Math.round(timeline.progress() * 100),
        ).padStart(2, "0")}%`;
      });
    } catch (error) {
      console.error("The cinematic intro could not initialize.", error);
      playFallback(intro);
    }
  }

  function initializeIntro() {
    if (motionPreference.matches) {
      finish();
      return;
    }

    const remainingFailSafe = Math.max(
      3000,
      4200 - (performance.now() - introStartedAt),
    );
    failSafeTimer = window.setTimeout(finish, remainingFailSafe);
    motionPreference.addEventListener?.("change", handleMotionChange);
    playIntro();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeIntro, {
      once: true,
    });
  } else {
    initializeIntro();
  }
})();
