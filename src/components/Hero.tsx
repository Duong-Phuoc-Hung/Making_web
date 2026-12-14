import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SHOWCASE_SLIDES = [
  {
    id: CONCEPTS[0].id,
    name: CONCEPTS[0].name,
    tag: CONCEPTS[0].tag,
    domain: "forme-studio.vn",
    image: CONCEPTS[0].image,
    href: CONCEPTS[0].href,
    summary: CONCEPTS[0].summary
  },
  {
    id: CONCEPTS[1].id,
    name: CONCEPTS[1].name,
    tag: CONCEPTS[1].tag,
    domain: "vectra-lab.ai",
    image: CONCEPTS[1].image,
    href: CONCEPTS[1].href,
    summary: CONCEPTS[1].summary
  },
  {
    id: CONCEPTS[2].id,
    name: CONCEPTS[2].name,
    tag: CONCEPTS[2].tag,
    domain: "song-retreat.vn",
    image: CONCEPTS[2].image,
    href: CONCEPTS[2].href,
    summary: CONCEPTS[2].summary
  },
  {
    id: CONCEPTS[4].id,
    name: CONCEPTS[4].name,
    tag: CONCEPTS[4].tag,
    domain: "khoai-flow.vn",
    image: CONCEPTS[4].image,
    href: CONCEPTS[4].href,
    summary: CONCEPTS[4].summary
  }
] as const;

export function Hero() {
  const [slideIdx, setSlideIdx] = useState(0);
  const current = SHOWCASE_SLIDES[slideIdx] ?? SHOWCASE_SLIDES[0];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-center">
          <motion.p
            className="hero-pill"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            Mở Web Studio · Thiết kế &amp; lập trình website trọn gói
          </motion.p>

          <motion.h1
            id="hero-title"
            className="hero-title"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.06, ease: EASE }}
          >
            Thiết kế website chuẩn quốc tế<br />
            <span className="hero-title-dim">cho thương hiệu và doanh nghiệp.</span>
          </motion.h1>

          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.12, ease: EASE }}
          >
            Giao diện thiết kế riêng theo từng ngành, tối ưu tốc độ tải và hiển thị sắc nét trên mọi thiết bị — báo giá trọn gói từ 5,9 triệu và bàn giao 100% mã nguồn.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18, ease: EASE }}
          >
            <a className="btn btn-dark btn-lg" href="#mau-thiet-ke">
              Khám phá 9 mẫu giao diện <ArrowRight size={16} />
            </a>
            <a
              className="btn btn-outline btn-lg"
              href={STUDIO_CONTACT.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
            </a>
          </motion.div>
        </div>

        {/* Minimalist Studio Mockup Stage (Zero Heavy Iframe on Hero — Crisp Fast Photo Mockup) */}
        <motion.div
          className="hero-mockup-stage"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.22, ease: EASE }}
        >
          <div className="hero-stage-tabs" role="tablist" aria-label="Chọn dự án mẫu tiêu biểu">
            {SHOWCASE_SLIDES.map((item, idx) => {
              const active = idx === slideIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`stage-tab${active ? " is-active" : ""}`}
                  onClick={() => setSlideIdx(idx)}
                >
                  <strong>{item.name}</strong>
                  <span>{item.tag}</span>
                </button>
              );
            })}
          </div>

          <div className="studio-mockup-shell">
            <div className="studio-display-bar">
              <div className="display-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className="display-url">{current.domain}</div>
              <div className="display-controls">
                <a
                  className="display-ext-link"
                  href={current.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mở trang mẫu <ArrowUpRight size={13} />
                </a>
              </div>
            </div>

            <a
              href={current.href}
              target="_blank"
              rel="noopener noreferrer"
              className="studio-mockup-canvas"
              aria-label={`Mở trang mẫu ${current.name}`}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={current.id}
                  src={current.image}
                  alt={`Mockup giao diện website ${current.name}`}
                  fetchPriority="high"
                  decoding="async"
                  initial={{ opacity: 0.2, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.2 }}
                  transition={{ duration: 0.45, ease: EASE }}
                />
              </AnimatePresence>
              <div className="studio-mockup-scrim" />
              <div className="studio-mockup-caption">
                <div>
                  <span>{current.tag}</span>
                  <strong>{current.name}</strong>
                  <p>{current.summary}</p>
                </div>
                <span className="mockup-open-pill">
                  Xem toàn bộ trang <ArrowUpRight size={14} />
                </span>
              </div>
            </a>
          </div>

          <div className="hero-proof-bar" id="nang-luc">
            <div>
              <strong><Check size={14} /> Từ 5,9 triệu trọn gói</strong>
              <span>Báo giá rõ ràng, không chi phí ẩn</span>
            </div>
            <div>
              <strong><Check size={14} /> 5–21 ngày bàn giao</strong>
              <span>Duyệt giao diện trước khi lập trình</span>
            </div>
            <div>
              <strong><Check size={14} /> 100% Mã nguồn sạch</strong>
              <span>Toàn quyền sở hữu &amp; bảo mật CSP</span>
            </div>
            <div>
              <strong><Check size={14} /> Hỗ trợ trực tiếp 1-1</strong>
              <span>Trao đổi nhanh qua Zalo {STUDIO_CONTACT.phoneDisplay}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
