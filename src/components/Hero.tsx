import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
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

        {/* Pixel-Aligned Asymmetric 65 / 35 Flagship Editorial Showcase */}
        <div className="hero-showcase-grid">
          <a
            href="/demos/interior.html"
            target="_blank"
            rel="noopener noreferrer"
            className="showcase-tile"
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

        {/* Clean Symmetrical 3-Column Capability Strip */}
        <div className="bento-strip" id="nang-luc" aria-label="Tiêu chuẩn kỹ thuật tại Mở Web Studio">
          <article className="bento-cell">
            <span className="bento-kicker">Chi phí &amp; tiến độ</span>
            <h3>Minh bạch từ đầu</h3>
            <p>Khởi điểm từ <strong>5,9 triệu đồng</strong>, hoàn thiện trong <strong>5–21 ngày</strong> và chốt phạm vi trọn gói trước khi thực hiện.</p>
          </article>

          <article className="bento-cell">
            <span className="bento-kicker">Hiệu năng &amp; đa thiết bị</span>
            <h3>Tối ưu SEO &amp; tốc độ tải</h3>
            <p>Font tiếng Việt tự host, ảnh nén đúng chuẩn và kiểm thử hiển thị sắc nét từ màn hình 390px đến 1440px.</p>
          </article>

          <article className="bento-cell">
            <span className="bento-kicker">Bảo mật &amp; sở hữu</span>
            <h3>Bàn giao 100% mã nguồn</h3>
            <ul className="bento-checks">
              <li><Check size={14} /> Cấu hình sẵn HTTPS &amp; header CSP chuẩn</li>
              <li><Check size={14} /> Tên miền &amp; mã nguồn đứng tên doanh nghiệp</li>
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
