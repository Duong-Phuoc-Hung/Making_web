import { useState } from "react";
import { ArrowRight, ArrowUpRight, ExternalLink, Laptop, Smartphone } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const HERO_DEMOS = [
  { id: CONCEPTS[2].id, name: CONCEPTS[2].name, tag: "Nghỉ dưỡng", domain: "song-retreat.vn", href: CONCEPTS[2].href },
  { id: CONCEPTS[1].id, name: CONCEPTS[1].name, tag: "AI & Tech", domain: "vectra-lab.ai", href: CONCEPTS[1].href },
  { id: CONCEPTS[3].id, name: CONCEPTS[3].name, tag: "Thời trang", domain: "atelier-vo.vn", href: CONCEPTS[3].href },
  { id: CONCEPTS[4].id, name: CONCEPTS[4].name, tag: "SaaS B2B", domain: "khoai-flow.vn", href: CONCEPTS[4].href },
  { id: CONCEPTS[0].id, name: CONCEPTS[0].name, tag: "Kiến trúc", domain: "forme-studio.vn", href: CONCEPTS[0].href }
] as const;

export function Hero() {
  const [activeId, setActiveId] = useState<string>(HERO_DEMOS[0].id);
  const [viewport, setViewport] = useState<"desktop" | "mobile">("desktop");
  const [loadedId, setLoadedId] = useState<string>("");

  const current = HERO_DEMOS.find((d) => d.id === activeId) ?? HERO_DEMOS[0];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        {/* Centered Apple / Framer Flagship Headline */}
        <div className="hero-center">
          <p className="hero-pill">Mở Web Studio · Thiết kế &amp; lập trình website trọn gói</p>
          <h1 id="hero-title" className="hero-title">
            Thiết kế website chuẩn quốc tế<br />
            <span className="hero-title-dim">cho thương hiệu và doanh nghiệp.</span>
          </h1>
          <p className="hero-lead">
            Giao diện thiết kế riêng theo từng ngành, tối ưu tốc độ tải và hiển thị sắc nét trên mọi thiết bị — báo giá trọn gói từ 5,9 triệu và bàn giao 100% mã nguồn.
          </p>

          <div className="hero-actions">
            <a className="btn btn-dark btn-lg" href="#mau-thiet-ke">
              Xem toàn bộ 9 mẫu <ArrowRight size={16} />
            </a>
            <a
              className="btn btn-outline btn-lg"
              href={STUDIO_CONTACT.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        {/* Live Interactive Website Showcase (Actual Running Demos, Not Raw Stock Photos) */}
        <div className="hero-stage-wrap">
          <div className="hero-stage-tabs" role="tablist" aria-label="Chọn website mẫu chạy trực tiếp">
            {HERO_DEMOS.map((demo) => {
              const active = demo.id === current.id;
              return (
                <button
                  key={demo.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`stage-tab${active ? " is-active" : ""}`}
                  onClick={() => setActiveId(demo.id)}
                >
                  <strong>{demo.name}</strong>
                  <span>{demo.tag}</span>
                </button>
              );
            })}
          </div>

          <div className="studio-display">
            <div className="studio-display-bar">
              <div className="display-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="display-url">{current.domain}</div>
              <div className="display-controls">
                <div className="display-vp-group" role="group" aria-label="Chuyển khung nhìn máy tính hoặc điện thoại">
                  <button
                    type="button"
                    className={`display-vp-btn${viewport === "desktop" ? " is-active" : ""}`}
                    aria-pressed={viewport === "desktop"}
                    onClick={() => setViewport("desktop")}
                    aria-label="Xem bản máy tính"
                  >
                    <Laptop size={14} /> Desktop
                  </button>
                  <button
                    type="button"
                    className={`display-vp-btn${viewport === "mobile" ? " is-active" : ""}`}
                    aria-pressed={viewport === "mobile"}
                    onClick={() => setViewport("mobile")}
                    aria-label="Xem bản điện thoại"
                  >
                    <Smartphone size={14} /> Mobile
                  </button>
                </div>
                <a
                  className="display-ext-link"
                  href={current.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mở toàn màn hình <ExternalLink size={13} />
                </a>
              </div>
            </div>

            <div className={`studio-display-viewport studio-display-viewport--${viewport}`}>
              <div className={`studio-display-frame studio-display-frame--${viewport}`}>
                {loadedId !== current.id && (
                  <div className="display-loading" aria-hidden="true">
                    Đang tải website mẫu {current.name}...
                  </div>
                )}
                <iframe
                  key={current.id}
                  src={current.href}
                  title={`Website mẫu trực tiếp ${current.name}`}
                  onLoad={() => setLoadedId(current.id)}
                />
              </div>
            </div>
          </div>

          <div className="hero-proof-bar" id="nang-luc">
            <div>
              <strong>Từ 5,9 triệu</strong>
              <span>Báo giá trọn gói, không phát sinh</span>
            </div>
            <div>
              <strong>5–21 ngày</strong>
              <span>Duyệt giao diện trước khi lập trình</span>
            </div>
            <div>
              <strong>100% Mã nguồn</strong>
              <span>Toàn quyền sở hữu &amp; cấu hình bảo mật</span>
            </div>
            <div>
              <strong>Hỗ trợ 1-1</strong>
              <span>Trực tiếp qua Zalo {STUDIO_CONTACT.phoneDisplay}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
