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
            Kéo thanh trượt sang trái hoặc phải để xem cách từng vị trí chữ, tỷ lệ khung và điểm nhìn từ bản vẽ lưới kỹ thuật chuyển hóa thành giao diện hoàn thiện.
          </p>
        </div>

        {/* 1:1 Pixel-Aligned Architectural Blueprint vs Finished Editorial Slider */}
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
              <div className="compare-inner">
                <div className="compare-top-bar">
                  <span className="compare-label compare-label--dark">Bản hoàn thiện · Art Direction</span>
                  <span className="compare-top-spec">Ảnh thực · Tương phản WCAG AA+</span>
                </div>
                <div className="compare-copy-block">
                  <span className="compare-kicker">SÓNG RETREAT · NGHỈ DƯỠNG</span>
                  <h3>Một không gian tĩnh tại giữa biển và ánh hoàng hôn.</h3>
                  <p>Phân cấp chữ rõ ràng, ảnh toàn khung sắc nét và nút hành động đặt đúng điểm nhìn tự nhiên.</p>
                  <div className="compare-cta-row">
                    <span className="compare-btn-demo">Khám phá hạng phòng ↗</span>
                    <span className="compare-meta-demo">12-Col · 60fps</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 1:1 Aligned Architectural Blueprint Layer (Clipped Left Layer) */}
            <div
              className="compare-layer compare-blueprint"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              aria-label="Khung lưới kiến trúc wireframe"
            >
              <div className="blueprint-grid" aria-hidden="true" />
              <div className="compare-inner">
                <div className="compare-top-bar">
                  <span className="compare-label compare-label--light">Bản vẽ lưới · 12-Col Spec</span>
                  <span className="compare-top-spec compare-top-spec--ink">Gutter 24px · Margin 56px</span>
                </div>
                <div className="compare-copy-block compare-copy-block--wire">
                  <span className="compare-kicker compare-kicker--wire">TAG / 12PX UPPERCASE · +0.10EM</span>
                  <h3>Một không gian tĩnh tại giữa biển và ánh hoàng hôn.</h3>
                  <p>Phân cấp chữ rõ ràng, ảnh toàn khung sắc nét và nút hành động đặt đúng điểm nhìn tự nhiên.</p>
                  <div className="compare-cta-row">
                    <span className="compare-btn-wire">CTA HIT-AREA · 44PX</span>
                    <span className="compare-meta-wire">H3: 36px / -0.035em</span>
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
              min={12}
              max={88}
              value={sliderPos}
              onChange={(event) => setSliderPos(Number(event.target.value))}
              className="compare-range"
              aria-label="Kéo để so sánh giữa bản vẽ lưới kiến trúc và giao diện hoàn thiện"
            />
          </div>
        </div>

        {/* 3 Swiss Editorial Hairline Pillars */}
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
