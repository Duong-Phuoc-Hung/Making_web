import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowUpRight, Monitor, Sparkles } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const HERO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroProps {
  readonly onSelectConcept: (id: string) => void;
}

export function Hero({ onSelectConcept }: HeroProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"]
  });

  // Apple.com / Linear.app signature 3D scroll-choreographed stage tilt
  const rotateX = useTransform(scrollYProgress, [0, 1], [11, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.4], [0.85, 1]);

  const featuredConcepts = [CONCEPTS[0], CONCEPTS[1], CONCEPTS[2]];

  return (
    <section className="hero section" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-top">
          <div className="hero-headline-col">
            <motion.p
              className="eyebrow"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: HERO_EASE }}
            >
              Mở Web Studio — Thiết kế &amp; phát triển website chuẩn quốc tế
            </motion.p>
            <motion.h1
              id="hero-title"
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.08, ease: HERO_EASE }}
            >
              Thiết kế website để khách hàng hiểu vì sao nên chọn bạn.
            </motion.h1>
          </div>

          <motion.div
            className="hero-aside"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.16, ease: HERO_EASE }}
          >
            <p className="hero-lead">
              Landing page, website doanh nghiệp, cửa hàng trực tuyến và web app. Làm rõ cấu trúc nội dung, chuyển động mượt 60fps trên mọi thiết bị và bàn giao mã nguồn minh bạch.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="#mau-thiet-ke">
                Trải nghiệm 9 concept <ArrowDown size={15} />
              </a>
              <a
                className="btn btn-ghost"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Nhắn Zalo <ArrowUpRight size={15} />
              </a>
            </div>
          </motion.div>
        </div>

        <motion.dl
          className="hero-metrics"
          aria-label="Thông tin dịch vụ"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.24, ease: HERO_EASE }}
        >
          <div>
            <dt>Chi phí khởi điểm</dt>
            <dd>Từ 5,9 triệu đồng</dd>
          </div>
          <div>
            <dt>Trải nghiệm trực tiếp</dt>
            <dd>9 concept tương tác Desktop · Tablet · Mobile</dd>
          </div>
          <div>
            <dt>Bàn giao minh bạch</dt>
            <dd>100% mã nguồn &amp; phạm vi chốt trước khi làm</dd>
          </div>
        </motion.dl>

        {/* Scroll-Choreographed 3D Perspective Studio Showcase */}
        <div ref={stageRef} className="hero-stage-perspective">
          <motion.div className="hero-browser-shell" style={{ rotateX, scale, opacity }}>
            <div className="browser-chrome">
              <div className="browser-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <div className="browser-address">
                <Monitor size={13} />
                <span>mo-web-studio.vn / showcase-2026</span>
              </div>
              <span className="browser-badge">
                <Sparkles size={12} /> 09 Concept
              </span>
            </div>

            <div className="hero-triptych" aria-label="Ba hướng thiết kế tiêu biểu">
              {featuredConcepts.map((item, idx) => (
                <a
                  key={item.id}
                  href="#mau-thiet-ke"
                  className={`hero-card${idx === 0 ? " hero-card--lead" : ""}`}
                  onClick={() => onSelectConcept(item.id)}
                >
                  <div className="hero-card-media">
                    <img
                      src={item.image}
                      alt={item.alt}
                      fetchPriority={idx === 0 ? "high" : "auto"}
                      decoding="async"
                    />
                    <span className="hero-card-pill">Xem trực tiếp ↗</span>
                  </div>
                  <div className="hero-card-meta">
                    <div>
                      <span className="hero-card-index">0{idx + 1} · {item.tag}</span>
                      <strong>{item.name}</strong>
                    </div>
                    <span className="swatches" aria-hidden="true">
                      {item.palette.map((hex) => (
                        <i key={hex} style={{ backgroundColor: hex }} />
                      ))}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </motion.div>
          <p className="hero-note">
            09 concept tự xây dựng · Thương hiệu, số liệu và ảnh stock trong mẫu chỉ để minh họa định hướng thiết kế.
          </p>
        </div>
      </div>
    </section>
  );
}
