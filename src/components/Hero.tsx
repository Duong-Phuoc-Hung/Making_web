import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowRight, ArrowUpRight, CheckCircle2, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const SHOWCASE_SLIDES = [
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
  const [paused, setPaused] = useState(false);
  const current = SHOWCASE_SLIDES[slideIdx] ?? SHOWCASE_SLIDES[0];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 150, damping: 22 });
  const rotateY = useSpring(rawRy, { stiffness: 150, damping: 22 });

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawRy.set(px * 8);
    rawRx.set(-py * 5.5);
  };

  const handleLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setPaused(false);
  };

  const stepSlide = (delta: number) => {
    setSlideIdx((prev) => (prev + delta + SHOWCASE_SLIDES.length) % SHOWCASE_SLIDES.length);
  };

  return (
    <section className="hero hero--midnight" id="top" aria-labelledby="hero-title">
      <div className="hero-grid-bg" aria-hidden="true" />
      <div className="hero-aurora" aria-hidden="true" />
      <div className="container hero-inner">
        <div className="hero-split">
          {/* Left Authoritative Editorial Column */}
          <div className="hero-copy">
            <motion.p
              className="hero-eyebrow hero-eyebrow--dark"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE }}
            >
              Mở Web Studio · Thiết kế &amp; Lập trình Website Doanh Nghiệp
            </motion.p>

            <motion.h1
              id="hero-title"
              className="hero-title hero-title--dark"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
            >
              Thiết kế website chuẩn quốc tế{" "}
              <span className="hero-title-accent">cho doanh nghiệp.</span>
            </motion.h1>

            <motion.p
              className="hero-lead hero-lead--dark"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
            >
              Giao diện thiết kế riêng theo nhận diện thương hiệu, hiệu ứng mượt 60fps trên mọi màn hình — báo giá trọn gói minh bạch và bàn giao toàn quyền mã nguồn.
            </motion.p>

            <motion.div
              className="hero-actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE }}
            >
              <a className="btn btn-primary btn-lg" href="#mau-thiet-ke">
                Xem 9 dự án mẫu <ArrowRight size={16} />
              </a>
              <a
                className="btn btn-glass btn-lg"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </motion.div>

            <motion.dl
              className="hero-stats hero-stats--dark"
              id="nang-luc"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: EASE }}
            >
              <div>
                <dt>Trọn gói từ</dt>
                <dd>5,9 triệu</dd>
              </div>
              <div>
                <dt>Hoàn thiện</dt>
                <dd>5–21 ngày</dd>
              </div>
              <div>
                <dt>Sở hữu code</dt>
                <dd>100% trọn vẹn</dd>
              </div>
            </motion.dl>
          </div>

          {/* Right Sculptural 3D Specular Showcase */}
          <div
            className="hero-stage-col"
            onMouseEnter={() => setPaused(true)}
            onMouseMove={handleMove}
            onMouseLeave={handleLeave}
          >
            <motion.div className="hero-card-3d" style={{ rotateX, rotateY }}>
              <a
                href={current.href}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-visual-frame hero-visual-frame--dark"
                aria-label={`Mở trang mẫu ${current.name}`}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={current.id}
                    src={current.image}
                    alt={`Giao diện mẫu ${current.name}`}
                    fetchPriority="high"
                    decoding="async"
                    initial={{ opacity: 0.2, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.2 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                </AnimatePresence>
                <div className="hero-visual-scrim" />
                <div className="hero-visual-top">
                  <span className="hero-domain-chip">
                    0{slideIdx + 1} / 0{SHOWCASE_SLIDES.length} · {current.domain}
                  </span>
                  <span className="hero-open-chip">
                    Mở mẫu <ArrowUpRight size={13} />
                  </span>
                </div>
                <div className="hero-visual-bottom">
                  <span>{current.tag}</span>
                  <strong>{current.name}</strong>
                  <p>{current.summary}</p>
                </div>
              </a>

              <div className="hero-float-badge hero-float-badge--dark hero-float-badge--tl" aria-hidden="true">
                <CheckCircle2 size={15} />
                <span>Duyệt giao diện trước khi lập trình</span>
              </div>
              <div className="hero-float-badge hero-float-badge--dark hero-float-badge--br" aria-hidden="true">
                <ShieldCheck size={15} />
                <span>HTTPS · CSP · Chuẩn 390px–1440px</span>
              </div>
            </motion.div>

            {/* Slide Switcher + Arrows */}
            <div className="hero-stage-controls">
              <div className="hero-slide-dots" role="tablist" aria-label="Chọn dự án nổi bật">
                {SHOWCASE_SLIDES.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === slideIdx}
                    className={`hero-slide-pill hero-slide-pill--dark${idx === slideIdx ? " is-active" : ""}`}
                    onClick={() => setSlideIdx(idx)}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
              <div className="hero-slide-arrows">
                <button
                  type="button"
                  className="hero-arrow-btn hero-arrow-btn--dark"
                  aria-label="Mẫu trước"
                  onClick={() => stepSlide(-1)}
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  className="hero-arrow-btn hero-arrow-btn--dark"
                  aria-label="Mẫu tiếp theo"
                  onClick={() => stepSlide(1)}
                >
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
