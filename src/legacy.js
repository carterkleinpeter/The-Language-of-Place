(function () {
  "use strict";

  const body = document.body;
  const root = document.documentElement;
  const data = window.SIGNAL_FIELD_DATA || { photos: [], regions: [] };
  const reduceMotionButton = document.querySelector("#motion-toggle");
  const readingModeButton = document.querySelector("#reading-mode-toggle");
  const systemMotionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const indexGrid = document.querySelector("#index-grid");
  const indexResults = document.querySelector("#index-results");
  const archiveViewer = document.querySelector("#archive-viewer");

  function fileLabel(filename) {
    return filename.replace(/\.jpe?g$/i, "");
  }

  function appendStatus(container, text, warning) {
    const status = document.createElement("span");
    status.className = `status${warning ? " status-warn" : ""}`;
    status.textContent = text;
    container.append(status);
  }

  function showPhotoRecord(photo, trigger) {
    if (!archiveViewer) return;
    const image = archiveViewer.querySelector("#archive-viewer-image");
    const recordId = archiveViewer.querySelector("#archive-viewer-id");
    const title = archiveViewer.querySelector("#archive-viewer-title");
    const category = archiveViewer.querySelector("#archive-viewer-category");
    const description = archiveViewer.querySelector("#archive-viewer-description");
    const researchSection = archiveViewer.querySelector("#archive-viewer-research");
    const researchStatus = archiveViewer.querySelector("#archive-viewer-research-status");
    const researchContext = archiveViewer.querySelector("#archive-viewer-context");
    const researchCaveat = archiveViewer.querySelector("#archive-viewer-caveat");
    const researchText = archiveViewer.querySelector("#archive-viewer-text");
    const researchSources = archiveViewer.querySelector("#archive-viewer-sources");
    const statusList = archiveViewer.querySelector("#archive-viewer-status");

    image.src = photo.webAsset;
    image.width = photo.width;
    image.height = photo.height;
    image.alt = photo.altText || "";
    recordId.textContent = `JP / ${fileLabel(photo.filename).replace(/^IMG_/i, "")}`;
    title.textContent = photo.title || fileLabel(photo.filename);
    archiveViewer.querySelector("#archive-viewer-reflection").textContent = photo.reflection || "";
    const storyLink = archiveViewer.querySelector("#archive-story-link");
    storyLink.href = `#${photo.storyAnchor}`;
    storyLink.onclick = () => { archiveViewer.dataset.lastTrigger = ""; archiveViewer.close(); document.getElementById(photo.storyAnchor)?.focus({preventScroll:true}); };
    category.textContent = photo.caption || photo.categories.join(" · ");
    description.textContent = photo.altText || "Detailed image description is still pending Carter's review.";
    statusList.replaceChildren();

    if (photo.research) {
      researchSection.hidden = false;
      researchStatus.textContent = photo.research.status;
      researchContext.textContent = photo.research.context;
      researchCaveat.textContent = photo.research.caveat;
      researchText.replaceChildren();
      photo.research.visibleText.forEach(function ([original, english]) {
        const item = document.createElement("li");
        const sourceText = document.createElement("strong");
        const translatedText = document.createElement("span");
        sourceText.textContent = original;
        translatedText.textContent = english;
        item.append(sourceText, translatedText);
        researchText.append(item);
      });
      researchSources.replaceChildren();
      photo.research.sources.forEach(function ([label, url]) {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = url;
        link.target = "_blank";
        link.rel = "noreferrer";
        link.textContent = label;
        item.append(link);
        researchSources.append(item);
      });
    } else {
      researchSection.hidden = true;
      researchText.replaceChildren();
      researchSources.replaceChildren();
    }

    [
      ["Capture metadata", photo.date ? `${photo.date} · ${photo.dateStatus}` : photo.dateStatus],
      ["Location", photo.confirmedLocation
        ? `${photo.confirmedLocation} · ${photo.locationStatus}`
        : photo.locationStatus],
      ["Photograph", photo.credit],
    ].forEach(([term, value]) => {
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = term;
      dd.textContent = value;
      statusList.append(dt, dd);
    });

    archiveViewer.dataset.lastTrigger = trigger?.dataset.photoId || "";
    if (typeof archiveViewer.showModal === "function") archiveViewer.showModal();
    else archiveViewer.setAttribute("open", "");
  }

  function renderPhotoIndex() {
    if (!indexGrid) return;
    const fragment = document.createDocumentFragment();

    data.photos.forEach(function (photo) {
      const article = document.createElement("article");
      article.className = "index-card reveal";
      article.dataset.category = photo.indexCategory;
      article.dataset.featured = String(photo.featured);

      const imageButton = document.createElement("button");
      imageButton.className = "index-image-link";
      imageButton.type = "button";
      imageButton.dataset.photoId = photo.id;
      imageButton.setAttribute("aria-label", `Open photograph record for ${photo.title || fileLabel(photo.filename)}`);

      const image = document.createElement("img");
      image.src = photo.thumbnailAsset;
      image.alt = photo.altText || "";
      image.width = photo.thumbnailWidth;
      image.height = photo.thumbnailHeight;
      image.loading = "lazy";
      image.decoding = "async";
      imageButton.append(image);
      imageButton.addEventListener("click", function () {
        showPhotoRecord(photo, imageButton);
      });

      const meta = document.createElement("div");
      meta.className = "index-card-meta";
      const id = document.createElement("span");
      id.className = "record-id";
      id.textContent = `JP / ${fileLabel(photo.filename).replace(/^IMG_/i, "")}`;
      const heading = document.createElement("h3");
      heading.textContent = photo.title || fileLabel(photo.filename);
      const category = document.createElement("p");
      category.textContent = photo.categories.join(" · ");
      const statuses = document.createElement("div");
      statuses.className = "record-statuses";
      meta.append(id, heading, category);
      article.append(imageButton, meta);
      fragment.append(article);
    });

    indexGrid.replaceChildren(fragment);
    if (indexResults) indexResults.textContent = `Showing ${data.photos.length} photographs`;
  }

  renderPhotoIndex();

  archiveViewer?.addEventListener("click", function (event) {
    if (event.target === archiveViewer) archiveViewer.close();
  });
  archiveViewer?.addEventListener("close", function () {
    const triggerId = archiveViewer.dataset.lastTrigger;
    if (!triggerId) return;
    document.querySelector(`[data-photo-id="${CSS.escape(triggerId)}"]`)?.focus({ preventScroll: true });
  });

  function readPreference(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_error) {
      return null;
    }
  }

  function writePreference(key, value) {
    try {
      window.localStorage.setItem(key, String(value));
    } catch (_error) {
      // Preferences still work for the current page when storage is unavailable.
    }
  }

  let reducedMotion = readPreference("signal-field-reduced-motion");
  reducedMotion = reducedMotion === null ? systemMotionPreference.matches : reducedMotion === "true";
  let readingMode = readPreference("signal-field-reading-mode") === "true";

  function applyReducedMotion(shouldReduce, persist) {
    reducedMotion = Boolean(shouldReduce);
    body.classList.toggle("reduced-motion", reducedMotion);
    reduceMotionButton.setAttribute("aria-pressed", String(reducedMotion));
    reduceMotionButton.textContent = reducedMotion ? "Reduce motion: On" : "Reduce motion";
    if (persist) writePreference("signal-field-reduced-motion", reducedMotion);

    if (reducedMotion) {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("is-visible"));
      const heroMedia = document.querySelector("[data-parallax]");
      if (heroMedia) {
        heroMedia.style.setProperty("--shift-x", "0px");
        heroMedia.style.setProperty("--shift-y", "0px");
      }
      const orbit = document.querySelector(".hero-hover-orbit");
      if (orbit) orbit.dataset.visible = "false";
    }

    window.dispatchEvent(
      new CustomEvent("signalfield:motionchange", {
        detail: { reducedMotion: reducedMotion },
      }),
    );
  }

  function applyReadingMode(shouldRead, persist) {
    readingMode = Boolean(shouldRead);
    body.classList.toggle("reading-mode", readingMode);
    readingModeButton.setAttribute("aria-pressed", String(readingMode));
    readingModeButton.textContent = readingMode ? "Reading mode: On" : "Reading mode";
    if (persist) writePreference("signal-field-reading-mode", readingMode);
    const orbit = document.querySelector(".hero-hover-orbit");
    if (readingMode && orbit) orbit.dataset.visible = "false";

    window.dispatchEvent(
      new CustomEvent("signalfield:readingchange", {
        detail: { readingMode: readingMode },
      }),
    );
  }

  applyReducedMotion(reducedMotion, false);
  applyReadingMode(readingMode, false);

  reduceMotionButton.addEventListener("click", function () {
    applyReducedMotion(!reducedMotion, true);
  });

  readingModeButton.addEventListener("click", function () {
    applyReadingMode(!readingMode, true);
  });

  const handleSystemMotionChange = function (event) {
    if (readPreference("signal-field-reduced-motion") === null) {
      applyReducedMotion(event.matches, false);
    }
  };

  if (typeof systemMotionPreference.addEventListener === "function") {
    systemMotionPreference.addEventListener("change", handleSystemMotionChange);
  } else if (typeof systemMotionPreference.addListener === "function") {
    systemMotionPreference.addListener(handleSystemMotionChange);
  }

  const revealElements = Array.from(document.querySelectorAll(".reveal"));

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  const heroMedia = document.querySelector("[data-parallax]");
  const hero = document.querySelector(".hero");
  const heroStage = hero ? hero.querySelector(".hero-sticky") || hero : null;
  const heroOrbit = document.querySelector(".hero-hover-orbit");
  const finePointer = window.matchMedia("(pointer: fine)");
  let parallaxFrame = null;

  if (heroStage && heroMedia && finePointer.matches) {
    heroStage.addEventListener("pointermove", function (event) {
      if (reducedMotion || readingMode) {
        if (heroOrbit) heroOrbit.dataset.visible = "false";
        return;
      }
      if (parallaxFrame) window.cancelAnimationFrame(parallaxFrame);
      parallaxFrame = window.requestAnimationFrame(function () {
        const bounds = heroStage.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width - 0.5;
        const y = (event.clientY - bounds.top) / bounds.height - 0.5;
        heroMedia.style.setProperty("--shift-x", `${x * -14}px`);
        heroMedia.style.setProperty("--shift-y", `${y * -10}px`);
        if (heroOrbit) {
          heroOrbit.style.left = `${event.clientX - bounds.left}px`;
          heroOrbit.style.top = `${event.clientY - bounds.top}px`;
          heroOrbit.dataset.visible = "true";
        }
      });
    });

    heroStage.addEventListener("pointerleave", function () {
      heroMedia.style.setProperty("--shift-x", "0px");
      heroMedia.style.setProperty("--shift-y", "0px");
      if (heroOrbit) heroOrbit.dataset.visible = "false";
    });
  }

  const drawer = document.querySelector("#evidence-drawer");
  const drawerTitle = document.querySelector("#evidence-title");
  const drawerIndex = document.querySelector("#evidence-index");
  const drawerClose = document.querySelector("#drawer-close");
  const drawerLive = document.querySelector("#drawer-live");
  const regionButtons = Array.from(document.querySelectorAll("[data-region]"));
  const tabButtons = Array.from(document.querySelectorAll("[role='tab'][data-layer]"));
  const panels = Array.from(document.querySelectorAll("[role='tabpanel'][data-panel]"));
  let activeRegion = null;
  let lastRegionTrigger = null;

  drawerClose.disabled = true;

  function createStatus(label, available) {
    const status = document.createElement("span");
    status.className = `status${available ? " status-available" : ""}`;
    status.textContent = label;
    return status;
  }

  function createParagraph(text) {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    return paragraph;
  }

  function renderLayer(layer, region) {
    const panel = document.querySelector(`[data-panel='${layer}']`);
    if (!panel) return;
    panel.replaceChildren();

    const evidence = region[layer];
    if (!evidence) {
      panel.append(createParagraph("No evidence record is available for this layer."));
      return;
    }

    panel.append(createStatus(evidence.status, evidence.status === "VISIBLE EVIDENCE"));

    if (Array.isArray(evidence.items)) {
      const list = document.createElement("ul");
      evidence.items.forEach(function (item) {
        const listItem = document.createElement("li");
        listItem.textContent = item;
        list.append(listItem);
      });
      panel.append(list);
    } else if (evidence.text) {
      panel.append(createParagraph(evidence.text));
    }

    if (layer === "context" && evidence.personalStatus) {
      const personalBlock = document.createElement("div");
      personalBlock.className = "personal-block";
      personalBlock.append(createStatus(evidence.personalStatus, false));
      personalBlock.append(createParagraph(evidence.personalText));
      panel.append(personalBlock);
    }
  }

  function activateTab(layer, moveFocus) {
    tabButtons.forEach(function (tab) {
      const selected = tab.dataset.layer === layer;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });

    panels.forEach(function (panel) {
      panel.hidden = panel.dataset.panel !== layer;
    });
  }

  function selectRegion(regionId, trigger) {
    const region = data.regions.find(function (item) {
      return item.id === regionId;
    });
    if (!region) return;

    activeRegion = region;
    lastRegionTrigger = trigger || lastRegionTrigger;
    drawer.dataset.open = "true";
    drawerClose.disabled = false;
    drawerIndex.textContent = `REGION ${region.index}`;
    drawerTitle.textContent = region.title;

    regionButtons.forEach(function (button) {
      const selected = button.dataset.region === regionId;
      button.setAttribute("aria-pressed", String(selected));
      button.setAttribute("aria-expanded", String(selected));
    });

    ["form", "transcript", "translation", "context"].forEach(function (layer) {
      renderLayer(layer, region);
    });
    activateTab("form", false);
    drawerLive.textContent = `Opened evidence for region ${region.index}: ${region.title}.`;
    drawerTitle.focus({ preventScroll: true });

    if (window.matchMedia("(max-width: 900px)").matches) {
      window.setTimeout(function () {
        drawer.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      }, 30);
    }
  }

  function closeDrawer() {
    activeRegion = null;
    drawer.dataset.open = "false";
    drawerClose.disabled = true;
    drawerIndex.textContent = "REGION —";
    drawerTitle.textContent = "Look first. Then choose a marked area.";
    regionButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", "false");
      button.setAttribute("aria-expanded", "false");
    });
    panels.forEach(function (panel) {
      panel.replaceChildren(createParagraph("Select a marked region to reveal this evidence layer."));
    });
    activateTab("form", false);
    drawerLive.textContent = "Evidence rail closed.";
    if (lastRegionTrigger) lastRegionTrigger.focus({ preventScroll: true });
  }

  regionButtons.forEach(function (button) {
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", function () {
      selectRegion(button.dataset.region, button);
    });
  });

  drawerClose.addEventListener("click", closeDrawer);

  tabButtons.forEach(function (tab, index) {
    tab.addEventListener("click", function () {
      activateTab(tab.dataset.layer, false);
    });

    tab.addEventListener("keydown", function (event) {
      let nextIndex = index;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabButtons.length;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabButtons.length - 1;
      if (nextIndex === index) return;
      event.preventDefault();
      activateTab(tabButtons[nextIndex].dataset.layer, true);
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && activeRegion) closeDrawer();
  });

  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const indexCards = Array.from(document.querySelectorAll(".index-card[data-category]"));

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.dataset.filter;
      filterButtons.forEach(function (candidate) {
        candidate.setAttribute("aria-pressed", String(candidate === button));
      });
      indexCards.forEach(function (card) {
        const categories = card.dataset.category.split(/\s+/);
        card.classList.toggle("is-filtered", filter !== "all" && !categories.includes(filter));
      });
      if (indexResults) {
        const visibleCount = indexCards.filter(function (card) {
          return !card.classList.contains("is-filtered");
        }).length;
        indexResults.textContent = `Showing ${visibleCount} photograph${visibleCount === 1 ? "" : "s"}`;
      }
    });
  });

  const viewButtons = Array.from(document.querySelectorAll(".view-switch [data-view]"));

  viewButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const view = button.dataset.view;
      indexGrid.dataset.view = view;
      viewButtons.forEach(function (candidate) {
        candidate.setAttribute("aria-pressed", String(candidate === button));
      });
    });
  });

  const watchedSections = Array.from(document.querySelectorAll(".section-watch[id]"));
  const navLinks = Array.from(document.querySelectorAll("[data-nav]"));

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        const visible = entries
          .filter(function (entry) {
            return entry.isIntersecting;
          })
          .sort(function (a, b) {
            return b.intersectionRatio - a.intersectionRatio;
          })[0];
        if (!visible) return;

        navLinks.forEach(function (link) {
          const current = link.dataset.nav === visible.target.id;
          if (current) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: [0.02, 0.2, 0.5] },
    );

    watchedSections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  root.classList.add("is-ready");
})();
