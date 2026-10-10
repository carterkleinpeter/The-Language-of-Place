import * as React from "react";
import { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { animate, hover, inView, scroll, stagger } from "motion";

const CHAPTERS = [
  { id: "experience", label: "00 / Threshold", short: "Threshold" },
  { id: "field-of-signals", label: "01 / Field of Signals", short: "Signals" },
  { id: "finding-order", label: "02 / Finding Order", short: "Order" },
  { id: "reading-lens", label: "03 / Reading Lens", short: "Lens" },
  { id: "marks-on-material", label: "04 / Marks on Material", short: "Material" },
  { id: "between-languages", label: "05 / Between Languages", short: "Language" },
  { id: "reflection", label: "06 / Reflection", short: "Reflection" },
  { id: "index", label: "07 / Visual Index", short: "Index" },
  { id: "method", label: "08 / Method", short: "Method" },
  { id: "about", label: "09 / About", short: "About" },
];

const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));

function useDisplayState() {
  const [reduced, setReduced] = useState(() =>
    document.body.classList.contains("reduced-motion"),
  );
  const [reading, setReading] = useState(() =>
    document.body.classList.contains("reading-mode"),
  );

  useEffect(() => {
    const onMotion = (event) => setReduced(Boolean(event.detail?.reducedMotion));
    const onReading = (event) => setReading(Boolean(event.detail?.readingMode));
    window.addEventListener("signalfield:motionchange", onMotion);
    window.addEventListener("signalfield:readingchange", onReading);
    return () => {
      window.removeEventListener("signalfield:motionchange", onMotion);
      window.removeEventListener("signalfield:readingchange", onReading);
    };
  }, []);

  return { reduced, reading };
}

function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setMatches(media.matches);
    onChange();
    media.addEventListener?.("change", onChange);
    return () => media.removeEventListener?.("change", onChange);
  }, [query]);

  return matches;
}

function useActiveChapter() {
  const [active, setActive] = useState(CHAPTERS[0]);

  useEffect(() => {
    const observed = CHAPTERS.map((chapter) => [document.getElementById(chapter.id), chapter]).filter(
      ([element]) => element,
    );
    const ratios = new Map();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => ratios.set(entry.target, entry.intersectionRatio));
        const visible = observed
          .map(([element, chapter]) => ({ chapter, ratio: ratios.get(element) || 0 }))
          .sort((a, b) => b.ratio - a.ratio)[0];
        if (visible?.ratio > 0) setActive(visible.chapter);
      },
      { rootMargin: "-18% 0px -52% 0px", threshold: [0, 0.08, 0.2, 0.4, 0.65] },
    );
    observed.forEach(([element]) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return active;
}

function useFooterVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const footer = document.querySelector(".site-footer");
    if (!footer) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.01 },
    );
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return visible;
}

function setupTriggeredMotion(cleanups) {
  const headingGroups = document.querySelectorAll(
    ".chapter-heading, .process-intro, .index-heading, .method-heading, .about-copy",
  );

  headingGroups.forEach((group) => {
    cleanups.push(
      inView(
        group,
        () => {
          animate(
            Array.from(group.children),
            { opacity: [0, 1], y: [34, 0] },
            { duration: 0.82, delay: stagger(0.1), ease: [0.16, 1, 0.3, 1] },
          );
        },
        { amount: 0.24, margin: "0px 0px -12% 0px" },
      ),
    );
  });

  const process = document.querySelector(".process-steps");
  if (process) {
    cleanups.push(
      inView(
        process,
        () => {
          animate(
            process.querySelectorAll("li"),
            { opacity: [0, 1], x: [-28, 0] },
            { duration: 0.72, delay: stagger(0.09), ease: [0.16, 1, 0.3, 1] },
          );
        },
        { amount: 0.18 },
      ),
    );
  }

  const indexGrid = document.querySelector(".index-grid");
  if (indexGrid) {
    cleanups.push(
      inView(
        indexGrid,
        () => {
          animate(
            indexGrid.querySelectorAll(".index-card"),
            { opacity: [0, 1], y: [52, 0], rotate: [-1.5, 0] },
            { duration: 0.78, delay: stagger(0.025), ease: [0.16, 1, 0.3, 1] },
          );
        },
        { amount: 0.08 },
      ),
    );

    let frame = null;
    const replayVisibleCards = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const visibleCards = Array.from(indexGrid.querySelectorAll(".index-card")).filter(
          (card) => !card.classList.contains("is-filtered"),
        );
        animate(
          visibleCards,
          { opacity: [0.35, 1], y: [20, 0], scale: [0.985, 1] },
          { duration: 0.42, delay: stagger(0.015), ease: [0.16, 1, 0.3, 1] },
        );
      });
    };
    const gridObserver = new MutationObserver(replayVisibleCards);
    gridObserver.observe(indexGrid, {
      attributes: true,
      subtree: true,
      attributeFilter: ["class", "data-view"],
    });
    cleanups.push(() => {
      gridObserver.disconnect();
      if (frame) window.cancelAnimationFrame(frame);
    });
  }
}

function prepareWordScrub(element, target, cleanups) {
  if (!element || !target || element.dataset.motionWords === "true") return;

  const original = element.textContent.trim();
  const words = original.split(/\s+/);
  element.dataset.motionWords = "true";
  element.setAttribute("aria-label", original);
  element.replaceChildren();

  const wordElements = words.map((word, index) => {
    const span = document.createElement("span");
    span.className = "motion-word";
    span.setAttribute("aria-hidden", "true");
    span.textContent = word;
    element.append(span);
    if (index < words.length - 1) element.append(document.createTextNode(" "));
    return span;
  });

  const cancel = scroll(
    (progress) => {
      wordElements.forEach((word, index) => {
        const start = (index / Math.max(1, wordElements.length - 1)) * 0.68;
        const wordProgress = clamp((progress - start) / 0.3);
        word.style.opacity = String(0.14 + wordProgress * 0.86);
        word.style.transform = `translate3d(0, ${(1 - wordProgress) * 0.58}em, 0)`;
        word.style.filter = `blur(${(1 - wordProgress) * 3}px)`;
      });
    },
    { target, offset: ["start 0.88", "center 0.3"] },
  );

  cleanups.push(cancel);
  cleanups.push(() => {
    element.removeAttribute("aria-label");
    delete element.dataset.motionWords;
    element.textContent = original;
  });
}

function setupWordScrubs(cleanups) {
  const thesisTitle = document.getElementById("thesis-title");
  prepareWordScrub(thesisTitle, thesisTitle?.closest(".thesis-section"), cleanups);

  const unreadTitle = document.getElementById("unread-title");
  prepareWordScrub(unreadTitle, unreadTitle?.closest(".unread-section"), cleanups);
}

function setupHorizontalSignals(cleanups) {
  const stage = document.querySelector(".signal-scroll-stage");
  const sticky = stage?.querySelector(".signal-scroll-sticky");
  const sequence = stage?.querySelector(".signal-sequence");
  const progressBar = stage?.querySelector(".signal-progress span");
  const frames = sequence ? Array.from(sequence.querySelectorAll(".signal-frame")) : [];
  if (!stage || !sticky || !sequence || !frames.length) return;

  stage.classList.add("is-motion-horizontal");
  const cancel = scroll(
    (progress) => {
      const travel = Math.max(0, sequence.scrollWidth - sticky.clientWidth);
      sequence.style.transform = `translate3d(${-travel * progress}px, 0, 0)`;
      if (progressBar) progressBar.style.transform = `scaleX(${progress})`;

      const viewportCenter = window.innerWidth / 2;
      frames.forEach((frame, index) => {
        const rect = frame.getBoundingClientRect();
        const center = rect.left + rect.width / 2;
        const focus = clamp(1 - Math.abs(center - viewportCenter) / (window.innerWidth * 0.72));
        frame.style.opacity = String(0.42 + focus * 0.58);
        frame.style.scale = String(0.94 + focus * 0.06);
        const image = frame.querySelector("img");
        if (image) {
          const direction = index % 2 ? -1 : 1;
          image.style.translate = `0 ${direction * (progress - 0.5) * 6}%`;
          image.style.scale = String(1.07 + (1 - focus) * 0.035);
        }
      });
    },
    {
      target: stage,
      offset: ["start start", "end end"],
      trackContentSize: true,
    },
  );

  cleanups.push(cancel);
  cleanups.push(() => {
    stage.classList.remove("is-motion-horizontal");
    sequence.style.removeProperty("transform");
    progressBar?.style.removeProperty("transform");
    frames.forEach((frame) => {
      frame.style.removeProperty("opacity");
      frame.style.removeProperty("scale");
      const image = frame.querySelector("img");
      image?.style.removeProperty("translate");
      image?.style.removeProperty("scale");
    });
  });
}

function setupScrollMotion(cleanups, desktop) {
  const hero = document.querySelector(".hero");
  if (hero) {
    const link = (selector, keyframes) => {
      const element = hero.querySelector(selector);
      if (!element) return;
      const animation = animate(element, keyframes, { ease: "linear" });
      cleanups.push(
        scroll(animation, {
          target: hero,
          offset: ["start start", "end start"],
        }),
      );
    };

    link(".hero-media", { scale: [1.06, 0.91], opacity: [1, 0.28] });
    link(".hero-word-left", { x: ["0vw", "-17vw"], y: [0, -84], opacity: [1, 0.12] });
    link(".hero-word-right", { x: ["0vw", "17vw"], y: [0, -112], opacity: [1, 0.12] });
    link(".hero-word-small", { y: [0, 128], opacity: [1, 0] });
    link(".hero-kicker", { y: [0, -36], opacity: [1, 0] });
    link(".hero-dek", { y: [0, -46], opacity: [1, 0] });
    link(".hero-actions", { y: [0, -28], opacity: [1, 0] });
    link(".source-line", { opacity: [1, 0] });
    link(".focus-frame-a", { scale: [1, 1.35], rotate: [0, 7], opacity: [1, 0.15] });
    link(".focus-frame-b", { scale: [1, 0.72], rotate: [0, -9], opacity: [1, 0.1] });
    link(".hero-question", { y: [42, -24], opacity: [0.18, 1, 0] });
  }

  if (desktop) {
    setupHorizontalSignals(cleanups);
  } else {
    document.querySelectorAll(".signal-frame").forEach((frame, index) => {
      const image = frame.querySelector("img");
      if (!image) return;
      const imageAnimation = animate(
        image,
        {
          scale: [1.09, 1.01],
          y: index % 2 ? ["-3%", "3%"] : ["3%", "-3%"],
        },
        { ease: "linear" },
      );
      cleanups.push(
        scroll(imageAnimation, {
          target: frame,
          offset: ["start end", "end start"],
        }),
      );
    });
  }

  const lens = document.querySelector(".lens-stage");
  if (lens) {
    const lensAnimation = animate(
      lens,
      {
        clipPath: ["inset(11% 8% 11% 8% round 18rem)", "inset(0% 0% 0% 0% round 0rem)"],
        scale: [0.91, 1],
      },
      { ease: "linear" },
    );
    cleanups.push(
      scroll(lensAnimation, {
        target: lens,
        offset: ["start end", "center center"],
      }),
    );
  }

  document.querySelectorAll(".material-crop img, .reflection-images img").forEach((image, index) => {
    const target = image.closest("figure") || image;
    const animation = animate(
      image,
      {
        scale: [1.12, 1.01],
        y: index % 2 ? ["4%", "-4%"] : ["-4%", "4%"],
      },
      { ease: "linear" },
    );
    cleanups.push(
      scroll(animation, {
        target,
        offset: ["start end", "end start"],
      }),
    );
  });

  const unread = document.querySelector(".unread-section");
  const missing = unread?.querySelector(".unread-image");
  if (unread && missing) {
    const animation = animate(
      missing,
      { rotate: [-2, 1.2], scale: [0.92, 1.03], x: ["-4%", "3%"] },
      { ease: "linear" },
    );
    cleanups.push(
      scroll(animation, {
        target: unread,
        offset: ["start end", "end start"],
      }),
    );
  }
}

function setupMagneticControls(cleanups) {
  const controls = document.querySelectorAll(
    ".button-link, .text-control, .evidence-tabs button, .index-toolbar button, .drawer-close, .primary-nav a",
  );

  controls.forEach((control) => {
    let activeAnimation = null;
    let endActiveHover = null;
    const removeHover = hover(control, () => {
      const onMove = (event) => {
        const bounds = control.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 9;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 7;
        activeAnimation?.stop();
        activeAnimation = animate(
          control,
          { x, y, scale: 1.025 },
          { type: "spring", stiffness: 420, damping: 28, mass: 0.35 },
        );
      };
      control.addEventListener("pointermove", onMove);
      const endHover = () => {
        control.removeEventListener("pointermove", onMove);
        activeAnimation?.stop();
        animate(
          control,
          { x: 0, y: 0, scale: 1 },
          { type: "spring", stiffness: 360, damping: 25, mass: 0.4 },
        );
      };
      endActiveHover = endHover;
      return () => {
        endHover();
        if (endActiveHover === endHover) endActiveHover = null;
      };
    });
    cleanups.push(() => {
      endActiveHover?.();
      endActiveHover = null;
      removeHover();
    });
  });
}

function setupTiltSurfaces(cleanups) {
  const surfaces = document.querySelectorAll(
    ".image-shell, .material-crop, .index-card[data-featured='true'] .index-image-link, .reflection-images figure",
  );

  surfaces.forEach((surface) => {
    surface.classList.add("motion-tilt");
    let activeAnimation = null;
    let endActiveHover = null;
    const removeHover = hover(surface, () => {
      const onMove = (event) => {
        const bounds = surface.getBoundingClientRect();
        const px = clamp((event.clientX - bounds.left) / bounds.width);
        const py = clamp((event.clientY - bounds.top) / bounds.height);
        surface.style.setProperty("--glint-x", `${px * 100}%`);
        surface.style.setProperty("--glint-y", `${py * 100}%`);
        activeAnimation?.stop();
        activeAnimation = animate(
          surface,
          {
            rotateX: (0.5 - py) * 5,
            rotateY: (px - 0.5) * 6,
            scale: 1.014,
          },
          { type: "spring", stiffness: 250, damping: 28, mass: 0.45 },
        );
      };
      surface.addEventListener("pointermove", onMove);
      surface.dataset.tilting = "true";
      const endHover = () => {
        surface.removeEventListener("pointermove", onMove);
        surface.dataset.tilting = "false";
        activeAnimation?.stop();
        animate(
          surface,
          { rotateX: 0, rotateY: 0, scale: 1 },
          { type: "spring", stiffness: 220, damping: 24 },
        );
      };
      endActiveHover = endHover;
      return () => {
        endHover();
        if (endActiveHover === endHover) endActiveHover = null;
      };
    });
    cleanups.push(() => {
      endActiveHover?.();
      endActiveHover = null;
      removeHover();
      surface.classList.remove("motion-tilt");
      delete surface.dataset.tilting;
      surface.style.removeProperty("--glint-x");
      surface.style.removeProperty("--glint-y");
    });
  });
}

function setupLensMagnifier(cleanups) {
  const stage = document.getElementById("lens-stage");
  const image = stage?.querySelector("img");
  if (!stage || !image) return;

  const magnifier = document.createElement("div");
  magnifier.className = "lens-magnifier";
  magnifier.setAttribute("aria-hidden", "true");
  magnifier.style.backgroundImage = `url("${image.currentSrc || image.src}")`;
  stage.append(magnifier);

  let activeAnimation = null;
  let endActiveHover = null;
  const removeHover = hover(stage, () => {
    magnifier.dataset.visible = "true";
    animate(magnifier, { opacity: 1, scale: 1 }, { duration: 0.22 });
    const onMove = (event) => {
      const bounds = stage.getBoundingClientRect();
      const x = clamp((event.clientX - bounds.left) / bounds.width);
      const y = clamp((event.clientY - bounds.top) / bounds.height);
      magnifier.style.backgroundPosition = `${x * 100}% ${y * 100}%`;
      activeAnimation?.stop();
      activeAnimation = animate(
        magnifier,
        { x: x * bounds.width - 92, y: y * bounds.height - 92 },
        { type: "spring", stiffness: 420, damping: 34, mass: 0.3 },
      );
    };
    stage.addEventListener("pointermove", onMove);
    const endHover = () => {
      stage.removeEventListener("pointermove", onMove);
      magnifier.dataset.visible = "false";
      activeAnimation?.stop();
      animate(magnifier, { opacity: 0, scale: 0.72 }, { duration: 0.18 });
    };
    endActiveHover = endHover;
    return () => {
      endHover();
      if (endActiveHover === endHover) endActiveHover = null;
    };
  });

  cleanups.push(() => {
    endActiveHover?.();
    endActiveHover = null;
    removeHover();
    magnifier.remove();
  });
}

function setupEvidenceMotion(cleanups, desktop) {
  const drawer = document.getElementById("evidence-drawer");
  const stage = document.getElementById("lens-stage");
  const lensImage = stage?.querySelector("img");
  const tabs = document.querySelector(".evidence-tabs");

  if (drawer) {
    const drawerObserver = new MutationObserver(() => {
      if (drawer.dataset.open === "true") {
        animate(
          drawer,
          { opacity: [0.58, 1], y: [36, 0], scale: [0.985, 1] },
          { type: "spring", stiffness: 250, damping: 29 },
        );
      } else if (lensImage) {
        animate(
          lensImage,
          { x: "0%", y: "0%", scale: 1 },
          { type: "spring", stiffness: 210, damping: 26 },
        );
      }
    });
    drawerObserver.observe(drawer, { attributes: true, attributeFilter: ["data-open"] });
    cleanups.push(() => drawerObserver.disconnect());
  }

  if (tabs) {
    const indicator = document.createElement("span");
    indicator.className = "evidence-tab-indicator";
    indicator.setAttribute("aria-hidden", "true");
    tabs.append(indicator);

    const updateIndicator = () => {
      const selected = tabs.querySelector('[role="tab"][aria-selected="true"]');
      if (!selected) return;
      animate(
        indicator,
        { x: selected.offsetLeft, width: selected.offsetWidth },
        { type: "spring", stiffness: 430, damping: 34, mass: 0.32 },
      );
      const panelId = selected.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (panel && !panel.hidden) {
        animate(
          panel,
          { opacity: [0.35, 1], x: [12, 0] },
          { duration: 0.34, ease: [0.16, 1, 0.3, 1] },
        );
      }
    };
    updateIndicator();
    const tabObserver = new MutationObserver(updateIndicator);
    tabs.querySelectorAll('[role="tab"]').forEach((tab) =>
      tabObserver.observe(tab, { attributes: true, attributeFilter: ["aria-selected"] }),
    );
    const tabResizeObserver = new ResizeObserver(updateIndicator);
    tabResizeObserver.observe(tabs);
    tabs.querySelectorAll('[role="tab"]').forEach((tab) => tabResizeObserver.observe(tab));
    cleanups.push(() => {
      tabObserver.disconnect();
      tabResizeObserver.disconnect();
      indicator.remove();
    });
  }

  const onRegionSelect = (event) => {
    const button = event.target.closest("[data-region]");
    if (!button) return;
    const regionId = button.dataset.region;
    const matches = document.querySelectorAll(`[data-region="${regionId}"]`);
    animate(
      matches,
      { scale: [1, 1.14, 1] },
      { type: "spring", stiffness: 420, damping: 24 },
    );

    const hotspot = document.querySelector(`.hotspot[data-region="${regionId}"]`);
    if (desktop && lensImage && hotspot) {
      const styles = getComputedStyle(hotspot);
      const px = Number.parseFloat(styles.getPropertyValue("--x")) || 50;
      const py = Number.parseFloat(styles.getPropertyValue("--y")) || 50;
      animate(
        lensImage,
        {
          x: `${(50 - px) * 0.24}%`,
          y: `${(50 - py) * 0.18}%`,
          scale: 1.13,
        },
        { type: "spring", stiffness: 180, damping: 25, mass: 0.6 },
      );
    }

    window.requestAnimationFrame(() => {
      const content = drawer?.querySelectorAll(
        ".evidence-heading > *, .evidence-panel:not([hidden]) > *",
      );
      if (content?.length) {
        animate(
          content,
          { opacity: [0, 1], y: [13, 0] },
          { duration: 0.42, delay: stagger(0.045), ease: [0.16, 1, 0.3, 1] },
        );
      }
    });
  };
  document.addEventListener("click", onRegionSelect);
  cleanups.push(() => document.removeEventListener("click", onRegionSelect));

  const close = document.getElementById("drawer-close");
  const onClose = () => {
    if (lensImage) {
      animate(
        lensImage,
        { x: "0%", y: "0%", scale: 1 },
        { type: "spring", stiffness: 210, damping: 26 },
      );
    }
  };
  close?.addEventListener("click", onClose);
  cleanups.push(() => close?.removeEventListener("click", onClose));
}

function setupProcessTracking(cleanups) {
  const section = document.getElementById("between-languages");
  const steps = section ? Array.from(section.querySelectorAll(".process-steps li")) : [];
  if (!section || !steps.length) return;

  section.classList.add("motion-tracking");
  let currentIndex = -1;
  const cancel = scroll(
    (progress) => {
      section.style.setProperty("--process-progress", String(progress));
      const nextIndex = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      if (nextIndex === currentIndex) return;
      currentIndex = nextIndex;
      steps.forEach((step, index) => step.classList.toggle("motion-current", index === currentIndex));
      animate(
        steps[currentIndex],
        { y: [14, 0], scale: [0.985, 1] },
        { type: "spring", stiffness: 280, damping: 25 },
      );
    },
    { target: section, offset: ["start 0.66", "end 0.45"] },
  );

  cleanups.push(cancel);
  cleanups.push(() => {
    section.classList.remove("motion-tracking");
    section.style.removeProperty("--process-progress");
    steps.forEach((step) => step.classList.remove("motion-current"));
  });
}

function setupInteractiveMotion(cleanups, desktop) {
  setupEvidenceMotion(cleanups, desktop);
  setupMagneticControls(cleanups);
  setupTiltSurfaces(cleanups);
  setupLensMagnifier(cleanups);
  setupProcessTracking(cleanups);
}

function resetMotionStyles() {
  document
    .querySelectorAll(
      [
        ".hero-media",
        ".hero-word-left",
        ".hero-word-right",
        ".hero-word-small",
        ".hero-kicker",
        ".hero-dek",
        ".hero-actions",
        ".source-line",
        ".focus-frame-a",
        ".focus-frame-b",
        ".hero-question",
        ".signal-frame",
        ".signal-frame img",
        ".signal-sequence",
        ".signal-progress span",
        ".lens-stage",
        ".lens-stage > img",
        ".material-crop img",
        ".reflection-images img",
        ".missing-field",
        ".unread-image",
        ".chapter-heading > *",
        ".process-intro > *",
        ".index-heading > *",
        ".method-heading > *",
        ".about-copy > *",
        ".process-steps li",
        ".index-card",
        ".evidence-drawer",
        ".evidence-panel > *",
        ".button-link",
        ".text-control",
        ".evidence-tabs button",
        ".index-toolbar button",
        ".drawer-close",
        ".primary-nav a",
        ".image-shell",
        ".material-crop",
        ".index-image-link",
        ".reflection-images figure",
      ].join(","),
    )
    .forEach((element) => {
      [
        "transform",
        "opacity",
        "clip-path",
        "box-shadow",
        "rotate",
        "rotate-x",
        "rotate-y",
        "scale",
        "translate",
        "filter",
        "width",
      ].forEach((property) => element.style.removeProperty(property));
    });
}

function ChapterRail({ activeChapter, enabled, railShift, reduced }) {
  const goToChapter = (id) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <motion.nav
      className="motion-rail"
      data-visible={enabled}
      aria-label="Chapter navigation"
      style={{ y: railShift }}
      initial={{ opacity: 0, x: 18 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 18 }}
      transition={{ duration: 0.28 }}
    >
      {CHAPTERS.map((chapter) => {
        const selected = chapter.id === activeChapter.id;
        return (
          <motion.button
            type="button"
            key={chapter.id}
            className="motion-rail-item"
            aria-label={`Go to ${chapter.short}`}
            aria-current={selected ? "location" : undefined}
            onClick={() => goToChapter(chapter.id)}
            whileHover={{ x: -8, scale: 1.02 }}
            whileFocus={{ x: -8, scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
          >
            <span className="motion-rail-label">{chapter.label}</span>
            <span className="motion-rail-dot">
              {selected && (
                <motion.span
                  className="motion-rail-active"
                  layoutId="active-chapter-dot"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
            </span>
          </motion.button>
        );
      })}
    </motion.nav>
  );
}

function MobileChapterNav({ activeChapter, enabled, reduced }) {
  const index = CHAPTERS.findIndex((chapter) => chapter.id === activeChapter.id);
  const previous = index > 0 ? CHAPTERS[index - 1] : null;
  const next = index < CHAPTERS.length - 1 ? CHAPTERS[index + 1] : null;
  const goTo = (chapter) => {
    if (!chapter) return;
    document.getElementById(chapter.id)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    });
  };

  return (
    <motion.nav
      className="motion-chapter"
      data-visible={enabled}
      aria-label="Mobile chapter navigation"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
    >
      <motion.button
        type="button"
        aria-label={previous ? `Go to ${previous.short}` : "No previous chapter"}
        disabled={!previous}
        onClick={() => goTo(previous)}
        whileTap={{ scale: 0.9 }}
      >
        ←
      </motion.button>
      <span className="motion-chapter-current">
        <span className="motion-chapter-label">Now viewing</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            className="motion-chapter-name"
            key={activeChapter.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24 }}
          >
            {activeChapter.label}
          </motion.span>
        </AnimatePresence>
      </span>
      <motion.button
        type="button"
        aria-label={next ? `Go to ${next.short}` : "No next chapter"}
        disabled={!next}
        onClick={() => goTo(next)}
        whileTap={{ scale: 0.9 }}
      >
        →
      </motion.button>
    </motion.nav>
  );
}

function MotionExperience({ reduced, reading }) {
  const activeChapter = useActiveChapter();
  const footerVisible = useFooterVisible();
  const desktop = useMediaQuery("(min-width: 901px)");
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 30,
    mass: 0.32,
    skipInitialAnimation: true,
  });
  const velocity = useVelocity(scrollY);
  const velocityShift = useTransform(velocity, [-2400, 0, 2400], [-10, 0, 10]);
  const railShift = useSpring(velocityShift, { stiffness: 180, damping: 24, mass: 0.4 });
  const enabled = !reduced && !reading;

  useEffect(() => {
    resetMotionStyles();
    document.body.classList.toggle("motion-enhanced", enabled);
    if (!enabled) return undefined;

    const cleanups = [];
    setupTriggeredMotion(cleanups);
    setupWordScrubs(cleanups);
    setupScrollMotion(cleanups, desktop);
    setupInteractiveMotion(cleanups, desktop);

    return () => {
      cleanups.forEach((cleanup) => {
        if (typeof cleanup === "function") cleanup();
      });
      resetMotionStyles();
      document.body.classList.remove("motion-enhanced");
    };
  }, [desktop, enabled]);

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="motion-progress"
        data-visible={enabled}
        style={{ scaleX: progress }}
      />

      <AnimatePresence>
        {enabled && (
          <ChapterRail
            activeChapter={activeChapter}
            enabled={enabled}
            railShift={railShift}
            reduced={reduced}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {enabled && !footerVisible && (
          <MobileChapterNav
            activeChapter={activeChapter}
            enabled={enabled}
            reduced={reduced}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export default function MotionLayer() {
  const { reduced, reading } = useDisplayState();
  const policy = reduced ? "always" : "never";
  const key = useMemo(() => `${policy}-${reading}`, [policy, reading]);

  return (
    <MotionConfig key={key} reducedMotion={policy}>
      <MotionExperience reduced={reduced} reading={reading} />
    </MotionConfig>
  );
}
