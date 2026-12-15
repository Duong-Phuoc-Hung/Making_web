import { useEffect, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Sparkles } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SHOWCASE_SLIDES = [
  {
    index: "01",
    id: CONCEPTS[2].id,
    name: CONCEPTS[2].name,
    tag: CONCEPTS[2].tag,
    domain: "song-retreat.vn",
    image: CONCEPTS[2].image,
    href: CONCEPTS[2].href,
    summary: CONCEPTS[2].summary
  },
  {
    index: "02",
    id: CONCEPTS[0].id,
    name: CONCEPTS[0].name,
    tag: CONCEPTS[0].tag,
    domain: "forme-studio.vn",
    image: CONCEPTS[0].image,
    href: CONCEPTS[0].href,
    summary: CONCEPTS[0].summary
  },
  {
    index: "03",
    id: CONCEPTS[1].id,
    name: CONCEPTS[1].name,
    tag: CONCEPTS[1].tag,
    domain: "vectra-lab.ai",
    image: CONCEPTS[1].image,
    href: CONCEPTS[1].href,
    summary: CONCEPTS[1].summary
  },
  {
    index: "04",
    id: CONCEPTS[3].id,
    name: CONCEPTS[3].name,
    tag: CONCEPTS[3].tag,
    domain: "atelier-vo.vn",
    image: CONCEPTS[3].image,
    href: CONCEPTS[3].href,
    summary: CONCEPTS[3].summary
  }
] as const;

export function Hero() {
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const current = SHOWCASE_SLIDES[slideIdx] ?? SHOWCASE_SLIDES[0];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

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
              <span className="hero-live-dot" aria-hidden="true" />
              <span>MỞ WEB STUDIO · DIGITAL CRAFT &amp; WEB ARCHITECTURE</span>
            </div>
            <h1 id="hero-title" className="hero-display-title">
              Thiết kế website{" "}
              <span className="hero-title-em">tạo vị thế</span> cho doanh nghiệp.
            </h1>
          </m.div>

          <m.div
            className="hero-manifesto-col"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
          >
            <p className="hero-manifesto-text">
              Chúng tôi không bán giao diện lắp ghép. Mỗi website được kiến tạo riêng theo ngôn ngữ thương hiệu — tốc độ tải tức thì, báo giá trọn gói minh bạch và bàn giao 100% mã nguồn.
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
                {current.index} / 0{SHOWCASE_SLIDES.length} · {current.domain}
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
            <dt>Phát sinh chi phí ẩn</dt>
            <dd>0 đồng</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
