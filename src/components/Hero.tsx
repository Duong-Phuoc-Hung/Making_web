import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SHOWCASE_SLIDES = [
  { index: "01", concept: CONCEPTS[2] },
  { index: "02", concept: CONCEPTS[0] },
  { index: "03", concept: CONCEPTS[1] },
  { index: "04", concept: CONCEPTS[3] }
].map(({ index, concept }) => ({
  index,
  id: concept.id,
  name: concept.name,
  tag: concept.tag,
  domain: concept.domain,
  image: concept.image,
  href: concept.href,
  summary: concept.summary
}));

export function Hero() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false
  );
  const current = SHOWCASE_SLIDES[slideIdx] ?? SHOWCASE_SLIDES[0];

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);
    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (paused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused, prefersReducedMotion]);

  return (
    <section className="hero-editorial" id="top" aria-labelledby="hero-title">
      <div className="container">
        {/* Top Architectural Masthead */}
        <div className="hero-masthead">
          <m.div
            className="hero-headline-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <div className="hero-meta-strip">
              <span>Mở Web Studio · Thiết kế &amp; Lập trình May Đo</span>
            </div>
            <h1 id="hero-title" className="hero-display-title">
              Website thiết kế riêng,{" "}
              <span className="hero-title-em">chuẩn mực</span> cho từng thương hiệu.
            </h1>
          </m.div>

          <m.div
            className="hero-manifesto-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
          >
            <p className="hero-manifesto-text">
              Không dùng mẫu lắp ghép sẵn. Mỗi dự án được dựng từ đầu theo nhịp điệu ngành hàng, ưu tiên tốc độ tải thực tế, chi phí minh bạch và bàn giao trọn vẹn mã nguồn.
            </p>
            <div className="hero-cta-row">
              <a className="btn btn-dark btn-lg" href="#mau-thiet-ke">
                Khám phá 09 mẫu thực tế <ArrowDownRight size={16} />
              </a>
              <a
                className="btn btn-outline-ink btn-lg"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>
          </m.div>
        </div>

        {/* Full-Width Interactive Obsidian Showcase Theater */}
        <m.div
          className="hero-theater"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.14, ease: EASE }}
        >
          {/* Left 66%: Live Visual Frame */}
          <a
            href={current.href}
            target="_blank"
            rel="noopener noreferrer"
            className="theater-stage"
            aria-label={`Mở trang mẫu ${current.name}`}
          >
            <AnimatePresence mode="wait">
              <m.picture
                key={current.id}
                initial={{ opacity: 0.2, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                <source
                  type="image/webp"
                  srcSet={
                    current.id === "resort"
                      ? "/images/resort-villa-sm.webp 640w, /images/resort-villa.webp 1200w"
                      : current.image.replace(/\.jpg$/, ".webp")
                  }
                  sizes={current.id === "resort" ? "(max-width: 768px) 100vw, 66vw" : undefined}
                />
                <img
                  src={current.image}
                  srcSet={
                    current.id === "resort"
                      ? "/images/resort-villa-sm.jpg 640w, /images/resort-villa.jpg 1200w"
                      : undefined
                  }
                  sizes={current.id === "resort" ? "(max-width: 768px) 100vw, 66vw" : undefined}
                  alt={`Giao diện mẫu ${current.name}`}
                  fetchPriority="high"
                  decoding="async"
                />
              </m.picture>
            </AnimatePresence>
            <div className="theater-scrim" />
            <div className="theater-top-bar">
              <span className="theater-domain-tag">
                {current.index} · {current.domain}
              </span>
              <span className="theater-open-pill">
                Mở bản đầy đủ <ArrowUpRight size={13} />
              </span>
            </div>
            <div className="theater-caption">
              <span>{current.tag}</span>
              <strong>{current.name}</strong>
              <p>{current.summary}</p>
            </div>
          </a>

          {/* Right 34%: Clickable Architectural Index Rail */}
          <div className="theater-rail" role="tablist" aria-label="Chọn dự án tiêu biểu">
            <div className="theater-rail-head">
              <Sparkles size={14} />
              <span>DỰ ÁN TIÊU BIỂU</span>
            </div>
            <div className="theater-rail-list">
              {SHOWCASE_SLIDES.map((item, idx) => {
                const active = idx === slideIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`theater-rail-item${active ? " is-active" : ""}`}
                    onClick={() => setSlideIdx(idx)}
                  >
                    <span className="rail-idx">{item.index}</span>
                    <div className="rail-copy">
                      <strong>{item.name}</strong>
                      <span>{item.tag}</span>
                    </div>
                    <ArrowUpRight size={15} className="rail-arrow" />
                  </button>
                );
              })}
            </div>
            <div className="theater-rail-foot">
              <span>Duyệt giao diện trực tiếp trước khi lập trình</span>
            </div>
          </div>
        </m.div>

        {/* Flush 4-Column Swiss Proof Ledger */}
        <dl className="hero-ledger" id="nang-luc">
          <div>
            <dt>Trọn gói khởi điểm</dt>
            <dd>5,9 triệu</dd>
          </div>
          <div>
            <dt>Tiến độ cam kết</dt>
            <dd>5–21 ngày</dd>
          </div>
          <div>
            <dt>Quyền sở hữu mã nguồn</dt>
            <dd>100% trọn vẹn</dd>
          </div>
          <div>
            <dt>Chi phí phát sinh</dt>
            <dd>0 đồng phát sinh</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
