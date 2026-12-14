import { ArrowRight, ArrowUpRight, Check, Lock } from "lucide-react";
import { STUDIO_CONTACT } from "../data/studioData";

export function Hero() {
  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-mesh" aria-hidden="true" />
      <div className="rail-container rail-frame">
        {/* Crisp Editorial Hero Top */}
        <div className="hero-top">
          <p className="hero-kicker">Mở Web Studio — Thiết kế &amp; kỹ thuật website cho doanh nghiệp</p>
          <h1 id="hero-title" className="hero-title">
            Xây dựng website hiện đại,<br />
            <span className="hero-title-muted">rõ giá trị ngay từ giây đầu tiên.</span>
          </h1>
          <div className="hero-sub">
            <p className="hero-lead">
              Thiết kế giao diện riêng theo nhận diện thương hiệu, lập trình sạch tối ưu tốc độ tải và bàn giao toàn quyền mã nguồn — phù hợp doanh nghiệp, cửa hàng trực tuyến và sản phẩm công nghệ.
            </p>
            <div className="hero-actions">
              <a className="btn btn-dark btn-lg" href="#mau-thiet-ke">
                Xem 9 mẫu theo ngành <ArrowRight size={16} />
              </a>
              <a
                className="btn btn-outline btn-lg"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Nhắn Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>
        </div>

        {/* Asymmetric 65 / 35 Flagship Editorial Showcase (Clay x Vercel) */}
        <div className="hero-showcase-grid">
          <a
            href="/demos/interior.html"
            target="_blank"
            rel="noopener noreferrer"
            className="showcase-tile showcase-tile--wide"
            aria-label="Mở mẫu FORME Studio"
          >
            <div className="showcase-media">
              <img
                src="/images/interior-modern.jpg"
                alt="Mẫu website kiến trúc và nội thất FORME Studio"
                fetchPriority="high"
                decoding="async"
              />
            </div>
            <div className="showcase-bar">
              <div>
                <strong>FORME Studio</strong>
                <span>Kiến trúc &amp; Nội thất · Editorial</span>
              </div>
              <span className="showcase-arrow">Mở mẫu <ArrowUpRight size={14} /></span>
            </div>
          </a>

          <a
            href="/demos/saas.html"
            target="_blank"
            rel="noopener noreferrer"
            className="showcase-tile"
            aria-label="Mở mẫu KHOÁI Flow"
          >
            <div className="showcase-media">
              <img
                src="/images/saas-workspace.jpg"
                alt="Mẫu website công nghệ và SaaS KHOÁI Flow"
                decoding="async"
              />
            </div>
            <div className="showcase-bar">
              <div>
                <strong>KHOÁI Flow</strong>
                <span>Công nghệ &amp; SaaS B2B</span>
              </div>
              <span className="showcase-arrow">Mở mẫu <ArrowUpRight size={14} /></span>
            </div>
          </a>
        </div>

        {/* Asymmetric 2026 Bento Capability Strip (Replaces 2018 Small Icon Boxes) */}
        <div className="bento-strip" id="nang-luc" aria-label="Tiêu chuẩn kỹ thuật tại Mở Web Studio">
          <article className="bento-cell bento-cell--metrics">
            <span className="bento-kicker">Chi phí &amp; tiến độ</span>
            <div className="bento-big-row">
              <div>
                <strong>5,9 tr</strong>
                <span>Khởi điểm trọn gói</span>
              </div>
              <div>
                <strong>5–21 ngày</strong>
                <span>Hoàn thiện &amp; nghiệm thu</span>
              </div>
            </div>
            <p>Báo giá chi tiết từng hạng mục trước khi triển khai, không phát sinh chi phí ẩn.</p>
          </article>

          <article className="bento-cell">
            <span className="bento-kicker">Hiệu năng &amp; SEO</span>
            <h3>Font Việt hóa tự host, tải tức thì</h3>
            <p>Tối ưu ảnh đúng kích thước, cấu trúc thẻ SEO rõ ràng và hiển thị sắc nét trên mọi dòng điện thoại.</p>
            <div className="bento-bars" aria-hidden="true">
              <div><span>Tốc độ tải</span><b>Nhanh</b></div>
              <i className="bar-fill bar-fill--96" />
              <div><span>Chuẩn đa thiết bị</span><b>390px → 1440px</b></div>
              <i className="bar-fill bar-fill--100" />
            </div>
          </article>

          <article className="bento-cell">
            <span className="bento-kicker">Bảo mật &amp; sở hữu</span>
            <h3>Toàn quyền mã nguồn &amp; tên miền</h3>
            <ul className="bento-checks">
              <li><Check size={14} /> Cấu hình sẵn HTTPS &amp; header CSP nghiêm ngặt</li>
              <li><Check size={14} /> Không khóa nền tảng, dễ mở rộng tính năng</li>
              <li><Lock size={14} /> Làm việc trực tiếp 1-1 qua Zalo {STUDIO_CONTACT.phoneDisplay}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
