import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Gauge, Layers, MoveHorizontal, ShieldCheck, Smartphone, X } from "lucide-react";

export function VisualCraftShowcase() {
  const [sliderPos, setSliderPos] = useState(54);

  return (
    <section className="section section-soft" id="trai-nghiem" aria-labelledby="craft-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">02 — Trực quan hóa chất lượng</p>
            <h2 id="craft-title">
              Nhìn thấy sự khác biệt
              <br />
              <span className="text-dim">trước khi bắt đầu dự án.</span>
            </h2>
          </div>
          <p className="section-intro">
            Kéo thanh trượt để so sánh trực tiếp giữa bố cục website mẫu đại trà và chuẩn kiến trúc giao diện tại Mở Web Studio.
          </p>
        </div>

        {/* Interactive Before / After UI Comparison Mockup */}
        <motion.div
          className="compare-shell"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="compare-stage">
            {/* AFTER Layer (Mở Web Studio Standard — Right/Full Base) */}
            <div className="compare-layer compare-after" aria-label="Giao diện chuẩn Mở Web Studio">
              <div className="mock-bar">
                <span className="mock-pill mock-pill--good">
                  <Check size={12} /> Chuẩn Mở Web Studio
                </span>
                <span className="mock-meta">60fps · CSP &apos;self&apos; · Font tự host</span>
              </div>
              <div className="mock-after-grid">
                <div className="mock-after-copy">
                  <span className="mock-kicker">KIẾN TRÚC NỘI DUNG RÕ RÀNG</span>
                  <h4>Một thông điệp chính, một hành động rõ ràng.</h4>
                  <p>Phân cấp thị giác chuẩn xác, khoảng thở rộng, ảnh sắc nét và tốc độ phản hồi tức thì trên di động.</p>
                  <div className="mock-after-ctas">
                    <span className="mock-btn-solid">Xem bảng giá</span>
                    <span className="mock-btn-line">Nhắn Zalo ↗</span>
                  </div>
                </div>
                <div className="mock-after-visual">
                  <img src="/images/interior-modern.jpg" alt="Minh họa giao diện sạch chuẩn studio" loading="lazy" />
                  <div className="mock-float-metric">
                    <span>Tốc độ &amp; Tương phản</span>
                    <strong>Chuẩn WCAG AA</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* BEFORE Layer (Cluttered Generic Template — Clipped by Slider) */}
            <div
              className="compare-layer compare-before"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
              aria-label="Giao diện mẫu đại trà"
            >
              <div className="mock-bar">
                <span className="mock-pill mock-pill--bad">
                  <X size={12} /> Website mẫu đại trà
                </span>
                <span className="mock-meta">Nhồi nhét · Font hệ thống · Chậm</span>
              </div>
              <div className="mock-before-mess">
                <div className="mock-before-banner">KHUYẾN MÃI 50% HÔM NAY — ĐĂNG KÝ NGAY!!!</div>
                <div className="mock-before-cols">
                  <div className="mock-before-box">
                    <span className="mock-before-tag">POPUP</span>
                    <h4>Chữ nhỏ, nhiều màu chói, không rõ dịch vụ chính là gì...</h4>
                    <p>Đoạn văn dài đặc không khoảng thở, dùng font mặc định bị lỗi dấu tiếng Việt và nhồi nhiều banner cạnh tranh nhau.</p>
                    <div className="mock-before-btns">
                      <span>MUA NGAY</span>
                      <span>LIÊN HỆ</span>
                      <span>XEM THÊM</span>
                    </div>
                  </div>
                  <div className="mock-before-sidebar">
                    <div>Banner quảng cáo 1</div>
                    <div>Form 12 ô bắt buộc</div>
                    <div>Widget chat che chữ</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Draggable Visual Divider */}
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
              aria-label="Kéo để so sánh giữa website đại trà và chuẩn Mở Web Studio"
            />
          </div>
        </motion.div>

        {/* 3 Visual Architecture Craft Mockup Cards (No Plain Text Walls) */}
        <div className="craft-bento">
          <motion.article
            className="craft-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.05 }}
          >
            <div className="craft-visual craft-visual--perf" aria-hidden="true">
              <div className="gauge-ring">
                <Gauge size={22} />
                <strong>60fps</strong>
              </div>
              <div className="craft-bars">
                <span><i style={{ width: "96%" }} /></span>
                <span><i style={{ width: "92%" }} /></span>
                <span><i style={{ width: "100%" }} /></span>
              </div>
            </div>
            <h3>Tối ưu tốc độ &amp; chuyển động GPU</h3>
            <p>Font Việt hóa tự host, ảnh nén chuẩn và hoạt ảnh chạy thuần trên GPU transform/opacity — mượt mà cả trên điện thoại tầm trung.</p>
          </motion.article>

          <motion.article
            className="craft-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.12 }}
          >
            <div className="craft-visual craft-visual--devices" aria-hidden="true">
              <div className="device-mini device-mini--desk">
                <Layers size={16} />
                <span>Desktop 1440px</span>
              </div>
              <div className="device-mini device-mini--mob">
                <Smartphone size={15} />
                <span>390px</span>
              </div>
            </div>
            <h3>Chuẩn xác từng điểm ảnh đa thiết bị</h3>
            <p>Thiết kế lưới co giãn riêng cho iOS, Android, máy tính bảng và màn hình lớn — không vỡ chữ, không tràn khung, không đè nút bấm.</p>
          </motion.article>

          <motion.article
            className="craft-card"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.19 }}
          >
            <div className="craft-visual craft-visual--sec" aria-hidden="true">
              <div className="sec-pill">
                <ShieldCheck size={18} />
                <span>CSP &apos;self&apos; · HTTPS · 100% Sở hữu</span>
              </div>
              <div className="sec-code">
                <code>git clone your-company-website</code>
              </div>
            </div>
            <h3>Bảo mật chuẩn quốc tế &amp; toàn quyền mã nguồn</h3>
            <p>Cấu hình sẵn header bảo mật nghiêm ngặt, mã nguồn sạch không khóa nền tảng — doanh nghiệp nắm trọn tài khoản &amp; quyền vận hành.</p>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
