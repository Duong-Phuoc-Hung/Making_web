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

  if (hoverPointer.matches && !reducedMotion.matches) {
    for (const card of workCarousel.querySelectorAll(".work-card")) {
      if (!(card instanceof HTMLElement)) continue;
      card.addEventListener("pointermove", (event) => {
        if (event.pointerType !== "mouse") return;
        const rect = card.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", `${x.toFixed(1)}%`);
        card.style.setProperty("--my", `${y.toFixed(1)}%`);
      }, { passive: true });
    }
  }
}

/* --- Choreographed scroll progress, parallax & editorial reveals --- */
const siteHeader = document.querySelector(".site-header");
const scrollProgressBar = document.querySelector("[data-scroll-progress]");
const parallaxTargets = [...document.querySelectorAll("[data-parallax]")].filter((node) => node instanceof HTMLElement);
const revealTargets = [...document.querySelectorAll("[data-reveal]")].filter((node) => node instanceof HTMLElement);
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const desktopMotionQuery = window.matchMedia("(min-width: 960px)");

let scrollTicking = false;
const syncScrollChoreography = () => {
  scrollTicking = false;
  const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
  if (siteHeader instanceof HTMLElement) {
    siteHeader.classList.toggle("is-scrolled", scrollY > 18);
  }
  if (scrollProgressBar instanceof HTMLElement) {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, scrollY / maxScroll));
    scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  if (parallaxTargets.length > 0) {
    const enableParallax = !motionQuery.matches && desktopMotionQuery.matches;
    const clampedY = Math.min(scrollY, 900);
    for (const target of parallaxTargets) {
      if (!enableParallax) {
        target.style.removeProperty("--parallax-y");
        continue;
      }
      const speed = Number.parseFloat(target.dataset.parallax || "0");
      if (Number.isFinite(speed)) {
        target.style.setProperty("--parallax-y", `${(clampedY * speed).toFixed(1)}px`);
      }
    }
  }
};

const requestScrollSync = () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(syncScrollChoreography);
};

window.addEventListener("scroll", requestScrollSync, { passive: true });
window.addEventListener("resize", requestScrollSync, { passive: true });
syncScrollChoreography();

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

/* --- Signature creative-developer physics: spring cursor, magnetic buttons, 3D tilt, service lens & rail velocity skew --- */
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
const ALLOWED_SERVICE_PREVIEWS = new Set([
  "./images/cafe-espresso.jpg",
  "./images/interior-modern.jpg",
  "./images/food-preserves.jpg",
  "./images/spa-room.jpg",
  "./images/saas-workspace.jpg"
]);

if (finePointerQuery.matches && !motionQuery.matches) {
  const cursorElement = document.querySelector("[data-studio-cursor]");
  const cursorLabel = document.querySelector("[data-studio-cursor-label]");
  if (cursorElement instanceof HTMLElement && cursorLabel instanceof HTMLElement) {
    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let cursorFrame = 0;

    const tickCursor = () => {
      currentX += (targetX - currentX) * 0.2;
      currentY += (targetY - currentY) * 0.2;
      cursorElement.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0) translate(-50%, -50%)`;
      if (Math.abs(targetX - currentX) > 0.15 || Math.abs(targetY - currentY) > 0.15) {
        cursorFrame = window.requestAnimationFrame(tickCursor);
      } else {
        cursorFrame = 0;
      }
    };

    const updateCursorContext = (target) => {
      if (!(target instanceof Element)) return;
      const customTarget = target.closest("[data-cursor]");
      if (customTarget instanceof HTMLElement && customTarget.dataset.cursor) {
        cursorLabel.textContent = customTarget.dataset.cursor;
        cursorElement.classList.add("is-pill");
        cursorElement.classList.remove("is-hover");
        return;
      }
      if (target.closest(".price-card")) {
        cursorLabel.textContent = "CHỌN GÓI ↗";
        cursorElement.classList.add("is-pill");
        cursorElement.classList.remove("is-hover");
        return;
      }
      cursorLabel.textContent = "";
      cursorElement.classList.remove("is-pill");
      cursorElement.classList.toggle("is-hover", Boolean(target.closest("a, button, summary")));
    };

    document.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      cursorElement.classList.add("is-visible");
      updateCursorContext(event.target);
      if (!cursorFrame) cursorFrame = window.requestAnimationFrame(tickCursor);
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      cursorElement.classList.remove("is-visible", "is-pill", "is-hover");
    });
  }

  for (const magnetic of document.querySelectorAll("[data-magnetic]")) {
    if (!(magnetic instanceof HTMLElement)) continue;
    magnetic.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = magnetic.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const offsetX = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
      const offsetY = ((event.clientY - rect.top) / rect.height - 0.5) * 10;
      magnetic.style.setProperty("--mag-x", `${offsetX.toFixed(1)}px`);
      magnetic.style.setProperty("--mag-y", `${offsetY.toFixed(1)}px`);
    }, { passive: true });
    magnetic.addEventListener("pointerleave", () => {
      magnetic.style.setProperty("--mag-x", "0px");
      magnetic.style.setProperty("--mag-y", "0px");
    });
  }

  for (const tiltCard of document.querySelectorAll("[data-tilt]")) {
    if (!(tiltCard instanceof HTMLElement)) continue;
    tiltCard.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = tiltCard.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const px = (event.clientX - rect.left) / rect.width - 0.5;
      const py = (event.clientY - rect.top) / rect.height - 0.5;
      tiltCard.style.setProperty("--rx", `${(-py * 6).toFixed(2)}deg`);
      tiltCard.style.setProperty("--ry", `${(px * 6).toFixed(2)}deg`);
    }, { passive: true });
    tiltCard.addEventListener("pointerleave", () => {
      tiltCard.style.setProperty("--rx", "0deg");
      tiltCard.style.setProperty("--ry", "0deg");
    });
  }

  const heroSection = document.querySelector(".hero");
  if (heroSection instanceof HTMLElement) {
    heroSection.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = heroSection.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      heroSection.style.setProperty("--hero-x", `${x.toFixed(1)}%`);
      heroSection.style.setProperty("--hero-y", `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  const serviceList = document.querySelector("[data-service-list]");
  const serviceLens = document.querySelector("[data-service-lens]");
  const serviceLensImg = document.querySelector("[data-service-lens-img]");
  if (serviceList instanceof HTMLElement && serviceLens instanceof HTMLElement && serviceLensImg instanceof HTMLImageElement) {
    let lensTargetX = 0;
    let lensTargetY = 0;
    let lensX = 0;
    let lensY = 0;
    let lensFrame = 0;
    let lensVisible = false;

    const tickLens = () => {
      const dx = lensTargetX - lensX;
      lensX += dx * 0.16;
      lensY += (lensTargetY - lensY) * 0.16;
      const rotation = Math.max(-6, Math.min(6, dx * 0.18));
      serviceLens.style.transform = `translate3d(${lensX.toFixed(1)}px, ${lensY.toFixed(1)}px, 0) scale(${lensVisible ? 1 : 0.88}) rotate(${rotation.toFixed(2)}deg)`;
      if (Math.abs(dx) > 0.2 || Math.abs(lensTargetY - lensY) > 0.2) {
        lensFrame = window.requestAnimationFrame(tickLens);
      } else {
        lensFrame = 0;
      }
    };

    for (const row of serviceList.querySelectorAll(".service-row[data-service-preview]")) {
      if (!(row instanceof HTMLElement)) continue;
      row.addEventListener("pointerenter", (event) => {
        if (event.pointerType !== "mouse") return;
        const previewPath = row.dataset.servicePreview || "";
        if (!ALLOWED_SERVICE_PREVIEWS.has(previewPath)) return;
        if (serviceLensImg.getAttribute("src") !== previewPath) serviceLensImg.setAttribute("src", previewPath);
        lensTargetX = event.clientX + 26;
        lensTargetY = event.clientY - 86;
        if (!lensVisible) {
          lensX = lensTargetX;
          lensY = lensTargetY;
        }
        lensVisible = true;
        serviceLens.classList.add("is-active");
        if (!lensFrame) lensFrame = window.requestAnimationFrame(tickLens);
      });
    }

    serviceList.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || !lensVisible) return;
      lensTargetX = Math.min(window.innerWidth - 280, event.clientX + 26);
      lensTargetY = Math.max(84, Math.min(window.innerHeight - 190, event.clientY - 86));
      if (!lensFrame) lensFrame = window.requestAnimationFrame(tickLens);
    }, { passive: true });

    serviceList.addEventListener("pointerleave", () => {
      lensVisible = false;
      serviceLens.classList.remove("is-active");
    });
  }

  if (workCarousel instanceof HTMLElement) {
    let lastScrollLeft = workCarousel.scrollLeft;
    let skewResetTimer = 0;
    workCarousel.addEventListener("scroll", () => {
      const velocity = workCarousel.scrollLeft - lastScrollLeft;
      lastScrollLeft = workCarousel.scrollLeft;
      const skew = Math.max(-1.8, Math.min(1.8, velocity * -0.045));
      workCarousel.style.setProperty("--rail-skew", `${skew.toFixed(2)}deg`);
      if (skewResetTimer) window.clearTimeout(skewResetTimer);
      skewResetTimer = window.setTimeout(() => {
        workCarousel.style.setProperty("--rail-skew", "0deg");
      }, 90);
    }, { passive: true });
  }
}
