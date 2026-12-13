"use strict";

import { DESIGN_CONCEPTS, getDesignConcept } from "./design-atlas.mjs?v=2";

const INDUSTRIES = Object.freeze({
  home: "Nội thất và kiến trúc",
  retail: "bán lẻ và cửa hàng",
  wellness: "wellness và chăm sóc",
  food: "ẩm thực và đồ uống",
  technology: "công nghệ và SaaS",
  other: "ngành nghề khác"
});

const GOALS = Object.freeze({
  brand: "xây nhận diện thương hiệu",
  products: "trưng bày sản phẩm hoặc menu",
  contact: "giới thiệu dịch vụ và tạo liên hệ",
  solution: "giải thích sản phẩm hoặc quy trình"
});

/**
 * A transparent lookup against the six authored examples; this is not an AI score
 * and it never accepts or returns a user-supplied URL.
 */
const RECOMMENDATION_MATRIX = Object.freeze({
  home: Object.freeze({ brand: "interior", products: "interior", contact: "interior", solution: "interior" }),
  retail: Object.freeze({ brand: "store", products: "store", contact: "store", solution: "store" }),
  wellness: Object.freeze({ brand: "wellness", products: "wellness", contact: "wellness", solution: "wellness" }),
  food: Object.freeze({ brand: "cafe", products: "restaurant", contact: "cafe", solution: "restaurant" }),
  technology: Object.freeze({ brand: "saas", products: "saas", contact: "saas", solution: "saas" }),
  other: Object.freeze({ brand: "interior", products: "store", contact: "wellness", solution: "saas" })
});

const VIEWPORTS = Object.freeze({
  desktop: "Desktop",
  tablet: "Tablet",
  mobile: "Mobile"
});

/** Return a catalog-based recommendation, or null if either selection is invalid. */
export function recommendConcept(industry, goal) {
  if (typeof industry !== "string" || typeof goal !== "string") return null;
  if (!Object.hasOwn(RECOMMENDATION_MATRIX, industry) || !Object.hasOwn(GOALS, goal)) return null;

  const conceptId = RECOMMENDATION_MATRIX[industry][goal];
  const concept = getDesignConcept(conceptId);
  if (!concept) return null;

  return Object.freeze({
    concept,
    industryLabel: INDUSTRIES[industry],
    goalLabel: GOALS[goal]
  });
}

function mountShowroom() {
  if (typeof document === "undefined") return;

  const root = document.querySelector("[data-showroom]");
  if (!(root instanceof HTMLElement)) return;

  const primarySelect = root.querySelector("[data-showroom-primary]");
  const secondarySelect = root.querySelector("[data-showroom-secondary]");
  const viewportGrid = root.querySelector("[data-showroom-preview-grid]");
  const primaryFrame = root.querySelector('iframe[data-showroom-frame="primary"]');
  const secondaryFrame = root.querySelector('iframe[data-showroom-frame="secondary"]');
  const primaryName = root.querySelector('[data-showroom-name="primary"]');
  const secondaryName = root.querySelector('[data-showroom-name="secondary"]');
  const primaryOpen = root.querySelector('[data-showroom-open="primary"]');
  const secondaryOpen = root.querySelector('[data-showroom-open="secondary"]');
  const primaryCard = root.querySelector('[data-showroom-card="primary"]');
  const secondaryCard = root.querySelector('[data-showroom-card="secondary"]');
  const compareControl = root.querySelector("[data-showroom-compare]");
  const secondaryControl = root.querySelector("#showroom-secondary-control");
  const viewportButtons = [...root.querySelectorAll("button[data-showroom-viewport]")];
  const status = root.querySelector("#showroom-status");
  const industrySelect = root.querySelector("[data-showroom-industry]");
  const goalSelect = root.querySelector("[data-showroom-goal]");
  const recommendButton = root.querySelector("[data-showroom-recommend]");
  const recommendationPanel = root.querySelector("[data-showroom-recommendation]");
  const recommendationText = root.querySelector("[data-showroom-recommendation-text]");
  const finderStatus = root.querySelector("[data-showroom-finder-status]");
  const contactLink = root.querySelector("[data-showroom-contact]");
  const contactSummary = document.querySelector("#contact-showroom-summary");
  const controls = [...root.querySelectorAll("[data-showroom-controls]")];
  const dockTabs = [...root.querySelectorAll("button[data-showroom-tab]")];
  const stepButtons = [...root.querySelectorAll("button[data-showroom-step]")];
  const counterElement = root.querySelector("[data-showroom-counter]");
  const primaryUrlPill = root.querySelector('[data-showroom-url="primary"]');
  const secondaryUrlPill = root.querySelector('[data-showroom-url="secondary"]');
  const galleryStageButtons = typeof document.querySelectorAll === "function"
    ? [...document.querySelectorAll("button[data-load-concept]")]
    : [];
  const galleryCards = typeof document.querySelectorAll === "function"
    ? [...document.querySelectorAll("[data-concept-card]")]
    : [];

  if (
    !(primarySelect instanceof HTMLSelectElement) ||
    !(secondarySelect instanceof HTMLSelectElement) ||
    !(viewportGrid instanceof HTMLElement) ||
    !(primaryFrame instanceof HTMLIFrameElement) ||
    !(secondaryFrame instanceof HTMLIFrameElement) ||
    !(primaryName instanceof HTMLElement) ||
    !(secondaryName instanceof HTMLElement) ||
    !(primaryOpen instanceof HTMLAnchorElement) ||
    !(secondaryOpen instanceof HTMLAnchorElement) ||
    !(primaryCard instanceof HTMLElement) ||
    !(secondaryCard instanceof HTMLElement) ||
    !(compareControl instanceof HTMLButtonElement) ||
    !(secondaryControl instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    !(industrySelect instanceof HTMLSelectElement) ||
    !(goalSelect instanceof HTMLSelectElement) ||
    !(recommendButton instanceof HTMLButtonElement) ||
    !(recommendationPanel instanceof HTMLElement) ||
    !(recommendationText instanceof HTMLElement) ||
    !(finderStatus instanceof HTMLElement) ||
    !(contactLink instanceof HTMLAnchorElement) ||
    viewportButtons.length !== Object.keys(VIEWPORTS).length ||
    controls.length < 2
  ) return;

  let activeViewport = "desktop";
  let isComparing = false;
  const conceptOrder = Object.keys(DESIGN_CONCEPTS);
  const frameTimeouts = new WeakMap();
  const previewFrames = [primaryFrame, secondaryFrame];
  const cardByFrame = new WeakMap([
    [primaryFrame, primaryCard],
    [secondaryFrame, secondaryCard]
  ]);

  const syncCardState = (frame, state) => {
    frame.dataset.previewState = state;
    const card = cardByFrame.get(frame);
    if (card instanceof HTMLElement) card.dataset.state = state;
  };

  const syncPrimaryChrome = (concept) => {
    root.dataset.activeConcept = concept.id;
    if (counterElement instanceof HTMLElement) {
      counterElement.textContent = `${concept.index} / ${String(conceptOrder.length).padStart(2, "0")}`;
    }
    if (primaryUrlPill instanceof HTMLElement) {
      primaryUrlPill.textContent = `concept / ${concept.id}`;
    }
    for (const tab of dockTabs) {
      if (!(tab instanceof HTMLButtonElement)) continue;
      const isSelected = tab.dataset.showroomTab === concept.id;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.setAttribute("tabindex", isSelected ? "0" : "-1");
    }
    for (const card of galleryCards) {
      if (!(card instanceof HTMLElement) || !card.classList) continue;
      card.classList.toggle("is-active", card.dataset.conceptCard === concept.id);
    }
  };

  const cancelFrameTimeout = (frame) => {
    const timeoutId = frameTimeouts.get(frame);
    if (timeoutId !== undefined) {
      clearTimeout(timeoutId);
      frameTimeouts.delete(frame);
    }
  };

  const armFrameTimeout = (frame) => {
    cancelFrameTimeout(frame);
    const conceptId = frame.dataset.previewConcept;
    if (frame.dataset.previewNearViewport !== "true" || frame.dataset.previewState !== "loading" || !getDesignConcept(conceptId)) return;

    const timeoutId = setTimeout(() => {
      if (frame.dataset.previewState !== "loading" || frame.dataset.previewConcept !== conceptId) return;
      syncCardState(frame, "timeout");
      frameTimeouts.delete(frame);
      updateStatus();
    }, 10000);
    frameTimeouts.set(frame, timeoutId);
  };

  const isNearViewport = (frame) => {
    if (typeof window === "undefined" || typeof frame.getBoundingClientRect !== "function") return false;
    const bounds = frame.getBoundingClientRect();
    const viewportHeight = window.innerHeight || document.documentElement?.clientHeight || 0;
    return bounds.bottom >= -256 && bounds.top <= viewportHeight + 256;
  };

  const markFrameNearViewport = (frame) => {
    frame.dataset.previewNearViewport = "true";
    armFrameTimeout(frame);
  };

  if (typeof IntersectionObserver === "function") {
    const visibilityObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && previewFrames.includes(entry.target)) markFrameNearViewport(entry.target);
      }
    }, { rootMargin: "240px 0px" });
    for (const frame of previewFrames) visibilityObserver.observe(frame);
  } else if (typeof window !== "undefined") {
    // Keep the timeout useful on older browsers without starting it for an offscreen lazy iframe.
    const scanPreviewVisibility = () => {
      for (const frame of previewFrames) {
        if (frame.dataset.previewNearViewport !== "true" && isNearViewport(frame)) markFrameNearViewport(frame);
      }
    };
    window.addEventListener("scroll", scanPreviewVisibility, { passive: true });
    window.addEventListener("resize", scanPreviewVisibility, { passive: true });
    scanPreviewVisibility();
  }

  const hasLoadedExpectedDocument = (frame, concept) => {
    try {
      const expectedUrl = new URL(concept.href, document.baseURI);
      const loadedDocument = frame.contentDocument;
      return loadedDocument?.readyState === "complete" && loadedDocument.URL === expectedUrl.href;
    } catch {
      // Cross-origin or incomplete documents must never be treated as a successful preview.
      return false;
    }
  };

  const setPreview = (conceptId, frame, nameElement, openLink, cardElement) => {
    const concept = getDesignConcept(conceptId);
    if (!concept) return null;

    const currentSource = frame.getAttribute("src");
    if (currentSource !== concept.href || frame.dataset.previewConcept !== concept.id) {
      cancelFrameTimeout(frame);
      syncCardState(frame, "loading");
      frame.dataset.previewConcept = concept.id;
      armFrameTimeout(frame);
      if (currentSource !== concept.href) frame.setAttribute("src", concept.href);
    }
    if (hasLoadedExpectedDocument(frame, concept)) {
      cancelFrameTimeout(frame);
      syncCardState(frame, "loaded");
    }
    frame.title = `Preview concept ${concept.name}`;
    nameElement.textContent = concept.name;
    openLink.href = concept.href;
    openLink.setAttribute("aria-label", `Mở toàn trang concept ${concept.name} trong tab mới`);
    cardElement.dataset.conceptId = concept.id;
    if (frame === primaryFrame) syncPrimaryChrome(concept);
    else if (secondaryUrlPill instanceof HTMLElement) secondaryUrlPill.textContent = `concept / ${concept.id}`;
    return concept;
  };

  const updateStatus = () => {
    const primary = getDesignConcept(primarySelect.value);
    const secondary = getDesignConcept(secondarySelect.value);
    if (!primary) return;

    const describeFrame = (concept, frame) => {
      const state = frame.dataset.previewState || "loading";
      if (state === "error") {
        return `Không xác nhận được trạng thái preview concept ${concept.name}; hãy dùng nút Mở toàn trang.`;
      }
      if (state === "timeout") {
        return `Preview concept ${concept.name} chưa phát tín hiệu tải trong thời gian chờ; hãy dùng nút Mở toàn trang.`;
      }
      if (state === "loaded") {
        return `Preview concept ${concept.name} đã phát tín hiệu tải. Nếu nội dung trống, hãy mở toàn trang.`;
      }
      return `Đang tải preview concept ${concept.name}.`;
    };

    const details = isComparing && secondary
      ? `${describeFrame(primary, primaryFrame)} ${describeFrame(secondary, secondaryFrame)}`
      : describeFrame(primary, primaryFrame);
    status.textContent = `${details} Chế độ ${VIEWPORTS[activeViewport]}.`;
  };

  const setFrameState = (frame, state) => {
    cancelFrameTimeout(frame);
    syncCardState(frame, state);
    updateStatus();
  };

  const handleFrameLoad = (frame) => {
    const concept = getDesignConcept(frame.dataset.previewConcept);
    if (!concept || frame.getAttribute("src") !== concept.href) return;
    if (frame.contentDocument && !hasLoadedExpectedDocument(frame, concept)) return;
    setFrameState(frame, "loaded");
  };

  const setViewport = (viewport) => {
    if (!Object.hasOwn(VIEWPORTS, viewport)) return false;
    activeViewport = viewport;
    root.dataset.viewport = viewport;
    viewportGrid.dataset.viewport = viewport;
    for (const button of viewportButtons) {
      if (!(button instanceof HTMLButtonElement)) continue;
      button.setAttribute("aria-pressed", String(button.dataset.showroomViewport === viewport));
    }
    updateStatus();
    return true;
  };

  const clearRecommendation = () => {
    recommendationPanel.hidden = true;
    recommendationText.textContent = "";
    finderStatus.textContent = "";
    contactLink.removeAttribute("data-contact-context");
    if (contactSummary instanceof HTMLElement) {
      contactSummary.textContent = "";
      contactSummary.hidden = true;
    }
  };

  const updatePrimary = () => {
    const concept = setPreview(primarySelect.value, primaryFrame, primaryName, primaryOpen, primaryCard);
    if (!concept) {
      primarySelect.value = primaryCard.dataset.conceptId || "interior";
      finderStatus.textContent = "Không tìm thấy mẫu đã chọn; lựa chọn trước đó được giữ nguyên.";
      return false;
    }
    updateStatus();
    return true;
  };

  const updateSecondary = () => {
    let conceptId = secondarySelect.value;
    if (conceptId === primarySelect.value) {
      conceptId = Object.keys(DESIGN_CONCEPTS).find((candidate) => candidate !== primarySelect.value) ?? "store";
      secondarySelect.value = conceptId;
    }

    const concept = setPreview(conceptId, secondaryFrame, secondaryName, secondaryOpen, secondaryCard);
    if (!concept) {
      secondarySelect.value = secondaryCard.dataset.conceptId || "store";
      finderStatus.textContent = "Không tìm thấy mẫu so sánh; lựa chọn trước đó được giữ nguyên.";
      return false;
    }
    updateStatus();
    return true;
  };

  primaryFrame.addEventListener("load", () => handleFrameLoad(primaryFrame));
  primaryFrame.addEventListener("error", () => setFrameState(primaryFrame, "error"));
  secondaryFrame.addEventListener("load", () => handleFrameLoad(secondaryFrame));
  secondaryFrame.addEventListener("error", () => setFrameState(secondaryFrame, "error"));

  const initialPrimary = getDesignConcept(primarySelect.value) ?? DESIGN_CONCEPTS.interior;
  const initialSecondary = getDesignConcept(secondarySelect.value) ?? DESIGN_CONCEPTS.store;
  primarySelect.value = initialPrimary.id;
  secondarySelect.value = initialSecondary.id;
  setPreview(initialPrimary.id, primaryFrame, primaryName, primaryOpen, primaryCard);
  secondaryName.textContent = initialSecondary.name;
  secondaryOpen.href = initialSecondary.href;
  secondaryOpen.setAttribute("aria-label", `Mở toàn trang concept ${initialSecondary.name} trong tab mới`);
  secondaryCard.dataset.conceptId = initialSecondary.id;
  secondaryFrame.title = `Preview concept ${initialSecondary.name}`;
  // Leave the second document unloaded until the visitor explicitly enables comparison.
  setViewport(Object.hasOwn(VIEWPORTS, root.dataset.viewport) ? root.dataset.viewport : "desktop");
  viewportGrid.dataset.comparing = "false";
  secondarySelect.disabled = true;
  secondaryControl.hidden = true;
  secondaryCard.hidden = true;

  const selectPrimaryConcept = (conceptId, { scrollToStage = false } = {}) => {
    const concept = getDesignConcept(conceptId);
    if (!concept) return false;
    clearRecommendation();
    primarySelect.value = concept.id;
    const updated = updatePrimary();
    if (updated && isComparing && secondarySelect.value === primarySelect.value) updateSecondary();
    if (updated && scrollToStage && typeof root.scrollIntoView === "function") {
      const prefersReducedMotion = typeof window !== "undefined"
        && typeof window.matchMedia === "function"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      root.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
    }
    return updated;
  };

  primarySelect.addEventListener("change", () => {
    clearRecommendation();
    const updated = updatePrimary();
    if (updated && isComparing && secondarySelect.value === primarySelect.value) updateSecondary();
  });
  secondarySelect.addEventListener("change", updateSecondary);

  for (const tab of dockTabs) {
    if (!(tab instanceof HTMLButtonElement)) continue;
    tab.addEventListener("click", () => selectPrimaryConcept(tab.dataset.showroomTab));
    tab.addEventListener("keydown", (event) => {
      const currentIndex = dockTabs.indexOf(tab);
      if (currentIndex === -1) return;
      let targetIndex = -1;
      if (event.key === "ArrowRight") targetIndex = (currentIndex + 1) % dockTabs.length;
      else if (event.key === "ArrowLeft") targetIndex = (currentIndex - 1 + dockTabs.length) % dockTabs.length;
      else if (event.key === "Home") targetIndex = 0;
      else if (event.key === "End") targetIndex = dockTabs.length - 1;
      if (targetIndex === -1) return;
      event.preventDefault();
      const nextTab = dockTabs[targetIndex];
      if (nextTab instanceof HTMLButtonElement) {
        selectPrimaryConcept(nextTab.dataset.showroomTab);
        if (typeof nextTab.focus === "function") nextTab.focus();
      }
    });
  }

  for (const button of stepButtons) {
    if (!(button instanceof HTMLButtonElement)) continue;
    button.addEventListener("click", () => {
      const currentIndex = conceptOrder.indexOf(primarySelect.value);
      const baseIndex = currentIndex === -1 ? 0 : currentIndex;
      const delta = button.dataset.showroomStep === "prev" ? -1 : 1;
      const nextId = conceptOrder[(baseIndex + delta + conceptOrder.length) % conceptOrder.length];
      selectPrimaryConcept(nextId);
    });
  }

  for (const button of galleryStageButtons) {
    if (!(button instanceof HTMLButtonElement)) continue;
    button.addEventListener("click", () => selectPrimaryConcept(button.dataset.loadConcept, { scrollToStage: true }));
  }

  for (const button of viewportButtons) {
    if (!(button instanceof HTMLButtonElement)) continue;
    button.addEventListener("click", () => setViewport(button.dataset.showroomViewport));
  }

  compareControl.addEventListener("click", () => {
    isComparing = compareControl.getAttribute("aria-pressed") !== "true";
    compareControl.setAttribute("aria-pressed", String(isComparing));
    compareControl.setAttribute("aria-label", isComparing ? "Ẩn so sánh hai concept" : "So sánh hai concept");
    viewportGrid.dataset.comparing = String(isComparing);
    secondarySelect.disabled = !isComparing;
    secondaryControl.hidden = !isComparing;
    secondaryCard.hidden = !isComparing;
    updateStatus();
    if (isComparing) updateSecondary();
  });

  industrySelect.addEventListener("change", clearRecommendation);
  goalSelect.addEventListener("change", clearRecommendation);
  recommendButton.addEventListener("click", () => {
    const recommendation = recommendConcept(industrySelect.value, goalSelect.value);
    if (!recommendation) {
      clearRecommendation();
      finderStatus.textContent = "Chọn ngành nghề và mục tiêu hợp lệ để nhận gợi ý.";
      return;
    }

    const { concept, industryLabel, goalLabel } = recommendation;
    clearRecommendation();
    primarySelect.value = concept.id;
    updatePrimary();
    if (isComparing && secondarySelect.value === primarySelect.value) updateSecondary();
    recommendationText.textContent = `${concept.name} — concept gần nhất trong thư viện cho ${industryLabel}, với mục tiêu ${goalLabel}.`;
    finderStatus.textContent = `Đã chọn gợi ý ${concept.name}. Preview đã cập nhật.`;
    recommendationPanel.hidden = false;

    const handoff = `Ngành: ${industryLabel}; mục tiêu: ${goalLabel}; concept tham khảo: ${concept.name}`;
    contactLink.dataset.contactContext = handoff;
    if (contactSummary instanceof HTMLElement) {
      contactSummary.textContent = `Lựa chọn từ showroom: ${concept.name} · ${industryLabel} · ${goalLabel}.`;
      contactSummary.hidden = false;
    }
  });

  for (const control of controls) control.removeAttribute("hidden");
  root.dataset.ready = "true";
  updateStatus();
}

mountShowroom();
