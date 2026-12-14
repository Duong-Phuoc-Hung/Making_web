import { useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { ArrowDown, ArrowUpRight, ShieldCheck, Sparkles } from "lucide-react";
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
    palette: CONCEPTS[2].palette,
    metric: "Toàn khung · Editorial",
    stageTone: "warm"
  },
  {
    id: CONCEPTS[1].id,
    label: "AI & Dark Pro",
    brand: CONCEPTS[1].name,
    tag: CONCEPTS[1].tag,
    desktopImg: CONCEPTS[1].image,
    mobileImg: "/images/saas-workspace.jpg",
    palette: CONCEPTS[1].palette,
    metric: "Obsidian · 60fps",
    stageTone: "dark"
  },
  {
    id: CONCEPTS[3].id,
    label: "Luxury",
    brand: CONCEPTS[3].name,
    tag: CONCEPTS[3].tag,
    desktopImg: CONCEPTS[3].image,
    mobileImg: "/images/interior-modern.jpg",
    palette: CONCEPTS[3].palette,
    metric: "Lookbook · Paris",
    stageTone: "sand",
    imageTop: true
  }
] as const;

const STUDIO_STANDARDS = [
  {
    num: "01",
    title: "Thiết kế độc bản",
    desc: "Mỗi thương hiệu một ngôn ngữ thị giác riêng — tuyệt đối không nhân bản template."
  },
  {
    num: "02",
    title: "Kỹ nghệ 60fps",
    desc: "Font tiếng Việt tự host, ảnh nén chuẩn và hoạt ảnh GPU mượt trên cả di động."
  },
  {
    num: "03",
    title: "Duyệt trước khi code",
    desc: "Thấy rõ từng màn hình và chi phí trọn gói từ 5,9 triệu trước khi lập trình."
  },
  {
    num: "04",
    title: "Toàn quyền sở hữu",
    desc: "Bàn giao 100% mã nguồn sạch, cấu hình CSP bảo mật và tên miền đứng tên bạn."
  }
] as const;

function getVietnamClock(): string {
  try {
    return new Intl.DateTimeFormat("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Ho_Chi_Minh"
    }).format(new Date());
  } catch {
    return "09:00";
  }
}

interface HeroProps {
  readonly onSelectConcept: (id: string) => void;
}

export function Hero({ onSelectConcept }: HeroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [clock, setClock] = useState<string>(() => getVietnamClock());
  const current = HERO_SHOWCASES[activeIdx] ?? HERO_SHOWCASES[0];

  useEffect(() => {
    const id = window.setInterval(() => setClock(getVietnamClock()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const rawRotateX = useMotionValue(0);
  const rawRotateY = useMotionValue(0);
  const rotateX = useSpring(rawRotateX, { stiffness: 150, damping: 22 });
  const rotateY = useSpring(rawRotateY, { stiffness: 150, damping: 22 });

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
        {/* Live Studio Telemetry Strip — Editorial Studio Signature */}
        <div className="hero-telemetry">
          <span className="eyebrow">Mở Web Studio · Digital Craft &amp; Engineering</span>
          <div className="hero-telemetry-right">
            <span className="hero-clock">VN · {clock} ICT</span>
            <span className="hero-availability">
              <i aria-hidden="true" /> Nhận dự án tháng này
            </span>
          </div>
        </div>

        {/* Monumental Masked-Reveal Headline */}
        <div className="hero-headline-stage">
          <h1 id="hero-title" className="hero-display">
            <span className="line-mask">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.72, ease: EASE }}
              >
                Thiết kế website để khách hàng
              </motion.span>
            </span>
            <span className="line-mask">
              <motion.span
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
              >
                hiểu vì sao <em className="hero-accent-word">nên chọn bạn.</em>
              </motion.span>
            </span>
          </h1>
        </div>

        {/* Asymmetric Editorial Split: Positioning + Live 3D Studio Stage */}
        <div className="hero-editorial-split">
          <div className="hero-editorial-left">
            <p className="hero-lead">
              Một website xuất sắc không trông giống bản sao của đối thủ. Chúng tôi kết hợp tư duy định vị thương hiệu, thẩm mỹ biên tập quốc tế và mã nguồn sạch 60fps để biến lượt truy cập thành khách hàng thực.
            </p>

            <div className="hero-actions">
              <a className="btn btn-dark" href="#mau-thiet-ke">
                Mở phòng trưng bày 9 concept <ArrowDown size={15} />
              </a>
              <a
                className="btn btn-outline"
                href={STUDIO_CONTACT.zaloUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Trao đổi qua Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
              </a>
            </div>

            <div className="hero-quick-facts">
              <div>
                <strong>Từ 5,9 tr</strong>
                <span>Báo giá trọn gói</span>
              </div>
              <div>
                <strong>09 mẫu sống</strong>
                <span>Thử trực tiếp 3 màn hình</span>
              </div>
              <div>
                <strong>100% Code</strong>
                <span>Bàn giao toàn quyền</span>
              </div>
            </div>
          </div>

          <div
            className="hero-sculpture-wrap"
            onMouseMove={handleStageMove}
            onMouseLeave={handleStageLeave}
          >
            <motion.div
              className="hero-sculpture"
              style={{ rotateX, rotateY }}
            >
              <a
                href="#mau-thiet-ke"
                className="sculpture-desktop"
                onClick={() => onSelectConcept(current.id)}
                aria-label={`Mở concept ${current.brand} trong phòng trưng bày`}
              >
                <div className="sculpture-topbar">
                  <span className="sculpture-brand-pill">
                    <Sparkles size={12} /> {current.brand}
                  </span>
                  <div className="sculpture-top-right">
                    <span className="swatches" aria-hidden="true">
                      {current.palette.map((hex) => (
                        <i key={hex} style={{ backgroundColor: hex }} />
                      ))}
                    </span>
                    <span className="sculpture-spec">{current.metric}</span>
                  </div>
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
                      initial={{ opacity: 0.3, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0.3 }}
                      transition={{ duration: 0.42, ease: EASE }}
                    />
                  </AnimatePresence>
                  <div className="sculpture-screen-scrim" />
                  <div className="sculpture-screen-caption">
                    <span>{current.tag}</span>
                    <strong>{current.brand}</strong>
                  </div>
                </div>
              </a>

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
                    transition={{ duration: 0.38, ease: EASE }}
                  />
                </AnimatePresence>
                <div className="sculpture-phone-badge">
                  <ShieldCheck size={12} /> Mobile 390px
                </div>
              </div>
            </motion.div>

            <div className="sculpture-switcher" role="group" aria-label="Đổi nhanh phong cách trên sân khấu">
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

        {/* 4 Editorial Studio Standards */}
        <div className="trust-commitments" aria-label="Bốn chuẩn mực tại Mở Web Studio">
          {STUDIO_STANDARDS.map((item) => (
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
