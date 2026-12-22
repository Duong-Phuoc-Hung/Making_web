import { type MouseEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { m, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";
import { BrandLogo } from "./BrandLogo";
import {
  focusDesktopNavigationIfDrawerHasFocus,
  focusNavigationDestination,
  setMobileNavigationBackgroundInert
} from "../utils/mobile-navigation-accessibility.mjs";

const NAV_ITEMS = [
  { num: "01", href: "#mau-thiet-ke", label: "Dự án mẫu" },
  { num: "02", href: "#dich-vu", label: "Bảng giá" },
  { num: "03", href: "#quy-trinh", label: "Quy trình" },
  { num: "04", href: "#tro-ly-du-an", label: "Dự trù" },
  { num: "05", href: "#cau-hoi", label: "Hỏi đáp" }
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerInnerRef = useRef<HTMLDivElement | null>(null);
  const menuToggleRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement | null>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });
  const setMobileMenuBackgroundInert = (isInert: boolean): void => {
    setMobileNavigationBackgroundInert(
      [
        headerInnerRef.current,
        document.querySelector<HTMLElement>(".skip-link"),
        document.getElementById("main"),
        document.querySelector<HTMLElement>(".site-footer")
      ],
      isInert
    );
  };
  const closeMobileMenu = (transferFocusToDesktopNavigation = false): void => {
    document.body.classList.remove("menu-open");
    setMobileMenuBackgroundInert(false);

    if (transferFocusToDesktopNavigation) {
      const desktopTarget =
        document.querySelector<HTMLElement>(".nav-desktop a[href]") ??
        headerInnerRef.current?.querySelector<HTMLElement>(".brand") ??
        null;
      focusDesktopNavigationIfDrawerHasFocus(drawerRef.current, desktopTarget, document.activeElement);
    }

    setMenuOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useLayoutEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    setMobileMenuBackgroundInert(menuOpen);

    if (menuOpen) {
      window.requestAnimationFrame(() => {
        firstMobileLinkRef.current?.focus();
      });
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!menuOpen) return;
      if (event.key === "Escape") {
        closeMobileMenu();
        window.requestAnimationFrame(() => {
          menuToggleRef.current?.focus();
        });
        return;
      }
      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])')
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const focusIsOutsideDrawer = !drawerRef.current.contains(document.activeElement);

        if (focusIsOutsideDrawer || (event.shiftKey && document.activeElement === first)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("menu-open");
      setMobileMenuBackgroundInert(false);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1081px)");
    const closeOnDesktop = (event: MediaQueryListEvent | MediaQueryList) => {
      if (event.matches) {
        closeMobileMenu(true);
      }
    };

    closeOnDesktop(mediaQuery);
    mediaQuery.addEventListener("change", closeOnDesktop);
    return () => mediaQuery.removeEventListener("change", closeOnDesktop);
  }, []);

  const handleMobileNavClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    closeMobileMenu();

    if (!href.startsWith("#")) {
      return;
    }

    event.preventDefault();
    const targetId = href.slice(1);

    window.requestAnimationFrame(() => {
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) {
        focusNavigationDestination(null, menuToggleRef.current);
        return;
      }

      const behavior: ScrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth";
      const headerOffset = 76;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({ top: Math.max(0, top), behavior });
      window.history.replaceState(null, "", href);
      focusNavigationDestination(target, menuToggleRef.current);
    });
  };

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div ref={headerInnerRef} className="container header-inner">
        <a className="brand" href="#top" aria-label="Mở Web Studio, về đầu trang">
          <BrandLogo variant="light" />
        </a>

        <nav className="nav-desktop" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              <span className="nav-num">{item.num}</span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="header-right">
          <a className="header-phone" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
            {STUDIO_CONTACT.phoneDisplay}
          </a>
          <a className="btn btn-dark btn-sm header-cta" href="#brief">
            Nhận tư vấn <ArrowUpRight size={14} />
          </a>

          <button
            ref={menuToggleRef}
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-drawer"
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            tabIndex={menuOpen ? -1 : undefined}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div
          ref={drawerRef}
          id="mobile-drawer"
          className="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu điều hướng"
        >
          <div className="container mobile-drawer-links">
            <button
              type="button"
              className="mobile-drawer-close"
              aria-label="Đóng menu"
              onClick={() => {
                closeMobileMenu();
                window.requestAnimationFrame(() => {
                  menuToggleRef.current?.focus();
                });
              }}
            >
              <X size={16} aria-hidden="true" />
              <span>Đóng menu</span>
            </button>
            {NAV_ITEMS.map((item, idx) => (
              <a
                key={item.href}
                ref={idx === 0 ? firstMobileLinkRef : undefined}
                href={item.href}
                onClick={(event) => handleMobileNavClick(event, item.href)}
              >
                <span>{item.num}</span> {item.label}
              </a>
            ))}
            <a
              className="btn btn-accent"
              href="#brief"
              onClick={(event) => handleMobileNavClick(event, "#brief")}
            >
              Liên hệ ({STUDIO_CONTACT.phoneDisplay}) <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      )}

      <div className="scroll-progress" aria-hidden="true">
        <m.span className="scroll-progress-bar" style={{ scaleX }} />
      </div>
    </header>
  );
}
