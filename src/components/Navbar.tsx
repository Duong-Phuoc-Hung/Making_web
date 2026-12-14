import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

const NAV_ITEMS = [
  { href: "#mau-thiet-ke", label: "Dự án mẫu" },
  { href: "#nang-luc", label: "Năng lực" },
  { href: "#dich-vu", label: "Bảng giá" },
  { href: "#tro-ly-du-an", label: "Dự trù" },
  { href: "#quy-trinh", label: "Quy trình" }
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.classList.remove("menu-open");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="Mở Web Studio, về đầu trang">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">
            Mở Web <span>Studio</span>
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href} className="nav-link">
              {item.label}
            </a>
          ))}
        </nav>

        <div className="header-right">
          <a className="header-phone" href={`tel:${STUDIO_CONTACT.phoneRaw}`}>
            {STUDIO_CONTACT.phoneDisplay}
          </a>
          <a className="btn btn-dark btn-sm header-cta" href="#brief">
            Liên hệ <ArrowUpRight size={14} />
          </a>

          <button
            type="button"
            className="menu-toggle"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Đóng menu" : "Mở menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <div className="container mobile-drawer-links">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <a className="btn btn-dark" href="#brief" onClick={() => setMenuOpen(false)}>
              Liên hệ ({STUDIO_CONTACT.phoneDisplay}) <ArrowUpRight size={14} />
            </a>
          </div>
        </div>
      )}

      <div className="scroll-progress" aria-hidden="true">
        <motion.span className="scroll-progress-bar" style={{ scaleX }} />
      </div>
    </header>
  );
}
