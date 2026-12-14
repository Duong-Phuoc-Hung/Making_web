import { useEffect, useState } from "react";
import { Menu, Phone, X } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

const NAV_ITEMS = [
  { href: "#mau-thiet-ke", label: "Mẫu giao diện" },
  { href: "#dich-vu", label: "Dịch vụ & Bảng giá" },
  { href: "#tro-ly-du-an", label: "Dự trù chi phí" },
  { href: "#quy-trinh", label: "Quy trình" },
  { href: "#cau-hoi", label: "Hỏi đáp" }
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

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
    <header className="site-header">
      <div className="container header-inner">
        <a className="brand" href="#top" aria-label="Mở Web Studio, về đầu trang">
          <span className="brand-square" aria-hidden="true">M</span>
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
            <Phone size={14} /> {STUDIO_CONTACT.phoneDisplay}
          </a>
          <a className="btn btn-primary btn-sm header-cta" href="#brief">
            Liên hệ tư vấn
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
            <a className="btn btn-primary" href="#brief" onClick={() => setMenuOpen(false)}>
              Liên hệ tư vấn ({STUDIO_CONTACT.phoneDisplay})
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
