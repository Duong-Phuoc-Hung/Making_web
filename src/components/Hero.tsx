import { useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, ShieldCheck, Sparkles } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const HERO_SHOWCASES = [
  {
    id: CONCEPTS[2].id,
    label: "Nghỉ dưỡng",
    brand: CONCEPTS[2].name,
    tag: CONCEPTS[2].tag,
    desktopImg: CONCEPTS[2].image,
    mobileImg: "/images/spa-room.jpg",
    metric: "100% Ảnh toàn khung",
    tone: "light"
  },
  {
    id: CONCEPTS[1].id,
    label: "AI & Dark Pro",
    brand: CONCEPTS[1].name,
    tag: CONCEPTS[1].tag,
    desktopImg: CONCEPTS[1].image,
    mobileImg: "/images/saas-workspace.jpg",
    metric: "Obsidian · 60fps",
    tone: "dark"
  },
  {
    id: CONCEPTS[3].id,
    label: "Luxury",
    brand: CONCEPTS[3].name,
    tag: CONCEPTS[3].tag,
    desktopImg: CONCEPTS[3].image,
    mobileImg: "/images/interior-modern.jpg",
    metric: "Editorial Lookbook",
    tone: "light",
    imageTop: true
  }
] as const;

const GUARANTEES = [
  "Duyệt giao diện chi tiết trước khi lập trình",
  "Bàn giao 100% mã nguồn & tên miền đứng tên bạn",
  "Báo giá trọn gói từ 5,9 triệu — không phát sinh ẩn"
] as const;

const TRUST_COMMITMENTS = [
  {
    num: "01",
    title: "Thiết kế riêng từng ngành",
    desc: "Không dùng chung một mẫu đại trà — mỗi thương hiệu có hệ màu, nhịp chữ và bố cục riêng."
  },
  {
    num: "02",
    title: "Tốc độ & chuẩn di động",
    desc: "Font Việt hóa tự host, ảnh tối ưu và chuyển động GPU 60fps mượt trên cả 4G."
  },
  {
    num: "03",
    title: "Bảo mật & mã nguồn sạch",
    desc: "Cấu hình sẵn HTTPS, header CSP nghiêm ngặt, không khóa nền tảng hay cài plugin rác."
  },
  {
    num: "04",
    title: "Làm việc thẳng 1-1",
    desc: "Trao đổi trực tiếp cùng người thiết kế & lập trình qua Zalo — phản hồi trong ngày."
  }
] as const;

interface HeroProps {
  readonly onSelectConcept: (id: string) => void;
}

export function Hero({ onSelectConcept }: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = HERO_SHOWCASES[activeIdx] ?? HERO_SHOWCASES[0];

  // Subtle pointer-reactive 3D tilt for the flagship Desktop + iPhone sculpture
  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 140, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 140, damping: 22 });

  const handleStageMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    rawRotateY.set(px * 9);
    rawRotateX.set(-py * 7);
  };

  const handleStageLeave = () => {
    rawRotateX.set(0);
    rawRotateY.set(0);
  };

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-split">
          {/* Left Column: Sharp Positioning + Verifiable Risk-Reversal */}
          <div className="hero-copy">
            <div className="hero-badge-row">
              <span className="eyebrow">Mở Web Studio · Thiết kế &amp; Lập trình Website</span>
              <span className="hero-availability">
                <i aria-hidden="true" /> Nhận dự án mới
              </span>
            </div>

            <motion.h1
              id="hero-title"
              className="hero-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              Thiết kế website để khách hàng hiểu vì sao nên chọn bạn.
            </motion.h1>

            <p className="hero-lead">
              Không chỉ làm cho đẹp mắt — chúng tôi tổ chức lại thông điệp, tạo trải nghiệm mượt 60fps trên mọi màn hình và bàn giao trọn vẹn mã nguồn để bạn tự tin bán hàng ngay ngày đầu ra mắt.
            </p>

            <ul className="hero-guarantees" aria-label="Cam kết minh bạch">
              {GUARANTEES.map((item) => (
                <li key={item}>
                  <Check size={15} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="hero-actions">
              <a className="btn btn-dark" href="#mau-thiet-ke">
                Trải nghiệm 9 concept <ArrowDown size={15} />
              </a>
              <a
                className="btn btn-outline"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Tư vấn qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          {/* Right Column: Sculptural 3D Multi-Device Live Proof (Desktop + iPhone) */}
          <div
            className="hero-sculpture-wrap"
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
          >
            <motion.div
              className="hero-sculpture"
              style={{ rotateX, rotateY }}
            >
              {/* Primary Desktop Architectural Frame */}
              <a
                href="#mau-thiet-ke"
                className="sculpture-desktop"
                onClick={() => onSelectConcept(current.id)}
                aria-label={`Xem trực tiếp concept ${current.brand}`}
              >
                <div className="sculpture-topbar">
                  <span className="sculpture-brand-pill">
                    <Sparkles size={12} /> {current.brand}
                  </span>
                  <span className="sculpture-spec">{current.metric}</span>
                </div>

                <div className="sculpture-screen">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={current.id}
                      src={current.desktopImg}
                      alt={`Bản xem trước desktop của ${current.brand}`}
                      className={"imageTop" in current && current.imageTop ? "img-top" : undefined}
                      fetchPriority="high"
                      decoding="async"
                      initial={{ opacity: 0.25, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.25 }}
                      transition={{ duration: 0.45, ease: EASE }}
                    />
                  </AnimatePresence>
                  <div className="sculpture-screen-scrim" />
                  <div className="sculpture-screen-caption">
                    <span>{current.tag}</span>
                    <strong>{current.brand}</strong>
                  </div>
                </div>
              </a>

              {/* Overlapping Sculptural Mobile iPhone Frame */}
              <div className="sculpture-phone" aria-hidden="true">
                <div className="sculpture-phone-notch" />
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${current.id}-mob`}
                    src={current.mobileImg}
                    alt=""
                    initial={{ opacity: 0.2 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.2 }}
                    transition={{ duration: 0.4, ease: EASE }}
                  />
                </AnimatePresence>
                <div className="sculpture-phone-badge">
                  <ShieldCheck size={12} /> Mobile 390px
                </div>
              </div>
            </motion.div>

            {/* Interactive Style Switcher Pills under Sculpture */}
            <div className="sculpture-switcher" role="group" aria-label="Đổi nhanh phong cách minh họa">
              {HERO_SHOWCASES.map((item, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`sculpture-pill${isActive ? " is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveIdx(idx)}
                  >
                    0{idx + 1} · {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4 Verifiable Trust Commitments Bar (Why Clients Choose & Trust Mở Web Studio) */}
        <div className="trust-commitments" aria-label="Bốn cam kết chất lượng tại Mở Web Studio">
          {TRUST_COMMITMENTS.map((item) => (
            <article key={item.num} className="trust-item">
              <span className="trust-num">{item.num}</span>
              <div>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
