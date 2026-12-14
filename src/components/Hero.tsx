import { ArrowRight, ArrowUpRight, Code2, Globe, Lock, Smartphone } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

const ENTERPRISE_PILLARS = [
  {
    icon: Globe,
    title: "Kiến trúc chuẩn SEO & chuyển đổi",
    desc: "Tổ chức nội dung, tốc độ tải và dữ liệu có cấu trúc theo đúng mục tiêu kinh doanh."
  },
  {
    icon: Smartphone,
    title: "Tương thích mọi màn hình",
    desc: "Kiểm thử trực tiếp trên máy tính, máy tính bảng và điện thoại iOS/Android."
  },
  {
    icon: Lock,
    title: "Bảo mật & vận hành ổn định",
    desc: "Cấu hình sẵn HTTPS, chính sách bảo mật CSP nghiêm ngặt và không dùng mã nguồn rác."
  },
  {
    icon: Code2,
    title: "Bàn giao 100% mã nguồn",
    desc: "Doanh nghiệp sở hữu toàn bộ mã nguồn, tên miền và tài khoản quản trị."
  }
] as const;

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-backdrop-grid" aria-hidden="true" />
      <div className="container hero-container">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="hero-kicker">Mở Web Studio · Giải pháp Website Doanh Nghiệp</p>
            <h1 id="hero-title" className="hero-title">
              Thiết kế &amp; phát triển website chuẩn doanh nghiệp.
            </h1>
            <p className="hero-lead">
              Xây dựng website giới thiệu công ty, trang bán hàng và ứng dụng web theo yêu cầu — giao diện sắc nét, vận hành ổn định và bàn giao toàn quyền mã nguồn.
            </p>

            <div className="hero-actions">
              <a className="btn btn-primary btn-lg" href="#mau-thiet-ke">
                Xem 9 mẫu theo ngành <ArrowRight size={16} />
              </a>
              <a
                className="btn btn-navy-outline btn-lg"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>

            <dl className="hero-facts" aria-label="Thông số dịch vụ">
              <div>
                <dt>Chi phí trọn gói</dt>
                <dd>Từ 5,9 triệu</dd>
              </div>
              <div>
                <dt>Thời gian bàn giao</dt>
                <dd>5–21 ngày</dd>
              </div>
              <div>
                <dt>Quyền sở hữu</dt>
                <dd>100% mã nguồn</dd>
              </div>
            </dl>
          </div>

          {/* Real High-Resolution Enterprise Visual Showcase (Zero Toy Mockups) */}
          <div className="hero-visual-stack">
            <a
              href="/demos/interior.html"
              target="_blank"
              rel="noopener noreferrer"
              className="hero-photo-primary"
              aria-label="Mở mẫu giao diện FORME Studio"
            >
              <img
                src="/images/interior-modern.jpg"
                alt="Mẫu website kiến trúc và nội thất FORME Studio"
                fetchPriority="high"
                decoding="async"
              />
              <div className="hero-photo-scrim" />
              <div className="hero-photo-caption">
                <span>Kiến trúc &amp; Nội thất</span>
                <strong>FORME Studio ↗</strong>
              </div>
            </a>

            <div className="hero-photo-row">
              <a
                href="/demos/saas.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-photo-secondary"
                aria-label="Mở mẫu giao diện KHOÁI Flow"
              >
                <img
                  src="/images/saas-workspace.jpg"
                  alt="Mẫu website công nghệ và SaaS KHOÁI Flow"
                  decoding="async"
                />
                <div className="hero-photo-scrim" />
                <div className="hero-photo-caption hero-photo-caption--sm">
                  <span>Công nghệ &amp; SaaS</span>
                  <strong>KHOÁI Flow ↗</strong>
                </div>
              </a>

              <a
                href="/demos/resort.html"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-photo-secondary"
                aria-label="Mở mẫu giao diện SÓNG Retreat"
              >
                <img
                  src="/images/resort-villa.jpg"
                  alt="Mẫu website nghỉ dưỡng SÓNG Retreat"
                  decoding="async"
                />
                <div className="hero-photo-scrim" />
                <div className="hero-photo-caption hero-photo-caption--sm">
                  <span>Nghỉ dưỡng &amp; Resort</span>
                  <strong>SÓNG Retreat ↗</strong>
                </div>
              </a>
            </div>
          </div>
        </div>

        <div className="hero-pillars" aria-label="Năng lực cốt lõi">
          {ENTERPRISE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="hero-pillar">
                <div className="hero-pillar-icon" aria-hidden="true">
                  <Icon size={18} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
