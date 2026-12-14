import { useMemo, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, ExternalLink, Laptop, MonitorSmartphone, Smartphone, Tablet, X } from "lucide-react";
import { CONCEPTS, type ConceptCategory } from "../data/studioData";

type ViewportMode = "desktop" | "tablet" | "mobile";

const CATEGORIES: readonly { id: ConceptCategory; label: string; count: number }[] = [
  { id: "all", label: "Tất cả ngành", count: 9 },
  { id: "space", label: "Không gian & Nghỉ dưỡng", count: 3 },
  { id: "commerce", label: "Thương mại & Bán lẻ", count: 4 },
  { id: "tech", label: "Công nghệ & Doanh nghiệp", count: 2 }
];

const VIEWPORTS: readonly { id: ViewportMode; label: string; icon: typeof Laptop; width: string }[] = [
  { id: "desktop", label: "Desktop", icon: Laptop, width: "100%" },
  { id: "tablet", label: "Tablet", icon: Tablet, width: "768px" },
  { id: "mobile", label: "Mobile", icon: Smartphone, width: "390px" }
];

const CONCEPT_DOMAINS: Record<string, string> = {
  interior: "forme-studio.vn",
  "studio-dark": "vectra-lab.ai",
  resort: "song-retreat.vn",
  luxury: "atelier-vo.vn",
  saas: "khoai-flow.vn",
  cafe: "nau-roastery.vn",
  store: "la-va-hat.vn",
  wellness: "an-yen.vn",
  restaurant: "bep-mua.vn"
};

export function LiveConceptStudio() {
  const [category, setCategory] = useState<ConceptCategory>("all");
  const [previewConceptId, setPreviewConceptId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [loadedId, setLoadedId] = useState<string>("");
  const previewRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(
    () => (category === "all" ? CONCEPTS : CONCEPTS.filter((item) => item.category === category)),
    [category]
  );

  const previewConcept = useMemo(
    () => (previewConceptId ? CONCEPTS.find((c) => c.id === previewConceptId) ?? null : null),
    [previewConceptId]
  );

  const activeViewport = VIEWPORTS.find((v) => v.id === viewport) ?? VIEWPORTS[0];

  const openPreview = (id: string) => {
    setPreviewConceptId(id);
    window.requestAnimationFrame(() => {
      if (previewRef.current) {
        const top = previewRef.current.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    });
  };

  const stepPreview = (delta: number) => {
    if (!previewConcept) return;
    const idx = CONCEPTS.findIndex((c) => c.id === previewConcept.id);
    const nextIdx = (idx + delta + CONCEPTS.length) % CONCEPTS.length;
    setPreviewConceptId(CONCEPTS[nextIdx].id);
  };

  return (
    <section className="section band-tint" id="mau-thiet-ke" aria-labelledby="work-title">
      <div className="container">
        <div className="section-head">
          <div>
            <p className="section-label">Mẫu giao diện theo ngành</p>
            <h2 id="work-title">Chín giải pháp giao diện cho các lĩnh vực kinh doanh.</h2>
          </div>
          <p className="section-intro">
            Nhấn trực tiếp vào ảnh để mở toàn bộ trang mẫu riêng, hoặc dùng nút xem thử để kiểm tra hiển thị Desktop, Tablet và Mobile ngay trên trang.
          </p>
        </div>

        <div className="filter-bar">
          <div className="filter-tabs" role="group" aria-label="Lọc mẫu giao diện theo ngành">
            {CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className={`filter-tab${active ? " is-active" : ""}`}
                  aria-pressed={active}
                  onClick={() => setCategory(cat.id)}
                >
                  {cat.label} ({cat.count})
                </button>
              );
            })}
          </div>
          <span className="filter-note">Mẫu concept tự xây dựng · Nội dung &amp; ảnh stock minh họa</span>
        </div>

        {/* Minimalist On-Demand Live Device Previewer */}
        {previewConcept && (
          <div ref={previewRef} className="preview-drawer" aria-label={`Xem thử giao diện ${previewConcept.name}`}>
            <div className="preview-drawer-bar">
              <div className="preview-drawer-title">
                <div className="preview-step-arrows" role="group" aria-label="Chuyển mẫu trước hoặc sau">
                  <button type="button" className="preview-arrow-btn" aria-label="Mẫu trước" onClick={() => stepPreview(-1)}>
                    <ChevronLeft size={15} />
                  </button>
                  <button type="button" className="preview-arrow-btn" aria-label="Mẫu tiếp theo" onClick={() => stepPreview(1)}>
                    <ChevronRight size={15} />
                  </button>
                </div>
                <strong>{previewConcept.name}</strong>
                <span>{previewConcept.tag}</span>
              </div>

              <div className="viewport-switcher" role="group" aria-label="Chọn màn hình xem thử">
                {VIEWPORTS.map((vp) => {
                  const Icon = vp.icon;
                  const active = viewport === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      className={`vp-btn${active ? " is-active" : ""}`}
                      aria-pressed={active}
                      onClick={() => setViewport(vp.id)}
                    >
                      <Icon size={14} />
                      <span>{vp.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="preview-drawer-actions">
                <a
                  className="btn btn-outline btn-sm"
                  href={previewConcept.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Mở tab riêng <ExternalLink size={13} />
                </a>
                <button
                  type="button"
                  className="preview-close-btn"
                  aria-label="Đóng khung xem thử"
                  onClick={() => setPreviewConceptId(null)}
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="preview-canvas">
              <div
                className={`preview-frame preview-frame--${viewport}`}
                style={{ maxWidth: activeViewport.width }}
              >
                {loadedId !== previewConcept.id && (
                  <div className="preview-loading" aria-hidden="true">
                    Đang tải giao diện {previewConcept.name}...
                  </div>
                )}
                <iframe
                  key={previewConcept.id}
                  src={previewConcept.href}
                  title={`Xem thử trực tiếp ${previewConcept.name}`}
                  onLoad={() => setLoadedId(previewConcept.id)}
                />
              </div>
            </div>
          </div>
        )}

        {/* Sharp, Large-Photo 3-Column Corporate Portfolio Grid */}
        <div className="concept-grid">
          {filtered.map((item) => {
            const isPreviewing = previewConceptId === item.id;
            return (
              <article
                key={item.id}
                className={`concept-card${isPreviewing ? " is-active" : ""}`}
              >
                <div className="card-browser-chrome" aria-hidden="true">
                  <span className="card-chrome-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="card-chrome-url">{CONCEPT_DOMAINS[item.id] ?? `${item.id}.vn`}</span>
                </div>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="concept-card-media"
                  aria-label={`Mở trang mẫu ${item.name}`}
                >
                  <img
                    src={item.image}
                    alt={item.alt}
                    className={item.imageTop ? "img-top" : undefined}
                    loading="lazy"
                    decoding="async"
                  />
                </a>

                <div className="concept-card-body">
                  <span className="concept-tag">{item.tag}</span>
                  <h3>
                    <a href={item.href} target="_blank" rel="noopener noreferrer">
                      {item.name}
                    </a>
                  </h3>
                  <p>{item.summary}</p>
                  <div className="concept-card-actions">
                    <a
                      className="concept-link-primary"
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Mở trang mẫu <ArrowUpRight size={14} />
                    </a>
                    <button
                      type="button"
                      className="concept-preview-trigger"
                      onClick={() => openPreview(item.id)}
                    >
                      <MonitorSmartphone size={14} />
                      <span>{isPreviewing ? "Đang xem thử" : "Xem thử"}</span>
                    </button>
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
