"use strict";

document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-toggle");
const menuCloseButton = document.querySelector(".menu-close");
const menuShell = document.querySelector("#mobile-menu-dialog");
const navigation = document.querySelector("#primary-navigation");
const mobileNavigation = window.matchMedia("(max-width: 760px)");
const mainContent = document.querySelector("main");
const pageFooter = document.querySelector(".site-footer");
const skipLink = document.querySelector(".skip-link");
const headerBrand = document.querySelector(".header-inner > .brand");

function setMenuOpen(open, restoreFocus = false) {
  if (!(menuButton instanceof HTMLButtonElement) || !(menuCloseButton instanceof HTMLButtonElement) || !(menuShell instanceof HTMLElement) || !(navigation instanceof HTMLElement)) return;

  const isMobile = mobileNavigation.matches;
  const shouldOpen = open && isMobile;
  menuButton.setAttribute("aria-expanded", String(shouldOpen));
  menuButton.setAttribute("aria-label", shouldOpen ? "Đóng menu" : "Mở menu");
  menuShell.classList.toggle("is-open", shouldOpen);
  menuShell.setAttribute("aria-hidden", String(isMobile && !shouldOpen));
  if (shouldOpen) {
    menuShell.setAttribute("role", "dialog");
    menuShell.setAttribute("aria-modal", "true");
    menuShell.setAttribute("aria-label", "Menu điều hướng");
  } else {
    menuShell.removeAttribute("role");
    menuShell.removeAttribute("aria-modal");
    menuShell.removeAttribute("aria-label");
  }

  document.body.classList.toggle("menu-open", shouldOpen);
  for (const background of [mainContent, pageFooter, skipLink, headerBrand, menuButton]) {
    if (background instanceof HTMLElement) background.inert = shouldOpen;
  }

  if (restoreFocus && !shouldOpen) menuButton.focus();
}

if (menuButton instanceof HTMLButtonElement && menuCloseButton instanceof HTMLButtonElement && menuShell instanceof HTMLElement && navigation instanceof HTMLElement) {
  setMenuOpen(false);

  menuCloseButton.addEventListener("click", () => setMenuOpen(false, true));

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
    if (!isOpen && mobileNavigation.matches) navigation.querySelector("a")?.focus();
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) setMenuOpen(false, true);
  });

  document.addEventListener("keydown", (event) => {
    if (menuButton.getAttribute("aria-expanded") !== "true" || !mobileNavigation.matches) return;

    if (event.key === "Escape") {
      setMenuOpen(false, true);
      return;
    }

    if (event.key !== "Tab") return;
    const focusableControls = [menuCloseButton, ...navigation.querySelectorAll("a[href]")];
    const firstControl = focusableControls[0];
    const lastControl = focusableControls[focusableControls.length - 1];
    if (event.shiftKey && document.activeElement === firstControl) {
      event.preventDefault();
      lastControl.focus();
    } else if (!event.shiftKey && document.activeElement === lastControl) {
      event.preventDefault();
      firstControl.focus();
    }
  });

  mobileNavigation.addEventListener("change", () => setMenuOpen(false));
}

for (const yearElement of document.querySelectorAll("[data-year]")) {
  yearElement.textContent = String(new Date().getFullYear());
}

const planSelectionCards = document.querySelectorAll("[data-plan-select]");
const planSelectionStatus = document.querySelector("#plan-selection-status");
const contactPlanSummary = document.querySelector("#contact-selected-plan");
const contactOpenButton = document.querySelector("[data-open-contact]");

function selectPlan(selectedCard) {
  if (!(selectedCard instanceof HTMLAnchorElement) || !(planSelectionStatus instanceof HTMLElement)) return;
  const planName = selectedCard.dataset.planSelect?.trim();
  if (!planName) return;

  for (const card of planSelectionCards) {
    if (!(card instanceof HTMLAnchorElement)) continue;
    const isSelected = card === selectedCard;
    card.classList.toggle("is-selected", isSelected);
    if (isSelected) card.setAttribute("aria-current", "true");
    else card.removeAttribute("aria-current");
    const ctaLabel = card.querySelector(".price-card-cta > span:first-child");
    if (ctaLabel instanceof HTMLElement) {
      ctaLabel.textContent = isSelected ? "Đang chọn · Tới liên hệ" : "Chọn gói này";
    }
  }

  if (contactPlanSummary instanceof HTMLElement) {
    contactPlanSummary.textContent = `Gói bạn đang quan tâm: ${planName}`;
    contactPlanSummary.hidden = false;
  }
  if (contactOpenButton instanceof HTMLAnchorElement) {
    contactOpenButton.dataset.contactPlan = planName;
    window.setTimeout(() => contactOpenButton.focus({ preventScroll: true }), 0);
  }

  planSelectionStatus.textContent = `Đã chọn gói ${planName}. Đang chuyển tới phần liên hệ.`;
  if (typeof syncEstimatorFromPlan === "function") syncEstimatorFromPlan(planName);
}

for (const card of planSelectionCards) {
  if (card instanceof HTMLAnchorElement) card.addEventListener("click", () => selectPlan(card));
}

const workCarousel = document.querySelector("#work-carousel");
const workPrevButton = document.querySelector('[data-work-scroll="prev"]');
const workNextButton = document.querySelector('[data-work-scroll="next"]');
const workProgressBar = document.querySelector("[data-carousel-progress]");

if (workCarousel instanceof HTMLElement && workPrevButton instanceof HTMLButtonElement && workNextButton instanceof HTMLButtonElement) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const updateCarouselButtons = () => {
    const scrollableWidth = Math.max(0, workCarousel.scrollWidth - workCarousel.clientWidth);
    const maxScrollLeft = Math.max(0, scrollableWidth - 4);
    workPrevButton.disabled = workCarousel.scrollLeft <= 4;
    workNextButton.disabled = workCarousel.scrollLeft >= maxScrollLeft;
    if (workProgressBar instanceof HTMLElement) {
      const progress = scrollableWidth > 0 ? Math.min(1, Math.max(0, workCarousel.scrollLeft / scrollableWidth)) : 1;
      workProgressBar.style.transform = `scaleX(${Math.max(0.16, progress).toFixed(4)})`;
    }
  };

  const scrollByCard = (direction) => {
    const firstCard = workCarousel.querySelector(".work-card");
    const step = firstCard instanceof HTMLElement ? firstCard.getBoundingClientRect().width + 20 : 340;
    workCarousel.scrollBy({
      left: direction * step,
      behavior: reducedMotion.matches ? "auto" : "smooth"
    });
  };

  workPrevButton.addEventListener("click", () => scrollByCard(-1));
  workNextButton.addEventListener("click", () => scrollByCard(1));
  workCarousel.addEventListener("scroll", updateCarouselButtons, { passive: true });
  window.addEventListener("resize", updateCarouselButtons, { passive: true });
  updateCarouselButtons();

  const hoverPointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let glideVelocity = 0;
  let glideFrameId = 0;

  const stopGlide = () => {
    glideVelocity = 0;
    if (glideFrameId) {
      window.cancelAnimationFrame(glideFrameId);
      glideFrameId = 0;
    }
    workCarousel.classList.remove("is-gliding");
  };

  const stepGlide = () => {
    if (Math.abs(glideVelocity) < 0.15) {
      stopGlide();
      return;
    }

    const maxScrollLeft = Math.max(0, workCarousel.scrollWidth - workCarousel.clientWidth);
    const previousScrollLeft = workCarousel.scrollLeft;
    workCarousel.scrollLeft = Math.min(maxScrollLeft, Math.max(0, previousScrollLeft + glideVelocity));
    const didScroll = Math.abs(workCarousel.scrollLeft - previousScrollLeft) >= 0.5;
    const reachedScrollBoundary = (glideVelocity < 0 && workCarousel.scrollLeft <= 0)
      || (glideVelocity > 0 && workCarousel.scrollLeft >= maxScrollLeft);

    // Stop instead of scheduling frames forever when the browser clamps scrollLeft at an edge.
    if (!didScroll || reachedScrollBoundary) {
      stopGlide();
      return;
    }
    glideFrameId = window.requestAnimationFrame(stepGlide);
  };

  workCarousel.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse" || !hoverPointer.matches || reducedMotion.matches) return;
    const rect = workCarousel.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = (event.clientX - rect.left) / rect.width;
    const maxSpeed = 7.5;

    if (ratio > 0.62) {
      glideVelocity = ((ratio - 0.62) / 0.38) * maxSpeed;
    } else if (ratio < 0.38) {
      glideVelocity = -((0.38 - ratio) / 0.38) * maxSpeed;
    } else {
      glideVelocity = 0;
    }

    if (Math.abs(glideVelocity) >= 0.15) {
      workCarousel.classList.add("is-gliding");
      if (!glideFrameId) glideFrameId = window.requestAnimationFrame(stepGlide);
    } else {
      stopGlide();
    }
  });

  workCarousel.addEventListener("pointerleave", stopGlide);
  workCarousel.addEventListener("pointerdown", stopGlide);

  /* --- Concept Category Filter + Live Counter --- */
  const filterButtons = [...document.querySelectorAll("[data-concept-filter]")].filter((node) => node instanceof HTMLButtonElement);
  const conceptCards = [...workCarousel.querySelectorAll(".work-card[data-category]")].filter((node) => node instanceof HTMLElement);
  const conceptCount = document.querySelector("[data-concept-count]");
  const allowedCategories = new Set(["all", "space", "commerce", "tech"]);

  const applyConceptFilter = (category) => {
    const safeCategory = allowedCategories.has(category) ? category : "all";
    let visibleCount = 0;
    for (const card of conceptCards) {
      const matches = safeCategory === "all" || card.dataset.category === safeCategory;
      card.classList.toggle("is-filtered-out", !matches);
      card.classList.remove("is-filter-enter");
      if (matches) {
        visibleCount += 1;
        card.classList.add("is-visible");
        if (!reducedMotion.matches) {
          void card.offsetWidth;
          card.classList.add("is-filter-enter");
        }
      }
    }
    for (const btn of filterButtons) {
      const isActive = btn.dataset.conceptFilter === safeCategory;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    }
    if (conceptCount instanceof HTMLElement) {
      conceptCount.textContent = `Hiển thị ${visibleCount} / ${conceptCards.length} concept`;
    }
    workCarousel.scrollTo({ left: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
    window.requestAnimationFrame(updateCarouselButtons);
  };

  for (const btn of filterButtons) {
    btn.addEventListener("click", () => applyConceptFilter(btn.dataset.conceptFilter || "all"));
  }
}

/* --- Scroll reading progress, header elevation, scroll-spy, hero parallax, quick-dock & spotlights --- */
const siteHeader = document.querySelector(".site-header");
const scrollProgressBar = document.querySelector("[data-scroll-progress]");
const quickDock = document.querySelector("[data-quick-dock]");
const scrollTopButton = document.querySelector("[data-scroll-top]");
const parallaxFrames = [...document.querySelectorAll("[data-parallax]")].filter((node) => node instanceof HTMLElement);
const navSectionLinks = [...document.querySelectorAll("#primary-navigation > a[href^='#']:not(.button)")].filter((node) => node instanceof HTMLAnchorElement);
const spySections = navSectionLinks
  .map((link) => {
    const id = link.getAttribute("href")?.slice(1);
    const section = id ? document.getElementById(id) : null;
    return section instanceof HTMLElement ? { link, section } : null;
  })
  .filter((item) => item !== null);
const revealTargets = [...document.querySelectorAll("[data-reveal]")].filter((node) => node instanceof HTMLElement);
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const desktopParallaxQuery = window.matchMedia("(min-width: 1025px)");

let scrollTicking = false;
const syncScrollProgress = () => {
  scrollTicking = false;
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  if (siteHeader instanceof HTMLElement) {
    siteHeader.classList.toggle("is-scrolled", scrollY > 12);
  }
  if (scrollProgressBar instanceof HTMLElement) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  if (quickDock instanceof HTMLElement) {
    const contactEl = document.getElementById("brief");
    const nearBottom = contactEl instanceof HTMLElement
      ? (scrollY + window.innerHeight) >= (contactEl.offsetTop + 120)
      : false;
    quickDock.classList.toggle("is-visible", scrollY > 560 && !nearBottom);
  }
  if (parallaxFrames.length > 0 && desktopParallaxQuery.matches && !motionQuery.matches) {
    const clamped = Math.min(600, Math.max(0, scrollY));
    const factor = clamped / 600;
    for (const frame of parallaxFrames) {
      const slot = Number(frame.dataset.parallax || "0");
      const offset = slot === 2 ? factor * -14 : factor * 10;
      frame.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    }
  }
  if (spySections.length > 0) {
    const probeY = scrollY + 180;
    let activeLink = null;
    for (const { link, section } of spySections) {
      if (section.offsetTop <= probeY) activeLink = link;
    }
    for (const { link } of spySections) {
      const isActive = link === activeLink;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
};

const requestScrollSync = () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(syncScrollProgress);
};

window.addEventListener("scroll", requestScrollSync, { passive: true });
window.addEventListener("resize", requestScrollSync, { passive: true });
syncScrollProgress();

if (scrollTopButton instanceof HTMLButtonElement) {
  scrollTopButton.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: motionQuery.matches ? "auto" : "smooth" });
  });
}

if (revealTargets.length > 0) {
  if (motionQuery.matches || typeof IntersectionObserver !== "function") {
    for (const target of revealTargets) target.classList.add("is-visible");
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
    for (const target of revealTargets) revealObserver.observe(target);
  }
}

if (finePointerQuery.matches && !motionQuery.matches) {
  for (const magnetic of document.querySelectorAll("[data-magnetic]")) {
    if (!(magnetic instanceof HTMLElement)) continue;
    magnetic.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = magnetic.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const offsetX = ((event.clientX - rect.left) / rect.width - 0.5) * 10;
      const offsetY = ((event.clientY - rect.top) / rect.height - 0.5) * 7;
      magnetic.style.setProperty("--mag-x", `${offsetX.toFixed(1)}px`);
      magnetic.style.setProperty("--mag-y", `${offsetY.toFixed(1)}px`);
    }, { passive: true });
    magnetic.addEventListener("pointerleave", () => {
      magnetic.style.setProperty("--mag-x", "0px");
      magnetic.style.setProperty("--mag-y", "0px");
    });
  }

  for (const spot of document.querySelectorAll("[data-spotlight]")) {
    if (!(spot instanceof HTMLElement)) continue;
    spot.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = spot.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      spot.style.setProperty("--spot-x", `${(event.clientX - rect.left).toFixed(1)}px`);
      spot.style.setProperty("--spot-y", `${(event.clientY - rect.top).toFixed(1)}px`);
      spot.style.setProperty("--spot-alpha", "1");
    }, { passive: true });
    spot.addEventListener("pointerleave", () => {
      spot.style.setProperty("--spot-alpha", "0");
    });
  }

  for (const tiltCard of document.querySelectorAll("[data-tilt]")) {
    if (!(tiltCard instanceof HTMLElement)) continue;
    const frame = tiltCard.querySelector(".hero-photo-frame");
    if (!(frame instanceof HTMLElement)) continue;
    tiltCard.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = frame.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      frame.style.setProperty("--tilt-x", `${(-ny * 4.5).toFixed(2)}deg`);
      frame.style.setProperty("--tilt-y", `${(nx * 4.5).toFixed(2)}deg`);
    }, { passive: true });
    tiltCard.addEventListener("pointerleave", () => {
      frame.style.setProperty("--tilt-x", "0deg");
      frame.style.setProperty("--tilt-y", "0deg");
    });
  }
}

/* --- Interactive Scope & Budget Estimator (No Form, Pure In-Memory State) --- */
let syncEstimatorFromPlan = null;
const estimatorRoot = document.querySelector("[data-estimator]");
if (estimatorRoot instanceof HTMLElement) {
  const planButtons = [...estimatorRoot.querySelectorAll("[data-est-plan]")].filter((node) => node instanceof HTMLButtonElement);
  const addonButtons = [...estimatorRoot.querySelectorAll("[data-est-addon]")].filter((node) => node instanceof HTMLButtonElement);
  const totalEl = estimatorRoot.querySelector("[data-est-total]");
  const daysEl = estimatorRoot.querySelector("[data-est-days-output]");
  const breakdownEl = estimatorRoot.querySelector("[data-est-breakdown]");
  const receiptEl = estimatorRoot.querySelector("[data-est-receipt]");
  const resetBtn = estimatorRoot.querySelector("[data-est-reset]");
  const applyLink = estimatorRoot.querySelector("[data-est-apply]");
  const copyBtn = estimatorRoot.querySelector("[data-est-copy]");
  const statusEl = estimatorRoot.querySelector("[data-est-status]");

  let displayedTotal = 9.9;
  let totalAnimFrame = 0;

  const formatMillions = (value) => value.toFixed(1).replace(".", ",");

  const getEstimatorState = () => {
    const activePlan = planButtons.find((btn) => btn.getAttribute("aria-pressed") === "true") || planButtons[0];
    const planName = activePlan?.dataset.estPlan || "Website doanh nghiệp";
    const basePrice = Number.parseFloat(activePlan?.dataset.estPrice || "9.9") || 9.9;
    const baseMinDays = Number.parseInt(activePlan?.dataset.estDaysMin || "10", 10) || 10;
    const baseMaxDays = Number.parseInt(activePlan?.dataset.estDaysMax || "14", 10) || 14;
    const selectedAddons = addonButtons.filter((btn) => btn.getAttribute("aria-pressed") === "true");
    const addonsPrice = selectedAddons.reduce((sum, btn) => sum + (Number.parseFloat(btn.dataset.estPrice || "0") || 0), 0);
    const addonsDays = selectedAddons.reduce((sum, btn) => sum + (Number.parseInt(btn.dataset.estDays || "0", 10) || 0), 0);
    const total = Number((basePrice + addonsPrice).toFixed(1));
    const minDays = baseMinDays + addonsDays;
    const maxDays = baseMaxDays + addonsDays;
    const addonItems = selectedAddons
      .map((btn) => ({
        name: btn.dataset.estAddon || "",
        price: Number.parseFloat(btn.dataset.estPrice || "0") || 0
      }))
      .filter((item) => item.name);
    const addonNames = addonItems.map((item) => item.name);
    return { planName, basePrice, total, minDays, maxDays, addonNames, addonItems };
  };

  const animateTotal = (targetValue) => {
    if (!(totalEl instanceof HTMLElement)) return;
    if (totalAnimFrame) window.cancelAnimationFrame(totalAnimFrame);
    if (motionQuery.matches) {
      displayedTotal = targetValue;
      totalEl.textContent = formatMillions(targetValue);
      return;
    }
    const startValue = displayedTotal;
    const startTime = performance.now();
    const duration = 260;
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      displayedTotal = startValue + (targetValue - startValue) * eased;
      totalEl.textContent = formatMillions(displayedTotal);
      if (progress < 1) totalAnimFrame = window.requestAnimationFrame(tick);
      else {
        displayedTotal = targetValue;
        totalEl.textContent = formatMillions(targetValue);
        totalAnimFrame = 0;
      }
    };
    totalAnimFrame = window.requestAnimationFrame(tick);
  };

  const renderEstimator = () => {
    const state = getEstimatorState();
    animateTotal(state.total);
    if (daysEl instanceof HTMLElement) {
      daysEl.textContent = `${state.minDays}–${state.maxDays} ngày làm việc`;
    }
    if (breakdownEl instanceof HTMLElement) {
      breakdownEl.textContent = state.addonNames.length > 0
        ? `${state.planName} + ${state.addonNames.join(" + ")}`
        : `${state.planName} (gói cơ bản)`;
    }
    if (receiptEl instanceof HTMLElement) {
      const makeRow = (label, priceText, isAddon) => {
        const li = document.createElement("li");
        if (isAddon) li.className = "is-addon";
        const span = document.createElement("span");
        span.textContent = label;
        const strong = document.createElement("strong");
        strong.textContent = priceText;
        li.append(span, strong);
        return li;
      };
      const rows = [
        makeRow(state.planName, `${formatMillions(state.basePrice)} tr`, false),
        ...state.addonItems.map((item) => makeRow(`+ ${item.name}`, `+${formatMillions(item.price)} tr`, true))
      ];
      receiptEl.replaceChildren(...rows);
    }
    if (resetBtn instanceof HTMLButtonElement) {
      resetBtn.hidden = state.addonItems.length === 0;
    }
    if (statusEl instanceof HTMLElement) statusEl.textContent = "";
  };

  if (resetBtn instanceof HTMLButtonElement) {
    resetBtn.addEventListener("click", () => {
      for (const addon of addonButtons) addon.setAttribute("aria-pressed", "false");
      renderEstimator();
    });
  }

  syncEstimatorFromPlan = (planName) => {
    const match = planButtons.find((btn) => btn.dataset.estPlan === planName);
    if (!match) return;
    for (const btn of planButtons) {
      const isSelected = btn === match;
      btn.classList.toggle("is-active", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
    }
    renderEstimator();
  };

  for (const btn of planButtons) {
    btn.addEventListener("click", () => {
      for (const other of planButtons) {
        const isSelected = other === btn;
        other.classList.toggle("is-active", isSelected);
        other.setAttribute("aria-pressed", String(isSelected));
      }
      renderEstimator();
    });
  }

  for (const addon of addonButtons) {
    addon.addEventListener("click", () => {
      const next = addon.getAttribute("aria-pressed") !== "true";
      addon.setAttribute("aria-pressed", String(next));
      renderEstimator();
    });
  }

  if (applyLink instanceof HTMLAnchorElement) {
    applyLink.addEventListener("click", () => {
      const state = getEstimatorState();
      const summary = state.addonNames.length > 0
        ? `${state.planName} + ${state.addonNames.join(", ")} (ước tính ${formatMillions(state.total)} tr · ${state.minDays}–${state.maxDays} ngày)`
        : `${state.planName} (ước tính ${formatMillions(state.total)} tr · ${state.minDays}–${state.maxDays} ngày)`;
      if (contactPlanSummary instanceof HTMLElement) {
        contactPlanSummary.textContent = `Cấu hình bạn đang quan tâm: ${summary}`;
        contactPlanSummary.hidden = false;
      }
      if (contactOpenButton instanceof HTMLAnchorElement) {
        contactOpenButton.dataset.contactPlan = summary;
      }
    });
  }

  if (copyBtn instanceof HTMLButtonElement) {
    copyBtn.addEventListener("click", async () => {
      const state = getEstimatorState();
      const addonsText = state.addonNames.length > 0 ? ` + ${state.addonNames.join(", ")}` : "";
      const clipText = `Mở Web Studio — Quan tâm gói ${state.planName}${addonsText} (ước tính ${formatMillions(state.total)} triệu, dự kiến ${state.minDays}–${state.maxDays} ngày).`;
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
          throw new Error("clipboard unavailable");
        }
        await navigator.clipboard.writeText(clipText);
        if (statusEl instanceof HTMLElement) statusEl.textContent = "Đã sao chép tóm tắt — bạn có thể dán trực tiếp vào Zalo.";
      } catch {
        if (statusEl instanceof HTMLElement) statusEl.textContent = "Trình duyệt chưa cấp quyền sao chép — hãy bấm chuyển xuống liên hệ.";
      }
    });
  }

  renderEstimator();
}

/* --- Interactive 4-Step Process Deliverable Inspector --- */
const processSteps = [...document.querySelectorAll("[data-process-step]")].filter((node) => node instanceof HTMLElement);
const processProgress = document.querySelector("[data-process-progress]");
const processPanel = document.querySelector("[data-process-panel]");
const processKicker = document.querySelector("[data-process-kicker]");
const processHeading = document.querySelector("[data-process-heading]");
const processList = document.querySelector("[data-process-list]");

if (processSteps.length === 4 && processKicker instanceof HTMLElement && processHeading instanceof HTMLElement && processList instanceof HTMLElement) {
  const PROCESS_DETAILS = Object.freeze([
    Object.freeze({
      kicker: "HẠNG MỤC BƯỚC 01 — KHẢO SÁT",
      heading: "Tài liệu định hướng & cấu trúc nội dung sơ bộ",
      items: [
        "Xác định mục tiêu chuyển đổi và nhóm khách hàng chính",
        "Đề xuất sơ đồ trang (sitemap) phù hợp ngành nghề",
        "Danh sách nội dung & hình ảnh doanh nghiệp cần chuẩn bị"
      ]
    }),
    Object.freeze({
      kicker: "HẠNG MỤC BƯỚC 02 — CHỐT PHẠM VI",
      heading: "Báo giá minh bạch & lộ trình từng mốc duyệt",
      items: [
        "Xác nhận chi phí trọn gói, không phát sinh ẩn",
        "Lịch trình rõ ngày duyệt giao diện & ngày bàn giao",
        "Điều khoản rõ ràng về quyền sở hữu mã nguồn & tài khoản"
      ]
    }),
    Object.freeze({
      kicker: "HẠNG MỤC BƯỚC 03 — THIẾT KẾ & LẬP TRÌNH",
      heading: "Bản xem trước trực tuyến trên điện thoại & máy tính",
      items: [
        "Thiết kế giao diện riêng theo màu sắc & nhịp chữ thương hiệu",
        "Lập trình mã nguồn sạch, tối ưu tốc độ tải & SEO on-page",
        "Gửi link kiểm thử trực tiếp để góp ý chỉnh sửa theo từng vòng"
      ]
    }),
    Object.freeze({
      kicker: "HẠNG MỤC BƯỚC 04 — KIỂM TRA & BÀN GIAO",
      heading: "Kiểm thử đa thiết bị & bàn giao toàn quyền vận hành",
      items: [
        "Kiểm tra hiển thị trên iOS, Android, tablet và desktop",
        "Cấu hình tên miền, HTTPS và tối ưu ảnh trước khi mở chính thức",
        "Bàn giao mã nguồn, tài khoản quản trị và hướng dẫn sử dụng"
      ]
    })
  ]);

  const setProcessStep = (index) => {
    const safeIndex = Math.min(PROCESS_DETAILS.length - 1, Math.max(0, index));
    const detail = PROCESS_DETAILS[safeIndex];
    for (let i = 0; i < processSteps.length; i += 1) {
      const stepEl = processSteps[i];
      const isActive = i === safeIndex;
      stepEl.classList.toggle("is-active", isActive);
      const trigger = stepEl.querySelector(".process-trigger");
      if (trigger instanceof HTMLButtonElement) trigger.setAttribute("aria-pressed", String(isActive));
    }
    if (processProgress instanceof HTMLElement) {
      processProgress.style.transform = `scaleX(${((safeIndex + 1) / PROCESS_DETAILS.length).toFixed(2)})`;
    }
    if (processPanel instanceof HTMLElement && !motionQuery.matches) {
      processPanel.classList.remove("is-swapping");
      void processPanel.offsetWidth;
      processPanel.classList.add("is-swapping");
    }
    processKicker.textContent = detail.kicker;
    processHeading.textContent = detail.heading;
    processList.replaceChildren(
      ...detail.items.map((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        return li;
      })
    );
  };

  for (const stepEl of processSteps) {
    const trigger = stepEl.querySelector(".process-trigger");
    const stepIndex = Number.parseInt(stepEl.dataset.processStep || "0", 10);
    if (trigger instanceof HTMLButtonElement) {
      trigger.addEventListener("click", () => setProcessStep(stepIndex));
    }
  }
}

/* --- Interactive Technical Capabilities & Handover Tab Switcher --- */
const techTabs = [...document.querySelectorAll("[data-tech-tab]")].filter((node) => node instanceof HTMLButtonElement);
const techPanel = document.querySelector("[data-tech-panel]");

if (techTabs.length === 3 && techPanel instanceof HTMLElement) {
  const TECH_GROUPS = Object.freeze([
    Object.freeze([
      Object.freeze({ badge: "PERFORMANCE", title: "Tải trang nhanh & font tự host", desc: "Nạp trực tiếp font Việt hóa tối ưu dung lượng, ảnh nén chuẩn và hạn chế tối đa thư viện thừa để website phản hồi tức thì." }),
      Object.freeze({ badge: "RESPONSIVE", title: "Chuẩn tỷ lệ từ di động đến 4K", desc: "Hệ lưới linh hoạt, cỡ chữ tự co giãn mượt mà và vùng bấm ngón tay chuẩn trên iOS, Android, máy tính bảng và desktop." }),
      Object.freeze({ badge: "MOTION", title: "Chuyển động 60fps tôn trọng người dùng", desc: "Mọi hiệu ứng đều chạy bằng GPU transform/opacity và tự động giảm chuyển động khi thiết bị bật chế độ giảm động." })
    ]),
    Object.freeze([
      Object.freeze({ badge: "SECURITY", title: "Header bảo mật & CSP nghiêm ngặt", desc: "Cấu hình sẵn Content-Security-Policy, HSTS, X-Frame-Options và kiểm soát nghiêm dữ liệu đầu vào theo chuẩn triển khai quốc tế." }),
      Object.freeze({ badge: "SEO ON-PAGE", title: "HTML ngữ nghĩa & dữ liệu chia sẻ chuẩn", desc: "Cấu trúc thẻ heading mạch lạc, thẻ mô tả, OpenGraph hiển thị đẹp khi gửi link qua Zalo/Facebook và dễ dàng lập chỉ mục." }),
      Object.freeze({ badge: "CLEAN CODE", title: "Mã nguồn gọn, dễ bảo trì & nâng cấp", desc: "Không phụ thuộc plugin nặng dễ xung đột — bất kỳ kỹ sư nào cũng có thể đọc hiểu và mở rộng thêm tính năng về sau." })
    ]),
    Object.freeze([
      Object.freeze({ badge: "OWNERSHIP", title: "Toàn quyền sở hữu mã nguồn & tài khoản", desc: "Tên miền, hosting, mã nguồn và tài khoản quản trị đứng tên trực tiếp doanh nghiệp — minh bạch ngay từ hợp đồng." }),
      Object.freeze({ badge: "QA MATRIX", title: "Kiểm thử đa thiết bị trước khi ra mắt", desc: "Rà soát hiển thị, liên kết, tốc độ tải ảnh và luồng liên hệ thực tế trên điện thoại & máy tính trước khi bàn giao." }),
      Object.freeze({ badge: "HANDOVER", title: "Hướng dẫn vận hành ngắn gọn, dễ dùng", desc: "Kèm tài liệu hướng dẫn cập nhật nội dung, hình ảnh và hỗ trợ kỹ thuật sau bàn giao theo phạm vi hai bên thống nhất." })
    ])
  ]);

  const setTechTab = (index) => {
    const safeIndex = Math.min(TECH_GROUPS.length - 1, Math.max(0, index));
    for (let i = 0; i < techTabs.length; i += 1) {
      const isSelected = i === safeIndex;
      techTabs[i].classList.toggle("is-active", isSelected);
      techTabs[i].setAttribute("aria-selected", String(isSelected));
    }
    const cards = TECH_GROUPS[safeIndex].map((item) => {
      const article = document.createElement("article");
      article.className = "tech-card";
      const badge = document.createElement("span");
      badge.className = "tech-badge";
      badge.textContent = item.badge;
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      const para = document.createElement("p");
      para.textContent = item.desc;
      article.append(badge, heading, para);
      return article;
    });
    if (!motionQuery.matches) {
      techPanel.classList.remove("is-swapping");
      void techPanel.offsetWidth;
      techPanel.classList.add("is-swapping");
    }
    techPanel.replaceChildren(...cards);
  };

  for (const tab of techTabs) {
    const idx = Number.parseInt(tab.dataset.techTab || "0", 10);
    tab.addEventListener("click", () => setTechTab(idx));
  }
}
