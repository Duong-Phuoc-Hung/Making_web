import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { CONCEPTS, STUDIO_CONTACT } from "../data/studioData";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface HeroProps {
  readonly onSelectConcept: (id: string) => void;
}

export function Hero({ onSelectConcept }: HeroProps) {
  const featured = [CONCEPTS[0], CONCEPTS[2], CONCEPTS[3], CONCEPTS[1]];
  const [heroIdx, setHeroIdx] = useState(0);
  const current = featured[heroIdx] ?? featured[0];

  return (
    <section className="hero" id="top" aria-labelledby="hero-title">
      <div className="container">
        <div className="hero-eyebrow-row">
          <span className="eyebrow">Mở Web Studio · Thành lập tại Việt Nam</span>
          <span className="hero-availability">
            <i aria-hidden="true" /> Nhận dự án mới · Phản hồi trong ngày
          </span>
        </div>

        <motion.h1
          id="hero-title"
          className="hero-title"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: EASE }}
        >
          Thiết kế website để khách hàng hiểu vì sao nên chọn bạn.
        </motion.h1>

        <div className="hero-subrow">
          <p className="hero-lead">
            Landing page, website doanh nghiệp, cửa hàng trực tuyến và web app. Tổ chức nội dung mạch lạc, thẩm mỹ chuẩn quốc tế và bàn giao toàn quyền mã nguồn.
          </p>
          <div className="hero-actions">
            <a className="btn btn-dark" href="#mau-thiet-ke">
              Khám phá 9 concept <ArrowDown size={15} />
            </a>
            <a
              className="btn btn-outline"
              href={STUDIO_CONTACT.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Nhắn Zalo {STUDIO_CONTACT.phoneDisplay} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>

        {/* Full-Bleed Architectural Cinema Reel (Zero Fake Browser Chrome) */}
        <div className="hero-reel">
          <div className="hero-reel-stage">
            <AnimatePresence mode="wait">
              <motion.a
                key={current.id}
                href="#mau-thiet-ke"
                className="hero-reel-media"
                onClick={() => onSelectConcept(current.id)}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                <img
                  src={current.image}
                  alt={current.alt}
                  className={current.imageTop ? "img-top" : undefined}
                  fetchPriority="high"
                  decoding="async"
                />
                <div className="hero-reel-scrim" />
                <div className="hero-reel-overlay">
                  <div className="hero-reel-caption">
                    <span className="hero-reel-kicker">
                      0{heroIdx + 1} / 0{featured.length} — {current.tag}
                    </span>
                    <strong>{current.name}</strong>
                    <p>{current.summary}</p>
                  </div>
                  <span className="hero-reel-cta">
                    Mở trong phòng xem trước <ArrowUpRight size={15} />
                  </span>
                </div>
              </motion.a>
            </AnimatePresence>
          </div>

          <div className="hero-reel-tabs" role="tablist" aria-label="Chọn hướng thiết kế tiêu biểu">
            {featured.map((item, idx) => {
              const active = idx === heroIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`hero-reel-tab${active ? " is-active" : ""}`}
                  onClick={() => setHeroIdx(idx)}
                >
                  <span className="hero-tab-num">0{idx + 1}</span>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.tag}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <dl className="hero-ledger" aria-label="Thông số dịch vụ cốt lõi">
          <div>
            <dt>Khởi điểm minh bạch</dt>
            <dd>Từ 5,9 triệu đồng</dd>
          </div>
          <div>
            <dt>Bộ sưu tập trực tiếp</dt>
            <dd>09 concept tương tác Desktop · Tablet · Mobile</dd>
          </div>
          <div>
            <dt>Quyền sở hữu</dt>
            <dd>100% mã nguồn &amp; tên miền thuộc doanh nghiệp</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
