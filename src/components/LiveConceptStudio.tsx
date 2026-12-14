import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Laptop,
  MonitorSmartphone,
  Search,
  Smartphone,
  Tablet,
  X
} from "lucide-react";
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

const CONCEPT_META: Record<string, { domain: string; budget: string }> = {
  interior: { domain: "forme-studio.vn", budget: "Từ 9,9 tr" },
  "studio-dark": { domain: "vectra-lab.ai", budget: "Từ 9,9 tr" },
  resort: { domain: "song-retreat.vn", budget: "Từ 9,9 tr" },
  luxury: { domain: "atelier-vo.vn", budget: "Từ 18,9 tr" },
  saas: { domain: "khoai-flow.vn", budget: "Từ 9,9 tr" },
  cafe: { domain: "nau-roastery.vn", budget: "Từ 5,9 tr" },
  store: { domain: "la-va-hat.vn", budget: "Từ 18,9 tr" },
  wellness: { domain: "an-yen.vn", budget: "Từ 5,9 tr" },
  restaurant: { domain: "bep-mua.vn", budget: "Từ 5,9 tr" }
};

export function LiveConceptStudio() {
  const [category, setCategory] = useState<ConceptCategory>("all");
  const [query, setQuery] = useState<string>("");
  const [previewConceptId, setPreviewConceptId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportMode>("desktop");
  const [loadedId, setLoadedId] = useState<string>("");
  const previewRef = useRef<HTMLDivElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CONCEPTS.filter((item) => {
      const matchCat = category === "all" || item.category === category;
      if (!matchCat) return false;
      if (!q) return true;
      const haystack = `${item.name} ${item.tag} ${item.summary} ${item.pills.join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [category, query]);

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
            Tìm nhanh theo ngành nghề hoặc từ khóa, nhấn vào ảnh để mở trang mẫu đầy đủ hoặc dùng nút <strong>Xem thử</strong> để kiểm tra trực tiếp trên Desktop, Tablet và Mobile.
          </p>
        </div>

        {/* Search + Industry Filter Toolbar */}
        <div className="filter-toolbar">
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
                  {active && (
                    <motion.span
                      layoutId="filter-tab-pill"
                      className="filter-tab-bg"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="filter-tab-label">
                    {cat.label} ({cat.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="filter-search-wrap">
            <Search size={15} className="filter-search-icon" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Tìm ngành, phong cách (vd: SaaS, Resort...)"
              className="filter-search-input"
              aria-label="Tìm kiếm mẫu giao diện theo từ khóa"
            />
            {query && (
              <button
                type="button"
                className="filter-search-clear"
                aria-label="Xóa từ khóa tìm kiếm"
                onClick={() => setQuery("")}
              >
                <X size={13} />
              </button>
            )}
          </div>
        </div>

        {/* Minimalist On-Demand Live Device Previewer */}
        {previewConcept && (
          <motion.div
            ref={previewRef}
            className="preview-drawer"
            aria-label={`Xem thử giao diện ${previewConcept.name}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
          >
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
          </motion.div>
        )}

        {/* Sharp Browser-Framed 3-Column Portfolio Grid */}
        {filtered.length === 0 ? (
          <div className="filter-empty">
            <p>Không tìm thấy mẫu giao diện phù hợp với từ khóa &ldquo;{query}&rdquo;.</p>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setCategory("all");
                setQuery("");
              }}
            >
              Hiển thị lại cả 9 mẫu
            </button>
          </div>
        ) : (
          <div className="concept-grid">
            {filtered.map((item, idx) => {
              const isPreviewing = previewConceptId === item.id;
              const meta = CONCEPT_META[item.id] ?? { domain: `${item.id}.vn`, budget: "Từ 9,9 tr" };
              return (
                <motion.article
                  key={item.id}
                  className={`concept-card${isPreviewing ? " is-active" : ""}`}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.05 }}
                >
                  <div className="card-browser-chrome" aria-hidden="true">
                    <span className="card-chrome-dots">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="card-chrome-url">{meta.domain}</span>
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
                    <div className="concept-card-toprow">
                      <span className="concept-tag">{item.tag}</span>
                      <span className="concept-budget-pill">{meta.budget}</span>
                    </div>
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
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
