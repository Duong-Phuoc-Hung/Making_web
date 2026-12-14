import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, ExternalLink, Laptop, Smartphone, Tablet } from "lucide-react";
import { CONCEPTS, type ConceptCategory } from "../data/studioData";

type ViewportMode = "desktop" | "tablet" | "mobile";

const CATEGORIES: readonly { id: ConceptCategory; label: string; count: string }[] = [
  { id: "all", label: "Tất cả", count: "09" },
  { id: "space", label: "Không gian & Nghỉ dưỡng", count: "03" },
  { id: "commerce", label: "Bán lẻ & Thời trang", count: "04" },
  { id: "tech", label: "Công nghệ & AI", count: "02" }
];

const VIEWPORTS: readonly { id: ViewportMode; label: string; icon: typeof Laptop; width: string }[] = [
  { id: "desktop", label: "Desktop", icon: Laptop, width: "100%" },
  { id: "tablet", label: "Tablet", icon: Tablet, width: "768px" },
  { id: "mobile", label: "Mobile", icon: Smartphone, width: "390px" }
];

interface LiveConceptStudioProps {
  readonly activeConceptId: string;
  readonly onSelectConcept: (id: string) => void;
}

export function LiveConceptStudio({ activeConceptId, onSelectConcept }: LiveConceptStudioProps) {
  const [category, setCategory] = useState<ConceptCategory>("all");
  const [viewport, setViewport] = useState<ViewportMode>("desktop");

  const filtered = useMemo(
    () => (category === "all" ? CONCEPTS : CONCEPTS.filter((item) => item.category === category)),
    [category]
  );

  const activeConcept = useMemo(
    () => CONCEPTS.find((c) => c.id === activeConceptId) ?? CONCEPTS[0],
    [activeConceptId]
  );

  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];

  return (
    <section className="section work-section" id="mau-thiet-ke" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="eyebrow">01 — Phòng trưng bày tương tác</p>
            <h2 id="work-title">
              Mỗi ngành nghề,
              <br />
              <span className="text-dim">một ngôn ngữ riêng.</span>
            </h2>
          </div>
          <p className="section-intro">
            Chín trang concept đầy đủ với hệ màu, nhịp chữ và cách kể chuyện riêng — chuyển trực tiếp khung nhìn Desktop / Tablet / Mobile ngay tại đây hoặc mở toàn màn hình.
          </p>
        </div>

        {/* Live Interactive Device Stage */}
        <div className="studio-stage">
          <div className="studio-stage-bar">
            <div className="studio-stage-info">
              <div className="browser-dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="studio-stage-title">{activeConcept.name}</span>
              <span className="studio-stage-tag">{activeConcept.tag}</span>
            </div>

            <div className="viewport-switcher" role="group" aria-label="Chọn kích thước thiết bị xem trước">
              {VIEWPORTS.map((vp) => {
                const Icon = vp.icon;
                const isSelected = viewport === vp.id;
                return (
                  <button
                    key={vp.id}
                    type="button"
                    className={`vp-btn${isSelected ? " is-active" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => setViewport(vp.id)}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="vp-pill"
                        className="vp-pill-bg"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="vp-btn-inner">
                      <Icon size={14} />
                      <span>{vp.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <a
              className="btn btn-ghost btn-sm"
              href={activeConcept.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Mở toàn màn hình <ExternalLink size={13} />
            </a>
          </div>

          <div className="studio-iframe-canvas">
            <motion.div
              className={`studio-device-frame studio-device-frame--${viewport}`}
              animate={{ maxWidth: activeViewport.width }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
            >
              <iframe
                key={activeConcept.id}
                src={activeConcept.href}
                title={`Xem trước trực tiếp concept ${activeConcept.name}`}
                loading="lazy"
              />
            </motion.div>
          </div>

          <div className="studio-stage-foot">
            <p>
              <strong>{activeConcept.name}:</strong> {activeConcept.summary}
            </p>
            <span className="studio-disclosure">
              Mẫu concept tự xây dựng · Nội dung &amp; ảnh stock chỉ để minh họa
            </span>
          </div>
        </div>

        {/* Category Filter + 9 Concept Cards */}
        <div className="filter-bar-row">
          <div className="filter-tabs" role="group" aria-label="Lọc concept theo ngành">
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-tab${isSelected ? " is-active" : ""}`}
                  aria-pressed={isSelected}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label} <span>{cat.count}</span>
                </button>
              );
            })}
          </div>
          <span className="filter-count">
            Hiển thị {filtered.length} / {CONCEPTS.length} concept
          </span>
        </div>

        <motion.div layout className="concept-grid">
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => {
              const isSelected = item.id === activeConcept.id;
              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className={`concept-card${isSelected ? " is-selected" : ""}`}
                >
                  <button
                    type="button"
                    className="concept-card-preview-btn"
                    onClick={() => onSelectConcept(item.id)}
                    aria-label={`Tải concept ${item.name} vào khung xem trước`}
                  >
                    <div className="concept-card-media">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className={item.imageTop ? "img-top" : undefined}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="concept-card-badge">
                        {isSelected ? "Đang xem trước" : "Xem trực tiếp"}
                      </span>
                    </div>
                  </button>

                  <div className="concept-card-body">
                    <div className="concept-card-head">
                      <span className="concept-tag">{item.tag}</span>
                      <span className="swatches" aria-hidden="true">
                        {item.palette.map((hex) => (
                          <i key={hex} style={{ backgroundColor: hex }} />
                        ))}
                      </span>
                    </div>
                    <h3>{item.name}</h3>
                    <p>{item.summary}</p>
                    <div className="concept-card-foot">
                      <span className="concept-pills">
                        {item.pills[0]} · {item.pills[1]}
                      </span>
                      <a
                        className="concept-open-link"
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Mở trang <ArrowUpRight size={14} />
                      </a>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
