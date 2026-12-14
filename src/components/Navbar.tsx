import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { href: "#mau-thiet-ke", label: "Concept" },
  { href: "#trai-nghiem", label: "Trình độ UI" },
  { href: "#dich-vu", label: "Dịch vụ" },
  { href: "#bang-gia", label: "Bảng giá" },
  { href: "#tro-ly-du-an", label: "Tạo Brief" },
  { href: "#quy-trinh", label: "Quy trình" }
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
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
          <span className="brand-mark" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>
            Mở Web<span className="brand-light"> Studio</span>
          </span>
        </a>

        <nav className="nav-desktop" aria-label="Điều hướng chính">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
          <a className="btn btn-primary btn-sm nav-cta" href="#brief">
            Liên hệ <ArrowUpRight size={14} />
          </a>
        </nav>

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

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menu điều hướng">
          <div className="mobile-drawer-links">
            {NAV_ITEMS.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
            <a className="btn btn-primary" href="#brief" onClick={() => setMenuOpen(false)}>
              Liên hệ trực tiếp <ArrowUpRight size={15} />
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
