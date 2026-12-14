import { useEffect, useRef, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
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
  const [isPaused, setIsPaused] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const current = SHOWCASE_SLIDES[slideIdx] ?? SHOWCASE_SLIDES[0];

  // Gentle auto-advance every 5.5s (pauses on hover/focus)
  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Subtle scroll-linked perspective scale + mouse-reactive 3D tilt
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "end start"]
  });
  const scrollScale = useTransform(scrollYProgress, [0, 0.45, 1], [0.97, 1, 0.985]);
  const rawRx = useMotionValue(0);
  const rawRy = useMotionValue(0);
  const rotateX = useSpring(rawRx, { stiffness: 160, damping: 24 });
  const rotateY = useSpring(rawRy, { stiffness: 160, damping: 24 });

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawRy.set(px * 6);
    rawRx.set(-py * 4.5);
  };

  const handleMouseLeave = () => {
    rawRx.set(0);
    rawRy.set(0);
    setIsPaused(false);
  };

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-inner">
        {/* Compact, Razor-Sharp 2-Line Hero Header so Showcase Fits Above the Fold */}
        <div className="hero-center">
          <motion.p
            className="hero-pill"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
          >
            Mở Web Studio · Thiết kế &amp; lập trình website trọn gói
          </motion.p>

          <motion.h1
            id="hero-title"
            className="hero-title"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
          >
            Thiết kế website chuẩn quốc tế
            <br />
            <span className="hero-title-dim">cho thương hiệu và doanh nghiệp.</span>
          </motion.h1>

          <motion.p
            className="hero-lead"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE }}
          >
            Giao diện thiết kế riêng theo ngành, tối ưu tốc độ tải và hiển thị sắc nét đa thiết bị — trọn gói từ 5,9 triệu, bàn giao 100% mã nguồn.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EASE }}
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

        {/* Interactive 3D-Tilt & Scroll-Reactive Studio Mockup Stage */}
        <div
          ref={stageRef}
          className="hero-mockup-stage"
          onMouseEnter={() => setIsPaused(true)}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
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
                  {active && (
                    <motion.span
                      layoutId="hero-tab-pill"
                      className="stage-tab-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="stage-tab-content">
                    <strong>{item.name}</strong>
                    <span>{item.tag}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="studio-mockup-perspective">
            <motion.div
              className="studio-mockup-shell"
              style={{ scale: scrollScale, rotateX, rotateY }}
            >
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
                    initial={{ opacity: 0.15, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.15 }}
                    transition={{ duration: 0.45, ease: EASE }}
                  />
                </AnimatePresence>
                <div className="studio-mockup-scrim" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${current.id}-cap`}
                    className="studio-mockup-caption"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: EASE }}
                  >
                    <div>
                      <span>{current.tag}</span>
                      <strong>{current.name}</strong>
                      <p>{current.summary}</p>
                    </div>
                    <span className="mockup-open-pill">
                      Xem toàn bộ trang <ArrowUpRight size={14} />
                    </span>
                  </motion.div>
                </AnimatePresence>
              </a>
            </motion.div>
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
        </div>
      </div>
    </section>
  );
}
