import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Laptop,
  Smartphone,
  Tablet
} from "lucide-react";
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
  const [iframeLoadedId, setIframeLoadedId] = useState<string>("");
  const stageRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(
    () => (category === "all" ? CONCEPTS : CONCEPTS.filter((item) => item.category === category)),
    [category]
  );

  const activeIdx = useMemo(() => {
    const idx = CONCEPTS.findIndex((c) => c.id === activeConceptId);
    return idx >= 0 ? idx : 0;
  }, [activeConceptId]);

  const activeConcept = CONCEPTS[activeIdx] ?? CONCEPTS[0];
  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];
  const isLoading = iframeLoadedId !== activeConcept.id;

  const handleCardSelect = (id: string) => {
    onSelectConcept(id);
    if (stageRef.current) {
      const top = stageRef.current.getBoundingClientRect().top + window.scrollY - 96;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    }
  };

  const stepConcept = (delta: number) => {
    const nextIdx = (activeIdx + delta + CONCEPTS.length) % CONCEPTS.length;
    onSelectConcept(CONCEPTS[nextIdx].id);
  };

  return (
    <section className="section band-dark work-section" id="mau-thiet-ke" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head section-head--dark">
          <div>
            <p className="eyebrow">01 / Phòng trưng bày tương tác</p>
            <h2 id="work-title">
              Chín ngôn ngữ thẩm mỹ,
              <br />
              <span className="ink-muted">kiểm chứng trực tiếp.</span>
            </h2>
          </div>
          <p className="section-intro">
            Mỗi ngành nghề đòi hỏi một hệ màu, tỷ lệ chữ và nhịp ảnh khác nhau. Chuyển trực tiếp khung nhìn Desktop, Tablet, Mobile hoặc lật qua từng concept ngay trên sân khấu xem trước.
          </p>
        </div>

        {/* Minimalist Gallery Screen */}
        <div ref={stageRef} className="gallery-stage">
          <div className="gallery-stage-bar">
            <div className="gallery-stage-left">
              <div className="gallery-nav-arrows" role="group" aria-label="Chuyển concept trước hoặc sau">
                <button
                  type="button"
                  className="gallery-arrow-btn"
                  aria-label="Concept trước"
                  onClick={() => stepConcept(-1)}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="gallery-arrow-btn"
                  aria-label="Concept tiếp theo"
                  onClick={() => stepConcept(1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="gallery-stage-title-group">
                <span className="gallery-counter">0{activeIdx + 1}/0{CONCEPTS.length}</span>
                <strong>{activeConcept.name}</strong>
                <span className="gallery-stage-sep">/</span>
                <span className="gallery-stage-tag">{activeConcept.tag}</span>
              </div>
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
                        transition={{ type: "spring", stiffness: 460, damping: 36 }}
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
              className="btn btn-light-outline btn-sm"
              href={activeConcept.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              Mở toàn màn hình <ExternalLink size={13} />
            </a>
          </div>

          <div className="gallery-iframe-canvas">
            <motion.div
              className={`gallery-device-frame gallery-device-frame--${viewport}`}
              animate={{ maxWidth: activeViewport.width }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
            >
              {isLoading && (
                <div className="gallery-iframe-loading" aria-hidden="true">
                  <span>Đang tải {activeConcept.name}...</span>
                </div>
              )}
              <iframe
                key={activeConcept.id}
                src={activeConcept.href}
                title={`Xem trước trực tiếp concept ${activeConcept.name}`}
                loading="lazy"
                onLoad={() => setIframeLoadedId(activeConcept.id)}
              />
            </motion.div>
          </div>

          <div className="gallery-stage-foot">
            <p>
              <strong>{activeConcept.name}</strong> — {activeConcept.summary}
            </p>
            <span>Mẫu concept tự xây dựng · Nội dung &amp; ảnh stock chỉ để minh họa</span>
          </div>
        </div>

        {/* Clean Architectural Filter Bar + 9 Editorial Cards */}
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
            {filtered.length} / {CONCEPTS.length} concept
          </span>
        </div>

        <div className="concept-grid">
          {filtered.map((item) => {
            const isSelected = item.id === activeConcept.id;
            return (
              <article
                key={item.id}
                className={`concept-card${isSelected ? " is-selected" : ""}`}
              >
                <button
                  type="button"
                  className="concept-card-preview-btn"
                  onClick={() => handleCardSelect(item.id)}
                  aria-label={`Tải concept ${item.name} lên khung xem trước`}
                >
                  <div className="concept-card-media">
                    <img
                      src={item.image}
                      alt={item.alt}
                      className={item.imageTop ? "img-top" : undefined}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className="concept-card-status">
                      {isSelected ? "Đang hiển thị phía trên" : "Xem trực tiếp ↑"}
                    </span>
                  </div>
                </button>

                <div className="concept-card-body">
                  <div className="concept-card-meta">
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
                    <span>{item.pills[0]} · {item.pills[1]}</span>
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
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
