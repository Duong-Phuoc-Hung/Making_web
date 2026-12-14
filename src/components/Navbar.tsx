import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";
import { BrandLogo } from "./BrandLogo";

const NAV_ITEMS = [
  { num: "01", href: "#mau-thiet-ke", label: "Dự án mẫu" },
  { num: "02", href: "#dich-vu", label: "Bảng giá" },
  { num: "03", href: "#tro-ly-du-an", label: "Dự trù" },
  { num: "04", href: "#quy-trinh", label: "Quy trình" },
  { num: "05", href: "#cau-hoi", label: "Hỏi đáp" }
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
          <a className="btn btn-accent btn-sm header-cta" href="#brief">
            Nhận tư vấn <ArrowUpRight size={14} />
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
                <span>{item.num}</span> {item.label}
              </a>
            ))}
            <a className="btn btn-accent" href="#brief" onClick={() => setMenuOpen(false)}>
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
