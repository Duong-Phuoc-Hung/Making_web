import { useState } from "react";
import { MoveHorizontal } from "lucide-react";

const PILLARS = [
  {
    num: "01",
    title: "Hiệu năng & chuyển động 60fps",
    metric: "Font .woff2 tự host · GPU Transform",
    desc: "Không kéo font ngoài làm giật trang, ảnh được nén đúng tỷ lệ và mọi hiệu ứng chạy thuần trên GPU giúp thao tác cuộn mượt ngay cả trên điện thoại tầm trung."
  },
  {
    num: "02",
    title: "Kiến trúc lưới chuẩn xác đa thiết bị",
    metric: "390px Mobile → 1440px Desktop",
    desc: "Từng khoảng thở, kích thước chữ và tỷ lệ ảnh được tính riêng cho iOS, Android, tablet và màn hình lớn — tuyệt đối không vỡ dòng hay đè nút bấm."
  },
  {
    num: "03",
    title: "Bảo mật CSP & toàn quyền sở hữu",
    metric: "CSP 'self' · 100% Mã nguồn sạch",
    desc: "Cấu hình sẵn header bảo mật chuẩn quốc tế, không khóa nền tảng và không thu thập dữ liệu ngầm — doanh nghiệp nắm trọn mã nguồn và tài khoản."
  }
] as const;

export function VisualCraftShowcase() {
  const [sliderPos, setSliderPos] = useState(50);

  return (
    <section className="section band-alabaster" id="trai-nghiem" aria-labelledby="craft-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 / Chuẩn mực kiến trúc giao diện</p>
            <h2 id="craft-title">
              Từ khung lưới cấu trúc
              <br />
              <span className="ink-muted">đến trải nghiệm hoàn thiện.</span>
            </h2>
          </div>
          <p className="section-intro">
            Mọi website tại Mở Web Studio đều bắt đầu bằng bản vẽ lưới thông tin (wireframe) chuẩn xác trước khi khoác lên hình ảnh, ánh sáng và chuyển động.
          </p>
        </div>

        {/* Tasteful Architectural Wireframe vs Finished Editorial Comparison */}
        <div className="compare-frame">
          <div className="compare-stage">
            {/* Finished Editorial Surface (Base Layer) */}
            <div className="compare-layer compare-finished" aria-label="Bản thiết kế hoàn thiện">
              <img
                src="/images/resort-villa.jpg"
                alt="Bố cục hoàn thiện với ảnh kiến trúc nghỉ dưỡng sắc nét"
                loading="lazy"
                decoding="async"
              />
              <div className="compare-finished-scrim" />
              <div className="compare-finished-content">
                <span className="compare-label compare-label--dark">Bản hoàn thiện · Art Direction</span>
                <div className="compare-finished-text">
                  <span className="compare-kicker">SÓNG RETREAT · NGHỈ DƯỠNG</span>
                  <h3>Một không gian tĩnh tại giữa biển và ánh hoàng hôn.</h3>
                  <p>Phân cấp chữ rõ ràng, ảnh toàn khung sắc nét và nút hành động đặt đúng điểm nhìn tự nhiên.</p>
                </div>
              </div>
            </div>

            {/* Architectural Wireframe Blueprint (Clipped Left Layer) */}
            <div
              className="compare-layer compare-blueprint"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              aria-label="Khung lưới kiến trúc wireframe"
            >
              <div className="blueprint-grid" aria-hidden="true" />
              <div className="blueprint-content">
                <span className="compare-label compare-label--light">Bản vẽ lưới · 12-Col Architecture</span>
                <div className="blueprint-wire">
                  <div className="wire-line wire-line--sm" />
                  <div className="wire-line wire-line--lg" />
                  <div className="wire-line wire-line--md" />
                  <div className="wire-meta-row">
                    <span>Grid: 12 cols · Gutter 24px</span>
                    <span>Type: 1.05 / -0.04em</span>
                    <span>Contrast: WCAG AA+</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="compare-divider" style={{ left: `${sliderPos}%` }} aria-hidden="true">
              <span className="compare-handle">
                <MoveHorizontal size={16} />
              </span>
            </div>

            <input
              type="range"
              min={15}
              max={85}
              value={sliderPos}
              onChange={(event) => setSliderPos(Number(event.target.value))}
              className="compare-range"
              aria-label="Kéo để so sánh giữa bản vẽ lưới kiến trúc và giao diện hoàn thiện"
            />
          </div>
        </div>

        {/* 3 Swiss Editorial Hairline Pillars (Zero Box-in-Box) */}
        <div className="pillars-ledger">
          {PILLARS.map((item) => (
            <article key={item.num} className="pillar-row">
              <span className="pillar-num">{item.num}</span>
              <div className="pillar-main">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
              <span className="pillar-metric">{item.metric}</span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
