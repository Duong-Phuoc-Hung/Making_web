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
}

/* --- Scroll reading progress, header elevation, clean reveals & subtle magnetic buttons --- */
const siteHeader = document.querySelector(".site-header");
const scrollProgressBar = document.querySelector("[data-scroll-progress]");
const revealTargets = [...document.querySelectorAll("[data-reveal]")].filter((node) => node instanceof HTMLElement);
const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");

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
};

const requestScrollSync = () => {
  if (scrollTicking) return;
  scrollTicking = true;
  window.requestAnimationFrame(syncScrollProgress);
};

window.addEventListener("scroll", requestScrollSync, { passive: true });
window.addEventListener("resize", requestScrollSync, { passive: true });
syncScrollProgress();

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

  for (const card of document.querySelectorAll("[data-spotlight], .price-card")) {
    if (!(card instanceof HTMLElement)) continue;
    card.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = card.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      card.style.setProperty("--sx", `${x.toFixed(1)}%`);
      card.style.setProperty("--sy", `${y.toFixed(1)}%`);
    }, { passive: true });
  }
}

/* --- Subtle 60fps Interactive Hero Light-Mesh Canvas (auto-pauses offscreen) --- */
const heroCanvas = document.querySelector("[data-hero-canvas]");
const heroSection = document.querySelector(".hero");
if (heroCanvas instanceof HTMLCanvasElement && heroSection instanceof HTMLElement && !motionQuery.matches) {
  const ctx = heroCanvas.getContext("2d");
  if (ctx) {
    let width = 0;
    let height = 0;
    let nodes = [];
    let pointer = { x: -999, y: -999, active: false };
    let isHeroVisible = true;
    let rafId = 0;

    const resizeCanvas = () => {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      heroCanvas.width = Math.floor(width * dpr);
      heroCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 760 ? 20 : 36;
      nodes = Array.from({ length: count }, (_, index) => ({
        x: ((index * 97) % width),
        y: ((index * 61) % height),
        vx: (((index % 5) - 2) * 0.14) || 0.12,
        vy: (((index % 3) - 1) * 0.12) || -0.1,
        radius: index % 4 === 0 ? 2 : 1.3
      }));
    };

    const drawFrame = () => {
      rafId = 0;
      if (!isHeroVisible || document.hidden) return;
      ctx.clearRect(0, 0, width, height);

      for (const node of nodes) {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      }

      const maxDist = 148;
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
        if (pointer.active) {
          const pd = Math.hypot(a.x - pointer.x, a.y - pointer.y);
          if (pd < 180) {
            const pAlpha = (1 - pd / 180) * 0.28;
            ctx.strokeStyle = `rgba(56, 189, 248, ${pAlpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(186, 230, 253, 0.45)";
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(drawFrame);
    };

    const startCanvas = () => {
      if (!rafId && isHeroVisible && !document.hidden) rafId = window.requestAnimationFrame(drawFrame);
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    document.addEventListener("visibilitychange", startCanvas);

    heroSection.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      const rect = heroSection.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    }, { passive: true });
    heroSection.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    if (typeof IntersectionObserver === "function") {
      const heroObserver = new IntersectionObserver((entries) => {
        isHeroVisible = entries.some((entry) => entry.isIntersecting);
        if (isHeroVisible) startCanvas();
        else if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
      }, { threshold: 0.02 });
      heroObserver.observe(heroSection);
    }
    startCanvas();
  }
}
